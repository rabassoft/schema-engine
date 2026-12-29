import assert from 'node:assert/strict';
import ts from 'typescript';

const suffixes = ['.js', '.js.map', '.d.ts', '.d.ts.map'];
export const rootOnlyExports = Object.freeze({
  '.': {
    types: './dist/index.d.ts',
    import: './dist/index.js',
    default: './dist/index.js',
  },
});

export function expectedArtifactFiles(target) {
  const sources = target.sourceFiles;
  assert.equal(
    new Set(sources).size,
    sources.length,
    `${target.name}: duplicate source inventory`,
  );
  return [
    'package/package.json',
    ...Object.values(target.bin ?? {}).map((file) => 'package/' + file),
    'package/README.md',
    'package/SOURCE.md',
    'package/LICENSE',
    'package/NOTICE.md',
    'package/source-build/package.json',
    'package/source-build/pnpm-lock.yaml',
    'package/source-build/tsconfig.json',
    ...target.sourceBuildExtra.map((file) => `package/source-build/${file}`),
    ...sources.map((file) => `package/src/${file}`),
    ...sources.flatMap((file) =>
      suffixes.map(
        (suffix) => `package/dist/${file.replace(/\.tsx?$/u, '')}${suffix}`,
      ),
    ),
  ].sort();
}

export function assertArtifactFiles(members, target) {
  const files = members.filter((member) => !member.endsWith('/')).sort();
  assert.equal(
    new Set(files).size,
    files.length,
    `${target.name}: duplicate archive member`,
  );
  assert.deepEqual(
    files,
    expectedArtifactFiles(target),
    `${target.name}: packed inventory differs from PLAN-040 snapshot`,
  );
}

export function parseRootDeclarations(text) {
  const file = ts.createSourceFile(
    'index.d.ts',
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  assert.equal(
    file.parseDiagnostics.length,
    0,
    'root declaration is invalid TypeScript',
  );
  const result = { values: [], types: [] };
  for (const statement of file.statements) {
    if (!ts.isExportDeclaration(statement)) {
      assert.equal(
        ts.isExportAssignment(statement),
        false,
        'default root exports require explicit inventory review',
      );
      if (ts.canHaveModifiers(statement)) {
        assert.ok(
          !(ts.getModifiers(statement) ?? []).some(
            (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
          ),
          'direct root declarations require explicit inventory review',
        );
      }
      continue;
    }
    assert.ok(
      statement.exportClause && ts.isNamedExports(statement.exportClause),
      'root wildcard/namespace exports are forbidden',
    );
    assert.ok(
      statement.moduleSpecifier &&
        ts.isStringLiteral(statement.moduleSpecifier) &&
        statement.moduleSpecifier.text.startsWith('./'),
      'root exports must use relative package modules',
    );
    for (const element of statement.exportClause.elements) {
      assert.equal(
        element.propertyName,
        undefined,
        'aliased root exports require explicit inventory review',
      );
      (statement.isTypeOnly || element.isTypeOnly
        ? result.types
        : result.values
      ).push(element.name.text);
    }
  }
  for (const names of Object.values(result)) {
    assert.equal(new Set(names).size, names.length, 'duplicate root export');
    names.sort();
  }
  return result;
}

export function assertRootDeclarations(text, target) {
  assert.deepEqual(
    parseRootDeclarations(text),
    target.rootExports,
    `${target.name}: root declaration exports differ from PLAN-040 snapshot`,
  );
}

export function supportedExports(target, root = rootOnlyExports) {
  const entries = { ...root };
  for (const [subpath, { entry }] of Object.entries(target.subpaths ?? {})) {
    entries[subpath] = {
      types: './dist/' + entry + '.d.ts',
      import: './dist/' + entry + '.js',
      default: './dist/' + entry + '.js',
    };
  }
  return entries;
}

export function assertManifest(manifest, target) {
  assert.equal(manifest.name, target.name);
  assert.equal(manifest.version, target.version);
  assert.equal(manifest.private === true, target.private);
  assert.equal(manifest.type, 'module');
  assert.equal(manifest.sideEffects, false);
  assert.deepEqual(
    manifest.bin,
    target.bin,
    target.name + ': executable inventory differs',
  );
  assert.deepEqual(
    manifest.exports,
    supportedExports(target),
    `${target.name}: only its root and approved subpaths may be exported`,
  );
  assert.equal(
    JSON.stringify(manifest).includes('workspace:'),
    false,
    `${target.name}: unresolved workspace dependency`,
  );
}
