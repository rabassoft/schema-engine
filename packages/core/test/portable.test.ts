// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { describe, expect, it, vi } from 'vitest';
import {
  compileFormDefinition,
  serializeFormDefinition,
  type FormDefinition,
} from '../src/compiler-entry.js';
import { createItemSession, loadFormDefinition } from '../src/runtime-entry.js';
import { createDefinitionView } from '../src/internal/definition-view.js';

const schema = {
  type: 'object',
  properties: {
    amount: { type: 'number', minimum: -0 },
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          flags: {
            type: 'object',
            additionalProperties: { type: 'string', enum: ['a', 'b'] },
          },
          format: {
            type: 'object',
            properties: {
              places: { type: 'number' },
              width: {
                anyOf: [
                  { type: 'number' },
                  { type: 'string', enum: ['auto', 'grow'] },
                ],
              },
            },
          },
        },
      },
    },
  },
};
const request = {
  schemaPolicy: 'strict' as const,
  schema,
  structuredValues: true,
  collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
  uiSchema: {
    fields: {
      rows: {
        item: {
          unlisted: 'omit',
          presentation: [
            {
              kind: 'section',
              id: 's',
              label: 'Fields',
              columns: 2,
              items: ['name', 'format.width', 'format.places', 'flags'],
            },
          ],
          fields: {
            'format.places': {
              visibleWhen: { scope: 'item', path: ['name'], equals: 'A' },
            },
          },
        },
      },
    },
  },
} as const;
const compiled = compileFormDefinition(request);
if (!compiled.success) throw Error(JSON.stringify(compiled.diagnostics));
const original = compiled.definition;
const artifact = serializeFormDefinition(original);

function roundTrip(input: FormDefinition) {
  const parsed: unknown = JSON.parse(
    JSON.stringify(serializeFormDefinition(input)),
  );
  const result = loadFormDefinition(parsed);
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  expect(result.definition).toStrictEqual(input);
  expect(result.definition).not.toBe(input);
  expect(serializeFormDefinition(result.definition)).toEqual(
    serializeFormDefinition(input),
  );
  return result.definition;
}

describe('portable definitions', () => {
  it('restores shared paths, signed zero, compact structured fields and preparation after JSON transport', () => {
    const copy = roundTrip(original);
    expect(copy.fields[0]).toBe(copy.nodes[0]);
    const entry = copy.presentation[0];
    if (entry?.kind !== 'form-node') throw Error('missing presentation');
    expect(entry.node).toBe(copy.fields[0]);
    const amount = copy.fields[0];
    if (amount?.kind !== 'number') throw Error('missing amount');
    expect(amount.constraints.minimum).toBe(-0);
    expect(Object.isFrozen(copy.fields[0])).toBe(true);
    expect(Object.isFrozen(artifact.records[0])).toBe(true);
    expect(createDefinitionView(copy)).toBe(createDefinitionView(copy));
    expect(() => serializeFormDefinition(structuredClone(copy))).toThrow(
      TypeError,
    );
  });
  it('keeps strict expectations after reorder and successive accepted edits', () => {
    const rows = [
      { id: 'b', name: 'B' },
      { id: 'a', name: 'A' },
    ];
    const session = createItemSession<{ rows: typeof rows }>();
    const selection = {
      definition: roundTrip(original),
      collection: ['rows'],
      itemId: 'a',
    };
    expect(session.project({ ...selection, value: { rows } })).toBeDefined();
    session.project({ ...selection, value: { rows: [...rows].reverse() } });
    const operation = {
      type: 'set-item-value',
      source: 'user',
      metadata: { id: 1, formId: 'editor' },
      identityProperty: 'id',
      target: { collectionPath: ['rows'], itemId: 'a', relativePath: ['name'] },
      value: 'AB',
      expected: { kind: 'value', value: 'A' },
    } as const;
    expect(session.apply(operation)).toMatchObject({
      success: true,
      item: { name: 'AB' },
    });
    expect(
      session.apply({
        ...operation,
        value: 'ABC',
        expected: { kind: 'value', value: 'AB' },
      }),
    ).toMatchObject({ success: true, item: { name: 'ABC' } });
    expect(session.apply(operation)).toMatchObject({
      success: false,
      diagnostics: [{ code: 'STALE_OPERATION' }],
    });
    expect(rows[1]?.name).toBe('A');
  });
  it('supports wizard scope links and ordinary property names', () => {
    const built = compileFormDefinition({
      schema: {
        type: 'object',
        properties: {
          first: { type: 'string' },
          constructor: { type: 'string' },
        },
      },
      uiSchema: {
        presentation: [
          {
            kind: 'wizard',
            id: 'flow',
            label: 'Flow',
            steps: [
              { kind: 'wizard-step', id: 'a', label: 'A', children: ['first'] },
              {
                kind: 'wizard-step',
                id: 'b',
                label: 'B',
                children: ['constructor'],
              },
            ],
          },
        ],
      },
    });
    if (!built.success) throw Error(JSON.stringify(built.diagnostics));
    roundTrip(built.definition);
  });
  it('does not freeze or retain caller-owned records', () => {
    const parsed = structuredClone(artifact);
    const loaded = loadFormDefinition(parsed);
    if (!loaded.success) throw Error('failed');
    expect(Object.isFrozen(parsed.records)).toBe(false);
    (parsed.records as unknown[]).length = 0;
    expect(serializeFormDefinition(loaded.definition)).toEqual(artifact);
  });
  it('fails closed on forged records, aliases, cycles, accessors and invalid definitions', () => {
    const getter = vi.fn(() => artifact.records);
    const cycle: unknown[] = [];
    cycle.push(cycle);
    const sparse = Array.from(artifact.records);
    Reflect.deleteProperty(sparse, '0');
    const corrupt = (extra: object) => ({
      ...artifact,
      records: [
        ...artifact.records.slice(0, -1),
        Object.assign({}, artifact.records.at(-1), extra),
      ],
    });
    for (const input of [
      null,
      original,
      { ...artifact, version: 3 },
      { ...artifact, format: 'other' },
      { ...artifact, records: sparse },
      { ...artifact, records: cycle },
      Object.defineProperty({ ...artifact }, 'records', { get: getter }),
      corrupt({ extra: true }),
      corrupt({ nodes: [-1] }),
      corrupt({ fields: [artifact.records.length - 1] }),
      corrupt({ nodes: [0] }),
      corrupt({ unlisted: 'other' }),
      corrupt({ fields: 42 }),
      { ...artifact, records: [...artifact.records, {}] },
    ]) {
      const failure = loadFormDefinition(input);
      expect(failure).toMatchObject({
        success: false,
        diagnostics: [{ code: 'INVALID_DEFINITION_ARTIFACT' }],
      });
      expect(Object.isFrozen(failure.diagnostics[0]?.parameters)).toBe(true);
      expect('definition' in failure).toBe(false);
    }
    expect(getter).not.toHaveBeenCalled();
  });
});

describe('artifact freshness', () => {
  it('checks schema or the entire input and preserves producer identity on reload', () => {
    const parsed: unknown = JSON.parse(JSON.stringify(artifact));
    expect(artifact.version).toBe(2);
    expect(loadFormDefinition(parsed, { schema }).success).toBe(true);
    const restored = loadFormDefinition(parsed, {
      input: structuredClone(request),
    });
    if (!restored.success) throw Error('load failed');
    expect(serializeFormDefinition(restored.definition)).toEqual(artifact);
    for (const input of [
      { ...request, schema: { ...schema, title: 'changed' } },
      { ...request, uiSchema: {} },
      { ...request, collectionPolicies: [] },
      { ...request, structuredValues: false },
    ]) {
      const failed = loadFormDefinition(parsed, { input });
      expect(failed).toMatchObject({
        success: false,
        diagnostics: [{ code: 'STALE_DEFINITION_ARTIFACT' }],
      });
      expect('definition' in failed).toBe(false);
      expect(Object.isFrozen(failed.diagnostics[0]?.parameters)).toBe(true);
    }
    expect(
      loadFormDefinition(parsed, { schema: { ...schema, title: 'changed' } }),
    ).toMatchObject({
      success: false,
      diagnostics: [{ parameters: { reason: 'schema-mismatch' } }],
    });
  });
  it('binds ordered JSON metadata at compilation, with defaults and no retention', () => {
    const properties = { a: { type: 'string' }, b: { type: 'number' } };
    const originalSchema = { type: 'object', properties };
    const changed = structuredClone(originalSchema);
    const built = compileFormDefinition({ schema: changed });
    if (!built.success) throw Error('compile');
    changed.properties.b.type = 'boolean';
    const emitted = serializeFormDefinition(built.definition);
    expect(loadFormDefinition(emitted, { schema: changed }).success).toBe(
      false,
    );
    expect(
      loadFormDefinition(emitted, {
        input: {
          structuredValues: true,
          extendedConditions: true,
          uiSchema: {},
          schema: originalSchema,
          collectionPolicies: [],
        },
      }).success,
    ).toBe(true);
    const reordered = {
      type: 'object',
      properties: { b: properties.b, a: properties.a },
    };
    const accepted = loadFormDefinition(emitted, { schema: reordered });
    if (!accepted.success) throw Error('reordered schema rejected');
    expect(accepted.definition.fields.map((f) => f.path)).toEqual([
      ['a'],
      ['b'],
    ]);
    expect(
      loadFormDefinition(emitted, { input: { schema: reordered } }),
    ).toMatchObject({
      success: false,
      diagnostics: [{ parameters: { reason: 'input-mismatch' } }],
    });
    const rebuilt = compileFormDefinition({ schema: reordered });
    if (!rebuilt.success) throw Error('recompile');
    expect(rebuilt.definition.fields.map((f) => f.path)).toEqual([
      ['b'],
      ['a'],
    ]);
    expect(
      loadFormDefinition(artifact, {
        schema: JSON.parse(JSON.stringify(schema)) as unknown,
      }).success,
    ).toBe(false);
  });
  it('accepts reordered object members inside arrays and keeps array order significant', () => {
    const source = {
      type: 'object',
      properties: {
        width: {
          anyOf: [
            { type: 'number' },
            { type: 'string', enum: ['auto', 'grow'] },
          ],
        },
      },
    };
    const input = { schema: source, structuredValues: true };
    const built = compileFormDefinition(input);
    if (!built.success) throw Error(JSON.stringify(built.diagnostics));
    const file = serializeFormDefinition(built.definition);
    const options = ['auto', 'grow'];
    const reordered = {
      properties: {
        width: {
          anyOf: [{ type: 'number' }, { enum: options, type: 'string' }],
        },
      },
      type: 'object',
    };
    expect(loadFormDefinition(file, { schema: reordered }).success).toBe(true);
    expect(
      loadFormDefinition(file, { input: { ...input, schema: reordered } }),
    ).toMatchObject({
      success: false,
      diagnostics: [{ parameters: { reason: 'input-mismatch' } }],
    });
    expect(options).toEqual(['auto', 'grow']);
    options.reverse();
    expect(loadFormDefinition(file, { schema: reordered })).toMatchObject({
      success: false,
      diagnostics: [{ parameters: { reason: 'schema-mismatch' } }],
    });
  });
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])(
    'requires regeneration of producer %i even without an expectation',
    (producerVersion) => {
      expect(artifact).toMatchObject({ version: 2, producerVersion: 12 });
      for (const expected of [undefined, { schema }, { input: request }]) {
        expect(
          loadFormDefinition({ ...artifact, producerVersion }, expected),
        ).toMatchObject({
          success: false,
          diagnostics: [
            {
              code: 'STALE_DEFINITION_ARTIFACT',
              parameters: { reason: 'producer-mismatch' },
            },
          ],
        });
      }
    },
  );
  it('keeps v1 readable and refuses unverifiable, unknown or malformed revisions', () => {
    const legacy = {
      format: artifact.format,
      version: 1,
      records: artifact.records,
    };
    const loaded = loadFormDefinition(legacy);
    if (!loaded.success) throw Error('v1');
    expect(serializeFormDefinition(loaded.definition)).toEqual(legacy);
    expect(loadFormDefinition(legacy, { schema })).toMatchObject({
      success: false,
      diagnostics: [
        {
          code: 'STALE_DEFINITION_ARTIFACT',
          parameters: { reason: 'missing-fingerprint' },
        },
      ],
    });
    expect(
      loadFormDefinition({ ...artifact, producerVersion: 999 }),
    ).toMatchObject({
      success: false,
      diagnostics: [
        {
          code: 'STALE_DEFINITION_ARTIFACT',
          parameters: { reason: 'producer-mismatch' },
        },
      ],
    });
    for (const mutation of [
      { producerVersion: 0 },
      { schemaFingerprint: '' },
      { inputFingerprint: null },
      { version: 1 },
      { extra: true },
      { producerVersion: 2.5 },
    ]) {
      expect(loadFormDefinition({ ...artifact, ...mutation })).toMatchObject({
        success: false,
        diagnostics: [{ code: 'INVALID_DEFINITION_ARTIFACT' }],
      });
    }
  });
  it('never invokes accessors or reads sparse, cyclic or exotic verification metadata', () => {
    const getter = vi.fn(() => schema);
    const cycle: unknown[] = [];
    cycle.push(cycle);
    for (const bad of [
      {},
      null,
      { schema, input: request },
      { schema: cycle },
      { schema: new Array<unknown>(2) },
      { schema: new Date() },
      Object.defineProperty({}, 'schema', { get: getter, enumerable: true }),
      {
        input: Object.defineProperty({ ...request }, 'uiSchema', {
          get: getter,
        }),
      },
    ]) {
      expect(
        loadFormDefinition(artifact, bad as { schema: unknown }),
      ).toMatchObject({
        success: false,
        diagnostics: [{ code: 'INVALID_DEFINITION_ARTIFACT' }],
      });
    }
    for (const records of [
      [Object.defineProperty({}, 'kind', { get: getter, enumerable: true })],
      [[Object.defineProperty([0], '0', { get: getter })]],
      [[Infinity]],
      [[[1, 2]]],
      [[[0]]],
      [Object.assign([], { x: 1 })],
      [new Date()],
      [{ value: cycle }],
    ]) {
      expect(loadFormDefinition({ ...artifact, records }).success).toBe(false);
    }
    expect(getter).not.toHaveBeenCalled();
  });
});

it('keeps uninspectable optional metadata on the unchecked legacy path', () => {
  const bad = Object.defineProperty(
    { type: 'object', properties: { title: { type: 'string' } } },
    'ignored',
    { value: undefined, enumerable: false },
  );
  const result = compileFormDefinition({ schemaPolicy: 'strict', schema: bad });
  if (!result.success) throw Error('compile');
  const artifact = serializeFormDefinition(result.definition);
  expect(artifact.version).toBe(1);
  expect(loadFormDefinition(artifact).success).toBe(true);
  expect(loadFormDefinition(artifact, { schema: {} }).success).toBe(false);
});
it('preserves ordered JSON keys, shared input and deep metadata without retaining references', () => {
  const key = { type: 'string' };
  const schema = {
    type: 'object',
    properties: { ['__proto__']: key, constructor: key },
  };
  const result = compileFormDefinition({ schema });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  const artifact = serializeFormDefinition(result.definition);
  const copy: unknown = JSON.parse(JSON.stringify(schema));
  expect(loadFormDefinition(artifact, { schema: copy }).success).toBe(true);
  let deep: unknown = {};
  for (let index = 0; index < 10000; index++) deep = { deep };
  expect(loadFormDefinition(artifact, { schema: deep })).toMatchObject({
    success: false,
    diagnostics: [{ code: 'STALE_DEFINITION_ARTIFACT' }],
  });
});

it('rejects unmanaged field members even when the record doubles as a predicate', () => {
  const field = (name: string, path: number, constraints: number) => ({
    key: JSON.stringify([name]),
    name,
    path: [path],
    required: false,
    nullable: false,
    label: name,
    kind: 'string',
    constraints: [constraints],
  });
  const records = [
    ['mode'],
    {},
    {
      ...field('mode', 0, 1),
      sourcePath: [0],
      equals: 'show',
      extra: 'ignored',
    },
    ['target'],
    {},
    { ...field('target', 3, 4), visibleWhen: [2] },
    [[2], [5]],
    { kind: 'form-node', node: [2] },
    { kind: 'form-node', node: [5] },
    [[7], [8]],
    { nodes: [6], fields: [6], presentation: [9] },
  ];
  expect(
    loadFormDefinition({ version: 1, format: 'schema-engine', records }),
  ).toMatchObject({
    success: false,
    diagnostics: [{ code: 'INVALID_DEFINITION_ARTIFACT' }],
  });
});
