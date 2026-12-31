// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { gzipSync } from 'node:zlib';

const require = createRequire(resolve('package.json'));
const { build, version } = createRequire(require.resolve('@angular/build'))(
  'esbuild',
);
// Historical releases predate the full-form validation split. All other
// dependency and size checks still apply to an explicit baseline.
const baseline = process.argv[2] === '--baseline';
if (baseline)
  assert.ok(process.argv[3], 'Supply the extracted baseline directory');
const folder = resolve(process.argv[baseline ? 3 : 2] ?? 'packages');
const aliases = {};
for (const role of ['core', 'angular']) {
  const dir = join(folder, role);
  const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  for (const [suffix, entry] of Object.entries(manifest.exports)) {
    aliases[manifest.name + suffix.slice(1)] = resolve(dir, entry.import);
  }
}
const core = '@rabassoft/schema-engine';
const fields =
  'SchemaItemDirective,provideSchemaControls,SchemaControlOutlet,SCHEMA_CONTROL,SchemaPresentationEntryOutletComponent';
console.log(
  'esbuild',
  version,
  'ESM minified ES2022, external Angular/RxJS/tslib, bytes + gzip -9',
);
const options = {
  alias: aliases,
  external: ['@angular/*', 'rxjs', 'rxjs/*', 'tslib'],
  treeShaking: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  bundle: true,
  metafile: true,
  write: false,
};
for (const [mode, source, api, entry] of [
  ['full', core, 'compileFormDefinition', core + '-angular'],
  [
    'item-dynamic',
    core + '/compiler',
    'compileFormDefinition',
    core + '-angular/item',
  ],
  [
    'item-loaded',
    core + '/runtime',
    'loadFormDefinition',
    core + '-angular/item',
  ],
]) {
  const result = await build({
    stdin: {
      contents: `export {${api}} from "${source}";export {${fields}} from "${entry}";`,
      resolveDir: folder,
    },
    ...options,
  });
  const out = result.outputFiles[0].contents;
  const bytes = gzipSync(out, { level: 9 }).length;
  console.log(mode, out.length, bytes);
  const inputs = Object.entries(
    Object.values(result.metafile.outputs)[0].inputs,
  )
    .filter(([, m]) => m.bytesInOutput)
    .map(([name]) => name.replaceAll('\\', '/'));
  checkEditor(mode, inputs, bytes);
}

function checkEditor(mode, inputs, bytes) {
  if (mode !== 'full')
    for (const name of inputs)
      assert.doesNotMatch(
        name,
        /\/(wizard|full-form-binding|collection-views|native\/(provider|structured-controls|structured-node|number-codec|[^/]*-renderer))\.js$/,
      );
  if (mode !== 'full' && mode !== 'item-dynamic') {
    for (const name of inputs) assert.doesNotMatch(name, /\/compiler\.js$/);
    assert.ok(bytes <= 85000, 'Loaded selected editor exceeds the gzip budget');
  }
}

// A second page can turn a root re-export into a shared compiler chunk.
// Count a cold visit to one page, including each static import only once.
for (const [mode, controls, loader = 'runtime'] of [
  ['split-minimal', 'SchemaItemDirective,provideSchemaControls'],
  ['split-selected', fields],
  ['selection', fields, 'selection'],
  ['selection-changes', fields, 'selection'],
  [
    'selection-basic',
    fields.replace('provideSchemaControls', 'provideSchemaItemControls'),
    'selection',
  ],
]) {
  // An explicit comparison directory may contain a release before M60.
  // Always require the new export for the workspace build.
  if (
    mode === 'selection-changes' &&
    process.argv[2] &&
    !readFileSync(aliases[core + '/selection'], 'utf8').includes(
      'getFormChanges',
    )
  )
    continue;
  const pages = {
    full: `export {compileFormDefinition} from "${core}"; export {SchemaFormDirective,provideSchemaControls} from "${core}-angular";`,
    selected: `export {loadFormDefinition${mode === 'selection-changes' ? ',getFormChanges' : ''}} from "${core}/${loader}"; export {${controls}} from "${core}-angular/item";`,
  };
  if (loader === 'selection')
    pages.full += `export {applyFormOperation} from "${core}";`;
  const { metafile, outputFiles } = await build({
    ...options,
    splitting: true,
    absWorkingDir: folder,
    outdir: 'out',
    entryPoints: Object.keys(pages).map((page) => ({
      in: 'page:' + page,
      out: page,
    })),
    plugins: [
      {
        name: 'pages',
        setup(builder) {
          builder.onResolve({ filter: /^page:/ }, ({ path }) => ({
            namespace: 'page',
            path: path.slice(5),
          }));
          builder.onLoad({ filter: /.*/, namespace: 'page' }, ({ path }) => ({
            contents: pages[path],
            resolveDir: folder,
          }));
        },
      },
    ],
  });
  for (const page of Object.keys(pages)) {
    const entry = Object.keys(metafile.outputs).find(
      (key) => metafile.outputs[key].entryPoint === 'page:' + page,
    );
    assert.ok(entry, 'Missing entry for ' + page);
    const reachable = new Set([entry]);
    const inputs = new Set();
    let gzip = 0,
      bytes = 0;
    for (const key of reachable) {
      const chunk = metafile.outputs[key];
      for (const item of chunk.imports)
        if (!item.external && item.kind !== 'dynamic-import')
          reachable.add(item.path);
      for (const [name, part] of Object.entries(chunk.inputs))
        if (part.bytesInOutput) inputs.add(name.replaceAll('\\', '/'));
      const file = outputFiles.find(
        (output) => resolve(folder, key) === output.path,
      );
      if (!baseline && page === 'selected' && loader === 'selection') {
        assert.ok(
          !/getLineageValidationSnapshot|retryAsyncValidation|requestSetChildItemValue|getNodeSnapshot/.test(
            file.text,
          ),
          'The selected editor must not retain full-form actions',
        );
      }
      bytes += file.contents.length;
      gzip += gzipSync(file.contents, { level: 9 }).length;
    }
    const compiler = [...inputs].some((name) => name.endsWith('/compiler.js'));
    if (page === 'full')
      assert.ok(compiler, 'Full entry must exercise the compiler');
    else {
      console.log(mode, bytes, gzip, 'compiler', compiler);
      checkEditor(mode, inputs, gzip);
      assert.equal(
        [...inputs].some((name) => name.endsWith('/internal/form-changes.js')),
        mode === 'selection-changes',
        'Only the opt-in page may include the whole-document comparator',
      );
      if (loader === 'selection') {
        assert.ok(
          [...inputs].some((name) => name.endsWith('/selection-runtime.js')),
        );
        for (const name of inputs)
          assert.doesNotMatch(
            name,
            /\/(runtime|operations|full-form-text|collection-structure|child-collection-operation)\.js$/,
          );
        assert.ok(gzip <= 66500, 'Isolated selection exceeds its JS allowance');
      }
    }
  }
}
