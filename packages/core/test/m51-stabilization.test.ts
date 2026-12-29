// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { expect, it } from 'vitest';
import {
  compileFormDefinition as compile,
  serializeFormDefinition as serialize,
  type CompileFormDefinitionInput,
} from '../src/compiler-entry.js';
import {
  createControlledFormRuntime,
  loadFormDefinition as load,
} from '../src/runtime-entry.js';

const root = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
};
const text = { type: 'string' };
const properties = { country: text, province: text };
const schema = { ...root, properties };
const branch = {
  if: { properties: { country: { const: 'ES' } } },
  then: { required: ['province'] },
};
const allOf = [
  branch,
  { required: ['country'] },
  { if: false, else: { properties: { province: { minLength: 2 } } } },
];
const input = { schema: { ...schema, allOf } };
const missing = { path: ['deleted'], equals: true };
const valid = { path: ['country'], equals: 'ES' };
function artifact(request: CompileFormDefinitionInput) {
  const result = compile(request);
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  return serialize(result.definition);
}
it('delegates an entire validation-only conjunction without changing the editable catalog', () => {
  const original = structuredClone(input);
  const r = compile(input);
  expect(r.success).toBe(true);
  expect(r.diagnostics.map((d) => [d.code, d.documentPath?.join('.')])).toEqual(
    ['0.if', '0.then', '1.required', '2.if', '2.else'].map((k) => [
      'EXTERNAL_SCHEMA_VALIDATION',
      'allOf.' + k,
    ]),
  );
  expect(artifact(input).records).toEqual(artifact({ schema }).records);
  expect(input).toEqual(original);
  expect(compile({ ...input, schemaPolicy: 'strict' }).success).toBe(false);
});
it('keeps nested objects and identified items editable', () => {
  const obj = { type: 'object', properties, allOf };
  const r = compile({
    schema: {
      ...root,
      properties: {
        address: obj,
        rows: { type: 'array', items: { ...obj, required: ['country'] } },
      },
    },
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'country' }],
  });
  expect(r).toMatchObject({
    success: true,
    definition: { nodes: [{ kind: 'object' }, { kind: 'array' }] },
  });
  expect(r.diagnostics.map((d) => d.documentPath?.join('.'))).toContain(
    'properties.rows.items.allOf.0.if',
  );
});
it('never silently removes contributions, malformed constraints, references or partial arrays', () => {
  for (const bad of [
    {},
    { properties: { newField: text } },
    { type: 'object', properties: { province: text } },
    { $ref: '#/$defs/More' },
    { required: ['other'] },
    { required: ['toString'] },
    { required: ['country', 'country'] },
    { then: false },
    { if: 1, then: false },
    { if: true, then: { properties: { extra: text } } },
    { if: true, then: { required: ['extra'] } },
    { if: true, then: 3 },
    null,
    false,
  ]) {
    expect(
      compile({ schema: { ...schema, allOf: [branch, bad] } }).success,
      JSON.stringify(bad),
    ).toBe(false);
  }
  expect(compile({ schema: { ...schema, allOf: [] } }).success).toBe(false);
  expect(
    compile({ schema: { ...root, allOf: [{ type: 'object', properties }] } })
      .success,
  ).toBe(true);
});
it('retains delegated typo paths and checks cycles before projection', () => {
  const check = (when: unknown) =>
    compile({ schema: { ...schema, allOf: [{ ...branch, if: when }] } });
  expect(
    check({ properties: { country: { minLenght: 1 } } }).diagnostics,
  ).toContainEqual(
    expect.objectContaining({
      code: 'UNKNOWN_SCHEMA_KEYWORD',
      documentPath: ['allOf', 0, 'if', 'properties', 'country', 'minLenght'],
    }),
  );
  expect(check({ $ref: '#' })).toMatchObject({
    success: false,
    diagnostics: [{ code: 'CYCLIC_SCHEMA_REFERENCE' }],
  });
});
it('fingerprints original constraints, rejects RC.2 and checks the regenerated artifact', () => {
  const saved = artifact(input);
  expect(saved).toMatchObject({ version: 2, producerVersion: 11 });
  expect(load(saved, { input }).success).toBe(true);
  expect(load(saved, { schema })).toMatchObject({
    success: false,
    diagnostics: [{ parameters: { reason: 'schema-mismatch' } }],
  });
  expect(load({ ...saved, producerVersion: 5 })).toMatchObject({
    success: false,
    diagnostics: [{ parameters: { reason: 'producer-mismatch' } }],
  });
});
it('locates missing sources for fields, groups and sections', () => {
  const when = { operator: 'all', conditions: [valid, missing] };
  for (const [uiSchema, documentPath] of [
    [
      { fields: { province: { visibleWhen: missing } } },
      ['fields', 'province', 'visibleWhen'],
    ],
    [
      { fields: { province: { enabledWhen: when } } },
      ['fields', 'province', 'enabledWhen', 'conditions', 1],
    ],
    [
      {
        presentation: [
          'country',
          {
            kind: 'section',
            id: 's',
            label: 'S',
            children: ['province'],
            visibleWhen: when,
          },
        ],
      },
      ['presentation', 1, 'visibleWhen', 'conditions', 1],
    ],
  ] as const) {
    expect(compile({ schema, uiSchema })).toMatchObject({
      success: false,
      diagnostics: [
        {
          code: 'INVALID_UI_FIELD_CONDITION',
          documentPath,
          parameters: { reason: 'unknown-source', sourcePath: ['deleted'] },
        },
      ],
    });
  }
});
it('locates the nested item predicate in the original UI schema', () => {
  const rows = {
    type: 'array',
    items: {
      type: 'object',
      required: ['id'],
      properties: { id: text, box: { type: 'object', properties } },
    },
  };
  const uiSchema = {
    fields: {
      rows: {
        item: {
          fields: {
            box: {
              fields: {
                province: { visibleWhen: { ...missing, scope: 'item' } },
              },
            },
          },
        },
      },
    },
  };
  expect(
    compile({
      schema: { ...root, properties: { rows } },
      collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
      uiSchema,
    }),
  ).toMatchObject({
    success: false,
    diagnostics: [
      {
        documentPath: [
          'fields',
          'rows',
          'item',
          'fields',
          'box',
          'fields',
          'province',
          'visibleWhen',
        ],
        parameters: { reason: 'unknown-source', sourcePath: ['deleted'] },
      },
    ],
  });
});
it('locates malformed groups, predicates and bad scopes', () => {
  for (const [rule, suffix] of [
    [{ operator: 'none', conditions: [valid] }, []],
    [
      { operator: 'all', conditions: [valid, { ...valid, filled: true }] },
      ['conditions', 1],
    ],
    [{ ...valid, scope: 'item' }, []],
    [false, []],
  ] as const) {
    expect(
      compile({
        schema,
        uiSchema: { fields: { province: { visibleWhen: rule } } },
      }),
    ).toMatchObject({
      success: false,
      diagnostics: [
        {
          code: 'INVALID_UI_FIELD_CONDITION',
          documentPath: ['fields', 'province', 'visibleWhen', ...suffix],
        },
      ],
    });
  }
});
it('normalizes undefined options for compilation and checked loading under both profiles', () => {
  for (const schemaPolicy of [undefined, 'external', 'strict'] as const) {
    const request: CompileFormDefinitionInput = {
      schema,
      schemaPolicy,
      structuredValues: undefined,
      extendedConditions: undefined,
    };
    const defaults = artifact({ schema, schemaPolicy });
    expect(artifact(request)).toEqual(defaults);
    expect(load(defaults, { input: request }).success).toBe(true);
  }
  expect(compile({ schema, structuredValues: false }).success).toBe(false);
  expect(artifact({ schema, extendedConditions: false })).not.toEqual(
    artifact({ schema }),
  );
});
it('reports incorrect switches on the input option, never as a field condition', () => {
  for (const key of [
    'extendedConditions',
    'structuredValues',
    'schemaPolicy',
  ]) {
    for (const value of [null, 1, 'bad']) {
      expect(compile({ schema, [key]: value })).toMatchObject({
        success: false,
        diagnostics: [{ code: 'INVALID_COMPILER_INPUT', documentPath: [key] }],
      });
    }
  }
});

it('sends the original schema and complete value to the application validator after loading', () => {
  const loaded = load(artifact(input), { input });
  if (!loaded.success) throw Error('load failed');
  const value = { country: 'ES', unmanaged: true };
  let calls = 0;
  const created = createControlledFormRuntime({
    schema: input.schema,
    definition: loaded.definition,
    value,
    baselineValue: value,
    formId: 'm51',
    locale: 'en',
    validator: {
      validate(received, document) {
        calls++;
        expect(received).toBe(input.schema);
        expect(document).toBe(value);
        return { valid: true, issues: [] };
      },
    },
  });
  expect(created.success).toBe(true);
  expect(calls).toBe(1);
  if (created.success) created.runtime.dispose();
});

it('does not infer an item identity from validation-only requiredness', () => {
  const rows = {
    type: 'array',
    items: { type: 'object', properties, allOf: [{ required: ['country'] }] },
  };
  expect(
    compile({
      schema: { ...root, properties: { rows } },
      collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'country' }],
    }).success,
  ).toBe(false);
});
