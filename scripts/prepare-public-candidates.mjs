import assert from 'node:assert/strict';
import { reviewedArchives } from './reviewed-archives.mjs';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  packReleaseCandidates,
  readTarballJson,
  workspaceRoot,
} from './release-candidate-utils.mjs';
import {
  ACTIVE_RELEASE,
  assertPairManifest,
  assertReleaseCandidateEvidence,
  loadCoordinatedReleaseTarget,
  releaseCandidateDryRunArgs,
} from './release-target.mjs';

const { descriptor } = loadCoordinatedReleaseTarget();
const current = descriptor === ACTIVE_RELEASE;
const copyReviewed = reviewedArchives(descriptor, process.argv.slice(2));
const output = join(workspaceRoot, '.release', descriptor.releaseDirectory);
const npmVersion = execFileSync('npm', ['--version'], {
  encoding: 'utf8',
}).trim();
assert.equal(process.version, 'v22.23.1');
assert.equal(npmVersion, descriptor.npmVersion ?? '10.9.8');

const pnpmVersion = execFileSync('pnpm', ['--version'], {
  encoding: 'utf8',
}).trim();
assert.equal(pnpmVersion, '10.28.2');
if (current) {
  // Never remove a previous reviewed delivery.
  mkdirSync(join(workspaceRoot, '.release'), { recursive: true });
  mkdirSync(output);
} else {
  rmSync(output, { recursive: true, force: true });
  mkdirSync(output, { recursive: true });
}
const tarballs = copyReviewed
  ? copyReviewed(output)
  : packReleaseCandidates(output, descriptor);
const scratch = mkdtempSync(join(tmpdir(), 'schema-engine-npm-dry-run-'));
const emptyUserConfig = join(scratch, 'empty-user.npmrc');
writeFileSync(emptyUserConfig, '');
const cleanEnvironment = {
  HOME: scratch,
  PATH: process.env.PATH,
  NPM_CONFIG_USERCONFIG: emptyUserConfig,
  NPM_CONFIG_CACHE: join(scratch, 'cache'),
};
function dryRun(file, neutral = false) {
  const args = releaseCandidateDryRunArgs(descriptor, file, neutral);
  if (current)
    args.push(
      '--offline',
      '--ignore-scripts',
      '--registry=http://127.0.0.1:1/',
      '--json',
    );
  const result = execFileSync('npm', args, {
    cwd: neutral ? scratch : workspaceRoot,
    env: cleanEnvironment,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  if (current) {
    const target = descriptor.packages.find(
      ({ file: name }) => (neutral ? name : join(output, name)) === file,
    );
    const report = JSON.parse(result);
    assert.deepEqual(Object.keys(report), [target.name]);
    const pkg = report[target.name];
    assert.equal(pkg.version, target.version);
    assert.equal(pkg.size, target.bytes);
    assert.equal(
      pkg.integrity,
      'sha512-' + Buffer.from(target.sha512, 'hex').toString('base64'),
    );
  }
}

try {
  const candidates = [];
  for (const [role, tarball] of Object.entries(tarballs)) {
    const manifest = readTarballJson(tarball, 'package/package.json');
    const packageTarget = descriptor.packages.find(
      (candidate) => candidate.role === role,
    );
    assert.ok(packageTarget, `Unexpected candidate role ${role}`);
    assert.equal(manifest.name, packageTarget.name);
    assert.equal(manifest.version, packageTarget.version);
    assert.equal(manifest.publishConfig.access, 'public');
    assert.equal(manifest.publishConfig.tag, 'next');
    if (descriptor.trustedPublishing?.enabled) {
      assert.notEqual(manifest.publishConfig.provenance, false);
      assert.deepEqual(manifest.repository, {
        type: 'git',
        url: 'git+https://github.com/rabassoft/schema-engine.git',
        directory: packageTarget.workspacePath,
      });
    } else {
      assert.equal(manifest.publishConfig.provenance, false);
    }
    const bytes = readFileSync(tarball);
    if (current) {
      assertPairManifest(packageTarget, manifest, true);
      assert.equal(
        createHash('sha256').update(bytes).digest('hex'),
        packageTarget.sha256,
        role + ' differs from reviewed archive',
      );
    }
    dryRun(tarball);
    candidates.push({
      role,
      name: manifest.name,
      version: manifest.version,
      file: tarball.slice(output.length + 1),
      bytes: bytes.length,
      sha512: createHash('sha512').update(bytes).digest('hex'),
      integrity: `sha512-${createHash('sha512').update(bytes).digest('base64')}`,
    });
  }

  for (const candidate of candidates) {
    const source = join(output, candidate.file);
    const neutralTarball = join(scratch, candidate.file);
    copyFileSync(source, neutralTarball);
    const neutralBytes = readFileSync(neutralTarball);
    assert.equal(neutralBytes.length, candidate.bytes);
    assert.equal(
      createHash('sha512').update(neutralBytes).digest('hex'),
      candidate.sha512,
    );
    dryRun(candidate.file, true);
  }

  const baseCommit = execFileSync('git', ['rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).trim();
  const treeState = execFileSync('git', ['status', '--porcelain'], {
    encoding: 'utf8',
  }).trim();
  const evidence = {
    release: descriptor.id,
    releaseDirectory: descriptor.releaseDirectory,
    node: process.version.slice(1),
    npm: npmVersion,
    pnpm: pnpmVersion,
    baseCommit,
    sourceCommit: !copyReviewed && treeState === '' ? baseCommit : null,
    distTag: descriptor.distTag,
    provenance: descriptor.provenance,
    neutralDryRun: true,
    candidates,
  };
  assertReleaseCandidateEvidence(evidence, descriptor);
  if (current) {
    if (process.env.GITHUB_ACTIONS === 'true') {
      assert.equal(process.env.GITHUB_REF, 'refs/heads/main');
      assert.equal(
        evidence.sourceCommit,
        process.env.GITHUB_SHA,
        'Expected clean protected source',
      );
    }
    writeFileSync(
      join(output, 'SHA256SUMS'),
      descriptor.packages
        .map(({ sha256, file }) => sha256 + '  ' + file + '\n')
        .join(''),
    );
  }
  writeFileSync(
    join(output, 'candidates.json'),
    `${JSON.stringify(evidence, null, 2)}\n`,
  );

  console.log(`Prepared dry-run candidates in ${output}`);
  console.log(
    'Verified neutral basename-relative dry runs for all candidates.',
  );
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
