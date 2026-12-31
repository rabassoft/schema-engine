// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { expect, it } from 'vitest';
import {
  compileFormDefinition,
  createControlledFormRuntime,
  locateField,
  loadFormDefinition,
  serializeFormDefinition,
  createItemSession,
} from '../src/index.js';
import {
  createSelectionRuntime,
  locateField as selected,
} from '../src/selection-entry.js';
import { locateField as full } from '../src/runtime-entry.js';

const text = { type: 'string' };
const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: text,
          sub: {
            type: 'array',
            items: {
              type: 'object',
              required: ['id'],
              properties: { id: text, other: text, name: text },
            },
          },
        },
      },
    },
  },
};
const panel = {
  kind: 'tabs',
  id: 'details',
  label: 'Details',
  panels: [
    { kind: 'panel', id: 'contact', label: 'Contact', children: ['name'] },
  ],
};
const a = { id: 'a.b', sub: [{ id: '0' }, { id: '1' }] },
  b = { ...a, id: 'b' };
const value = { rows: [a, b] };
function setup() {
  const result = compileFormDefinition({
    schema,
    collectionPolicies: [
      { path: ['rows'], itemIdentityProperty: 'id' },
      {
        kind: 'child',
        parentCollectionPath: ['rows'],
        relativePath: ['sub'],
        itemIdentityProperty: 'id',
      },
    ],
    uiSchema: {
      presentation: [
        { kind: 'section', id: 'group', label: 'Group', children: ['rows'] },
      ],
      fields: {
        rows: {
          item: {
            fields: {
              sub: { item: { unlisted: 'omit', presentation: [panel] } },
            },
          },
        },
      },
    },
  });
  if (!result.success || result.diagnostics.length)
    throw Error(JSON.stringify(result.diagnostics));
  const restored = loadFormDefinition(
    serializeFormDefinition(result.definition),
  );
  if (!restored.success) throw Error(JSON.stringify(restored.diagnostics));
  const options = {
    schema,
    definition: restored.definition,
    value,
    baselineValue: value,
    formId: 'form',
    locale: 'es',
    validator: {
      validate: () => ({ valid: true as const, issues: [] as const }),
    },
  };
  const made = createControlledFormRuntime(options);
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  return { options, r: made.runtime };
}
const path = ['rows', 0, 'sub', 0, 'name'];
it('keeps both identities after reorder and rejects a removed parent with an identically named child', () => {
  const { r } = setup();
  const snap = r.getSnapshot();
  const loc = locateField(snap, r.getFieldSnapshot(path))!;
  expect(loc).toMatchObject({
    path,
    stablePath: ['rows', { itemId: 'a.b' }, 'sub', { itemId: '0' }, 'name'],
    presented: true,
    containers: [
      { kind: 'section', id: 'group' },
      { kind: 'tabs', id: 'details', panelId: 'contact' },
    ],
  });
  expect(Object.isFrozen(loc.containers[1])).toBe(true);
  expect(Object.isFrozen(loc.stablePath[1])).toBe(true);
  expect(full(snap, ['rows', 0, 'sub', 0, 'other'])).toMatchObject({
    presented: false,
    containers: [],
  });
  r.updateExternalState({
    value: { rows: [b, { ...a, sub: [...a.sub].reverse() }] },
  });
  const next = locateField(r.getSnapshot(), loc)!;
  expect(full(r.getSnapshot(), loc.stablePath)?.path).toEqual([
    'rows',
    1,
    'sub',
    1,
    'name',
  ]);
  expect(next.path).toEqual(['rows', 1, 'sub', 1, 'name']);
  expect(next.containers).toBe(loc.containers);
  r.updateExternalState({ value: { rows: [b] } });
  expect(locateField(r.getSnapshot(), loc)).toBeUndefined();
  r.dispose();
});
it('only reports the selected presentation, checks paths without invoking getters and ignores foreign fields', () => {
  const { r, options } = setup();
  const p = createItemSession().project({
    definition: options.definition,
    value,
    collection: ['rows'],
    itemId: 'b',
  })!;
  const m = createSelectionRuntime({
    ...options,
    value: p.value,
    baselineValue: p.baselineValue,
    validator: p.validator,
  });
  if (!m.success) throw Error(JSON.stringify(m.diagnostics));
  const s = m.runtime.getSnapshot();
  expect(
    selected(s, ['rows', { itemId: 'b' }, 'sub', { itemId: '0' }, 'name'])
      ?.path,
  ).toEqual(path);
  expect(selected(s, path)).toMatchObject({
    containers: [{ kind: 'tabs', id: 'details', panelId: 'contact' }],
    stablePath: ['rows', { itemId: 'b' }, 'sub', { itemId: '0' }, 'name'],
  });
  expect(selected(s, r.getFieldSnapshot(path))).toBeUndefined();
  expect(
    selected(s, locateField(r.getSnapshot(), ['rows', 1, 'sub', 0, 'name'])),
  ).toBeUndefined();
  expect(
    selected(
      s,
      Object.defineProperty([...path], 0, {
        get() {
          throw Error('read');
        },
      }),
    ),
  ).toBeUndefined();
  m.runtime.dispose();
  r.dispose();
});
it('locates compact descendants and literal dotted keys in different grid cells', () => {
  const source = {
    ...schema,
    properties: {
      'x.y': text,
      detail: { type: 'object', properties: { title: text } },
    },
  };
  const layout = {
    kind: 'grid',
    id: 'g',
    columns: 2,
    label: 'G',
    items: [
      { child: 'x.y' },
      {
        child: {
          kind: 'section',
          id: 's',
          columns: 2,
          label: 'S',
          items: ['detail.title'],
        },
      },
    ],
  };
  const built = compileFormDefinition({
    schema: source,
    uiSchema: { presentation: [layout] },
  });
  if (!built.success || built.diagnostics.length)
    throw Error(JSON.stringify(built.diagnostics));
  const made = createControlledFormRuntime({
    schema: source,
    definition: built.definition,
    value: {},
    baselineValue: {},
    locale: 'en',
    formId: 'one',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  const s = made.runtime.getSnapshot();
  expect(locateField(s, JSON.stringify(['x.y']) as never)).toBeUndefined();
  expect(locateField(s, ['x.y'])?.containers).toEqual([
    { kind: 'grid', id: 'g', index: 0 },
  ]);
  expect(locateField(s, ['detail', 'title'])?.containers).toEqual([
    { kind: 'grid', id: 'g', index: 1 },
    { kind: 'section', id: 's' },
  ]);
  made.runtime.dispose();
});

it('refuses mixed paths and never reads an itemId accessor', () => {
  const { r } = setup();
  let reads = 0;
  const segment = {
    get itemId() {
      reads++;
      return 'a.b';
    },
  };
  for (const key of [
    segment,
    { itemId: 'a.b', extra: true },
    { itemId: 'missing' },
  ]) {
    expect(
      locateField(r.getSnapshot(), [
        'rows',
        key,
        'sub',
        { itemId: '0' },
        'name',
      ]),
    ).toBeUndefined();
  }
  expect(
    locateField(r.getSnapshot(), [
      'rows',
      { itemId: 'a.b' },
      'sub',
      0,
      'name',
    ] as never),
  ).toBeUndefined();
  expect(reads).toBe(0);
  r.dispose();
});
