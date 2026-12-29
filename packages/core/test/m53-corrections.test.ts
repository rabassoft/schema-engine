// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { expect, it } from 'vitest';
import {
  compileFormDefinition as compile,
  serializeFormDefinition,
} from '../src/compiler-entry.js';
import { loadFormDefinition } from '../src/runtime-entry.js';

const text = { type: 'string' };
const root = { $schema: 'https://json-schema.org/draft/2020-12/schema' };
const record = (properties: object, rules: object = {}) => ({
  type: 'object',
  properties,
  ...rules,
});
const doc = (properties: object, rules: object = {}) => ({
  ...root,
  ...record(properties, rules),
});
const ref = (name: string) => ({ $ref: '#/$defs/' + name });
const street = record({ street: text });
const need = { required: ['zip'] };
const dep = { dependentRequired: { street: ['zip'] } };
const clauses = [
  { if: true, then: need },
  { if: false, else: need },
  { dependentSchemas: { street: need } },
  dep,
];
const when = (properties: object) => ({ if: true, then: { properties } });
const target = { ...street, ...dep };

function valid(schema: object) {
  const before = JSON.stringify(schema);
  const result = compile({ schema });
  expect(JSON.stringify(schema)).toBe(before);
  if (!result.success) throw new Error(JSON.stringify(result.diagnostics));
  const artifact = serializeFormDefinition(result.definition);
  expect(loadFormDefinition(artifact, { input: { schema } }).success).toBe(
    true,
  );
  return result;
}
function missing(schema: object, path?: (string | number)[]) {
  const r = compile({ schema });
  expect(r.success).toBe(false);
  expect(r.diagnostics.find((d) => d.severity === 'error')).toMatchObject({
    code: 'INCOMPATIBLE_SCHEMA_COMPOSITION',
    parameters: { property: 'zip' },
    ...(path && { documentPath: path }),
  });
}

it('checks direct dependencies and consequences on static wrappers with or without type', () => {
  for (const type of [{}, { type: 'object' }]) {
    const base = {
      ...root,
      ...type,
      allOf: [street, record({ country: text })],
    };
    missing({ ...base, ...dep }, ['dependentRequired', 'street', 0]);
    for (const clause of clauses) missing({ ...base, ...clause });
    missing({ ...base, dependentRequired: { zip: ['country'] } }, [
      'dependentRequired',
      'zip',
    ]);
    expect(
      valid({
        ...base,
        dependentRequired: { street: ['country'] },
      }).definition.fields.map((f) => f.path),
    ).toEqual([['street'], ['country']]);
  }
});
it('checks nested and referenced compositions against all siblings', () => {
  const nested = { allOf: [ref('Street'), record({ country: text })], ...dep };
  const r = valid(
    doc({ invoice: nested, label: text }, { $defs: { Street: street } }),
  );
  expect(r.definition.fields[0]).toMatchObject({
    shape: { kind: 'json', opaqueSchema: nested },
  });
  expect(
    r.diagnostics.find((d) => d.parameters.property === 'zip')?.parameters
      .ownerPath,
  ).toEqual(['properties', 'invoice']);
  valid({
    ...root,
    allOf: [nested, record({ zip: text })],
    $defs: { Street: street },
  });
});

const invoice = (child: object) =>
  record({ child, label: text }, { if: true, then: { required: ['missing'] } });
it('keeps a recovered parent when its list or composed child would otherwise fail', () => {
  for (const clause of clauses) {
    const bad = { ...street, ...clause };
    for (const child of [
      { type: 'array', items: bad },
      { allOf: [bad, record({ country: text })] },
    ]) {
      const owner = invoice(child);
      const r = valid(doc({ invoice: owner, other: text }));
      expect(r.definition.fields.map((f) => f.path)).toEqual([
        ['invoice'],
        ['other'],
      ]);
      expect(r.definition.fields[0]).toMatchObject({
        shape: { kind: 'json', opaqueSchema: owner },
      });
      expect(
        r.diagnostics
          .filter((d) => d.parameters.property)
          .map((d) => d.parameters.property),
      ).toEqual(['missing']);
    }
  }
});
it('discards structural failures only for the replaced uses of a reference', () => {
  const properties = { invoice: invoice(ref('A')), other: text };
  const $defs = { A: target };
  for (const schema of [
    { ...root, type: 'object', $defs, properties },
    { ...doc(properties), $defs },
  ]) {
    valid(schema);
    missing({ ...schema, properties: { ...properties, live: ref('A') } }, [
      '$defs',
      'A',
      'dependentRequired',
      'street',
      0,
    ]);
  }
});
it('preserves independent diagnostics inside an opaque parent', () => {
  for (const [name, code] of [
    ['Absent', 'UNRESOLVED_SCHEMA_REFERENCE'],
    ['A', 'CYCLIC_SCHEMA_REFERENCE'],
  ]) {
    const r = compile({
      schema: doc(
        { invoice: invoice(ref('A')) },
        { $defs: { A: { ...target, if: ref(name!) } } },
      ),
    });
    expect(r.success).toBe(false);
    expect(r.diagnostics.some((d) => d.code === code)).toBe(true);
  }
  const r = valid(
    doc(
      { invoice: invoice(ref('A')) },
      { $defs: { A: { ...target, minLenght: 1 } } },
    ),
  );
  expect(
    r.diagnostics
      .filter((d) => d.code === 'UNKNOWN_SCHEMA_KEYWORD')
      .map((d) => d.documentPath),
  ).toEqual([['$defs', 'A', 'minLenght']]);
});
it('keeps list items projected to JSON for structural constraints and literals', () => {
  for (const items of [
    { minProperties: 1 },
    { not: { type: 'string' } },
    { if: true, then: need },
    dep,
  ]) {
    for (const rule of [
      { contains: need },
      { items: need },
      { const: [{ zip: 'A' }] },
      { enum: [[{ zip: 'A' }]] },
    ]) {
      const r = valid(
        doc({ rows: { type: 'array', items } }, when({ rows: rule })),
      );
      expect(r.definition.fields[0]).toMatchObject({
        shape: { kind: 'list', item: { kind: 'json' } },
      });
      expect(r.diagnostics.some((d) => d.documentPath?.[2] === 'items')).toBe(
        true,
      );
    }
  }
  for (const items of [street, text])
    missing(
      doc(
        { rows: { type: 'array', items } },
        when({ rows: { contains: need } }),
      ),
    );
});
const map = (additionalProperties: object) => ({
  type: 'object',
  additionalProperties,
});
it('checks typed records inside maps and nested maps while keeping dynamic keys free', () => {
  for (const clause of clauses) {
    const bad = { ...street, additionalProperties: false, ...clause };
    for (const cities of [
      map(bad),
      map(map(bad)),
      { type: 'array', items: map(bad) },
    ])
      missing(doc({ cities }));
  }
  const r = valid(
    doc(
      { cities: map(street) },
      when({
        cities: { required: ['rome'], dependentRequired: { rome: ['milan'] } },
      }),
    ),
  );
  expect(r.definition.fields[0]).toMatchObject({
    shape: { kind: 'map', value: { kind: 'record' } },
  });
});
it('checks rules on a typed map value under a dynamic key', () => {
  const cities = map(street);
  for (const rule of [
    { properties: { rome: need } },
    { const: { rome: { zip: 1 } } },
    { enum: [{ rome: { zip: 1 } }] },
  ])
    missing(doc({ cities }, when({ cities: rule })));
  valid(
    doc(
      { cities },
      when({ cities: { properties: { rome: { required: ['street'] } } } }),
    ),
  );
  valid(
    doc({ cities: map({}) }, when({ cities: { properties: { rome: need } } })),
  );
});
it('delegates the same branch members with definitions before or after their opaque use', () => {
  const properties = {
    address: { anyOf: [ref('A'), { type: 'null' }] },
    label: text,
  };
  const $defs = {
    A: {
      ...street,
      allOf: [
        { required: ['street'] },
        { if: true, then: { required: ['street'] } },
      ],
    },
  };
  for (const schema of [
    { ...root, type: 'object', $defs, properties },
    doc(properties, { $defs }),
  ]) {
    const r = valid(schema);
    expect(
      r.diagnostics
        .filter((d) => d.documentPath?.[0] === '$defs')
        .map((d) => d.documentPath),
    ).toEqual([
      ['$defs', 'A', 'allOf', 0, 'required'],
      ['$defs', 'A', 'allOf', 1, 'if'],
      ['$defs', 'A', 'allOf', 1, 'then'],
    ]);
  }
});

it('delegates key patterns while checking fixed children of a typed map value', () => {
  const cities = map(street);
  valid(
    doc(
      { cities },
      when({
        cities: { patternProperties: { '^it': { required: ['street'] } } },
      }),
    ),
  );
  const constrained = { ...cities, ...when({ rome: need }) };
  const recovered = valid(doc({ cities: constrained }));
  expect(recovered.definition.fields[0]).toMatchObject({
    shape: { kind: 'json', opaqueSchema: constrained },
  });
  expect(
    recovered.diagnostics.find((d) => d.parameters.property === 'zip')
      ?.documentPath,
  ).toEqual([
    'properties',
    'cities',
    'then',
    'properties',
    'rome',
    'required',
    0,
  ]);
  missing(
    doc({ cities }, when({ cities: { patternProperties: { '^it': need } } })),
  );
});

it('preserves sibling editors when a referenced child needs opaque recovery regardless of source order', () => {
  const $defs = { A: record({ address: target }) };
  const properties = {
    invoice: record(
      { details: ref('A'), label: text },
      when({ details: { properties: { address: need } } }),
    ),
  };
  for (const schema of [
    { ...root, type: 'object', $defs, properties },
    doc(properties, { $defs }),
  ]) {
    const r = valid(schema);
    expect(r.definition.fields.map((f) => f.path.join('.'))).toEqual([
      'invoice.details.address',
      'invoice.label',
    ]);
  }
});

it('checks sibling rules at the authored reference, including chained uses', () => {
  const paths = [
    ['then', 'required', 0],
    ['else', 'required', 0],
    ['dependentSchemas', 'street', 'required', 0],
    ['dependentRequired', 'street', 0],
  ];
  const $defs = { Street: street, Alias: ref('Street') };
  clauses.forEach((rule, index) => {
    const address = { ...ref('Alias'), ...rule };
    missing(doc({ address, other: ref('Street') }, { $defs }), [
      'properties',
      'address',
      ...paths[index]!,
    ]);
  });
  missing(
    doc(
      { address: ref('Rule') },
      { $defs: { ...$defs, Rule: { ...ref('Street'), ...dep } } },
    ),
    ['$defs', 'Rule', 'dependentRequired', 'street', 0],
  );
});

it('keeps reference checks local to editable uses and composed catalogs', () => {
  const $defs = {
    Street: street,
    Map: { type: 'object', additionalProperties: text },
  };
  const branch = { ...ref('Street'), ...dep };
  valid({ ...root, $defs, allOf: [branch, record({ zip: text })] });
  missing({ ...root, $defs, allOf: [branch, record({ other: text })] }, [
    'allOf',
    0,
    'dependentRequired',
    'street',
    0,
  ]);
  valid(
    doc(
      {
        other: ref('Street'),
        invoice: invoice(branch),
        map: { ...ref('Map'), ...dep },
      },
      { $defs },
    ),
  );
  valid(
    doc(
      {
        address: { ...ref('Street'), if: true, then: { required: ['street'] } },
      },
      { $defs },
    ),
  );
  valid(
    doc(
      { address: ref('Street') },
      {
        $defs: { ...$defs, Unused: branch },
        if: branch,
        then: { required: ['address'] },
      },
    ),
  );
});

it('does not impose a fixed object catalog on scalar or list references', () => {
  for (const Target of [text, { type: 'array', items: text }]) {
    const $defs = { Target, Alias: ref('Target') };
    valid(doc({ value: { ...ref('Alias'), ...dep } }, { $defs }));
  }
});
