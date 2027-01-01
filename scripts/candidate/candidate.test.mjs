// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import {
  readdirSync,
  symlinkSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
  readFileSync,
  mkdirSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseVersion, seal, check, reserve, paths } from './archive.mjs';
import { verify } from './verify.mjs';
import { verifyUnits } from './fixtures/verify.mjs';
import { pilot, runChecks, model } from './evidence.mjs';
import { refusalCases } from '../controlled-editing/refusals.mjs';
import { selectionCases } from '../controlled-editing/selection.mjs';
import { extraCases, requireCases } from '../controlled-editing/matrix.mjs';

const version = '1.2.3-rc.4';
function folder(t) {
  const dir = mkdtempSync(join(tmpdir(), 'candidate-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return paths(dir, version);
}
test('only explicit private RC versions', () => {
  assert.equal(parseVersion(['--version', version]), version);
  assert.equal(parseVersion(['--version=' + version]), version);
  for (const bad of [
    '1.2.3',
    '1.2.3-rc.0',
    '1.2.03-rc.1',
    '../x',
    version + '-alt',
    version + '/tmp',
    '',
    version + '\n',
  ])
    assert.throws(() => parseVersion(['--version', bad]));
  assert.throws(() => parseVersion(['--version', version, '--force']));
});
test('existing directories, zip files and reservations are immutable', (t) => {
  for (const key of ['dir', 'zip', 'receipt']) {
    const p = folder(t);
    if (key === 'dir') mkdirSync(p.dir);
    else writeFileSync(p[key], 'original');
    assert.throws(() => reserve(p));
    if (key !== 'dir') assert.equal(readFileSync(p[key], 'utf8'), 'original');
  }
});
function fixture(t) {
  const p = folder(t);
  const data = { 'example.txt': Buffer.from('example') };
  reserve(p);
  seal(p, data, { commit: 'abc', dirty: true });
  return p;
}
test('repeated assembly is deterministic and covers every delivered byte', (t) => {
  const p = fixture(t),
    q = fixture(t);
  assert.deepEqual(readFileSync(p.zip), readFileSync(q.zip));
  assert.equal(check(p).version, version);
  assert.throws(() => reserve(p));
  for (const name of ['example.txt', 'manifest.json', 'extra']) {
    const out = fixture(t);
    writeFileSync(join(out.dir, name), 'changed');
    assert.throws(() => check(out));
  }
  writeFileSync(q.zip, 'changed');
  assert.throws(() => check(q));
});
test('refusal, selection and lifecycle cases must have all the expected identities', () => {
  for (const [key, cases] of [
    ['refusals', refusalCases()],
    ['selection', selectionCases()],
    ['lifecycle', extraCases()],
  ]) {
    requireCases(key, cases);
    assert.throws(() => requireCases(key, cases.slice(1)));
    assert.throws(() => requireCases(key, [cases[1], ...cases.slice(1)]));
    assert.throws(() =>
      requireCases(key, [
        { ...cases[0], action: 'unknown' },
        ...cases.slice(1),
      ]),
    );
  }
});
test('halt on failure, record remaining lanes as not run', () => {
  const results = {};
  assert.throws(() =>
    runChecks(results, {
      one: () => 12,
      two: () => {
        throw Error('missing');
      },
      three: () => 34,
    }),
  );
  assert.equal(results.one.status, 'passed');
  assert.equal(results.two.status, 'failed');
  assert.equal(results.three.status, 'not-run');
});
test('report full-form changes separately and reject missing selected evidence', () => {
  const rows = [false, true].map((navigate) => ({
    navigate,
    changes: true,
    inspect: true,
    loader: 'selection',
    provider: 'provideSchemaItemControls',
    formsProvider: 'provideSchemaItemControls',
    selected: navigate ? 78117 : 76350,
    product: 163666,
    combined: 166925,
  }));
  assert.equal(model(rows)[0].product.delta, 1);
  assert.throws(() => model(rows.slice(1)));
  assert.throws(() => model([{ ...rows[0], selected: 76351 }, rows[1]]));
  assert.throws(() => model([{ ...rows[0], product: null }, rows[1]]));
});
test('optional consumer measurements are tied to the exact zip and both budgets', () => {
  const zip = 'a'.repeat(64);
  const evidence = { zip, restore: 85000, links: 87000 };
  assert.equal(pilot(evidence, zip).links.bytes, 87000);
  for (const bad of [
    { zip: 'wrong' },
    { restore: 85001 },
    { links: 87001 },
    { links: 0 },
    { links: undefined },
  ])
    assert.throws(() => pilot({ ...evidence, ...bad }, zip));
});

test('reject undeclared and linked files even when their names are special', (t) => {
  for (const key of ['__proto__', 'unexpected']) {
    const p = fixture(t);
    writeFileSync(join(p.dir, key), 'extra');
    assert.throws(() => check(p));
  }
  const p = fixture(t);
  const other = fixture(t);
  rmSync(p.receipt);
  symlinkSync(other.receipt, p.receipt);
  assert.throws(() => check(p));
});

test('missing handoff records an unsuccessful attempt without starting npm', (t) => {
  const p = folder(t);
  rmSync(p.root, { recursive: true });
  for (let i = 0; i < 2; i++) {
    assert.throws(() => verify(p));
    assert.equal(readdirSync(p.root).length, i + 1);
  }
  for (const name of readdirSync(p.root)) {
    const r = JSON.parse(readFileSync(join(p.root, name, 'report.json')));
    assert.equal(r.status, 'failed');
    assert.equal(r.checks.artifacts.status, 'failed');
    assert.equal(r.checks['22.3.4/install'].status, 'not-run');
  }
});
test('reject skipped and duplicate unit tests even at the expected total', () => {
  const result = {
    testResults: Array.from({ length: 13 }, (_, i) => ({
      name: i + '.ts',
      status: 'passed',
      assertionResults: Array.from({ length: i < 12 ? 38 : 49 }, (_, j) => ({
        fullName: 'case ' + j,
        status: 'passed',
      })),
    })),
  };
  const first = result.testResults[0].assertionResults[0];
  first.status = 'skipped';
  assert.throws(() => verifyUnits(result), /case 0/);
  first.status = 'passed';
  first.fullName = 'case 1';
  assert.throws(() => verifyUnits(result), /Duplicate/);
  first.fullName = 'renamed';
  assert.throws(() => verifyUnits(result), /identities/);
});
