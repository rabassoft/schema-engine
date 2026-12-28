// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only
import { expect, it } from 'vitest';
import {
  compileFormDefinition,
  createControlledFormRuntime,
  type FormDefinition,
  type UiSectionSchema,
} from '../src/index.js';

const text = { type: 'string' };
const properties = {
  title: text,
  format: {
    type: 'object',
    properties: { title: text, places: { type: 'number' } },
  },
};
const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties,
};
const section = {
  kind: 'section',
  id: 's',
  label: 'S',
  columns: 2,
  items: ['title', { child: 'format.places', span: 2 }, 'format.title'],
} as const satisfies UiSectionSchema;
function compile(
  presentation: unknown[],
  fields: unknown = {},
  omit = false,
  source: object = schema,
) {
  const built = compileFormDefinition({
    schema: source,
    uiSchema: { presentation, fields, ...(omit ? { unlisted: 'omit' } : {}) },
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  return built;
}
function valid(definition: FormDefinition) {
  const made = createControlledFormRuntime({
    schema,
    definition,
    value: {},
    baselineValue: {},
    formId: 'test',
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (made.success) made.runtime.dispose();
  return made.success;
}
it('keeps exact descendant references, typed columns and nested options', () => {
  const { definition, diagnostics } = compile([section], {
    'format.places': { label: 'Precision' },
    format: { fields: { title: { label: 'Nested' } } },
  });
  expect(diagnostics).toEqual([]);
  const entry = definition.presentation[0];
  if (entry?.kind !== 'section') throw Error('missing section');
  expect(entry).toMatchObject({ columns: 2, spans: [1, 2, 1] });
  expect(Object.isFrozen(entry.spans)).toBe(true);
  expect(entry.children[1]).toMatchObject({
    node: { label: 'Precision', path: ['format', 'places'] },
  });
  expect(entry.children[2]).toMatchObject({ node: { label: 'Nested' } });
  expect(valid(structuredClone(definition))).toBe(true);
  for (const patch of [
    { spans: [1, 3, 1] },
    { spans: [1] },
    { columns: undefined },
    {
      children: [
        ...entry.children,
        { kind: 'form-node', node: definition.nodes[1] },
      ],
    },
    { children: structuredClone(entry.children) },
  ]) {
    expect(
      valid({
        ...definition,
        presentation: [{ ...entry, ...patch }],
      } as FormDefinition),
    ).toBe(false);
  }
});
it('keeps exact dotted names ahead of descendant resolution', () => {
  const { definition, diagnostics } = compile(
    ['format.title'],
    { 'format.title': { label: 'Literal' } },
    true,
    { ...schema, properties: { ...properties, 'format.title': text } },
  );
  expect(diagnostics).toEqual([]);
  expect(definition.presentation).toMatchObject([
    { node: { path: ['format.title'], label: 'Literal' } },
  ]);
});
it('rejects overlaps, missing nested siblings and malformed layouts atomically', () => {
  for (const layout of [
    ['format', 'format.title', 'title'],
    ['format.title', 'title'],
    ['format.title', 'format.title', 'format.places', 'title'],
    [{ ...section, children: ['title'] }],
    [{ ...section, columns: 1 }],
    [{ ...section, items: [] }],
    [{ ...section, kind: 'grid' }],
  ]) {
    const built = compile(layout);
    expect(
      built.diagnostics.some((d) => d.code === 'INVALID_UI_PRESENTATION'),
    ).toBe(true);
    expect(built.definition.presentation.map((e) => e.kind)).toEqual([
      'form-node',
      'form-node',
    ]);
  }
});
it('supports omission, explicit nested precedence and getter-free parsing', () => {
  const built = compile(
    [{ kind: 'section', id: 's', label: 'L', items: ['format.title'] }],
    {
      'format.title': { label: 'Alias' },
      format: { fields: { title: { label: 'Local' } } },
    },
    true,
  );
  expect(built.diagnostics).toHaveLength(1);
  expect(built.definition.presentation).toMatchObject([
    { columns: 1, spans: [1], children: [{ node: { label: 'Local' } }] },
  ]);
  expect(valid(structuredClone(built.definition))).toBe(true);
  let reads = 0;
  const getter = {
    enumerable: true,
    get() {
      reads++;
      return 'bad';
    },
  };
  const broken = compileFormDefinition({
    schema,
    uiSchema: {
      presentation: [Object.defineProperty({ ...section }, 'items', getter)],
      fields: Object.defineProperty({}, 'format.title', getter),
    },
  });
  expect(broken.diagnostics.length).toBeGreaterThan(0);
  expect(reads).toBe(0);
});

it('locates the two distinct authored entries on overlap in either order', () => {
  for (const items of [
    ['format.title', 'format'],
    ['format', 'format.title'],
  ]) {
    const built = compile([{ ...section, items }], {}, true);
    expect(built.diagnostics[0]).toMatchObject({
      documentPath: ['presentation', 0, 'items', 1],
      parameters: {
        reason: 'duplicate-node',
        firstDocumentPath: ['presentation', 0, 'items', 0],
      },
    });
  }
});
it('resolves deep paths and preserves local object presentations', () => {
  const source = {
    ...schema,
    properties: { outer: { type: 'object', properties } },
  };
  const built = compile(
    ['outer.format.places'],
    { 'outer.format.places': { label: 'Value' } },
    true,
    source,
  );
  expect(built.diagnostics).toEqual([]);
  expect(built.definition.presentation).toMatchObject([
    { node: { path: ['outer', 'format', 'places'], label: 'Value' } },
  ]);
  expect(valid(structuredClone(built.definition))).toBe(true);
  const local = compile(
    ['outer'],
    { outer: { presentation: [section] } },
    false,
    source,
  );
  expect(local.diagnostics).toEqual([]);
  expect(valid(structuredClone(local.definition))).toBe(true);
});
