import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { workspaceRoot } from './release-candidate-utils.mjs';

const VERSION_PATTERN = /^0\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u;
const ANGULAR_22_VERSION_PATTERN = /^22\.(\d+)\.(\d+)$/u;

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const member of Object.values(value)) deepFreeze(member);
    Object.freeze(value);
  }
  return value;
}

export const M19_RELEASE_DESCRIPTOR = deepFreeze({
  id: 'm19',
  releaseDirectory: '0.3.0',
  distTag: 'next',
  provenance: false,
  consumerModes: ['candidate', 'exact', 'next', 'latest', 'unqualified'],
  consumerTuples: {
    lower: { angular: '22.0.6', aria: '22.0.5', cdk: '22.0.5' },
    latest: { angular: '22.0.7', aria: '22.0.5', cdk: '22.0.5' },
  },
  packages: [
    {
      role: 'core',
      name: '@rabassoft/schema-engine',
      workspacePath: 'packages/core',
      version: '0.3.0',
      file: 'rabassoft-schema-engine-0.3.0.tgz',
      schemaEnginePeers: {},
      schemaEngineDevelopment: {},
    },
    {
      role: 'angular',
      name: '@rabassoft/schema-engine-angular',
      workspacePath: 'packages/angular',
      version: '0.3.0',
      file: 'rabassoft-schema-engine-angular-0.3.0.tgz',
      schemaEnginePeers: { '@rabassoft/schema-engine': '^0.3.0' },
      schemaEngineDevelopment: { '@rabassoft/schema-engine': '0.3.0' },
    },
    {
      role: 'angularAria',
      name: '@rabassoft/schema-engine-angular-aria',
      workspacePath: 'packages/angular-aria',
      version: '0.1.0',
      file: 'rabassoft-schema-engine-angular-aria-0.1.0.tgz',
      schemaEnginePeers: {
        '@rabassoft/schema-engine-angular': '^0.3.0',
      },
      schemaEngineDevelopment: {
        '@rabassoft/schema-engine-angular': '0.3.0',
      },
    },
  ],
});

export const M21_RELEASE_DESCRIPTOR = deepFreeze({
  id: 'm21',
  releaseDirectory: '0.4.0',
  distTag: 'next',
  provenance: false,
  consumerModes: ['candidate', 'exact', 'next', 'latest', 'unqualified'],
  consumerTuples: {
    lower: { angular: '22.0.6', aria: '22.0.5', cdk: '22.0.5' },
    latest: { angular: '22.0.7', aria: '22.0.5', cdk: '22.0.5' },
  },
  latestOrder: ['angularAria', 'angular', 'core'],
  packages: [
    {
      role: 'core',
      name: '@rabassoft/schema-engine',
      workspacePath: 'packages/core',
      version: '0.4.0',
      file: 'rabassoft-schema-engine-0.4.0.tgz',
      schemaEnginePeers: {},
      schemaEngineDevelopment: {},
    },
    {
      role: 'angular',
      name: '@rabassoft/schema-engine-angular',
      workspacePath: 'packages/angular',
      version: '0.4.0',
      file: 'rabassoft-schema-engine-angular-0.4.0.tgz',
      schemaEnginePeers: { '@rabassoft/schema-engine': '^0.4.0' },
      schemaEngineDevelopment: { '@rabassoft/schema-engine': '0.4.0' },
    },
    {
      role: 'angularAria',
      name: '@rabassoft/schema-engine-angular-aria',
      workspacePath: 'packages/angular-aria',
      version: '0.2.0',
      file: 'rabassoft-schema-engine-angular-aria-0.2.0.tgz',
      schemaEnginePeers: {
        '@rabassoft/schema-engine-angular': '^0.4.0',
      },
      schemaEngineDevelopment: {
        '@rabassoft/schema-engine-angular': '0.4.0',
      },
    },
  ],
});

export const M23_RELEASE_DESCRIPTOR = deepFreeze({
  id: 'm23',
  releaseDirectory: '0.4.1',
  distTag: 'next',
  provenance: true,
  npmVersion: '11.18.0',
  consumerModes: ['candidate', 'exact', 'next', 'latest', 'unqualified'],
  consumerTuples: {
    lower: { angular: '22.0.6', aria: '22.0.5', cdk: '22.0.5' },
    latest: { angular: '22.0.7', aria: '22.0.5', cdk: '22.0.5' },
  },
  stageOrder: ['core', 'angular', 'angularAria'],
  approvalOrder: ['core', 'angular', 'angularAria'],
  latestOrder: ['angularAria', 'angular', 'core'],
  trustedPublishing: {
    enabled: true,
    provider: 'github-actions',
    owner: 'rabassoft',
    repository: 'schema-engine',
    workflow: 'npm-publish.yml',
    environment: 'npm-publish',
    allowedActions: ['stage-publish'],
  },
  packages: [
    {
      role: 'core',
      name: '@rabassoft/schema-engine',
      workspacePath: 'packages/core',
      version: '0.4.1',
      file: 'rabassoft-schema-engine-0.4.1.tgz',
      schemaEnginePeers: {},
      schemaEngineSourcePeers: {},
      schemaEngineDevelopment: {},
      runtimeDependencies: {},
      frameworkPeers: {},
      frameworkDevelopment: {},
      exports: {
        '.': {
          types: './dist/index.d.ts',
          import: './dist/index.js',
          default: './dist/index.js',
        },
      },
      sideEffects: false,
    },
    {
      role: 'angular',
      name: '@rabassoft/schema-engine-angular',
      workspacePath: 'packages/angular',
      version: '0.4.1',
      file: 'rabassoft-schema-engine-angular-0.4.1.tgz',
      schemaEnginePeers: { '@rabassoft/schema-engine': '^0.4.0' },
      schemaEngineSourcePeers: {
        '@rabassoft/schema-engine': 'workspace:^0.4.0',
      },
      schemaEngineDevelopment: { '@rabassoft/schema-engine': '0.4.1' },
      runtimeDependencies: { tslib: '^2.8.1' },
      frameworkPeers: {
        '@angular/core': '>=22.0.6 <23.0.0',
        '@angular/forms': '>=22.0.6 <23.0.0',
      },
      frameworkDevelopment: {},
      exports: {
        '.': {
          types: './dist/index.d.ts',
          import: './dist/index.js',
          default: './dist/index.js',
        },
      },
      sideEffects: false,
    },
    {
      role: 'angularAria',
      name: '@rabassoft/schema-engine-angular-aria',
      workspacePath: 'packages/angular-aria',
      version: '0.2.1',
      file: 'rabassoft-schema-engine-angular-aria-0.2.1.tgz',
      schemaEnginePeers: {
        '@rabassoft/schema-engine-angular': '^0.4.0',
      },
      schemaEngineSourcePeers: {
        '@rabassoft/schema-engine-angular': 'workspace:^0.4.0',
      },
      schemaEngineDevelopment: {
        '@rabassoft/schema-engine-angular': '0.4.1',
      },
      runtimeDependencies: { tslib: '^2.8.1' },
      frameworkPeers: {
        '@angular/aria': '>=22.0.5 <23.0.0',
        '@angular/cdk': '>=22.0.5 <23.0.0',
        '@angular/core': '>=22.0.6 <23.0.0',
      },
      frameworkDevelopment: {
        '@angular/aria': '22.0.5',
        '@angular/cdk': '22.0.5',
      },
      exports: {
        '.': {
          types: './dist/index.d.ts',
          import: './dist/index.js',
          default: './dist/index.js',
        },
        './styles.css': './styles.css',
      },
      sideEffects: ['./styles.css'],
    },
  ],
});

// Exact archive identities are selected in review, never learned during staging.
export const M58_RELEASE_DESCRIPTOR = deepFreeze({
  id: 'm58',
  releaseDirectory: '0.5.0',
  distTag: 'next',
  provenance: true,
  npmVersion: '11.18.0',
  consumerModes: ['candidate', 'exact', 'next', 'latest', 'unqualified'],
  stageOrder: ['core', 'angular'],
  approvalOrder: ['core', 'angular'],
  latestOrder: ['angular', 'core'],
  trustedPublishing: M23_RELEASE_DESCRIPTOR.trustedPublishing,
  packages: [
    {
      role: 'core',
      name: '@rabassoft/schema-engine',
      workspacePath: 'packages/core',
      version: '0.5.0',
      file: 'rabassoft-schema-engine-0.5.0.tgz',
      bytes: 597212,
      sha256:
        '7f58083bae1510b4e3ce7c70eb24a3b95548408ec1e27480cd26d40393eb0c90',
      sha512:
        '55e18b12816f3556a9d5d687ebf1a990e35de13e2a4957223b4f1805c2815c395f0b47ebb2b9a1dd5a2695ed72cdb2200dc8399b5594b1bda717a7996ef4922e',
      schemaEnginePeers: {},
      schemaEngineSourcePeers: {},
      schemaEngineDevelopment: {},
      runtimeDependencies: {},
      frameworkPeers: {},
      frameworkDevelopment: {},
      exports: {
        '.': {
          types: './dist/index.d.ts',
          import: './dist/index.js',
          default: './dist/index.js',
        },
        './compiler': {
          types: './dist/compiler-entry.d.ts',
          import: './dist/compiler-entry.js',
          default: './dist/compiler-entry.js',
        },
        './runtime': {
          types: './dist/runtime-entry.d.ts',
          import: './dist/runtime-entry.js',
          default: './dist/runtime-entry.js',
        },
        './selection': {
          types: './dist/selection-entry.d.ts',
          import: './dist/selection-entry.js',
          default: './dist/selection-entry.js',
        },
      },
      sideEffects: false,
    },
    {
      role: 'angular',
      name: '@rabassoft/schema-engine-angular',
      workspacePath: 'packages/angular',
      version: '0.5.0',
      file: 'rabassoft-schema-engine-angular-0.5.0.tgz',
      bytes: 240134,
      sha256:
        'f54751fac91a67098c70a31e1b74347139b08cf00a25c08955777027bb83013e',
      sha512:
        'dad4c889ea56a7fe9bd0f1440369b52b1b37073ddfb104388455f266076593d5511cd3068c0fa31ecaf41d99457e4714c8e48e583d4a04b2765ab6146a939807',
      schemaEnginePeers: {
        '@rabassoft/schema-engine': '0.5.0',
      },
      schemaEngineSourcePeers: {
        '@rabassoft/schema-engine': 'workspace:*',
      },
      schemaEngineDevelopment: {
        '@rabassoft/schema-engine': '0.5.0',
      },
      runtimeDependencies: {
        tslib: '^2.8.1',
      },
      frameworkPeers: {
        '@angular/common': '>=22.0.6 <23.0.0',
        '@angular/core': '>=22.0.6 <23.0.0',
        '@angular/forms': '>=22.0.6 <23.0.0',
      },
      frameworkDevelopment: {},
      exports: {
        '.': {
          types: './dist/index.d.ts',
          import: './dist/index.js',
          default: './dist/index.js',
        },
        './item': {
          types: './dist/item.d.ts',
          import: './dist/item.js',
          default: './dist/item.js',
        },
      },
      sideEffects: false,
    },
  ],
});

export const ACTIVE_RELEASE = M58_RELEASE_DESCRIPTOR;

export const RELEASE_DESCRIPTORS = deepFreeze({
  m58: M58_RELEASE_DESCRIPTOR,
  m19: M19_RELEASE_DESCRIPTOR,
  m21: M21_RELEASE_DESCRIPTOR,
  m23: M23_RELEASE_DESCRIPTOR,
});

export function argumentValue(args, name) {
  const flag = '--' + name;
  const matches = args.filter(
    (arg) => arg === flag || arg.startsWith(flag + '='),
  );
  assert.ok(matches.length <= 1, 'Duplicate option ' + flag);
  if (!matches.length) return undefined;
  const value = matches[0].slice(flag.length + 1);
  assert.ok(value, 'Missing value for ' + flag);
  return value;
}

export function assertCoordinatedReleaseVersion(expected, core, angular) {
  assert.match(
    expected ?? '',
    VERSION_PATTERN,
    'Invalid expected release version',
  );
  assert.equal(
    core,
    expected,
    `Core version ${core} does not match ${expected}`,
  );
  assert.equal(
    angular,
    expected,
    `Angular version ${angular} does not match ${expected}`,
  );
  return Object.freeze({
    version: expected,
    corePeer: `^${expected}`,
    coreDevelopment: expected,
  });
}

export function assertM19ReleaseDescriptor(descriptor, manifests = undefined) {
  assert.deepEqual(
    descriptor,
    M19_RELEASE_DESCRIPTOR,
    'M19 release descriptor does not match the accepted contract',
  );

  const roles = descriptor.packages.map(({ role }) => role);
  const names = descriptor.packages.map(({ name }) => name);
  const files = descriptor.packages.map(({ file }) => file);
  assert.equal(new Set(roles).size, roles.length, 'Duplicate release role');
  assert.equal(new Set(names).size, names.length, 'Duplicate package name');
  assert.equal(new Set(files).size, files.length, 'Duplicate candidate file');

  if (manifests !== undefined) {
    assert.deepEqual(
      Object.keys(manifests),
      roles,
      'Release manifests do not match publication order',
    );
    for (const packageTarget of descriptor.packages) {
      const manifest = manifests[packageTarget.role];
      assert.ok(manifest, `Missing ${packageTarget.role} manifest`);
      assert.equal(manifest.name, packageTarget.name);
      assert.equal(manifest.version, packageTarget.version);
      assert.equal(manifest.publishConfig?.access, 'public');
      assert.equal(manifest.publishConfig?.tag, descriptor.distTag);
      assert.equal(manifest.publishConfig?.provenance, descriptor.provenance);
    }
  }

  return descriptor;
}

export function assertM21ReleaseDescriptor(descriptor, manifests = undefined) {
  assert.deepEqual(
    descriptor,
    M21_RELEASE_DESCRIPTOR,
    'M21 release descriptor does not match the accepted contract',
  );

  const roles = descriptor.packages.map(({ role }) => role);
  const names = descriptor.packages.map(({ name }) => name);
  const files = descriptor.packages.map(({ file }) => file);
  assert.deepEqual(roles, ['core', 'angular', 'angularAria']);
  assert.deepEqual(descriptor.latestOrder, ['angularAria', 'angular', 'core']);
  assert.equal(new Set(roles).size, roles.length, 'Duplicate release role');
  assert.equal(new Set(names).size, names.length, 'Duplicate package name');
  assert.equal(new Set(files).size, files.length, 'Duplicate candidate file');

  if (manifests !== undefined) {
    assert.deepEqual(
      Object.keys(manifests),
      roles,
      'Release manifests do not match publication order',
    );
    for (const packageTarget of descriptor.packages) {
      const manifest = manifests[packageTarget.role];
      assert.ok(manifest, `Missing ${packageTarget.role} manifest`);
      assert.equal(manifest.name, packageTarget.name);
      assert.equal(manifest.version, packageTarget.version);
      assert.equal(manifest.publishConfig?.access, 'public');
      assert.equal(manifest.publishConfig?.tag, descriptor.distTag);
      assert.equal(manifest.publishConfig?.provenance, descriptor.provenance);
      const expectedPeerNames = Object.keys(packageTarget.schemaEnginePeers);
      const actualPeerNames = Object.keys(
        manifest.peerDependencies ?? {},
      ).filter((name) => name.startsWith('@rabassoft/schema-engine'));
      assert.deepEqual(actualPeerNames, expectedPeerNames);
      for (const name of expectedPeerNames) {
        assert.equal(
          manifest.peerDependencies?.[name],
          'workspace:^',
          `${packageTarget.role} must retain a workspace:^ source peer`,
        );
      }
      const expectedDevelopmentNames = Object.keys(
        packageTarget.schemaEngineDevelopment,
      );
      const actualDevelopmentNames = Object.keys(
        manifest.devDependencies ?? {},
      ).filter((name) => name.startsWith('@rabassoft/schema-engine'));
      assert.deepEqual(actualDevelopmentNames, expectedDevelopmentNames);
      for (const name of expectedDevelopmentNames) {
        assert.equal(
          manifest.devDependencies?.[name],
          'workspace:*',
          `${packageTarget.role} must retain a workspace:* development link`,
        );
      }
    }
  }

  return descriptor;
}

export function assertM23ReleaseDescriptor(descriptor, manifests = undefined) {
  assert.deepEqual(
    descriptor,
    M23_RELEASE_DESCRIPTOR,
    'M23 release descriptor does not match the accepted contract',
  );

  const roles = descriptor.packages.map(({ role }) => role);
  const names = descriptor.packages.map(({ name }) => name);
  const files = descriptor.packages.map(({ file }) => file);
  assert.deepEqual(roles, ['core', 'angular', 'angularAria']);
  assert.deepEqual(descriptor.stageOrder, roles);
  assert.deepEqual(descriptor.approvalOrder, roles);
  assert.deepEqual(descriptor.latestOrder, ['angularAria', 'angular', 'core']);
  assert.equal(new Set(names).size, names.length, 'Duplicate package name');
  assert.equal(new Set(files).size, files.length, 'Duplicate candidate file');

  return assertTrustedManifests(descriptor, manifests);
}

function assertTrustedManifests(descriptor, manifests) {
  const roles = descriptor.packages.map(({ role }) => role);
  if (manifests !== undefined) {
    assert.deepEqual(
      Object.keys(manifests),
      roles,
      'Release manifests do not match publication order',
    );
    for (const packageTarget of descriptor.packages) {
      const manifest = manifests[packageTarget.role];
      assert.ok(manifest, `Missing ${packageTarget.role} manifest`);
      assert.equal(manifest.name, packageTarget.name);
      assert.equal(manifest.version, packageTarget.version);
      assert.equal(manifest.publishConfig?.access, 'public');
      assert.equal(manifest.publishConfig?.tag, descriptor.distTag);
      assert.notEqual(manifest.publishConfig?.provenance, false);
      assert.deepEqual(manifest.repository, {
        type: 'git',
        url: 'git+https://github.com/rabassoft/schema-engine.git',
        directory: packageTarget.workspacePath,
      });
      assert.deepEqual(
        manifest.dependencies ?? {},
        packageTarget.runtimeDependencies,
      );
      assert.deepEqual(manifest.exports, packageTarget.exports);
      assert.deepEqual(manifest.sideEffects, packageTarget.sideEffects);

      const expectedPeerNames = Object.keys(packageTarget.schemaEnginePeers);
      const peerDependencies = manifest.peerDependencies ?? {};
      const actualPeerNames = Object.keys(peerDependencies).filter((name) =>
        name.startsWith('@rabassoft/schema-engine'),
      );
      assert.deepEqual(actualPeerNames, expectedPeerNames);
      assert.deepEqual(
        Object.fromEntries(
          Object.entries(peerDependencies).filter(
            ([name]) => !name.startsWith('@rabassoft/schema-engine'),
          ),
        ),
        packageTarget.frameworkPeers,
      );
      for (const name of expectedPeerNames) {
        assert.equal(
          manifest.peerDependencies?.[name],
          packageTarget.schemaEngineSourcePeers[name],
          `${packageTarget.role} must preserve its explicit source peer floor`,
        );
      }

      const expectedDevelopmentNames = Object.keys(
        packageTarget.schemaEngineDevelopment,
      );
      const devDependencies = manifest.devDependencies ?? {};
      const actualDevelopmentNames = Object.keys(devDependencies).filter(
        (name) => name.startsWith('@rabassoft/schema-engine'),
      );
      assert.deepEqual(actualDevelopmentNames, expectedDevelopmentNames);
      assert.deepEqual(
        Object.fromEntries(
          Object.entries(devDependencies).filter(
            ([name]) => !name.startsWith('@rabassoft/schema-engine'),
          ),
        ),
        packageTarget.frameworkDevelopment,
      );
      for (const name of expectedDevelopmentNames) {
        assert.equal(
          manifest.devDependencies?.[name],
          'workspace:*',
          `${packageTarget.role} must retain a workspace:* development link`,
        );
      }
    }
  }

  return descriptor;
}

export function assertPairManifest(target, manifest, packed) {
  assert.equal(manifest.license, 'MIT');
  assert.equal(manifest.private, undefined);
  assert.deepEqual(manifest.publishConfig, { access: 'public', tag: 'next' });
  assert.deepEqual(
    manifest.bin,
    target.role === 'core'
      ? { 'schema-engine': 'bin/schema-engine.mjs' }
      : undefined,
  );
  assert.deepEqual(manifest.peerDependencies ?? {}, {
    ...target.frameworkPeers,
    ...(packed ? target.schemaEnginePeers : target.schemaEngineSourcePeers),
  });
  assert.deepEqual(
    manifest.devDependencies ?? {},
    packed ? target.schemaEngineDevelopment : target.schemaEngineSourcePeers,
  );
  if (packed) assert.doesNotMatch(JSON.stringify(manifest), /workspace:/u);
}

export function assertReleaseDescriptor(descriptor, manifests = undefined) {
  if (descriptor.id === M58_RELEASE_DESCRIPTOR.id) {
    assert.deepEqual(descriptor, M58_RELEASE_DESCRIPTOR);
    assertTrustedManifests(descriptor, manifests);
    if (manifests)
      for (const target of descriptor.packages)
        assertPairManifest(target, manifests[target.role], false);
    return descriptor;
  }
  if (descriptor.id === M19_RELEASE_DESCRIPTOR.id) {
    return assertM19ReleaseDescriptor(descriptor, manifests);
  }
  if (descriptor.id === M21_RELEASE_DESCRIPTOR.id) {
    return assertM21ReleaseDescriptor(descriptor, manifests);
  }
  if (descriptor.id === M23_RELEASE_DESCRIPTOR.id) {
    return assertM23ReleaseDescriptor(descriptor, manifests);
  }
  assert.fail(`Unsupported release descriptor ${descriptor.id}`);
}

export function assertM19CandidateEvidence(evidence, descriptor) {
  return assertReleaseCandidateEvidence(evidence, descriptor);
}

export function assertReleaseCandidateEvidence(evidence, descriptor) {
  assertReleaseDescriptor(descriptor);
  assert.deepEqual(Object.keys(evidence), [
    'release',
    'releaseDirectory',
    'node',
    'npm',
    'pnpm',
    'baseCommit',
    'sourceCommit',
    'distTag',
    'provenance',
    'neutralDryRun',
    'candidates',
  ]);
  assert.equal(evidence.release, descriptor.id);
  assert.equal(evidence.releaseDirectory, descriptor.releaseDirectory);
  assert.equal(evidence.distTag, descriptor.distTag);
  assert.equal(evidence.provenance, descriptor.provenance);
  assert.equal(evidence.neutralDryRun, true);
  assert.match(evidence.node, /^22\.\d+\.\d+$/u);
  if (descriptor.npmVersion === undefined) {
    assert.match(evidence.npm, /^10\.\d+\.\d+$/u);
  } else {
    assert.equal(evidence.npm, descriptor.npmVersion);
  }
  assert.equal(evidence.pnpm, '10.28.2');
  assert.match(evidence.baseCommit, /^[0-9a-f]{40}$/u);
  assert.ok(
    evidence.sourceCommit === null ||
      evidence.sourceCommit === evidence.baseCommit,
    'Source commit must be null or the exact base commit',
  );
  assert.deepEqual(
    evidence.candidates.map(({ role, name, version, file }) => ({
      role,
      name,
      version,
      file,
    })),
    descriptor.packages.map(({ role, name, version, file }) => ({
      role,
      name,
      version,
      file,
    })),
    `Candidate evidence does not match the ${descriptor.id} descriptor`,
  );
  for (const candidate of evidence.candidates) {
    assert.deepEqual(Object.keys(candidate), [
      'role',
      'name',
      'version',
      'file',
      'bytes',
      'sha512',
      'integrity',
    ]);
    if (descriptor.id === M58_RELEASE_DESCRIPTOR.id) {
      const target = descriptor.packages.find(
        ({ role }) => role === candidate.role,
      );
      assert.equal(evidence.node, '22.23.1');
      assert.equal(candidate.bytes, target.bytes);
      assert.equal(candidate.sha512, target.sha512);
      assert.equal(
        candidate.integrity,
        'sha512-' + Buffer.from(target.sha512, 'hex').toString('base64'),
      );
    }
    assert.ok(Number.isSafeInteger(candidate.bytes) && candidate.bytes > 0);
    assert.match(candidate.sha512, /^[0-9a-f]{128}$/u);
    assert.match(candidate.integrity, /^sha512-[A-Za-z0-9+/]+={0,2}$/u);
  }
  return evidence;
}

export function assertReviewedSource(evidence, args) {
  const sha = argumentValue(args, 'source-commit');
  assert.match(sha ?? '', /^[0-9a-f]{40}$/u, 'Pass the reviewed main commit');
  assert.equal(
    evidence.sourceCommit,
    sha,
    'Use evidence from the reviewed clean source',
  );
}

// A partial check only applies between the two independent npm approvals.
// It still requires complete evidence for the approved pair.
export function liveCandidates(descriptor, evidence, args, tagMode) {
  assertReleaseCandidateEvidence(evidence, descriptor);
  const selection = args.filter(
    (arg) => arg === '--core-only' || arg.startsWith('--core-only='),
  );
  const partial = selection.length > 0;
  if (partial) {
    assert.deepEqual(
      selection,
      ['--core-only'],
      'Expected a single --core-only flag',
    );
    assert.equal(descriptor, ACTIVE_RELEASE);
    assert.equal(tagMode, 'next', 'Only next can be checked between approvals');
  }
  if (descriptor === ACTIVE_RELEASE) {
    assertReviewedSource(evidence, args);
    assert.deepEqual(descriptor.stageOrder, ['core', 'angular']);
  }
  return partial ? evidence.candidates.slice(0, 1) : evidence.candidates;
}

export function m19PackageSpecifier(
  descriptor,
  role,
  mode,
  candidateFiles = undefined,
) {
  assertM19ReleaseDescriptor(descriptor);
  return releasePackageSpecifier(descriptor, role, mode, candidateFiles);
}

export function releasePackageSpecifier(
  descriptor,
  role,
  mode,
  candidateFiles = undefined,
) {
  assertReleaseDescriptor(descriptor);
  assert.ok(
    descriptor.consumerModes.includes(mode),
    `Unsupported ${descriptor.id} mode`,
  );
  const packageTarget = descriptor.packages.find(
    (candidate) => candidate.role === role,
  );
  assert.ok(packageTarget, `Unknown release role ${role}`);
  if (mode === 'candidate') {
    const candidate = candidateFiles?.[role];
    assert.ok(candidate, `Missing ${role} candidate file`);
    return `file:${candidate}`;
  }
  if (mode === 'exact') return packageTarget.version;
  if (mode === 'unqualified') return '*';
  return mode;
}

export function releaseConsumerUsesWorkspaceManifests(descriptor, mode) {
  assertReleaseDescriptor(descriptor);
  assert.ok(
    descriptor.consumerModes.includes(mode),
    `Unsupported ${descriptor.id} mode`,
  );
  return mode === 'candidate';
}

export function releaseCandidateDryRunArgs(
  descriptor,
  packageSpecifier,
  neutral = false,
) {
  assertReleaseDescriptor(descriptor);
  assert.ok(packageSpecifier, 'Candidate package specifier is required');
  return [
    ...(descriptor.trustedPublishing?.enabled
      ? ['stage', 'publish']
      : ['publish']),
    neutral ? `./${packageSpecifier}` : packageSpecifier,
    '--dry-run',
    '--access',
    'public',
    '--tag',
    descriptor.distTag,
    ...(descriptor.trustedPublishing?.enabled
      ? []
      : [`--provenance=${descriptor.provenance}`]),
  ];
}

export function m23StagePublishArgs(descriptor, packageTarget) {
  assertM23ReleaseDescriptor(descriptor);
  return stagePublishArgs(descriptor, packageTarget);
}

export function stagePublishArgs(descriptor, packageTarget) {
  assertReleaseDescriptor(descriptor);
  assert.deepEqual(descriptor.trustedPublishing?.allowedActions, [
    'stage-publish',
  ]);
  assert.ok(
    descriptor.packages.includes(packageTarget),
    'Unknown ' + descriptor.id.toUpperCase() + ' package target',
  );
  return [
    'stage',
    'publish',
    `.release/${descriptor.releaseDirectory}/${packageTarget.file}`,
    '--access',
    'public',
    '--tag',
    descriptor.distTag,
  ];
}

export function m23ReadOnlyEvidenceCommands(
  descriptor,
  packageTarget,
  stageId,
) {
  assertM23ReleaseDescriptor(descriptor);
  assert.ok(
    descriptor.packages.includes(packageTarget),
    'Unknown M23 package target',
  );
  assert.match(stageId, /^[A-Za-z0-9_-]+$/u, 'Unsafe npm stage identifier');
  const exact = `${packageTarget.name}@${packageTarget.version}`;
  return Object.freeze({
    stageList: ['npm', 'stage', 'list', packageTarget.name, '--json'],
    stageView: ['npm', 'stage', 'view', stageId, '--json'],
    stageDownload: ['npm', 'stage', 'download', stageId],
    registryMetadata: ['npm', 'view', exact, '--json'],
    provenance: ['npm', 'audit', 'signatures'],
  });
}

export function m19FrozenConsumerTuple(descriptor, mode, tupleSource) {
  assertM19ReleaseDescriptor(descriptor);
  return releaseFrozenConsumerTuple(descriptor, mode, tupleSource);
}

export function releaseFrozenConsumerTuple(descriptor, mode, tupleSource) {
  assertReleaseDescriptor(descriptor);
  assert.ok(['lower', 'latest'].includes(mode), 'Unsupported consumer tuple');
  assert.ok(
    ['frozen', 'registry'].includes(tupleSource),
    'Pass exactly --tuple-source=frozen or --tuple-source=registry',
  );
  if (mode === 'lower') {
    assert.equal(
      tupleSource,
      'frozen',
      'The lower consumer tuple is always frozen',
    );
  }
  return tupleSource === 'frozen' ? descriptor.consumerTuples[mode] : undefined;
}

export function highestCommonAngular22Version(manifests, minimum) {
  const parsedMinimum = ANGULAR_22_VERSION_PATTERN.exec(minimum);
  assert.ok(parsedMinimum, 'Invalid minimum Angular 22 version');
  const minimumTuple = [Number(parsedMinimum[1]), Number(parsedMinimum[2])];
  const entries = Object.entries(manifests);
  assert.ok(entries.length > 0, 'Angular package metadata is required');

  const candidates = Object.keys(entries[0][1].versions ?? {})
    .flatMap((version) => {
      const parsed = ANGULAR_22_VERSION_PATTERN.exec(version);
      return parsed
        ? [{ version, tuple: [Number(parsed[1]), Number(parsed[2])] }]
        : [];
    })
    .filter(
      ({ tuple }) =>
        tuple[0] > minimumTuple[0] ||
        (tuple[0] === minimumTuple[0] && tuple[1] >= minimumTuple[1]),
    )
    .sort(
      (left, right) =>
        right.tuple[0] - left.tuple[0] || right.tuple[1] - left.tuple[1],
    );

  const selected = candidates.find(({ version }) =>
    entries.every(([, manifest]) => {
      const candidate = manifest.versions?.[version];
      return candidate !== undefined && candidate.deprecated === undefined;
    }),
  );
  assert.ok(selected, 'No coherent non-deprecated Angular 22 tuple');
  return selected.version;
}

export function loadM19ReleaseTarget(args = process.argv.slice(2)) {
  assert.equal(
    argumentValue(args, 'release'),
    M19_RELEASE_DESCRIPTOR.id,
    'Pass exactly --release=m19',
  );
  const manifests = Object.fromEntries(
    M19_RELEASE_DESCRIPTOR.packages.map(({ role, workspacePath }) => [
      role,
      JSON.parse(
        readFileSync(
          join(workspaceRoot, workspacePath, 'package.json'),
          'utf8',
        ),
      ),
    ]),
  );
  assertM19ReleaseDescriptor(M19_RELEASE_DESCRIPTOR, manifests);
  return Object.freeze({
    descriptor: M19_RELEASE_DESCRIPTOR,
    manifests: Object.freeze(manifests),
  });
}

export function loadReleaseDescriptor(args = process.argv.slice(2)) {
  const release = argumentValue(args, 'release');
  const descriptor =
    Object.hasOwn(RELEASE_DESCRIPTORS, release) && RELEASE_DESCRIPTORS[release];
  assert.ok(
    descriptor,
    'Pass exactly --release=m19, --release=m21, --release=m23 or --release=m58',
  );
  return descriptor;
}

export function loadCoordinatedReleaseTarget(args = process.argv.slice(2)) {
  const descriptor = loadReleaseDescriptor(args);
  const manifests = Object.fromEntries(
    descriptor.packages.map(({ role, workspacePath }) => [
      role,
      JSON.parse(
        readFileSync(
          join(workspaceRoot, workspacePath, 'package.json'),
          'utf8',
        ),
      ),
    ]),
  );
  assertReleaseDescriptor(descriptor, manifests);
  return Object.freeze({
    descriptor,
    manifests: Object.freeze(manifests),
  });
}

export function loadReleaseTarget(args = process.argv.slice(2)) {
  const expected = argumentValue(args, 'release-version');
  assert.ok(expected, 'Missing --release-version=<0.y.z>');
  const core = JSON.parse(
    readFileSync(join(workspaceRoot, 'packages/core/package.json'), 'utf8'),
  );
  const angular = JSON.parse(
    readFileSync(join(workspaceRoot, 'packages/angular/package.json'), 'utf8'),
  );
  return Object.freeze({
    ...assertCoordinatedReleaseVersion(expected, core.version, angular.version),
    coreManifest: core,
    angularManifest: angular,
  });
}
