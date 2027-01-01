// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { expect, it } from 'vitest';
import {
  compileFormDefinition,
  getFormChanges,
  type FormChanges,
} from '../src/index.js';

const label = { type: 'string' };
const config = { type: 'object', properties: { label } };
const columns = {
  type: 'array',
  items: {
    type: 'object',
    required: ['field'],
    properties: {
      field: label,
      label,
      config,
      order: { type: 'number' },
      rules: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id'],
          properties: { id: label, label },
        },
      },
    },
  },
};
const built = compileFormDefinition({
  schema: { type: 'object', properties: { label, config, columns } },
  collectionPolicies: [
    { path: ['columns'], itemIdentityProperty: 'field' },
    {
      kind: 'child',
      parentCollectionPath: ['columns'],
      relativePath: ['rules'],
      itemIdentityProperty: 'id',
    },
  ],
});
if (!built.success) throw Error(JSON.stringify(built.diagnostics));
const { definition } = built;
const compare = (baselineValue: object, value: object) =>
  getFormChanges({ definition, baselineValue, value });
const fixtures = JSON.parse(
  readFileSync(
    new URL('./conformance/form-changes.json', import.meta.url),
    'utf8',
  ),
) as [object, object, keyof FormChanges][];
it.each(fixtures)('classifies %j to %j as %s', (a, b, key) => {
  const report = compare(a, b);
  expect(report.complete).toBe(true);
  expect(report.hasChanges).toBe(true);
  expect(report[key]).toHaveLength(1);
  expect(
    Object.values(report)
      .flat()
      .filter((v) => typeof v === 'object'),
  ).toHaveLength(1);
});
it('matches nested IDs under their own parent, preserving exact data and literal keys', () => {
  const first = {
    field: 'a.1',
    rules: [{ id: '__proto__', label: 'old' }, { id: 'r' }],
  };
  const second = { field: 'b', rules: [{ id: '__proto__', label: 'keep' }] };
  const next = {
    field: 'a.1',
    rules: [{ id: 'r' }, { id: '__proto__', label: 'new', other: 0 }],
  };
  const r = compare({ columns: [first, second] }, { columns: [second, next] });
  const parent = ['columns', { itemId: 'a.1' }, 'rules'];
  const child = [...parent, { itemId: '__proto__' }];
  expect(r.changedFields).toEqual([
    { path: [...child, 'label'], before: 'old', after: 'new' },
  ]);
  expect(r.unmanagedChanges).toEqual([
    { path: [...child, 'other'], before: undefined, after: 0 },
  ]);
  expect(r.reorderedCollections).toEqual(
    expect.arrayContaining([
      { path: ['columns'], before: ['a.1', 'b'], after: ['b', 'a.1'] },
      { path: parent, before: ['__proto__', 'r'], after: ['r', '__proto__'] },
    ]),
  );
  expect(Object.isFrozen(r.changedFields[0]!.path[1])).toBe(true);
  expect(Object.isFrozen(r)).toBe(true);
  expect(Object.isFrozen(first)).toBe(false);
});
it('matches a whole-document equality oracle independently of key order', () => {
  const data = [
    {},
    { label: '' },
    { label: 0 },
    { label: -0 },
    { label: null },
    { label: false },
    { config: {} },
    { config: { label: '' } },
    { extra: [1, 1, 2] },
    { extra: [1, 2, 1] },
    { extra: { a: 1, b: 2 } },
    { extra: { b: 2, a: 1 } },
    { columns: [] },
    ...fixtures.flatMap(([a, b]) => [a, b]),
  ];
  for (const a of data)
    for (const b of data) {
      const r = compare(a, b);
      expect(r.complete).toBe(true);
      expect(r.hasChanges).toBe(!isDeepStrictEqual(a, b));
    }
});
it('returns only whole unmatched rows and checks descendants in them', () => {
  const a = { field: 'a', rules: [{ id: 'x' }] },
    b = { field: 'b', rules: [{ id: 'x' }] };
  const r = compare({ columns: [a] }, { columns: [b] });
  expect(r.addedItems).toEqual([
    { path: ['columns', { itemId: 'b' }], before: undefined, after: b },
  ]);
  expect(r.removedItems).toEqual([
    { path: ['columns', { itemId: 'a' }], before: a, after: undefined },
  ]);
  expect(r.structuralChanges).toEqual([]);
  expect(r.changedFields).toEqual([]);
  expect(Object.isFrozen(b)).toBe(false);
  const invalid = {
    columns: [{ field: 'a', rules: [{ id: 'x' }, { id: 'x' }] }],
  };
  for (const [left, right] of [
    [{}, invalid],
    [invalid, {}],
    [invalid, invalid],
  ] as const) {
    const result = compare(left, right);
    expect(result.complete).toBe(false);
    expect(result.diagnostics[0]).toMatchObject({
      reason: 'duplicate-identity',
      path: ['columns', { itemId: 'a' }, 'rules'],
      index: 1,
      firstIndex: 0,
    });
  }
});
it('never returns clean or partial changes after ambiguous input', () => {
  for (const bad of [
    { columns: [{}] },
    { columns: [{ field: ' ' }] },
    { columns: [{ field: 1 }] },
    { columns: [null] },
    { columns: new Array(1) },
    { columns: {} },
    { config: null },
    { label: undefined },
    { x: NaN },
    [],
  ]) {
    const r = compare({ label: 'old' }, bad);
    expect(r).toMatchObject({
      complete: false,
      hasChanges: true,
      changedFields: [],
      addedItems: [],
      removedItems: [],
      structuralChanges: [],
      unmanagedChanges: [],
      reorderedCollections: [],
    });
    expect(r.diagnostics[0]?.side).toBe('value');
  }
});
it('rejects cycles and getters without invoking them, preserving JSON keys and shared references', () => {
  let called = false;
  const bad = {
    get extra() {
      called = true;
      return 1;
    },
  };
  expect(compare(bad, {}).diagnostics[0]).toMatchObject({
    reason: 'accessor',
    side: 'baselineValue',
  });
  expect(called).toBe(false);
  const cycle: Record<string, unknown> = {};
  cycle.self = cycle;
  expect(compare({}, cycle).complete).toBe(false);
  const extra = { label: 'ok' };
  expect(
    compare({ extra, config: extra }, { extra: { ...extra }, config: extra })
      .hasChanges,
  ).toBe(false);
  const literal = JSON.parse(
    '{"__proto__":false,"constructor":0,"toString":"","":1}',
  ) as object;
  expect(compare({}, literal).unmanagedChanges.map((x) => x.path)).toEqual([
    ['__proto__'],
    ['constructor'],
    ['toString'],
    [''],
  ]);
});

it('reports a structural parent once and keeps ignored presentation and hidden leaves', () => {
  const schema = {
    type: 'object',
    properties: {
      label,
      config,
      hidden: { type: 'string' },
      flag: { type: 'boolean' },
      map: { type: 'object', additionalProperties: { type: 'string' } },
      list: { type: 'array', items: { type: 'string' } },
    },
  };
  const result = compileFormDefinition({
    schema,
    structuredValues: true,
    uiSchema: {
      unlisted: 'omit',
      presentation: ['flag', 'hidden'],
      fields: { hidden: { visibleWhen: { path: ['flag'], equals: true } } },
    },
  });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  const baselineValue = {
    flag: false,
    hidden: 'original',
    map: { a: 'x', b: 'y' },
    list: ['a', 'b', 'a'],
  };
  const value = {
    flag: false,
    hidden: 'new',
    config: { label: '' },
    map: { b: 'y', a: 'x' },
    list: ['a', 'a', 'b'],
  };
  const r = getFormChanges({
    definition: result.definition,
    baselineValue,
    value,
  });
  expect(r.changedFields.map((f) => f.path)).toEqual([
    ['hidden'],
    ['list'],
    ['config', 'label'],
  ]);
  expect(r.structuralChanges).toEqual([
    { path: ['config'], before: undefined, after: { label: '' } },
  ]);
  expect(r.unmanagedChanges).toEqual([]);
  const m = getFormChanges({
    definition: result.definition,
    baselineValue,
    value: { ...baselineValue, map: { a: 'x', b: 'z' } },
  });
  expect(m.changedFields.map((f) => f.path)).toEqual([['map']]);
  expect(Object.isFrozen(m.changedFields[0]?.before)).toBe(true);
  expect(Object.isFrozen(baselineValue.map)).toBe(false);
});

it('separates changed business order from reorder of common IDs', () => {
  const a = { field: 'a', order: 0 },
    b = { field: 'b' },
    c = { field: 'c' },
    d = { field: 'd' };
  const before = { columns: [a, b, c] };
  const mixed = compare(before, { columns: [d, c, { ...a, order: 1 }] });
  expect(mixed.reorderedCollections).toEqual([
    { path: ['columns'], before: ['a', 'b', 'c'], after: ['d', 'c', 'a'] },
  ]);
  expect(mixed.changedFields).toEqual([
    { path: ['columns', { itemId: 'a' }, 'order'], before: 0, after: 1 },
  ]);
  expect(mixed.removedItems[0]?.before).toEqual(b);
  expect(mixed.addedItems[0]?.after).toEqual(d);
  expect(
    compare(before, { columns: [d, { ...a, order: 1 }, c] })
      .reorderedCollections,
  ).toEqual([]);
  expect(compare(before, { columns: [] }).reorderedCollections).toEqual([]);
});

it('locates invalid identities on the correct side inside a new or removed parent', () => {
  const invalid = { columns: [{ field: 'a', rules: [{}] }] };
  const path = ['columns', { itemId: 'a' }, 'rules'];
  expect(compare({}, invalid).diagnostics).toEqual([
    { side: 'value', path, reason: 'missing-identity', index: 0 },
  ]);
  expect(compare(invalid, {}).diagnostics).toEqual([
    { side: 'baselineValue', path, reason: 'missing-identity', index: 0 },
  ]);
});

it('distinguishes missing from false, zero, null and empty containers in both directions', () => {
  for (const item of [false, 0, null, '', Object.create(null) as object, []]) {
    const report = compare({}, { label: item });
    expect(report.changedFields).toStrictEqual([
      { path: ['label'], before: undefined, after: item },
    ]);
    expect(compare({ label: item }, {}).changedFields).toStrictEqual([
      { path: ['label'], before: item, after: undefined },
    ]);
  }
});

it('compares deep JSON iteratively, with safe keys, dense arrays and no mutation', () => {
  let a: object = JSON.parse('{"__proto__":"a"}') as object;
  let b: object = JSON.parse('{"__proto__":"b"}') as object;
  for (let i = 0; i < 5000; i++) {
    a = { child: a };
    b = { child: b };
  }
  expect(compare({ a }, { a: b }).unmanagedChanges[0]?.path).toEqual(['a']);
  const sparse = new Array(1_000_000_000);
  sparse[1] = 'x';
  expect(compare({}, { spare: sparse }).diagnostics[0]).toMatchObject({
    reason: 'sparse-array',
    path: ['spare', 0],
  });
  const extra = Object.assign([0], { '01': false });
  expect(compare({}, { extra }).complete).toBe(false);
  const changed = compare(
    {},
    { extra: JSON.parse('{"__proto__":1,"constructor":[false]}') as object },
  );
  const copy = changed.unmanagedChanges[0]!.after as Record<string, unknown>;
  expect(Object.getPrototypeOf(copy)).toBeNull();
  expect(copy['__proto__']).toBe(1);
  expect(Object.isFrozen(copy['constructor'])).toBe(true);
});

it('walks deeply nested managed objects without recursive calls', () => {
  let schema: object = { type: 'string' };
  let baselineValue: unknown = 'A',
    value: unknown = 'B';
  for (let i = 0; i < 1800; i++) {
    schema = { type: 'object', properties: { x: schema } };
    baselineValue = { x: baselineValue };
    value = { x: value };
  }
  const built = compileFormDefinition({ schema, schemaPolicy: 'strict' });
  if (!built.success) throw Error('Expected a valid deep schema');
  const report = getFormChanges({
    definition: built.definition,
    baselineValue: baselineValue as object,
    value: value as object,
  });
  expect(report.changedFields[0]?.path).toHaveLength(1800);
});
it('preserves sharing within a detached report and compares pairs, not individual references', () => {
  function graph() {
    let v: object = { n: 1 };
    for (let i = 0; i < 15; i++) v = { a: v, b: v };
    return v;
  }
  const extra = graph();
  const copy = compare({}, { extra }).unmanagedChanges[0]?.after as {
    a: object;
    b: object;
  };
  expect(copy).not.toBe(extra);
  expect(copy.a).toBe(copy.b);
  expect(compare({ extra }, { extra: graph() }).hasChanges).toBe(false);
  expect(
    compare({ extra: [extra, extra] }, { extra: [graph(), {}] }).hasChanges,
  ).toBe(true);
});
it('checks JSON before matching and returns only documented diagnostic fields', () => {
  expect(compare({ config: null }, { z: undefined }).diagnostics).toStrictEqual(
    [{ side: 'value', path: ['z'], reason: 'non-json' }],
  );
});

it('reports just the first failure even when both documents are malformed', () => {
  const value = { label: undefined };
  const report = compare({ config: { label: NaN } }, value);
  expect(report).toMatchObject({
    complete: false,
    hasChanges: true,
    diagnostics: [
      { side: 'baselineValue', path: ['config', 'label'], reason: 'non-json' },
    ],
  });
  expect(compare({}, value).diagnostics).toEqual([
    { side: 'value', path: ['label'], reason: 'non-json' },
  ]);
});

it('checks shared and unmatched containers in document order before deeper errors', () => {
  const shared = {
    field: 'same',
    rules: [{ id: 'x' }, { id: 'x' }],
    config: 0,
  };
  const removed = { field: 'gone', config: [] };
  const value = { columns: [shared] };
  for (const [before, after, side] of [
    [value, value, 'baselineValue'],
    [{}, value, 'value'],
    [value, {}, 'baselineValue'],
    [{ columns: [shared, removed] }, value, 'baselineValue'],
  ] as const) {
    const report = compare(before, after);
    expect(report.complete).toBe(false);
    expect(report.diagnostics).toEqual([
      {
        side,
        path: ['columns', { itemId: 'same' }, 'rules'],
        reason: 'duplicate-identity',
        index: 1,
        firstIndex: 0,
      },
    ]);
    expect(report.removedItems).toEqual([]);
  }
  expect(
    compare({ columns: [{ field: 'a', config: null }] }, { columns: [shared] })
      .diagnostics,
  ).toEqual([
    {
      side: 'baselineValue',
      path: ['columns', { itemId: 'a' }, 'config'],
      reason: 'incompatible-container',
    },
  ]);
});

it('preserves left then new key order, sees fresh inputs and detaches reported values', () => {
  const row = { field: 'a', label: 'before', rules: [{ id: 'x' }] };
  const a = { columns: [row] };
  expect(compare(a, a).hasChanges).toBe(false);
  row.rules.push({ id: 'x' });
  expect(compare(a, a).diagnostics[0]?.reason).toBe('duplicate-identity');
  const extra = { n: -0 };
  const report = compare(
    { config: {}, label: 'a', z: false, y: null },
    { y: 0, label: 'b', config: { label: 'c' }, ['__proto__']: extra, x: 1 },
  );
  expect(report.unmanagedChanges.map((x) => x.path)).toEqual([
    ['z'],
    ['y'],
    ['__proto__'],
    ['x'],
  ]);
  extra.n = 2;
  expect(report.unmanagedChanges[2]?.after).toEqual({ n: -0 });
  expect(Object.isFrozen(report.unmanagedChanges[2]?.after)).toBe(true);
});
