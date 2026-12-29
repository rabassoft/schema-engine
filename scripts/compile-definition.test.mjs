// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
  existsSync,
  symlinkSync,
  linkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { URL, fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const cli = fileURLToPath(
  new URL('../packages/core/bin/schema-engine.mjs', import.meta.url),
);
test('packaged CLI writes only verified definitions and detects drift without modifying the output', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'definition-check-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const file = join(folder, 'artifact.json'),
    source = join(folder, 'input.json');
  const run = (...args) =>
    spawnSync(process.execPath, [cli, 'compile', source, ...args], {
      cwd: folder,
      encoding: 'utf8',
    });
  const input = {
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: { title: { type: 'string' } },
    },
  };
  const save = (x) => writeFileSync(source, JSON.stringify(x));
  save(input);
  assert.notEqual(run('--check', file).status, 0);
  assert.equal(existsSync(file), false);
  assert.notEqual(run('--out', source).status, 0);
  const fresh = run('--out', file);
  assert.equal(fresh.status, 0, fresh.stderr);
  const text = readFileSync(file, 'utf8');
  assert.equal(run().stdout, text);
  assert.equal(run('--check', file).status, 0);
  save({
    schema: {
      ...input.schema,
      properties: { quantity: { type: 'integer', enum: [1, 2], minimun: 2 } },
    },
  });
  const opaque = run('--out', file);
  assert.notEqual(opaque.status, 0);
  assert.match(opaque.stderr, /UNKNOWN_SCHEMA_KEYWORD/);
  assert.equal(opaque.stdout, '');
  assert.equal(readFileSync(file, 'utf8'), text);
  save({ ...input, structuredValues: true });
  assert.equal(run('--check', file).status, 0);
  save({ ...input, extendedConditions: false });
  const stale = run('--check', file);
  assert.notEqual(stale.status, 0);
  assert.match(stale.stderr, /STALE_DEFINITION_ARTIFACT/);
  save({ schema: { type: 'object', properties: input.schema.properties } });
  assert.match(run('--out', file).stderr, /MISSING_SCHEMA_DIALECT/);
  save({ schema: null });
  assert.notEqual(run('--out', file).status, 0);
  assert.equal(readFileSync(file, 'utf8'), text);
  save(input);
  const changed = JSON.parse(text);
  changed.records.find((node) => node.kind === 'string').label = 'Edited';
  for (const bad of [JSON.stringify(changed), '{']) {
    writeFileSync(file, bad);
    assert.notEqual(run('--check', file).status, 0);
    assert.equal(readFileSync(file, 'utf8'), bad);
  }
  assert.equal(run('--out', file).status, 0);
  assert.equal(readFileSync(file, 'utf8'), text);
});

test('resolves external sources relative to input, preserves them and checks implicit order', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'schema engine cli-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const input = join(folder, 'request.json');
  const source = join(folder, 'form.json');
  const ui = join(folder, 'layout.json');
  const file = join(folder, 'out.json');
  const run = (...args) =>
    spawnSync(process.execPath, [cli, ...args], {
      cwd: tmpdir(),
      encoding: 'utf8',
    });
  const write = (x) => writeFileSync(input, JSON.stringify(x));
  const spec = { schemaFile: 'form.json', uiSchemaFile: 'layout.json' };
  const a = { type: 'string' },
    b = { type: 'number' };
  const original = JSON.stringify({
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    properties: { a, b },
  });
  writeFileSync(source, original);
  writeFileSync(ui, '{}');
  write(spec);
  const compiled = run('compile', input, '--out', file);
  assert.equal(compiled.status, 0, compiled.stderr);
  assert.equal(compiled.stdout, '');
  const before = readFileSync(file, 'utf8');
  assert.equal(JSON.parse(before).producerVersion, 12);
  write({
    schema: {
      type: 'object',
      $defs: { Address: { type: 'object', properties: { street: a } } },
      properties: {
        address: {
          $ref: '#/$defs/Address',
          dependentRequired: { street: ['zip'] },
        },
      },
    },
  });
  const blocked = run('compile', input, '--out', file);
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /INCOMPATIBLE_SCHEMA_COMPOSITION/);
  assert.match(blocked.stderr, /zip/);
  assert.equal(readFileSync(file, 'utf8'), before);
  write(spec);
  assert.equal(run('compile', input, '--check', file).status, 0);
  write({
    ...spec,
    schemaPolicy: 'external',
    structuredValues: true,
    extendedConditions: true,
  });
  assert.equal(run('compile', input, '--check', file).status, 0);
  write({ ...spec, schemaPolicy: 'strict' });
  assert.match(run('compile', input, '--check', file).stderr, /input-mismatch/);
  write({ ...spec, structuredValues: false });
  assert.notEqual(run('compile', input, '--out', file).status, 0);
  assert.equal(readFileSync(file, 'utf8'), before);
  write(spec);
  symlinkSync(input, join(folder, 'alias'));
  linkSync(ui, join(folder, 'link'));
  for (const name of [
    'request.json',
    'form.json',
    'layout.json',
    'alias',
    'link',
  ]) {
    assert.notEqual(
      run('compile', input, '--out', join(folder, name)).status,
      0,
    );
  }
  assert.equal(readFileSync(source, 'utf8'), original);
  writeFileSync(
    source,
    JSON.stringify({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: { b, a },
    }),
  );
  const drift = run('compile', input, '--check', file);
  assert.notEqual(drift.status, 0);
  assert.match(drift.stderr, /input-mismatch/);
  writeFileSync(source, original);
  writeFileSync(ui, JSON.stringify({ presentation: ['b', 'a'] }));
  assert.match(run('compile', input, '--check', file).stderr, /input-mismatch/);
  for (const args of [
    [],
    ['other', input],
    ['compile'],
    ['compile', input, '--unknown', file],
    ['compile', input, '--out', file, '--check', file],
  ]) {
    assert.notEqual(run(...args).status, 0);
  }
  for (const invalid of [
    { ...spec, schema: {} },
    { ...spec, uiSchema: {} },
    { ...spec, structuredValue: true },
    { ...spec, uiSchemaFile: 'missing.json' },
    null,
    [],
    { schema: JSON.parse(original), uiSchema: { unsupported: true } },
  ]) {
    write(invalid);
    const bad = run('compile', input, '--out', file);
    assert.notEqual(bad.status, 0, JSON.stringify(invalid));
    assert.equal(bad.stdout, '');
  }
  assert.equal(readFileSync(file, 'utf8'), before);
});

test('round-trips detached external schemas and editor rules with explicit warnings', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'external-editor-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const file = join(folder, 'artifact.json'),
    source = join(folder, 'input.json');
  writeFileSync(
    source,
    JSON.stringify({
      schema: {
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        type: 'object',
        properties: {
          type: { type: 'string' },
          choice: { type: ['string', 'number', 'boolean'] },
        },
      },
      uiSchema: {
        fields: { choice: { visibleWhen: { path: ['type'], filled: true } } },
      },
    }),
  );
  for (const mode of ['--out', '--check']) {
    const result = spawnSync(
      process.execPath,
      [cli, 'compile', source, mode, file],
      { encoding: 'utf8' },
    );
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stderr, /EXTERNAL_SCHEMA_VALIDATION/);
  }
});

test('CLI checks external allOf without losing diagnostics or overwriting good output', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'editor-rc3-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const file = join(folder, 'artifact.json');
  const source = join(folder, 'input.json');
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    properties: { title: { type: 'string' } },
    allOf: [
      {
        if: { properties: { title: { const: 'a' } } },
        then: { required: ['title'] },
      },
    ],
  };
  const run = (request, mode = '--out') => {
    writeFileSync(source, JSON.stringify(request));
    return spawnSync(process.execPath, [cli, 'compile', source, mode, file], {
      cwd: folder,
      encoding: 'utf8',
    });
  };
  const fresh = run({ schema });
  assert.equal(fresh.status, 0, fresh.stderr);
  assert.match(fresh.stderr, /EXTERNAL_SCHEMA_VALIDATION/);
  assert.equal(run({ schema }, '--check').status, 0);
  const before = readFileSync(file, 'utf8');
  const missing = run({
    schema,
    uiSchema: {
      fields: { title: { visibleWhen: { path: ['deleted'], equals: true } } },
    },
  });
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /unknown-source/);
  assert.match(missing.stderr, /visibleWhen/);
  assert.notEqual(run({ schema, schemaPolicy: 'strict' }).status, 0);
  schema.allOf[0].if.properties.title.minLenght = 2;
  const typo = run({ schema });
  assert.notEqual(typo.status, 0);
  assert.match(typo.stderr, /UNKNOWN_SCHEMA_KEYWORD/);
  const referenced = run({
    schema: {
      ...schema,
      $defs: {
        predicate: {
          type: 'object',
          properties: { title: { type: 'string', minLenght: 2 } },
        },
      },
      allOf: [{ ...schema.allOf[0], if: { $ref: '#/$defs/predicate' } }],
    },
  });
  assert.notEqual(referenced.status, 0);
  assert.match(referenced.stderr, /UNKNOWN_SCHEMA_KEYWORD/);
  assert.match(referenced.stderr, /predicate.*properties.*title.*minLenght/);
  assert.equal(readFileSync(file, 'utf8'), before);
});

test('CLI reports external paths and preserves output on broken local references and undeclared members', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'editor-rc5-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'definition.json'),
    input = join(dir, 'input.json');
  const run = (branch, mode = '--out') => {
    writeFileSync(
      input,
      JSON.stringify({
        schema: {
          $schema: 'https://json-schema.org/draft/2020-12/schema',
          type: 'object',
          properties: { country: { type: 'string' } },
          allOf: [branch],
        },
      }),
    );
    return spawnSync(process.execPath, [cli, 'compile', input, mode, file], {
      encoding: 'utf8',
    });
  };
  const valid = {
    description: 'country',
    if: true,
    then: { required: ['country'] },
  };
  assert.equal(run(valid).status, 0);
  assert.equal(run(valid, '--check').status, 0);
  const original = readFileSync(file, 'utf8');
  for (const mode of ['--out', '--check']) {
    for (const [branch, pattern] of [
      [
        { ...valid, if: { $ref: '#/$defs/No' } },
        /UNRESOLVED_SCHEMA_REFERENCE.*allOf.*if.*\$ref/,
      ],
      [
        { ...valid, then: { required: ['zip'] } },
        /INCOMPATIBLE_SCHEMA_COMPOSITION.*allOf.*then.*zip/,
      ],
    ]) {
      const result = run(branch, mode);
      assert.equal(result.status, 1);
      assert.match(result.stderr, pattern);
      assert.equal(readFileSync(file, 'utf8'), original);
    }
  }
});

test('CLI retains the map and refuses an unreachable dependency without replacing the file', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'editor-rc7-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'definition.json'),
    input = join(dir, 'input.json');
  const write = (dependentRequired) =>
    writeFileSync(
      input,
      JSON.stringify({
        schema: {
          $schema: 'https://json-schema.org/draft/2020-12/schema',
          type: 'object',
          properties: {
            country: { type: 'string' },
            address: {
              type: 'object',
              additionalProperties: { type: 'string' },
            },
          },
          if: true,
          then: { properties: { address: { required: ['street'] } } },
          dependentRequired,
        },
      }),
    );
  const run = (mode) =>
    spawnSync(process.execPath, [cli, 'compile', input, mode, file], {
      encoding: 'utf8',
    });
  write({ country: ['address'] });
  const r = run('--out');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /EXTERNAL_SCHEMA_VALIDATION/);
  assert.equal(run('--check').status, 0);
  const original = readFileSync(file, 'utf8');
  assert.match(original, /"kind":\s*"map"/);
  write({ country: ['address', 'zip'] });
  for (const mode of ['--out', '--check']) {
    const bad = run(mode);
    assert.equal(bad.status, 1);
    assert.match(
      bad.stderr,
      /INCOMPATIBLE_SCHEMA_COMPOSITION.*dependentRequired.*country.*1.*zip/,
    );
    assert.equal(readFileSync(file, 'utf8'), original);
  }
});
