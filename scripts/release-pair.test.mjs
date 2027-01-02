import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { reviewedArchives } from './reviewed-archives.mjs';
import test from 'node:test';
import { evaluateNpmPublishReadiness } from './npm-publish-readiness.mjs';
import {
  ACTIVE_RELEASE,
  argumentValue,
  assertPairManifest,
  assertReleaseCandidateEvidence,
  assertReleaseDescriptor,
  liveCandidates,
  loadCoordinatedReleaseTarget,
  loadReleaseDescriptor,
  releaseCandidateDryRunArgs,
  stagePublishArgs,
} from './release-target.mjs';

const descriptor = loadReleaseDescriptor(['--release=m84']);
const workspace = Object.fromEntries(
  descriptor.packages.map(({ role, workspacePath }) => [
    role,
    JSON.parse(readFileSync(workspacePath + '/package.json', 'utf8')),
  ]),
);
// Exercise the published contract separately while the new pair is local.
const manifests = Object.fromEntries(
  descriptor.packages.map(({ role, version }) => [
    role,
    { ...workspace[role], version },
  ]),
);

test('rejects the local 0.12.1 pair for publication through M84', () => {
  for (const manifest of Object.values(workspace))
    assert.equal(manifest.version, '0.12.1');
  assertReleaseDescriptor(descriptor, manifests);
  assert.throws(() => assertReleaseDescriptor(descriptor, workspace));
  assert.throws(() => loadCoordinatedReleaseTarget(['--release=m84']), {
    code: 'ERR_ASSERTION',
    actual: '0.12.1',
    expected: '0.12.0',
  });
});

const m80 = loadReleaseDescriptor(['--release=m80']);
const m69 = loadReleaseDescriptor(['--release=m69']);
const m62 = loadReleaseDescriptor(['--release=m62']);
const prior = loadReleaseDescriptor(['--release=m61']);
const previous = loadReleaseDescriptor(['--release=m59']);
const original = loadReleaseDescriptor(['--release=m58']);

test('selects only the M84 publication files from review 462', () => {
  assert.equal(descriptor.id, 'm84');
  assert.equal(descriptor.releaseDirectory, '0.12.0');
  const review = readFileSync('.ai-docs/reviews/462-final-012.md', 'utf8');
  for (const target of descriptor.packages) {
    assert.equal(target.version, '0.12.0');
    assert.equal(
      target.file,
      target.name.slice(1).replace('/', '-') + '-0.12.0.tgz',
    );
    const row = review.split('\n').find((line) => line.includes(target.file));
    assert.deepEqual(
      row
        ?.split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
      [
        target.file,
        target.bytes.toLocaleString('en-US'),
        '`' + target.sha256 + '`',
      ],
    );
  }
  assert.throws(() =>
    loadReleaseDescriptor(['--release=m84', '--release=m80']),
  );
});

test('the published M80 pair cannot authorize the M84 workflow', () => {
  const historical = makeEvidence(m80);
  historical.sourceCommit = historical.baseCommit;
  assertReleaseCandidateEvidence(historical, m80);
  assert.throws(() => assertReleaseCandidateEvidence(historical, descriptor));
  assert.throws(
    () => loadCoordinatedReleaseTarget(['--release=m80']),
    /Historical MIT pair is read-only/,
  );
});

test('retains the historical MIT contracts for verification only', () => {
  for (const [pair, version, path] of [
    [original, '0.5.0', '.ai-docs/reviews/402-integration-corrections.md'],
    [m80, '0.11.0', '.ai-docs/reviews/452-final-011.md'],
    [m69, '0.10.0', '.ai-docs/reviews/435-final-010.md'],
    [m62, '0.8.0', '.ai-docs/reviews/419-m62-final-pair.md'],
    [prior, '0.7.0', '.ai-docs/reviews/414-m61-release-rehearsal.md'],
    [previous, '0.6.0', '.ai-docs/reviews/406-m59-final-pair.md'],
  ]) {
    const review = readFileSync(path, 'utf8');
    assert.equal(pair.releaseDirectory, version);
    for (const target of pair.packages) {
      assert.equal(target.version, version);
      assert.ok(review.includes(target.sha256));
    }
    const historical = Object.fromEntries(
      pair.packages.map(({ role }) => [role, { ...manifests[role], version }]),
    );
    assertReleaseDescriptor(pair, historical);
    assert.throws(() => assertReleaseDescriptor(pair, manifests));
    assert.throws(() => assertReleaseDescriptor(descriptor, historical));
    assert.throws(
      () => loadCoordinatedReleaseTarget(['--release=' + pair.id]),
      /Historical MIT pair is read-only/,
    );
  }
});

test('the active target is exactly the MIT pair, with independent approvals', () => {
  assert.equal(descriptor, ACTIVE_RELEASE);
  assert.deepEqual(
    descriptor.packages.map((p) => p.name),
    ['@rabassoft/schema-engine', '@rabassoft/schema-engine-angular'],
  );
  assert.deepEqual(descriptor.stageOrder, ['core', 'angular']);
  assert.deepEqual(descriptor.approvalOrder, descriptor.stageOrder);
  assert.deepEqual(descriptor.latestOrder, ['angular', 'core']);
  assert.ok(Object.isFrozen(descriptor.packages[1]));
  for (const id of [
    'm19',
    'm21',
    'm23',
    'm58',
    'm59',
    'm61',
    'm62',
    'm69',
    'm80',
    'unknown',
    'constructor',
    '__proto__',
  ]) {
    assert.throws(() => loadCoordinatedReleaseTarget(['--release=' + id]));
  }
  assert.throws(() =>
    loadReleaseDescriptor(['--release=m58', '--release=m23']),
  );
  for (const mutate of [
    (d) => (d.packages[0].sha256 = '0'.repeat(64)),
    (d) => (d.packages[1].sha512 = '0'.repeat(128)),
    (d) => d.packages.reverse(),
    (d) => d.packages.pop(),
    (d) => d.packages.push(d.packages[0]),
    (d) => (d.distTag = 'latest'),
    (d) => (d.provenance = false),
    (d) => d.trustedPublishing.allowedActions.push('publish'),
  ]) {
    const copy = globalThis.structuredClone(descriptor);
    mutate(copy);
    assert.throws(() => assertReleaseDescriptor(copy));
  }
});

test('rejects a partial version upgrade in either direction', () => {
  for (const role of ['core', 'angular']) {
    const mixed = globalThis.structuredClone(manifests);
    mixed[role].version = m80.releaseDirectory;
    for (const pair of [descriptor, m80])
      assert.throws(() => assertReleaseDescriptor(pair, mixed));
  }
});

test('rejects source and packed manifest drift including a prerelease peer', () => {
  for (const mutate of [
    (x) => (x.core.license = 'AGPL-3.0-only'),
    (x) => (x.core.private = true),
    (x) => delete x.core.bin,
    (x) => (x.angular.publishConfig.tag = 'latest'),
    (x) => (x.core.publishConfig.provenance = false),
    (x) => delete x.core.exports['./selection'],
    (x) => delete x.angular.exports['./item'],
    (x) => (x.angular.repository.directory = 'packages/core'),
    (x) => (x.angular.peerDependencies[manifests.core.name] = 'workspace:^'),
  ]) {
    const copy = globalThis.structuredClone(manifests);
    mutate(copy);
    assert.throws(() => assertReleaseDescriptor(descriptor, copy));
  }
  const packed = globalThis.structuredClone(manifests.angular);
  for (const key of ['peerDependencies', 'devDependencies'])
    packed[key][manifests.core.name] = descriptor.releaseDirectory;
  assertPairManifest(descriptor.packages[1], packed, true);
  for (const version of [
    'workspace:*',
    '^0.12.0',
    '0.12.0-rc.1',
    '0.11.0',
    '0.10.0',
    '0.8.0',
    '0.7.0',
    '0.6.0',
    '0.5.0',
  ]) {
    packed.peerDependencies[manifests.core.name] = version;
    assert.throws(() =>
      assertPairManifest(descriptor.packages[1], packed, true),
    );
  }
});

test('preparation and the future protected step use stage only', () => {
  for (const target of descriptor.packages) {
    const args = stagePublishArgs(descriptor, target);
    assert.deepEqual(args, [
      'stage',
      'publish',
      '.release/0.12.0/' + target.file,
      '--access',
      'public',
      '--tag',
      'next',
    ]);
    assert.deepEqual(
      releaseCandidateDryRunArgs(descriptor, target.file, true),
      [
        'stage',
        'publish',
        './' + target.file,
        '--dry-run',
        '--access',
        'public',
        '--tag',
        'next',
      ],
    );
  }
  assert.throws(() => stagePublishArgs(descriptor, { file: 'other.tgz' }));
  const sha = 'a'.repeat(40);
  const input = {
    descriptor,
    manifests,
    sourceCommit: sha,
    githubSha: sha,
    githubRef: 'refs/heads/main',
  };
  assert.deepEqual(evaluateNpmPublishReadiness(input), []);
  for (const drift of [
    { githubRef: 'refs/heads/develop' },
    { githubSha: 'b'.repeat(40) },
    { environment: { NPM_TOKEN: 'fixture' } },
  ]) {
    assert.ok(evaluateNpmPublishReadiness({ ...input, ...drift }).length);
  }
});

function makeEvidence(pair = descriptor) {
  return {
    release: pair.id,
    releaseDirectory: pair.releaseDirectory,
    node: '22.23.1',
    npm: '11.18.0',
    pnpm: '10.28.2',
    baseCommit: 'a'.repeat(40),
    sourceCommit: null,
    distTag: 'next',
    provenance: true,
    neutralDryRun: true,
    candidates: pair.packages.map(
      ({ role, name, version, file, bytes, sha512 }) => ({
        role,
        name,
        version,
        file,
        bytes,
        sha512,
        integrity: 'sha512-' + Buffer.from(sha512, 'hex').toString('base64'),
      }),
    ),
  };
}
test('checks core alone between approvals without accepting incomplete or dirty evidence', () => {
  const evidence = makeEvidence();
  const args = ['--source-commit=' + evidence.baseCommit];
  const partial = [...args, '--core-only'];
  assert.throws(() => liveCandidates(descriptor, evidence, partial, 'next'));
  evidence.sourceCommit = evidence.baseCommit;
  assert.deepEqual(liveCandidates(descriptor, evidence, partial, 'next'), [
    evidence.candidates[0],
  ]);
  assert.deepEqual(
    liveCandidates(descriptor, evidence, args, 'both'),
    evidence.candidates,
  );
  assert.throws(() => liveCandidates(descriptor, evidence, partial, 'latest'));
  for (const flags of [
    ['--core-only', '--core-only'],
    ['--core-only=false'],
    ['--core-only', '--core-only=true'],
  ]) {
    assert.throws(() =>
      liveCandidates(descriptor, evidence, [...args, ...flags], 'next'),
    );
  }
  assert.throws(() =>
    liveCandidates(
      descriptor,
      evidence,
      ['--source-commit=' + 'b'.repeat(40)],
      'next',
    ),
  );
  evidence.candidates.pop();
  assert.throws(() => liveCandidates(descriptor, evidence, partial, 'next'));
});

test('rejects mixed release evidence even when the file is renamed', () => {
  for (const pair of [m62, m69, m80]) {
    const historical = makeEvidence(pair);
    for (const [
      index,
      { bytes, sha512, integrity },
    ] of historical.candidates.entries()) {
      const current = makeEvidence();
      Object.assign(current.candidates[index], { bytes, sha512, integrity });
      assert.throws(() => assertReleaseCandidateEvidence(current, descriptor));
    }
  }
});

test('requires the exact reviewed candidate bytes and npm integrity', () => {
  const evidence = makeEvidence();
  assertReleaseCandidateEvidence(evidence, descriptor);
  for (const mutate of [
    (e) => e.candidates[0].bytes++,
    (e) => (e.candidates[1].sha512 = '0'.repeat(128)),
    (e) => (e.candidates[0].integrity = e.candidates[1].integrity),
    (e) => e.candidates.reverse(),
    (e) => e.candidates.pop(),
    (e) => (e.sourceCommit = 'b'.repeat(40)),
    (e) => (e.neutralDryRun = false),
  ]) {
    const copy = globalThis.structuredClone(evidence);
    mutate(copy);
    assert.throws(() => assertReleaseCandidateEvidence(copy, descriptor));
  }
});

test('npm onboarding works outside the workspace', () => {
  for (const target of descriptor.packages) {
    const text = readFileSync(target.workspacePath + '/README.md', 'utf8');
    assert.doesNotMatch(text, /supplied archives|\.tgz|\]\(\.\.\//u);
    assert.ok(
      text.includes(
        'npm install --save-exact @rabassoft/schema-engine@0.12.1 @rabassoft/schema-engine-angular@0.12.1',
      ),
    );
    assert.doesNotMatch(
      text,
      /Local candidate|on develop|next private pair|private candidate|0\.1[012]\.\d+-rc\.|0\.1[12] prerelease|unavailable in the published 0\.11\.0/iu,
    );
    assert.ok(text.includes('producer 13'));
    assert.ok(text.includes('Aria pilot 0.2.1'));
  }
});

test('refuses repeated or empty values on shared evidence and selection paths', () => {
  for (const name of [
    'release',
    'source-commit',
    'tag-mode',
    'role',
    'evidence',
    'file',
  ]) {
    const flag = '--' + name;
    assert.throws(
      () => argumentValue([flag + '=first', flag + '=second'], name),
      /Duplicate option/,
    );
    assert.throws(() => argumentValue([flag], name), /Missing value/);
    assert.throws(() => argumentValue([flag + '='], name), /Missing value/);
  }
});

test('requires reviewed source and exact bytes for every reviewed MIT release', () => {
  for (const pair of [original, previous, prior, m62, m69, m80, descriptor]) {
    const evidence = makeEvidence(pair);
    const args = ['--source-commit=' + evidence.baseCommit];
    assert.throws(() => liveCandidates(pair, evidence, args, 'next'));
    evidence.sourceCommit = evidence.baseCommit;
    assert.throws(() => liveCandidates(pair, evidence, [], 'both'));
    assert.equal(liveCandidates(pair, evidence, args, 'both').length, 2);
    assert.deepEqual(
      liveCandidates(pair, evidence, [...args, '--core-only'], 'next'),
      [evidence.candidates[0]],
    );
    assert.throws(() =>
      assertReleaseCandidateEvidence(
        evidence,
        pair === previous ? descriptor : previous,
      ),
    );
    evidence.candidates[0].bytes++;
    assert.throws(() => assertReleaseCandidateEvidence(evidence, pair));
  }
});

test('local rehearsal input is explicit and unavailable to historical or Actions jobs', () => {
  const flag = '--reviewed-dir=local';
  assert.equal(
    reviewedArchives(descriptor, [], { GITHUB_ACTIONS: 'true' }),
    undefined,
  );
  assert.throws(
    () => reviewedArchives(descriptor, [flag], { GITHUB_ACTIONS: 'true' }),
    /local only/,
  );
  for (const pair of [original, previous, prior, m62, m69, m80]) {
    assert.throws(() => reviewedArchives(pair, [flag], {}), /active pair/);
  }
  assert.throws(
    () => reviewedArchives(descriptor, [flag, flag], {}),
    /Duplicate option/,
  );
  assert.throws(
    () => reviewedArchives(descriptor, ['--reviewed-dir='], {}),
    /Missing value/,
  );
});

test('rejects a same-size substitute before opening the tarball', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'reviewed-input-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const core = descriptor.packages[0];
  writeFileSync(join(dir, core.file), Buffer.alloc(core.bytes));
  assert.throws(
    () => reviewedArchives(descriptor, ['--reviewed-dir=' + dir], {}),
    { code: 'ERR_ASSERTION', expected: core.sha256 },
  );
});
