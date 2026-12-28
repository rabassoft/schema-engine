// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { applyFormOperation } from '../src/runtime-entry.js';
import { expect, it } from 'vitest';
import { compileFormDefinition as compile } from '../src/compiler-entry.js';

const root = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
};
const text = { type: 'string' };
const address = { type: 'object', properties: { street: text } };
const extra = { type: 'object', properties: { zip: text }, required: ['zip'] };
function invoice(rule: unknown, declared: unknown = address) {
  return {
    type: 'object',
    properties: { country: text, address: declared },
    allOf: [
      {
        if: { properties: { country: { const: 'ES' } } },
        then: { properties: { address: rule } },
      },
    ],
  };
}
it('keeps the entire structural property opaque and rejects the same conjunction at the root', () => {
  const nested = invoice(extra);
  expect(compile({ schema: { ...root, ...nested } }).success).toBe(false);
  const result = compile({
    schema: { ...root, properties: { invoice: nested } },
  });
  expect(result).toMatchObject({
    success: true,
    definition: { fields: [{ shape: { opaqueSchema: nested } }] },
  });
  if (!result.success) return;
  const previous = { country: 'ES', address: { street: 'Main' } };
  const next = { ...previous, address: { ...previous.address, zip: '12345' } };
  expect(
    applyFormOperation(
      result.definition,
      { invoice: previous },
      {
        type: 'set-value',
        metadata: { id: 1, formId: 'invoice' },
        path: ['invoice'],
        expected: { kind: 'value', value: previous },
        value: next,
        source: 'user',
      },
    ),
  ).toMatchObject({ success: true, value: { invoice: next } });
});
it('does not drop indirect structural changes from consequence rules', () => {
  for (const rule of [
    { properties: { zip: text } },
    { required: ['zip'] },
    { allOf: [extra] },
    { if: true, else: extra },
    { $ref: '#/$defs/More' },
    { dependentRequired: { street: ['zip'] } },
    { dependentSchemas: { street: extra } },
  ]) {
    expect(
      compile({ schema: { ...root, ...invoice(rule), $defs: { More: extra } } })
        .success,
      JSON.stringify(rule),
    ).toBe(false);
  }
  expect(
    compile({
      schema: {
        ...root,
        ...invoice({ items: extra }, { type: 'array', items: address }),
      },
    }).success,
  ).toBe(false);
});
it('still delegates restrictions on existing nested fields and local targets', () => {
  const valid = {
    properties: { street: { minLength: 2 } },
    required: ['street'],
  };
  for (const rule of [valid, { $ref: '#/$defs/Rule' }, false]) {
    const schema = {
      ...root,
      ...invoice(rule, { $ref: '#/$defs/Address' }),
      $defs: { Address: address, Rule: { type: 'object', ...valid } },
    };
    expect(compile({ schema })).toMatchObject({
      success: true,
      definition: {
        nodes: [{ name: 'country' }, { name: 'address', kind: 'object' }],
      },
    });
    expect(compile({ schema, schemaPolicy: 'strict' }).success).toBe(false);
  }
});
it('reports delegated typos once at the original pointer through chained and repeated references', () => {
  const ref = { $ref: '#/$defs/Alias' };
  const schema = {
    ...root,
    properties: { country: text },
    $defs: {
      Alias: { $ref: '#/$defs/test~1one' },
      'test/one': {
        type: 'object',
        properties: { country: { type: 'string', minLenght: 2 } },
      },
      unused: { type: 'string', minLenght: 1 },
    },
    allOf: [
      { if: { anyOf: [ref, ref], default: { bad: true } }, then: true },
      { if: ref, else: false },
    ],
  };
  const result = compile({ schema });
  expect(result.success).toBe(true);
  expect(
    result.diagnostics
      .filter((d) => d.code === 'UNKNOWN_SCHEMA_KEYWORD')
      .map((d) => d.documentPath),
  ).toEqual([['$defs', 'test/one', 'properties', 'country', 'minLenght']]);
});
it('keeps the more specific diagnostic when a reference is also editable', () => {
  const ref = { $ref: '#/$defs/Field' };
  const result = compile({
    schema: {
      ...root,
      properties: { country: ref },
      $defs: { Field: { type: 'string', minLenght: 2 } },
      allOf: [{ if: { properties: { country: ref } }, then: true }],
    },
  });
  expect(
    result.diagnostics.filter((d) => d.code === 'UNKNOWN_SCHEMA_KEYWORD'),
  ).toMatchObject([
    { documentPath: ['$defs', 'Field', 'minLenght'], dataPath: ['country'] },
  ]);
});
it('does not inspect default data or an unused opaque definition', () => {
  const result = compile({
    schema: {
      ...root,
      properties: { country: text },
      $defs: { Unused: { minLenght: 2 } },
      allOf: [{ if: { default: { $ref: '#/$defs/Unused' } }, then: true }],
    },
  });
  expect(result.diagnostics.map((d) => d.documentPath)).toEqual([
    ['allOf', 0, 'if'],
    ['allOf', 0, 'then'],
  ]);
});
const rows = {
  schema: {
    ...root,
    properties: {
      rows: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id'],
          properties: { id: text, a: text },
        },
      },
    },
  },
  collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
};
const condition = { scope: 'item', path: ['a'], equals: 'a' };
it('locates conditions on an unsupported item wrapper at the member even for groups', () => {
  for (const member of ['visibleWhen', 'enabledWhen']) {
    const rule =
      member === 'visibleWhen'
        ? condition
        : { operator: 'all', conditions: [condition] };
    const uiSchema = { fields: { rows: { item: { [member]: rule } } } };
    const r = compile({ ...rows, uiSchema });
    expect(r.success).toBe(false);
    expect(r.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'INVALID_UI_FIELD_CONDITION',
        documentPath: ['fields', 'rows', 'item', member],
        parameters: { reason: 'unsupported-target-location' },
      }),
    );
  }
});
it('ignores conditions under incompatible fields and item declarations only', () => {
  for (const ignored of [
    { fields: { a: { visibleWhen: condition } } },
    { item: { fields: { a: { fields: { b: { enabledWhen: {} } } } } } },
    { item: { fields: { a: { item: { visibleWhen: condition } } } } },
  ]) {
    const r = compile({ ...rows, uiSchema: { fields: { rows: ignored } } });
    expect(r.diagnostics).toContainEqual(
      expect.objectContaining({ code: 'INCOMPATIBLE_UI_OPTION' }),
    );
    expect(r.success).toBe(true);
  }
});
