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
const text = { type: 'string' };
const address = { type: 'object', properties: { street: text } };
const properties = { country: text, address };
const es = { required: ['country'], properties: { country: { const: 'ES' } } };
const zip = { required: ['zip'], properties: { zip: text } };
const restrict = (rule: unknown) => ({ properties: { address: rule } });
const when = (rule: unknown) => ({ if: es, then: restrict(rule) });
const all = (rule: unknown) => ({ allOf: [when(rule)] });
const schema = <T extends object>(rules: T) => ({
  ...root,
  properties,
  ...rules,
});
const build = (rules: object) => compile({ schema: schema(rules) });
const street = {
  required: ['street'],
  properties: { street: { minLength: 2 } },
};

function rejects(rules: object, path: (string | number)[], property = 'zip') {
  const result = build(rules);
  expect(result.success).toBe(false);
  expect(result.diagnostics.find((d) => d.severity === 'error')).toMatchObject({
    code: 'INCOMPATIBLE_SCHEMA_COMPOSITION',
    documentPath: path,
    parameters: { reason: 'undeclared-property', property },
  });
}
const paths = [
  ['then', (r: unknown) => when(r), ['then']],
  ['else', (r: unknown) => ({ if: es, else: restrict(r) }), ['else']],
  [
    'dependentSchemas',
    (r: unknown) => ({ dependentSchemas: { country: restrict(r) } }),
    ['dependentSchemas', 'country'],
  ],
  ['allOf', all, ['allOf', 0, 'then']],
] as const;
for (const [name, wrap, path] of paths) {
  it(
    'checks nested declarations in ' +
      name +
      ' and locates the first new property',
    () => {
      rejects(wrap(zip), [
        ...path,
        'properties',
        'address',
        'properties',
        'zip',
      ]);
      rejects(wrap({ required: ['zip'] }), [
        ...path,
        'properties',
        'address',
        'required',
        0,
      ]);
      const result = build(wrap(street));
      expect(result.success).toBe(true);
      if (result.success)
        expect(result.definition.fields.map((f) => f.path)).toEqual([
          ['country'],
          ['address', 'street'],
        ]);
    },
  );
  it('preserves the full property for atomic editing in ' + name, () => {
    const invoice = { type: 'object', properties, ...wrap(zip) };
    const result = compile({ schema: { ...root, properties: { invoice } } });
    expect(result).toMatchObject({
      success: true,
      definition: { fields: [{ shape: { opaqueSchema: invoice } }] },
    });
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'EXTERNAL_SCHEMA_VALIDATION',
        documentPath: [
          'properties',
          'invoice',
          ...path,
          'properties',
          'address',
          'properties',
          'zip',
        ],
      }),
    );
  });
}
it('locates required-only declarations and rejects an unknown dependency trigger', () => {
  rejects({ allOf: [{ required: ['country', 'zip'] }] }, [
    'allOf',
    0,
    'required',
    1,
  ]);
  rejects({ dependentSchemas: { zip: { required: ['country'] } } }, [
    'dependentSchemas',
    'zip',
  ]);
});
it('does not silently hide structural changes in identified items', () => {
  const result = compile({
    schema: {
      ...root,
      properties: {
        rows: {
          type: 'array',
          items: {
            type: 'object',
            properties,
            required: ['country'],
            ...when(zip),
          },
        },
      },
    },
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'country' }],
  });
  expect(result).toMatchObject({
    success: false,
    diagnostics: [
      expect.objectContaining({
        documentPath: [
          'properties',
          'rows',
          'items',
          'then',
          'properties',
          'address',
          'properties',
          'zip',
        ],
      }),
    ],
  });
});
it('checks literal objects in const and every enum alternative', () => {
  const prefix = ['allOf', 0, 'then', 'properties', 'address'];
  rejects(all({ const: { zip: '1' } }), [...prefix, 'const', 'zip']);
  rejects(all({ enum: [{ street: 'Main' }, { zip: '1' }] }), [
    ...prefix,
    'enum',
    1,
    'zip',
  ]);
  rejects(when({ const: { street: { zip: '1' } } }), [
    'then',
    'properties',
    'address',
    'const',
    'street',
    'zip',
  ]);
  for (const rule of [
    { const: { street: 'A' } },
    { enum: [{ street: 'A' }, { street: 'B' }] },
  ])
    expect(build(all(rule)).success).toBe(true);
});
it('walks arrays in literals and treats schema-shaped keys as data', () => {
  const rows = { type: 'array', items: address };
  rejects(
    {
      properties: { ...properties, address: rows },
      ...all({ const: [{ street: 'A' }, { zip: '1' }] }),
    },
    ['allOf', 0, 'then', 'properties', 'address', 'const', 1, 'zip'],
  );
  const result = build({
    properties: {
      ...properties,
      address: { type: 'object', properties: { $ref: text } },
    },
    ...all({ const: { $ref: '#/$defs/No' } }),
  });
  expect(result.success).toBe(true);
  expect(result.diagnostics.map((d) => d.code)).toEqual([
    'EXTERNAL_SCHEMA_VALIDATION',
    'EXTERNAL_SCHEMA_VALIDATION',
  ]);
});
it('resolves constraints against the original declaration and locates a referenced contribution', () => {
  const props = { ...properties, address: { $ref: '#/$defs/A' } };
  const rules = { properties: props, ...when({ $ref: '#/$defs/Rule' }) };
  rejects({ ...rules, $defs: { A: address, Rule: zip } }, [
    '$defs',
    'Rule',
    'properties',
    'zip',
  ]);
  expect(build({ ...rules, $defs: { A: address, Rule: street } }).success).toBe(
    true,
  );
});
it('checks local pointers through predicates, consequences, opaque fragments and chains', () => {
  const missing = { $ref: '#/$defs/No' };
  for (const [rules, path] of [
    [{ if: missing, then: true }, ['if']],
    [{ allOf: [{ if: missing, then: true }] }, ['allOf', 0, 'if']],
    [
      { dependentSchemas: { country: missing } },
      ['dependentSchemas', 'country'],
    ],
    [all(missing), ['allOf', 0, 'then', 'properties', 'address']],
    [
      { if: { $ref: '#/$defs/A' }, then: true, $defs: { A: missing } },
      ['$defs', 'A'],
    ],
    [
      { properties: { raw: { anyOf: [missing, { type: 'null' }] } } },
      ['properties', 'raw', 'anyOf', 0],
    ],
  ] as const) {
    const result = build(rules);
    expect(result.success).toBe(false);
    expect(
      result.diagnostics.filter((d) => d.severity === 'error'),
    ).toMatchObject([
      {
        code: 'UNRESOLVED_SCHEMA_REFERENCE',
        documentPath: [...path, '$ref'],
        parameters: { reason: 'missing-target', reference: missing.$ref },
      },
    ]);
  }
});
it('retains escaped targets, inert data, unused definitions and cycle precedence', () => {
  const missing = { $ref: '#/$defs/No' };
  const rule = {
    if: { $ref: '#/$defs/a~1b' },
    then: true,
    $defs: {
      'a/b': { type: 'string', examples: [missing], default: missing },
      unused: missing,
    },
  };
  expect(build(rule).success).toBe(true);
  expect(
    build({ if: { $ref: '#/bad~2' }, then: true }).diagnostics,
  ).toContainEqual(
    expect.objectContaining({
      code: 'INVALID_SCHEMA_REFERENCE',
      documentPath: ['if', '$ref'],
    }),
  );
  expect(build({ if: { $ref: '#' }, then: true }).diagnostics[0]?.code).toBe(
    'CYCLIC_SCHEMA_REFERENCE',
  );
});
it('permits string branch annotations without generating fields or delegating metadata', () => {
  const annotated = schema({
    allOf: [
      { $comment: 'A', ...when(street), description: 'B' },
      { description: 'C', required: ['country'] },
    ],
  });
  const r = compile({ schema: annotated });
  expect(r.success).toBe(true);
  expect(r.diagnostics.map((d) => d.documentPath)).toEqual([
    ['allOf', 0, 'if'],
    ['allOf', 0, 'then'],
    ['allOf', 1, 'required'],
  ]);
  if (!r.success) return;
  const artifact = serializeFormDefinition(r.definition);
  expect(artifact).toMatchObject({ version: 2, producerVersion: 11 });
  expect(loadFormDefinition(artifact, { schema: annotated }).success).toBe(
    true,
  );
  expect(loadFormDefinition({ ...artifact, producerVersion: 10 }).success).toBe(
    false,
  );
  expect(compile({ schema: annotated, schemaPolicy: 'strict' }).success).toBe(
    false,
  );
  for (const other of [
    { description: 'only' },
    { $comment: false, required: ['country'] },
    { description: 0, ...when(street) },
    { title: 'other', ...when(street) },
    { properties: { extra: text } },
  ])
    expect(build({ allOf: [...annotated.allOf, other] }).success).toBe(false);
});

it('accepts local boolean schemas in delegated positions but not a pointer through a boolean', () => {
  for (const value of [true, false]) {
    const schemaRef = { $ref: '#/$defs/Flag' };
    expect(
      build({ $defs: { Flag: value }, if: schemaRef, then: true }).success,
    ).toBe(true);
    expect(
      build({
        $defs: { Flag: value },
        if: { $ref: '#/$defs/Flag/child' },
        then: true,
      }).success,
    ).toBe(false);
  }
});
it('keeps predicates separate from editable declarations even when referenced', () => {
  const predicate = { type: 'object', properties, ...when(zip) };
  const ref = { $ref: '#/$defs/Predicate' };
  expect(build({ if: predicate, then: true }).success).toBe(true);
  expect(
    build({ if: ref, then: true, $defs: { Predicate: predicate } }).success,
  ).toBe(true);
  expect(
    build({
      if: ref,
      then: true,
      $defs: { Predicate: predicate },
      properties: { invoice: ref },
    }).success,
  ).toBe(false);
});
it('reports missing delegated references even when recovering a property on retry', () => {
  const quantity = {
    type: 'integer',
    enum: [1, 2],
    if: { $ref: '#/$defs/No' },
    then: true,
  };
  const result = build({ properties: { quantity } });
  expect(result.success).toBe(false);
  expect(
    result.diagnostics.filter((d) => d.severity === 'error'),
  ).toMatchObject([
    {
      code: 'UNRESOLVED_SCHEMA_REFERENCE',
      documentPath: ['properties', 'quantity', 'if', '$ref'],
    },
  ]);
});
