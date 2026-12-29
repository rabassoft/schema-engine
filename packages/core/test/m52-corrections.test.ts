// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { expect, it } from 'vitest';
import {
  compileFormDefinition as compile,
  serializeFormDefinition,
} from '../src/compiler-entry.js';
import { loadFormDefinition } from '../src/runtime-entry.js';

const text = { type: 'string' };
const object = (properties: object, extra: object = {}) => ({
  type: 'object',
  properties,
  ...extra,
});
const doc = (properties: object, extra: object = {}) => ({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  ...object(properties, extra),
});
const when = (properties: object) => ({ if: true, then: { properties } });
const ref = (name: string) => ({ $ref: '#/$defs/' + name });
const street = object({ street: text });
const composed = { type: 'object', allOf: [street] };
function fields(schema: ReturnType<typeof doc>, expected: string[]) {
  const r = compile({ schema });
  expect(r.success, JSON.stringify(r.diagnostics)).toBe(true);
  if (!r.success) return;
  expect(r.definition.fields.map((f) => f.path.join('.')).sort()).toEqual(
    [...expected].sort(),
  );
  const loaded = loadFormDefinition(serializeFormDefinition(r.definition), {
    input: { schema },
  });
  expect(loaded.success).toBe(true);
}
function reject(schema: ReturnType<typeof doc>, key = 'zip') {
  const result = compile({ schema });
  expect(result.success).toBe(false);
  expect(result.diagnostics.find((d) => d.severity === 'error')).toMatchObject({
    code: 'INCOMPATIBLE_SCHEMA_COMPOSITION',
    parameters: { property: key },
  });
}
it('looks up declared children of a composed field for rules and literal values', () => {
  for (const rule of [
    { required: ['street'] },
    { const: { street: 'A' } },
    { enum: [{ street: 'A' }] },
    { properties: { street: { minLength: 2 } } },
  ]) {
    fields(doc({ address: composed }, when({ address: rule })), [
      'address.street',
    ]);
  }
  reject(doc({ address: composed }, when({ address: { const: { zip: 1 } } })));
});
it('follows nested static wrappers and references when restricting a collection', () => {
  const schema = doc(
    { rows: { type: 'array', items: ref('Row') } },
    {
      $defs: {
        Row: { allOf: [composed, ref('Other')] },
        Other: object({ town: text, id: text }, { required: ['id'] }),
      },
      ...when({ rows: { items: { required: ['street', 'town'] } } }),
    },
  );
  const result = compile({
    schema,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
  });
  expect(result.success, JSON.stringify(result.diagnostics)).toBe(true);
});
it('checks conditions in a static branch against its sibling declarations in either order', () => {
  const a = object({ a: text }, when({ b: { minLength: 2 } })),
    b = object({ b: text });
  for (const allOf of [
    [a, b],
    [b, a],
  ])
    fields(doc({ invoice: { type: 'object', allOf } }), [
      'invoice.a',
      'invoice.b',
    ]);
});
it('keeps the catalogs of two uses of the same static branch separate', () => {
  const A = object({ a: text }, when({ b: { minLength: 2 } }));
  const valid = { allOf: [ref('A'), object({ b: text })] };
  fields(doc({ first: valid }, { $defs: { A } }), ['first.a', 'first.b']);
  reject(
    doc(
      { first: valid, second: { allOf: [ref('A'), object({ c: text })] } },
      { $defs: { A } },
    ),
    'b',
  );
});
const cat = object(
  { kind: { ...text, const: 'cat' }, lives: { type: 'integer' } },
  { required: ['kind', 'lives'] },
);
const dog = object(
  { kind: { ...text, const: 'dog' }, barkVolume: { type: 'number' } },
  { required: ['kind'] },
);
const pet = object(
  { kind: { ...text, enum: ['cat', 'dog'] }, name: text },
  { required: ['kind'], oneOf: [cat, dog] },
);
const isCat = { properties: { kind: { const: 'cat' } } },
  limit = { properties: { lives: { maximum: 9 } } };
const controls = ['pet.kind', 'pet.name', 'pet.lives', 'pet.barkVolume'];
it('retains the discriminated editor when a rule limits a variant field', () => {
  fields(doc({ pet: { ...pet, if: isCat, then: limit } }), controls);
});
it('sees alternative properties from a document rule without accepting new names', () => {
  fields(
    doc(
      { pet },
      {
        if: { properties: { pet: isCat } },
        then: { properties: { pet: limit } },
      },
    ),
    controls,
  );
  reject(doc({ pet }, when({ pet: { required: ['zip'] } })));
});
it('makes common fields visible to conditions inside a referenced variant', () => {
  fields(
    doc(
      { pet: { ...pet, oneOf: [ref('Cat'), dog] } },
      { $defs: { Cat: { ...cat, ...when({ name: { minLength: 1 } }) } } },
    ),
    controls,
  );
});
it('keeps scalar restrictions over boolean declarations without inventing fields', () => {
  for (const x of [true, false, {}, ref('Flag')]) {
    fields(
      doc(
        { x },
        {
          $defs: { Flag: true },
          ...when({ x: { type: 'string', minLength: 1 } }),
        },
      ),
      ['x'],
    );
  }
  fields(doc({ x: true }, when({ x: { required: ['zip'] } })), ['x']);
});
it('distinguishes nested predicate-only definitions without relying on a root registry', () => {
  const address = {
    ...street,
    $defs: { Check: { ...street, ...when({ zip: text }) } },
  };
  for (const extra of [{}, { $defs: {} }])
    fields(
      doc(
        { address },
        {
          ...extra,
          if: { $ref: '#/properties/address/$defs/Check' },
          then: true,
        },
      ),
      ['address'],
    );
});
for (const key of ['then', 'else']) {
  it(
    'ignores a nested ' + key + ' without its own if but still checks pointers',
    () => {
      const orphan = { [key]: { required: ['zip'] } };
      fields(doc({ address: street }, when({ address: orphan })), [
        'address.street',
      ]);
      reject(
        doc({ address: street }, when({ address: { if: true, ...orphan } })),
      );
      const r = compile({
        schema: doc(
          { address: street },
          when({ address: { [key]: ref('Missing') } }),
        ),
      });
      expect(
        r.diagnostics.some((d) => d.code === 'UNRESOLVED_SCHEMA_REFERENCE'),
      ).toBe(true);
    },
  );
}
