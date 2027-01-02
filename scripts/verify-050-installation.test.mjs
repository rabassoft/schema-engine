// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath, URL } from 'node:url';

const check = fileURLToPath(
  new URL('./verify-050-installation.mjs', import.meta.url),
);
const core = '@rabassoft/schema-engine';
const angular = core + '-angular';

function fixture(t, expected = '0.5.0') {
  const cwd = mkdtempSync(join(tmpdir(), 'schema-engine-consumer-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  writeFileSync(join(cwd, 'package.json'), '{}');
  function install(name, parent = cwd, version = expected) {
    const dir = join(parent, 'node_modules', name);
    const entries =
      name === core ? ['', 'compiler', 'runtime', 'selection'] : ['', 'item'];
    const manifest = { name, version, exports: {} };
    mkdirSync(join(dir, 'dist'), { recursive: true });
    for (const entry of entries) {
      const file = './dist/' + (entry || 'index');
      manifest.exports[entry ? './' + entry : '.'] = {
        types: file + '.d.ts',
        import: file + '.js',
        default: file + '.js',
      };
      for (const ext of ['.js', '.d.ts'])
        writeFileSync(join(dir, file + ext), '');
    }
    if (name === core) {
      manifest.bin = { 'schema-engine': 'bin/schema-engine.mjs' };
      mkdirSync(join(dir, 'bin'), { recursive: true });
      writeFileSync(join(dir, manifest.bin['schema-engine']), '');
    } else {
      manifest.peerDependencies = { [core]: expected };
    }
    writeFileSync(join(dir, 'package.json'), JSON.stringify(manifest));
    return dir;
  }
  const run = (...args) =>
    spawnSync(process.execPath, [check, ...args], { cwd, encoding: 'utf8' });
  return { install, run, engine: install(core), adapter: install(angular) };
}

test('accepts one complete shared 0.5.0 installation', (t) => {
  const { run } = fixture(t);
  const result = run();
  assert.equal(result.status, 0, result.stderr);
});

for (const version of ['0.5.0-rc.13', '0.5.0']) {
  test('rejects a separate adapter core at ' + version, (t) => {
    const { install, run, adapter } = fixture(t);
    install(core, adapter, version);
    const result = run();
    assert.equal(result.status, 1);
    assert.match(
      result.stderr,
      version === '0.5.0' ? /different core instances/ : /found 0\.5\.0-rc\.13/,
    );
  });
}

for (const missing of [
  'bin/schema-engine.mjs',
  'dist/compiler.js',
  'dist/selection.d.ts',
]) {
  test('rejects an incomplete installation missing ' + missing, (t) => {
    const { run, engine } = fixture(t);
    rmSync(join(engine, missing));
    const result = run();
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(missing), result.stderr);
  });
}

const versions = [
  '0.6.0',
  '0.7.0',
  '0.8.0',
  '0.10.0',
  '0.11.0',
  '0.12.0',
  '0.12.1',
];
for (const target of versions) {
  test('requires explicit selection of the shared ' + target + ' pair', (t) => {
    const { run, install, adapter } = fixture(t, target);
    const flag = '--version=' + target;
    assert.equal(run().status, 1);
    assert.equal(run(flag).status, 0);
    assert.equal(run(flag, flag).status, 1);
    assert.equal(run(flag + '-rc.2').status, 1);
    for (const other of versions) {
      if (other !== target) assert.equal(run('--version=' + other).status, 1);
    }
    for (const version of [target + '-rc.2', '0.5.0', ...versions]) {
      install(core, adapter, version);
      assert.equal(run(flag).status, 1);
    }
  });

  test(
    'rejects a shared 0.5.0 installation for the ' + target + ' check',
    (t) => {
      assert.equal(fixture(t).run('--version=' + target).status, 1);
    },
  );
}
