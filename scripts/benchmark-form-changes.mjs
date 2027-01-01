// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import {
  configuration,
  createDocument,
  display,
  move,
  orders,
  replace,
  sourceIndex,
} from '../apps/reference-angular/src/app/order-columns.ts';

const dir = resolve(process.argv[2] ?? 'packages/core/dist');
const load = (file) => import(pathToFileURL(resolve(dir, file)));
const { getFormChanges } = await load('index.js');
const { definition } = configuration();

// Instrument a second module instance in memory, never the distribution or the
// unmodified implementation used for end-to-end timing. Match one boundary
// per phase or fail loudly if the compiled control flow changes.
async function instrument() {
  const url = pathToFileURL(resolve(dir, 'internal/form-changes.js'));
  url.search = 'profile';
  const hooks = registerHooks({
    load(id, context, nextLoad) {
      const loaded = nextLoad(id, context);
      if (id !== url.href) return loaded;
      let source = String(loaded.source).replace(/\r\n/g, '\n');
      for (const [marker, phase] of [
        ['const queue = [', 'inspection'],
        ["side: 'baselineValue',\n            },\n        ];", 'traversal'],
        ['const left = index(before,', 'identity'],
        ['const ids = [...left.keys()]', 'ordering'],
        ['for (const itemId of ', 'traversal'],
        ['return deepFreeze({\n        ...changes,', 'assembly'],
      ]) {
        const index = source.indexOf(marker);
        assert.ok(
          index >= 0 && source.lastIndexOf(marker) === index,
          'Missing or ambiguous timing boundary ' + marker,
        );
        const pos = marker.endsWith('];') ? index + marker.length : index;
        source =
          source.slice(0, pos) + 'mark("' + phase + '");\n' + source.slice(pos);
      }
      return {
        ...loaded,
        source:
          source +
          `
export const marks=[]; function mark(name){ marks.push([name, performance.now()]); }`,
      };
    },
  });
  try {
    return await import(url);
  } finally {
    hooks.deregister();
  }
}
const profiled = await instrument();
function summary(samples) {
  samples.sort((a, b) => a - b);
  return { medianMs: +samples[25].toFixed(4), p95Ms: +samples[48].toFixed(4) };
}

function time(run) {
  let last;
  const samples = [];
  for (let i = 0; i < 61; i++) {
    const start = performance.now();
    last = run();
    if (i >= 10) samples.push(performance.now() - start);
  }
  assert.ok(last);
  return summary(samples);
}

function profile(baselineValue, value, report) {
  const samples = new Map();
  for (let i = 0; i < 61; i++) {
    const { marks } = profiled;
    marks.length = 0;
    const result = profiled.getFormChanges({
      definition,
      baselineValue,
      value,
    });
    marks.push(['end', performance.now()]);
    assert.deepEqual(result, report);
    if (i < 10) continue;
    const totals = new Map();
    for (let j = 0; j < marks.length - 1; j++) {
      const [name, start] = marks[j];
      totals.set(name, (totals.get(name) ?? 0) + marks[j + 1][1] - start);
    }
    assert.equal(totals.size, 5);
    for (const [name, total] of totals) {
      if (!samples.has(name)) samples.set(name, []);
      samples.get(name).push(total);
    }
  }
  const columns = value.columns.map((c) => [c, sourceIndex(c)]);
  return {
    ...Object.fromEntries(
      [...samples].map(([key, values]) => [key, summary(values)]),
    ),
    format: time(() =>
      orders.map((record) => columns.map(([c, i]) => display(c, record[i]))),
    ),
  };
}

for (const size of [50, 200, 1000]) {
  const baselineValue = createDocument(size);
  const edit = replace(baselineValue, {
    ...baselineValue.columns[3],
    title: 'Total',
  });
  const moved = move(edit, 'amount', -1);
  for (const [kind, value] of [
    ['edit', edit],
    ['move', moved],
    ['copy', globalThis.structuredClone(moved)],
  ]) {
    const query = () => getFormChanges({ definition, baselineValue, value });
    const report = query();
    assert.ok(report.complete);
    assert.deepEqual(
      report.changedFields.map((c) => c.path),
      [['columns', { itemId: 'amount' }, 'title']],
    );
    assert.equal(report.reorderedCollections.length, kind === 'edit' ? 0 : 1);
    console.log(
      JSON.stringify({
        size,
        kind,
        query: time(query),
        ...profile(baselineValue, value, report),
      }),
    );
  }
}
