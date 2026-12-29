// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { expect, it } from 'vitest';
import {
  compileFormDefinition as compile,
  serializeFormDefinition,
} from '../src/compiler-entry.js';
import { loadFormDefinition } from '../src/runtime-entry.js';

const root = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
};
const properties = {
  active: { type: 'boolean' },
  name: { type: 'string' },
  count: { type: 'integer' },
  other: { type: ['string', 'null'] },
};
const schema = { ...root, properties };
const visibleWhen = { path: ['active'], equals: true };
const condition = (rule: unknown) =>
  compile({ schema, uiSchema: { fields: { name: { visibleWhen: rule } } } });

it('checks literal types in root and grouped rules and retains filled tests', () => {
  for (const test of [
    { ...visibleWhen, equals: 'true' },
    { path: ['count'], notEquals: 1.5 },
    { path: ['active'], oneOf: [false, null] },
  ]) {
    for (const rule of [
      test,
      { operator: 'any', conditions: [visibleWhen, test] },
    ]) {
      const r = condition(rule);
      expect(r.success).toBe(false);
      expect(r.diagnostics.at(-1)).toMatchObject({
        code: 'INVALID_UI_FIELD_CONDITION',
        parameters: { reason: 'literal-incompatible' },
      });
    }
  }
  expect(condition({ path: ['other'], equals: null }).success).toBe(true);
  expect(condition({ path: ['count'], filled: false }).success).toBe(true);
});
it('checks item rules against the nearest row and reports the authored condition', () => {
  const rows = {
    ...root,
    properties: {
      columns: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            frozen: { type: 'boolean' },
            position: { type: 'string' },
          },
          required: ['id'],
        },
      },
    },
  };
  const build = (equals: unknown) =>
    compile({
      schema: rows,
      collectionPolicies: [{ path: ['columns'], itemIdentityProperty: 'id' }],
      uiSchema: {
        fields: {
          columns: {
            item: {
              fields: {
                position: {
                  visibleWhen: { scope: 'item', path: ['frozen'], equals },
                },
              },
            },
          },
        },
      },
    });
  expect(build('true')).toMatchObject({
    success: false,
    diagnostics: [
      {
        code: 'INVALID_UI_FIELD_CONDITION',
        documentPath: [
          'fields',
          'columns',
          'item',
          'fields',
          'position',
          'visibleWhen',
        ],
        parameters: { reason: 'literal-incompatible' },
      },
    ],
  });
  expect(build(true).success).toBe(true);
});
it('ignores a stale UI subtree, without ignoring an unknown source of an active rule', () => {
  const r = compile({
    schema,
    uiSchema: {
      fields: {
        deleted: { visibleWhen, fields: { nested: { visibleWhen } } },
        name: { visibleWhen },
      },
    },
  });
  expect(r).toMatchObject({
    success: true,
    diagnostics: [
      { code: 'UNKNOWN_UI_FIELD', documentPath: ['fields', 'deleted'] },
    ],
    definition: { editorRules: [{ target: ['name'] }] },
  });
  expect(condition({ path: ['deleted'], equals: true }).success).toBe(false);
});
it('warns for extra keys and normalizes only supported condition members', () => {
  const r = condition({
    operator: 'all',
    extra: 1,
    conditions: [{ ...visibleWhen, scopee: 'item' }],
  });
  expect(r.success).toBe(true);
  expect(r.diagnostics.map((d) => [d.code, d.documentPath])).toEqual([
    ['UNKNOWN_UI_SCHEMA_KEY', ['fields', 'name', 'visibleWhen', 'extra']],
    [
      'UNKNOWN_UI_SCHEMA_KEY',
      ['fields', 'name', 'visibleWhen', 'conditions', 0, 'scopee'],
    ],
  ]);
  if (r.success)
    expect(r.definition.editorRules?.[0]?.conditions).toEqual([visibleWhen]);
  expect(condition({ ...visibleWhen, extra: 1 })).toMatchObject({
    success: true,
    diagnostics: [{ code: 'UNKNOWN_UI_SCHEMA_KEY', severity: 'warning' }],
  });
  expect(condition({ ...visibleWhen, filled: true }).success).toBe(false);
});
it('retains unknown keywords for direct and recovered opaque fragments, without inspecting data literals', () => {
  const quantity = {
    type: 'integer',
    enum: [1, 2],
    minimun: 2,
    default: { anything: true },
  };
  const r = compile({
    schema: {
      ...root,
      properties: {
        quantity,
        retry: { type: 'string', enum: [1, 2], minLenght: 1 },
        plain: { type: 'string', anno: 1 },
      },
    },
  });
  expect(r.success).toBe(true);
  expect(
    r.diagnostics
      .filter((d) => d.code === 'UNKNOWN_SCHEMA_KEYWORD')
      .map((d) => d.documentPath?.join('.'))
      .sort(),
  ).toEqual([
    'properties.plain.anno',
    'properties.quantity.minimun',
    'properties.retry.minLenght',
  ]);
  if (r.success)
    expect(r.definition.fields[0]).toMatchObject({
      shape: { opaqueSchema: quantity },
    });
});
it('keeps named items formats and delegates only real array item formats', () => {
  const date = { type: 'string', format: 'date' };
  const r = compile({
    schema: {
      ...root,
      properties: { items: date, dates: { type: 'array', items: date } },
    },
  });
  expect(r).toMatchObject({
    success: true,
    diagnostics: [
      {
        code: 'EXTERNAL_SCHEMA_VALIDATION',
        documentPath: ['properties', 'dates', 'items', 'format'],
      },
    ],
  });
  if (!r.success) throw Error('compile');
  expect(r.definition.fields[0]).toMatchObject({
    name: 'items',
    format: 'date',
  });
  const serialized = serializeFormDefinition(r.definition);
  expect(serialized).toMatchObject({ producerVersion: 11 });
  expect(
    loadFormDefinition({ ...serialized, producerVersion: 4 }).success,
  ).toBe(false);
});
it('projects delegated keywords in static allOf contributions without weakening strict mode', () => {
  const amount = { type: 'number', exclusiveMinimum: 0 };
  const composed = {
    ...root,
    allOf: [{ type: 'object', properties: { amount } }],
  };
  const r = compile({ schema: composed });
  expect(r).toMatchObject({
    success: true,
    diagnostics: [
      {
        code: 'EXTERNAL_SCHEMA_VALIDATION',
        documentPath: ['allOf', 0, 'properties', 'amount', 'exclusiveMinimum'],
      },
    ],
    definition: { fields: [{ name: 'amount', kind: 'number' }] },
  });
  expect(compile({ schema: composed, schemaPolicy: 'strict' }).success).toBe(
    false,
  );
  expect(amount.exclusiveMinimum).toBe(0);
});
