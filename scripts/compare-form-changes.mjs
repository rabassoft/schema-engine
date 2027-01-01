// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  compileFormDefinition,
  getFormChanges,
} from '../packages/core/dist/index.js';

assert.ok(process.argv[2], 'Supply the original core dist folder');
const original = await import(
  pathToFileURL(resolve(process.argv[2], 'index.js'))
);
assert.notEqual(original.getFormChanges, getFormChanges);
const text = { type: 'string' };
const config = { type: 'object', properties: { title: text } };
const rules = {
  type: 'array',
  items: { type: 'object', required: ['id'], properties: { id: text, config } },
};
const columns = {
  type: 'array',
  items: {
    type: 'object',
    required: ['id'],
    properties: { id: text, title: text, config, rules },
  },
};
const built = compileFormDefinition({
  schema: { type: 'object', properties: { columns, config, title: text } },
  collectionPolicies: [
    { path: ['columns'], itemIdentityProperty: 'id' },
    {
      kind: 'child',
      parentCollectionPath: ['columns'],
      relativePath: ['rules'],
      itemIdentityProperty: 'id',
    },
  ],
});
assert.ok(built.success);
const { definition } = built;
const shared = { id: 'a', config: { title: 'name' }, rules: [{ id: 'inner' }] };
const duplicate = { id: 'a', rules: [{ id: 'b' }, { id: 'b' }] };
const cycle = {};
cycle.self = cycle;
const getter = Object.defineProperty({}, 'key', {
  enumerable: true,
  get() {
    throw Error('getter executed');
  },
});
const values = [
  {},
  null,
  0,
  -0,
  NaN,
  undefined,
  cycle,
  getter,
  false,
  [],
  [1, 1],
  Array(3),
  { title: '' },
  { title: 'y' },
  Object.create(null),
  { ['__proto__']: 'x' },
];
const ids = [
  'a',
  'b',
  '0',
  'x.y',
  '__proto__',
  'constructor',
  ' ',
  '',
  undefined,
  null,
  3,
];
const docs = [
  {},
  { columns: [] },
  { columns: [shared] },
  { columns: [duplicate] },
  ...values.flatMap((v) => [
    { title: v },
    { config: v },
    { columns: [{ id: 'a', rules: v }] },
    { columns: [{ id: 'a', rules: [{ id: 'i', config: v }] }] },
  ]),
  ...ids.map((id) => ({ columns: [{ id }] })),
];
let count = 0;
function compare(baselineValue, value) {
  const input = { definition, baselineValue, value };
  assert.deepStrictEqual(getFormChanges(input), original.getFormChanges(input));
  count++;
}
for (const a of docs) for (const b of docs) compare(a, b);
let seed = 80;
function pick(items) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return items[seed % items.length];
}
for (let i = 0; i < 3000; i++) {
  const rows = Array.from({ length: 6 }, (_, j) => ({
    id: String(j),
    config: { title: 'X' },
    rules: [{ id: 'r' }, { id: 's' }],
  }));
  const next = rows.slice().reverse();
  next.splice(
    1,
    1,
    pick([shared, duplicate, { id: pick(ids), title: pick(values) }]),
  );
  next[2] = {
    ...next[2],
    rules: pick([
      [{ id: 's' }, { id: 'r' }],
      [{ id: 'new', config: pick(values) }],
      [],
    ]),
  };
  next[4] = {
    ...next[4],
    config: { title: pick(values) },
    extra: pick(values),
  };
  compare({ columns: rows }, { columns: next });
}
console.log(count, 'complete reports and diagnostics checked against original');
