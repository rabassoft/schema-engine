import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  assertArtifactFiles,
  assertManifest,
  assertRootDeclarations,
  expectedArtifactFiles,
  rootOnlyExports,
} from './plan-040-artifact-checks.mjs';

const target = {
  name: '@example/package',
  version: '1.0.0',
  private: true,
  sourceFiles: ['index.ts', 'internal/child.ts'],
  sourceBuildExtra: [],
  rootExports: { values: ['run'], types: ['Child'] },
};
const manifest = {
  name: target.name,
  version: target.version,
  private: true,
  type: 'module',
  sideEffects: false,
  exports: rootOnlyExports,
};

test('requires exact source and emitted artifact inventory', () => {
  const files = expectedArtifactFiles(target);
  assert.doesNotThrow(() => assertArtifactFiles(files, target));
  assert.throws(
    () => assertArtifactFiles(files.slice(1), target),
    /inventory differs/u,
  );
  assert.throws(
    () =>
      assertArtifactFiles([...files, 'package/dist/internal/extra.js'], target),
    /inventory differs/u,
  );
  assert.throws(
    () => assertArtifactFiles([...files, files[0]], target),
    /duplicate archive member/u,
  );
});
test('requires exact named value and type root exports', () => {
  assert.doesNotThrow(() =>
    assertRootDeclarations(
      "export { run } from './index.js'; export type { Child } from './contracts.js';",
      target,
    ),
  );
  assert.throws(
    () => assertRootDeclarations("export * from './index.js';", target),
    /wildcard/u,
  );
  assert.throws(
    () => assertRootDeclarations('export declare const extra: string;', target),
    /direct root/u,
  );
  assert.throws(
    () =>
      assertRootDeclarations(
        "export { run, Child } from './index.js';",
        target,
      ),
    /root declaration exports differ/u,
  );
  assert.throws(
    () =>
      assertRootDeclarations(
        "export { run } from './index.js'; export type { Child, Extra } from './contracts.js';",
        target,
      ),
    /root declaration exports differ/u,
  );
});
test('rejects added deep package exports and unresolved workspace versions', () => {
  assert.doesNotThrow(() => assertManifest(manifest, target));
  assert.throws(
    () =>
      assertManifest(
        {
          ...manifest,
          exports: {
            ...rootOnlyExports,
            './internal': './dist/internal/child.js',
          },
        },
        target,
      ),
    /only its root/u,
  );
  assert.throws(
    () =>
      assertManifest(
        { ...manifest, dependencies: { dep: 'workspace:*' } },
        target,
      ),
    /unresolved workspace/u,
  );
});

test('requires every declared subpath and rejects remapping to unrelated code', () => {
  const extended = { ...target, subpaths: { './item': { entry: 'item' } } };
  const entry = {
    types: './dist/item.d.ts',
    import: './dist/item.js',
    default: './dist/item.js',
  };
  const withEntry = (value) => ({
    ...manifest,
    exports: { ...rootOnlyExports, './item': value },
  });
  assert.doesNotThrow(() => assertManifest(withEntry(entry), extended));
  assert.throws(() => assertManifest(manifest, extended));
  assert.throws(() =>
    assertManifest(
      withEntry({ ...entry, import: './dist/index.js' }),
      extended,
    ),
  );
});

test('pins executable names and packaged paths independently of exports', () => {
  const bin = { 'schema-engine': 'bin/schema-engine.mjs' };
  const cli = { ...target, bin };
  const files = expectedArtifactFiles(cli);
  assert.ok(files.includes('package/bin/schema-engine.mjs'));
  assert.throws(
    () => assertArtifactFiles(expectedArtifactFiles(target), cli),
    /inventory differs/,
  );
  assert.doesNotThrow(() => assertManifest({ ...manifest, bin }, cli));
  assert.throws(() => assertManifest(manifest, cli), /executable inventory/);
  assert.throws(
    () => assertManifest({ ...manifest, bin }, target),
    /executable inventory/,
  );
});
