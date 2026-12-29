// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { expect, it } from 'vitest';
import {
  compileFormDefinition as compile,
  serializeFormDefinition,
} from '../src/compiler-entry.js';
import { loadFormDefinition } from '../src/runtime-entry.js';

const text = { type: 'string' };
const street = { type: 'object', properties: { street: text } };
const map = { type: 'object', additionalProperties: text };
const nullable = { anyOf: [street, { type: 'null' }] };
const es = { required: ['country'], properties: { country: { const: 'ES' } } };
const root = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
};
const need = { required: ['street'] };
const wraps = {
  then: (then: object) => ({ if: es, then }),
  else: (other: object) => ({ if: es, else: other }),
  dependentSchemas: (then: object) => ({ dependentSchemas: { country: then } }),
  allOf: (then: object) => ({ allOf: [{ if: es, then }] }),
};
function invoice(
  address: unknown,
  rule: object,
  wrap = wraps.then as (then: object) => object,
) {
  return {
    type: 'object',
    properties: { country: text, address, label: text },
    ...wrap({ properties: { address: rule } }),
  };
}
function preserves(schema: object, shape: string, nested = false) {
  const r = compile({ schema });
  expect(r.success, JSON.stringify(r.diagnostics)).toBe(true);
  if (!r.success) return;
  const prefix = nested ? 'invoice.' : '';
  expect(r.definition.fields.map((f) => f.path.join('.'))).toEqual(
    ['country', 'address', 'label'].map((name) => prefix + name),
  );
  expect(r.definition.fields[1]).toMatchObject({
    kind: 'structured-value',
    shape: { kind: shape },
  });
  expect(
    r.diagnostics.some(
      (d) =>
        d.code === 'EXTERNAL_SCHEMA_VALIDATION' &&
        d.parameters.keyword !== 'opaque',
    ),
  ).toBe(true);
  expect(
    r.diagnostics.some((d) => d.parameters.reason === 'undeclared-property'),
  ).toBe(false);
  const artifact = serializeFormDefinition(r.definition);
  expect(loadFormDefinition(artifact, { input: { schema } }).success).toBe(
    true,
  );
}
for (const [name, wrap] of Object.entries(wraps)) {
  it('retains a typed map and a nullable JSON editor under ' + name, () => {
    for (const [address, shape] of [
      [map, 'map'],
      [nullable, 'json'],
    ] as const) {
      for (const rule of [
        need,
        { properties: { street: { minLength: 1 } } },
        { const: { street: 'A' } },
        { enum: [{ street: 'A' }] },
      ]) {
        const owner = invoice(address, rule, wrap);
        preserves({ ...root, ...owner }, shape);
        preserves({ ...root, properties: { invoice: owner } }, shape, true);
      }
    }
  });
}
for (const [name, address] of Object.entries({
  free: { type: 'object' },
  any: {},
  boolean: true,
  pattern: { type: 'object', patternProperties: { '^s': text } },
  oneOf: { oneOf: nullable.anyOf },
  nullableType: { ...street, type: ['object', 'null'] },
  recovered: { ...street, patternProperties: { '^z': text } },
})) {
  it('delegates structure inside the whole editor for ' + name, () => {
    preserves({ ...root, ...invoice(address, { required: ['zip'] }) }, 'json');
  });
}
it('delegates array literals and contains at a free value or unconstrained list', () => {
  for (const address of [
    true,
    {},
    { type: 'array' },
    { type: 'array', items: true },
  ])
    for (const clause of [
      { const: [{ street: 'a' }] },
      { enum: [[{ street: 'a' }]] },
      { contains: need },
      { items: need },
    ])
      preserves({ ...root, ...invoice(address, clause) }, 'json');
});
it('follows referenced declaration and constraint without obscuring other fields', () => {
  for (const address of [map, nullable]) {
    const schema = {
      ...root,
      $defs: { Target: address, Rule: need },
      ...invoice({ $ref: '#/$defs/Target' }, { $ref: '#/$defs/Rule' }),
    };
    preserves(schema, address === map ? 'map' : 'json');
  }
});
it('keeps reference and keyword diagnostics behind an open boundary', () => {
  for (const address of [map, nullable, true]) {
    const r = compile({
      schema: {
        ...root,
        ...invoice(address, {
          properties: { street: { $ref: '#/$defs/Missing' } },
        }),
      },
    });
    expect(r.success).toBe(false);
    expect(
      r.diagnostics.find((d) => d.code === 'UNRESOLVED_SCHEMA_REFERENCE')
        ?.documentPath,
    ).toEqual([
      'then',
      'properties',
      'address',
      'properties',
      'street',
      '$ref',
    ]);
    const typo = compile({
      schema: {
        ...root,
        ...invoice(address, { properties: { street: { minLenght: 1 } } }),
      },
    });
    expect(
      typo.diagnostics.filter((d) => d.code === 'UNKNOWN_SCHEMA_KEYWORD'),
    ).toHaveLength(1);
  }
});
it('checks fixed children even alongside a map and inside list records', () => {
  const list = { type: 'array', items: street } as const;
  for (const [address, rule] of [
    [street, { required: ['zip'] }],
    [list, { contains: { required: ['zip'] } }],
    [list, { const: [{ zip: '1' }] }],
    [text, { const: { zip: 1 } }],
  ] as const) {
    const r = compile({ schema: { ...root, ...invoice(address, rule) } });
    expect(r.success).toBe(false);
    expect(
      r.diagnostics.find((d) => d.severity === 'error')?.parameters.property,
    ).toBe('zip');
  }
});
it('distinguishes a direct false prohibition from required names and false data', () => {
  const forbid = { properties: { zip: false } };
  for (const wrap of Object.values(wraps)) {
    const r = compile({
      schema: { ...root, ...invoice(street, forbid, wrap) },
    });
    expect(r.success).toBe(true);
    if (r.success)
      expect(r.definition.fields[1]?.path).toEqual(['address', 'street']);
  }
  for (const rule of [
    { ...forbid, required: ['zip'] },
    { const: { zip: false } },
    { enum: [{ zip: false }] },
  ])
    expect(
      compile({ schema: { ...root, ...invoice(street, rule) } }).success,
    ).toBe(false);
});
it('checks direct dependentRequired triggers and dependent indexes including items', () => {
  const properties = { country: text, label: text };
  for (const [dependentRequired, path] of [
    [{ country: ['label', 'zip'] }, ['country', 1]],
    [{ zip: ['label'] }, ['zip']],
  ] as const) {
    const owner = { type: 'object', properties, dependentRequired };
    for (const collection of [false, true]) {
      const schema = collection
        ? {
            ...root,
            properties: {
              rows: {
                type: 'array',
                items: { ...owner, required: ['country'] },
              },
            },
          }
        : { ...root, ...owner };
      const r = compile({
        schema,
        ...(collection && {
          collectionPolicies: [
            { path: ['rows'], itemIdentityProperty: 'country' },
          ],
        }),
      });
      expect(r.success).toBe(false);
      expect(r.diagnostics.find((d) => d.severity === 'error')).toMatchObject({
        code: 'INCOMPATIBLE_SCHEMA_COMPOSITION',
        documentPath: [
          ...(collection ? ['properties', 'rows', 'items'] : []),
          'dependentRequired',
          ...path,
        ],
        parameters: { property: 'zip' },
      });
    }
  }
  const valid = compile({
    schema: { ...root, properties, dependentRequired: { country: ['label'] } },
  });
  expect(valid.success).toBe(true);
  if (valid.success) expect(valid.definition.fields[1]?.required).toBe(false);
});
it('recovers only the nested owner of an invalid dependency', () => {
  const owner = {
    type: 'object',
    properties: { country: text },
    dependentRequired: { country: ['zip'] },
  };
  const r = compile({
    schema: { ...root, properties: { owner, label: text } },
  });
  expect(r.success).toBe(true);
  if (r.success)
    expect(r.definition.fields[0]).toMatchObject({
      shape: { kind: 'json', opaqueSchema: owner },
    });
  expect(
    r.diagnostics.find((d) => d.parameters.property === 'zip')?.parameters
      .ownerPath,
  ).toEqual(['properties', 'owner']);
});
it('allows typed consequence annotations without interpreting examples as schemas', () => {
  const result = (annotations: object) =>
    compile({
      schema: {
        ...root,
        properties: { country: text },
        allOf: [
          {
            if: es,
            then: { required: ['country'], ...annotations },
            else: { properties: { zip: false }, ...annotations },
          },
        ],
      },
    });
  const r = result({
    title: 'T',
    description: 'D',
    $comment: 'C',
    examples: [{ $ref: '#/$defs/Missing', minLenght: 1 }],
  });
  expect(r.success).toBe(true);
  expect(r.diagnostics.map((d) => d.documentPath)).toEqual(
    ['if', 'then', 'else'].map((k) => ['allOf', 0, k]),
  );
  for (const invalid of [
    { title: 1 },
    { examples: {} },
    { description: false },
    { $comment: [] },
    { default: 1 },
  ])
    expect(result(invalid).success).toBe(false);
});
it('retains strict policy and the original metadata for opaque children', () => {
  const schema = { ...root, ...invoice(nullable, need) };
  expect(compile({ schema, schemaPolicy: 'strict' }).success).toBe(false);
  const r = compile({ schema });
  expect(r.success).toBe(true);
  if (r.success)
    expect(r.definition.fields[1]).toMatchObject({
      shape: { kind: 'json', opaqueSchema: nullable },
    });
});

it('checks a shared target only when reached by an editor with fixed children', () => {
  const Target = { ...street, dependentRequired: { street: ['zip'] } };
  const shared = { $ref: '#/$defs/Target' };
  const address = { anyOf: [shared, { type: 'null' }] };
  const schema = {
    ...root,
    $defs: { Target },
    properties: { country: text, address, label: text },
  };
  preserves(schema, 'json');
  const fixed = compile({
    schema: { ...schema, properties: { ...schema.properties, fixed: shared } },
  });
  expect(fixed.success).toBe(false);
  expect(fixed.diagnostics.find((d) => d.severity === 'error')).toMatchObject({
    documentPath: ['$defs', 'Target', 'dependentRequired', 'street', 0],
    parameters: { property: 'zip' },
  });
  const broken = compile({
    schema: {
      ...schema,
      $defs: {
        Target: { ...street, if: { $ref: '#/$defs/Missing' }, then: false },
      },
    },
  });
  expect(broken.success).toBe(false);
  expect(
    broken.diagnostics.some((d) => d.code === 'UNRESOLVED_SCHEMA_REFERENCE'),
  ).toBe(true);
});
