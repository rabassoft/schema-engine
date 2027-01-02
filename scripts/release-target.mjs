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

// Later MIT pairs retain the M58 package surface and trust policy. Only
// explicitly reviewed identities can select archives. Never discover packages.
function reviewedMitPair(id, version, core, angular) {
  const exactCore = { '@rabassoft/schema-engine': version };
  return deepFreeze({
    ...M58_RELEASE_DESCRIPTOR,
    id,
    releaseDirectory: version,
    packages: [
      {
        ...M58_RELEASE_DESCRIPTOR.packages[0],
        version,
        file: `rabassoft-schema-engine-${version}.tgz`,
        ...core,
      },
      {
        ...M58_RELEASE_DESCRIPTOR.packages[1],
        version,
        file: `rabassoft-schema-engine-angular-${version}.tgz`,
        ...angular,
        schemaEnginePeers: exactCore,
        schemaEngineDevelopment: exactCore,
      },
    ],
  });
}

export const M59_RELEASE_DESCRIPTOR = reviewedMitPair(
  'm59',
  '0.6.0',
  {
    bytes: 603795,
    sha256: '16e2d5b70b6697ac7e9227a0afc8bde29ecc1d429be1147a9e938e8616b782a0',
    sha512:
      'dc6e631b2f3ad2edb4759a78995145b10b397f649e7a233db938fdd89516ac23438d592384bee84c51f623455564d670fc6722a937e2c825ed1067fa0fb34fcf',
  },
  {
    bytes: 243028,
    sha256: 'd2b04759ab03689afe785f5e4dd13d1816acdf6fac5dcb14b6f7f89fedfda790',
    sha512:
      'dad1efce335a200390a6d44d93d5d004dfc1d6f3659eb795db486f9e2f5014c2c997858a4b02558ea09b30ff675b01376a13e298eddb68293082266fdd0ff94c',
  },
);

export const M61_RELEASE_DESCRIPTOR = reviewedMitPair(
  'm61',
  '0.7.0',
  {
    bytes: 610306,
    sha256: '585c65ff11d961d6279abea8a05965ab7dddac53311cd59902d6443d4fea12f7',
    sha512:
      '10175eff4dc3525b026bc1e624e9e4b18458c97bdf826c927ff7d47e86715da90442243d7feea6bbff775fc93505b577a49bb9a8cbb03a16e242833bab22899d',
  },
  {
    bytes: 245941,
    sha256: '7754ca48798fe9505de0046cc322ab25b34490276b1b03c3d49d06d3e6e6a027',
    sha512:
      '00be873ca9e2231330fa63afd14b7f0cb4042ea2c2c86ed26f5e9d6a4b19ade381a8f3bb5a3a45c35d614b3333df93899af65670b64798fa301c9597a7ba0704',
  },
);

export const M62_RELEASE_DESCRIPTOR = reviewedMitPair(
  'm62',
  '0.8.0',
  {
    bytes: 617263,
    sha256: 'cb86b643b779e449980155a012c24f8d498dd16fe760731aef674e5dd1f3dd66',
    sha512:
      '35e7deab713736329bcdb8647179e596885bb7fb4da2dac9d87e7aeada46a852562af8178f291e31db2bf6bbe3aa8aa02103e81d05b301acd42c0e67d822cd02',
  },
  {
    bytes: 245986,
    sha256: '50d91f1c098dae5928d403c79e5aeb79396a60725cb03098e0e2a646fd63416e',
    sha512:
      '79ffb6f260e678f0632febd1e876970c221cde8690c236c82dfc8672c72b783035fe536987535416b6217731852ade42c5ec0a390d8ab61a8f690283e9acb143',
  },
);

export const M69_RELEASE_DESCRIPTOR = reviewedMitPair(
  'm69',
  '0.10.0',
  {
    bytes: 626443,
    sha256: 'f3b0909716cacd3c01e039a699c02a65455fec3fd4d8c041ec034fb1a39ce870',
    sha512:
      'eb39b2a1f8eaab24f0bf396903d8396abc3ba9b21c731a05381e58ba04ae560e02093e2e567890aa1a399a0fd829e5773939a2ee032e27565c3d583fb84dc539',
  },
  {
    bytes: 273230,
    sha256: '5e419c2bc7a39f1a95452247d99f60b31ba580941bb17a561c0db6d83307eb24',
    sha512:
      '3a799ae94e3b9eb2c033e219eb19ffb8f82bd5ebc262d4a1c04f3c1e79bff9b0ddbd91bc77af6ba11186d6e43fdd6e2222f2461f4568c186770c5724ea5ede81',
  },
);

export const M80_RELEASE_DESCRIPTOR = reviewedMitPair(
  'm80',
  '0.11.0',
  {
    bytes: 623346,
    sha256: 'f91aeb6df2acf29554272ecd2b5bd68fa20a260a57c24c4457d0428563711dd0',
    sha512:
      'e03f8efa40390921c9cad01ee8ec6d1a4eb91d8668d44719ff8502b039fc45398e8d96220c48a55ff75d60c9d839e68a43567abef38ea3e26cc36d55da1a813e',
  },
  {
    bytes: 288882,
    sha256: '223d6bf409b0088534d3e98ad3671f21ff8cb74c9d75338434831b087d36802a',
    sha512:
      '7879f812b0f893b1cb6c63fc6ff2265b98d8e46105077798b54e6d47599589cc6f38913975c06a0b48c6cca24ec72252b98e5b392d16ccb88013fb6b09cc99f8',
  },
);

export const M84_RELEASE_DESCRIPTOR = reviewedMitPair(
  'm84',
  '0.12.0',
  {
    bytes: 623440,
    sha256: '7a035e9432cf5dcbe4b912a0cdea38724db2bf54cefa69feda35f5bf8509784d',
    sha512:
      '108b1ea2f08d94efec3961aed846f1255b1be9629c24986ffb6417695989bea76912a832c9247d6296253f7ec8009a2c79a9b6de5c8b48d539755bd8ca3fefc0',
  },
  {
    bytes: 294387,
    sha256: '9828201bff0af862046da2283eabec5a9921a5eaed8e4c1f6e06780152c665c5',
    sha512:
      '77577f97958e35e84df621485ed0b9a77115798caae2a5340bb6348bc6005c68b797063b45ab08db34e9163f0338ade8a9b31f2d0b4dfaf8e56722b38e7da962',
  },
);

export const PATCH_0121_RELEASE_DESCRIPTOR = reviewedMitPair(
  'patch-0121',
  '0.12.1',
  {
    bytes: 623464,
    sha256: 'a20dc7ac2a45b93e5314f738e08caa59fefe1a7e10bb01647f51f29f14a878b3',
    sha512:
      '09cf82999065d2b92cddaedfc90da8eb517718fc618667ba5177223ddccbfae76d4a1f0c6b86e5460e18f905e5fd7f80c4ea99b4839380f5ba25275c9e1043e4',
  },
  {
    bytes: 295105,
    sha256: '899e303246815f7204d8a3c0a3c2655defa833021432634bb351aef127eeafc7',
    sha512:
      '2ff52eb93ab79dbebff567401684a73a95393f61807aaf3872b96564238e535a4ec7a40487e2cdc86f40c95427586170a7fc0379222dad348b97d21dc40dfc29',
  },
);

export const ACTIVE_RELEASE = PATCH_0121_RELEASE_DESCRIPTOR;

const reviewedPairs = deepFreeze({
  m58: M58_RELEASE_DESCRIPTOR,
  m59: M59_RELEASE_DESCRIPTOR,
  m61: M61_RELEASE_DESCRIPTOR,
  m62: M62_RELEASE_DESCRIPTOR,
  m69: M69_RELEASE_DESCRIPTOR,
  m80: M80_RELEASE_DESCRIPTOR,
  m84: M84_RELEASE_DESCRIPTOR,
  'patch-0121': PATCH_0121_RELEASE_DESCRIPTOR,
});

// Historical MIT evidence must keep its source and integrity checks even
// after another pair becomes the sole target of the protected workflow.
export function isReviewedPair(descriptor) {
  return Object.hasOwn(reviewedPairs, descriptor.id);
}

export const RELEASE_DESCRIPTORS = deepFreeze({
  ...reviewedPairs,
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
  if (isReviewedPair(descriptor)) {
    assert.deepEqual(descriptor, reviewedPairs[descriptor.id]);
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
    if (isReviewedPair(descriptor)) {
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
    assert.ok(isReviewedPair(descriptor));
    assert.equal(tagMode, 'next', 'Only next can be checked between approvals');
  }
  if (isReviewedPair(descriptor)) {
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
    'Pass exactly one reviewed --release identifier: ' +
      Object.keys(RELEASE_DESCRIPTORS).join(', '),
  );
  return descriptor;
}

export function loadCoordinatedReleaseTarget(args = process.argv.slice(2)) {
  const descriptor = loadReleaseDescriptor(args);
  if (isReviewedPair(descriptor)) {
    assert.equal(
      descriptor,
      ACTIVE_RELEASE,
      'Historical MIT pair is read-only',
    );
  }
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
