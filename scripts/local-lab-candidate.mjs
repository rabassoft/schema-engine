import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join } from 'node:path';
import {
  assertArtifactFiles,
  assertManifest,
  assertRootDeclarations,
} from './plan-040-artifact-checks.mjs';
import {
  listTarball,
  normalizeTarballGzip,
  readTarballJson,
  readTarballText,
  runPnpm,
  workspaceRoot,
} from './release-candidate-utils.mjs';

const { version, sha256 } = JSON.parse(
  readFileSync(join(workspaceRoot, 'scripts/local-lab-candidate.json'), 'utf8'),
);
const roles = ['core', 'angular'];
const coreName = '@rabassoft/schema-engine';
const previousCore = '0.4.1';
const angularVersion = '22.0.6';
const inventory = JSON.parse(
  readFileSync(
    join(workspaceRoot, 'scripts/plan-040-artifact-inventory.json'),
    'utf8',
  ),
).packages;
const releaseRoot = join(workspaceRoot, '.release');
const destination = join(releaseRoot, version);
const verifyOnly = process.argv[2] === '--verify-only';
assert.ok(
  process.argv.length === 2 || (verifyOnly && process.argv.length === 3),
);
mkdirSync(releaseRoot, { recursive: true });
const staging = mkdtempSync(join(releaseRoot, '.local-lab-'));
const assembled = join(staging, 'archives');

function archive(directory, role) {
  return join(
    directory,
    inventory[role].name.slice(1).replace('/', '-') + '-' + version + '.tgz',
  );
}

function pack(role) {
  const source = join(workspaceRoot, 'packages', role);
  const target = join(staging, role);
  mkdirSync(target);
  const manifest = JSON.parse(
    readFileSync(join(source, 'package.json'), 'utf8'),
  );
  for (const file of manifest.files) {
    cpSync(join(source, file), join(target, file), { recursive: true });
  }
  manifest.version = version;
  manifest.private = true;
  delete manifest.publishConfig;
  if (role === 'angular') {
    manifest.peerDependencies[coreName] = version;
    manifest.devDependencies[coreName] = version;
  }
  writeFileSync(
    join(target, 'package.json'),
    JSON.stringify(manifest, null, 2) + '\n',
  );
  const readme = join(target, 'README.md');
  const contents = readFileSync(readme, 'utf8');
  const titleEnd = contents.indexOf('\n');
  const note = `\n\n**Local candidate ${version}.** Install the core and Angular tarballs together with their exact local file paths. The release-status section below describes the public registry packages.\n`;
  writeFileSync(
    readme,
    contents.slice(0, titleEnd) + note + contents.slice(titleEnd),
  );
  runPnpm(['pack', '--pack-destination', assembled], { cwd: target });
  normalizeTarballGzip(archive(assembled, role));
}

function checkContents(directory) {
  const sums = [];
  for (const role of roles) {
    const tarball = archive(directory, role);
    const target = { ...inventory[role], version, private: true };
    const manifest = readTarballJson(tarball, 'package/package.json');
    assertManifest(manifest, target);
    assertArtifactFiles(listTarball(tarball), target);
    const license = readTarballText(tarball, 'package/LICENSE');
    assert.equal(
      createHash('sha256').update(license).digest('hex'),
      '0d96a4ff68ad6d4b6f1f30f713b18d5184912ba8dd389f86aa7710db079abcb0',
      target.name + ': LICENSE differs from the accepted package',
    );
    assert.equal(manifest.license, 'AGPL-3.0-only');
    assertRootDeclarations(
      readTarballText(tarball, 'package/dist/index.d.ts'),
      target,
    );
    for (const [suffix, entry] of Object.entries(target.subpaths ?? {})) {
      assertRootDeclarations(
        readTarballText(tarball, 'package/dist/' + entry.entry + '.d.ts'),
        { name: target.name + suffix.slice(1), rootExports: entry.rootExports },
      );
    }
    if (role === 'angular') {
      assert.equal(manifest.peerDependencies[coreName], version);
      assert.equal(manifest.devDependencies[coreName], version);
    }
    const hash = createHash('sha256')
      .update(readFileSync(tarball))
      .digest('hex');
    assert.equal(
      hash,
      sha256[role],
      target.name +
        ': bytes differ from the selected local candidate. Preserve this delivery and select a new version for changed bytes.',
    );
    sums.push(hash + '  ' + basename(tarball));
  }
  return sums.join('\n') + '\n';
}

function verifyConsumers(directory) {
  // The verifier runs pnpm from several temporary projects. Preserve the
  // workspace store even where pnpm would pick a different device-local store.
  const env = {
    ...process.env,
    npm_config_store_dir: dirname(runPnpm(['store', 'path']).trim()),
  };
  const archives = [
    '--core-tarball=' + archive(directory, 'core'),
    '--angular-tarball=' + archive(directory, 'angular'),
    '--offline',
  ];
  execFileSync(
    process.execPath,
    [join(workspaceRoot, 'scripts/verify-source-packages.mjs'), ...archives],
    { stdio: 'inherit', env },
  );
  execFileSync(
    process.execPath,
    [
      join(workspaceRoot, 'scripts/verify-clean-consumers.mjs'),
      ...archives,
      '--candidate-version=' + version,
      '--reject-core-version=' + previousCore,
      '--upper-angular=' + angularVersion,
    ],
    { stdio: 'inherit', env },
  );
}

function assertSameDelivery(sums) {
  try {
    assert.equal(readFileSync(join(destination, 'SHA256SUMS'), 'utf8'), sums);
    assert.equal(checkContents(destination), sums);
  } catch (cause) {
    throw new Error(
      `The existing delivery in ${destination} differs from the candidate or its checksum. Preserve it and select a new candidate version for changed bytes.`,
      { cause },
    );
  }
}

try {
  const directory = verifyOnly ? destination : assembled;
  if (!verifyOnly) {
    mkdirSync(assembled);
    for (const role of roles) pack(role);
  }
  const sums = checkContents(directory);
  if (!verifyOnly) writeFileSync(join(assembled, 'SHA256SUMS'), sums);
  if (existsSync(destination)) assertSameDelivery(sums);
  verifyConsumers(directory);
  if (!verifyOnly) {
    try {
      renameSync(assembled, destination);
    } catch (error) {
      // A concurrent generation may have installed the same version first.
      if (error.code !== 'ENOTEMPTY' && error.code !== 'EEXIST') throw error;
      assertSameDelivery(sums);
    }
  }
  console.log(destination + '\n' + sums.trimEnd());
} finally {
  rmSync(staging, { recursive: true, force: true });
}
