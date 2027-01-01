// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

// Angular production import model. Run from an Angular CLI workspace with
// an optional folder containing the two extracted packages (core, angular).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

import {
  staticFiles,
  moduleProfile,
} from './controlled-editing/route-profile.mjs';

const profile = process.argv.includes('--profile');
const folder = resolve(
  process.argv
    .slice(2)
    .find(
      (arg) =>
        arg !== '--profile' &&
        arg !== '--changes' &&
        arg !== '--inspect' &&
        arg !== '--navigate',
    ) ?? 'packages',
);
const modules = resolve('node_modules');
const core = '@rabassoft/schema-engine';
const angular = core + '-angular';
const dir = mkdtempSync(join(tmpdir(), 'selection-routes-'));
const readJSON = (file) => JSON.parse(readFileSync(file, 'utf8'));
const write = (file, data) =>
  writeFileSync(
    join(dir, file),
    typeof data === 'string' ? data : JSON.stringify(data),
  );
const fields =
  'SchemaItemDirective,SchemaControlOutlet,SCHEMA_CONTROL,SchemaPresentationEntryOutletComponent';
const changes = process.argv.includes('--changes');
const inspect = process.argv.includes('--inspect');
const navigate = process.argv.includes('--navigate');
const page = (loader, provider) =>
  `export {loadFormDefinition${navigate ? ',locateField' : ''}${changes ? ',getFormChanges' : ''}${inspect ? ',inspectFieldState,getUnrepresentedIssues' : ''}} from "${core}/${loader}";export {${fields},${provider}${navigate ? ',revealField' : ''}} from "${angular}/item";`;
const full = `export {applyFormOperation} from "${core}";export {compileFormDefinition} from "${core}/compiler";export {SchemaFormDirective,provideSchemaControls,SchemaPresentationPanelOutletComponent} from "${angular}";`;
function measure(routes, loader, provider, formsProvider) {
  const entries = {
    selected: page(loader, provider),
    forms: `export {compileFormDefinition} from "${core}/compiler";export {${fields},${formsProvider}} from "${angular}/item";`,
    alerts: full,
    signup: full,
    product: `export {applyFormOperation,compileFormDefinition} from "${core}";export {SchemaFormDirective,provideSchemaControls} from "${angular}";`,
  };
  const names = routes ? Object.keys(entries) : ['selected'];
  for (const name of names) write('src/' + name + '.js', entries[name]);
  write(
    'src/main.ts',
    `Object.assign(globalThis,{${names.map((name) => name + ':()=>import("./' + name + '.js")').join(',')}});`,
  );
  execFileSync(
    process.execPath,
    [join(modules, '@angular/cli/bin/ng.js'), 'build', '--progress=false'],
    { cwd: dir, stdio: ['ignore', 'pipe', 'inherit'] },
  );
  const path = ['browser-stats.json', 'stats.json']
    .map((name) => join(dir, 'dist', name))
    .find((name) => existsSync(name));
  assert.ok(path, 'Missing Angular build statistics');
  const { outputs } = readJSON(path);
  const byRoute = {};
  const total = new Set();
  const size = (files) =>
    [...files].reduce(
      (sum, f) =>
        sum +
        gzipSync(readFileSync(join(dir, 'dist/browser', f)), { level: 9 })
          .length,
      0,
    );
  const result = {
    changes,
    inspect,
    navigate,
    loader,
    provider,
    formsProvider: routes ? formsProvider : undefined,
  };
  for (const name of names) {
    const entry = Object.keys(outputs).find((key) =>
      outputs[key].entryPoint?.endsWith('/' + name + '.js'),
    );
    assert.ok(entry, 'Missing route ' + name);
    const files = staticFiles(outputs, entry);
    byRoute[name] = files;
    for (const file of files) total.add(file);
    const inputs = [...files]
      .flatMap((f) => Object.keys(outputs[f].inputs))
      .map((file) => file.replaceAll('\\', '/'));
    assert.equal(
      inputs.some((file) => file.endsWith('/schema-engine/dist/compiler.js')),
      name !== 'selected',
      'Unexpected compiler graph in ' + name,
    );
    if (name === 'selected') {
      assert.ok(
        inputs.some((file) => file.includes('@angular/forms/')),
        'Angular Forms missing',
      );
      if (loader === 'selection') {
        assert.ok(
          inputs.some((file) => file.endsWith('/selection-runtime.js')),
        );
        for (const file of inputs)
          assert.doesNotMatch(
            file,
            /\/(runtime|operations|full-form-text|collection-structure|child-collection-operation|full-form-binding|field-decision|collection-views|wizard)\.js$/,
          );
      }
    }
    result[name] = size(files);
  }
  if (profile) result.modules = moduleProfile(outputs, byRoute);
  console.log(JSON.stringify({ ...result, combined: size(total) }));
}
try {
  mkdirSync(join(dir, 'src'));
  mkdirSync(join(dir, 'node_modules/@rabassoft'), { recursive: true });
  for (const dep of ['@angular', 'typescript', 'rxjs', 'tslib'])
    symlinkSync(join(modules, dep), join(dir, 'node_modules', dep), 'junction');
  for (const role of ['core', 'angular']) {
    const pkg = join(folder, role);
    const dest = join(
      dir,
      'node_modules',
      readJSON(join(pkg, 'package.json')).name,
    );
    assert.equal(
      dest,
      join(dir, 'node_modules', role === 'core' ? core : angular),
    );
    mkdirSync(dest);
    for (const file of ['package.json', 'dist'])
      cpSync(join(pkg, file), join(dest, file), { recursive: true });
  }
  write('package.json', { private: true, type: 'module' });
  write('tsconfig.json', {
    compilerOptions: {
      moduleResolution: 'bundler',
      module: 'esnext',
      target: 'ES2022',
      skipLibCheck: true,
      types: [],
      noImplicitAny: false,
      experimentalDecorators: true,
    },
    files: ['src/main.ts'],
  });
  write('angular.json', {
    version: 1,
    cli: { analytics: false, cache: { enabled: false } },
    projects: {
      size: {
        projectType: 'application',
        root: '',
        sourceRoot: 'src',
        architect: {
          build: {
            builder: '@angular/build:application',
            options: {
              outputPath: 'dist',
              browser: 'src/main.ts',
              index: false,
              tsConfig: 'tsconfig.json',
              optimization: true,
              aot: true,
              sourceMap: false,
              statsJson: true,
              outputHashing: 'none',
              extractLicenses: false,
              externalDependencies: [
                '@angular/core',
                '@angular/common',
                '@angular/platform-browser',
                'rxjs',
                'tslib',
              ],
            },
          },
        },
      },
    },
  });
  const manifest = readJSON(join(folder, 'core/package.json'));
  console.log(
    'Angular',
    readJSON(join(modules, '@angular/core/package.json')).version,
    'core',
    manifest.version,
    'cold JS gzip -9, Angular Forms included, metadata and app excluded',
  );
  const regular = 'provideSchemaControls',
    basic = 'provideSchemaItemControls';
  for (const routes of [false, true]) {
    measure(routes, 'runtime', regular, regular);
    if (manifest.exports['./selection']) {
      measure(routes, 'selection', regular, regular);
      measure(routes, 'selection', basic, regular);
      if (routes) measure(true, 'selection', basic, basic);
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
