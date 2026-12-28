import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  assertArtifactFiles,
  assertManifest,
  assertRootDeclarations,
} from './plan-040-artifact-checks.mjs';
import {
  listTarball,
  packAngularCandidate,
  packCoreCandidate,
  packReactCandidate,
  readTarballJson,
  readTarballText,
  workspaceRoot,
} from './release-candidate-utils.mjs';

const inventory = JSON.parse(
  readFileSync(
    join(workspaceRoot, 'scripts/plan-040-artifact-inventory.json'),
    'utf8',
  ),
);
assert.equal(inventory.schemaVersion, 1);
const requiredChildTypes = [
  'ChildCollectionPolicy',
  'ChildCollectionAddress',
  'ChildItemAddress',
  'ChildNodeAddress',
  'ArrayNodeTemplate',
  'SetChildItemValueOperation',
  'RemoveChildItemValueOperation',
  'InsertChildItemOperation',
  'RemoveChildItemOperation',
  'MoveChildItemOperation',
  'ChildArrayRuntimeSnapshot',
  'ChildItemRuntimeSnapshot',
  'ChildCollectionNodeTextResolutionContext',
  'ChildCollectionTextResolutionContext',
  'LineageScopeTarget',
  'LineageFormScope',
];
for (const name of requiredChildTypes)
  assert.ok(
    inventory.packages.core.rootExports.types.includes(name),
    `PLAN-040 core type missing from snapshot: ${name}`,
  );
for (const file of [
  'internal/child-collection-operation.ts',
  'internal/capture-definition.ts',
  'internal/definition-view.ts',
])
  assert.ok(
    inventory.packages.core.sourceFiles.includes(file),
    `PLAN-040 internal source missing from snapshot: ${file}`,
  );
assert.equal(inventory.packages.react.rootExports.values.length, 4);
assert.equal(inventory.packages.react.rootExports.types.length, 12);

const temporaryRoot = mkdtempSync(
  join(tmpdir(), 'schema-engine-plan-040-artifacts-'),
);
const sourceHeader =
  '// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft\n// SPDX-License-Identifier: AGPL-3.0-only\n';
const licenseSha256 = {
  core: '0d96a4ff68ad6d4b6f1f30f713b18d5184912ba8dd389f86aa7710db079abcb0',
  angular: '0d96a4ff68ad6d4b6f1f30f713b18d5184912ba8dd389f86aa7710db079abcb0',
  react: '680421305a150e6dc6ab34f742a4a44bbbce881a1020943e2165581372d63a5a',
};
try {
  const tarballs = {
    core: packCoreCandidate(temporaryRoot),
    angular: packAngularCandidate(temporaryRoot),
    react: packReactCandidate(temporaryRoot),
  };
  const consumer = join(temporaryRoot, 'consumer');
  const scope = join(consumer, 'node_modules', '@rabassoft');
  mkdirSync(scope, { recursive: true });
  for (const role of ['core', 'angular', 'react']) {
    const target = inventory.packages[role];
    const tarball = tarballs[role];
    const members = listTarball(tarball);
    assertArtifactFiles(members, target);
    const manifest = readTarballJson(tarball, 'package/package.json');
    assertManifest(manifest, target);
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
    for (const file of target.sourceFiles)
      assert.ok(
        readTarballText(tarball, `package/src/${file}`).startsWith(
          sourceHeader,
        ),
        `${target.name}: source header ${file}`,
      );
    assert.equal(
      createHash('sha256')
        .update(readTarballText(tarball, 'package/LICENSE'))
        .digest('hex'),
      licenseSha256[role],
      `${target.name}: license differs`,
    );
    const harness = readTarballJson(
      tarball,
      'package/source-build/package.json',
    );
    assert.equal(harness.private, true);
    assert.equal(harness.packageManager, 'pnpm@10.28.2');
    const extraction = join(temporaryRoot, `unpacked-${role}`);
    mkdirSync(extraction);
    execFileSync('tar', ['-xzf', tarball, '-C', extraction]);
    if (role === 'core') {
      const command = join(
        extraction,
        'package',
        manifest.bin['schema-engine'],
      );
      assert.ok(
        readFileSync(command, 'utf8').startsWith(
          '#!/usr/bin/env node\n' + sourceHeader,
        ),
      );
      writeFileSync(
        join(consumer, 'input.json'),
        JSON.stringify({
          schema: {
            $schema: 'https://json-schema.org/draft/2020-12/schema',
            type: 'object',
            properties: { title: { type: 'string' } },
          },
        }),
      );
      for (const mode of ['--out', '--check']) {
        execFileSync(
          process.execPath,
          [command, 'compile', 'input.json', mode, 'output.json'],
          { cwd: consumer },
        );
      }
    }
    symlinkSync(
      join(extraction, 'package'),
      join(scope, target.name.slice('@rabassoft/'.length)),
      'dir',
    );
  }
  const require = createRequire(join(consumer, 'probe.cjs'));
  for (const target of Object.values(inventory.packages)) {
    assert.match(
      require.resolve(target.name),
      /[/\\]dist[/\\]index\.js$/u,
      `${target.name}: root is not resolvable`,
    );
    for (const [suffix, { entry }] of Object.entries(target.subpaths ?? {})) {
      assert.ok(
        require
          .resolve(target.name + suffix.slice(1))
          .endsWith(join('dist', entry + '.js')),
      );
    }
    for (const subpath of [
      'dist/index.js',
      'bin/schema-engine.mjs',
      'src/index.ts',
      'internal/private',
      'source-build/package.json',
    ]) {
      assert.throws(
        () => require.resolve(`${target.name}/${subpath}`),
        { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' },
        `${target.name}/${subpath}: deep import must be rejected`,
      );
    }
  }
  console.log(
    'Verified exact PLAN-040 packed inventories, named root and subpath exports and deep-import rejection for core, Angular and React.',
  );
} finally {
  rmSync(temporaryRoot, { recursive: true, force: true });
}
