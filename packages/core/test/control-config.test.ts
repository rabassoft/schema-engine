// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  createControlledFormRuntime,
  inspectFieldState,
} from '../src/index.js';
import { expect, it } from 'vitest';
import {
  compileFormDefinition,
  serializeFormDefinition,
} from '../src/compiler-entry.js';
import { loadFormDefinition } from '../src/runtime-entry.js';
import { captureDefinition } from '../src/internal/capture-definition.js';

const $schema = 'https://json-schema.org/draft/2020-12/schema';
const leaf = { type: 'string' };
const schema = { $schema, type: 'object', properties: { name: leaf } };
function build(uiSchema: unknown, source: unknown = schema) {
  const result = compileFormDefinition({ schema: source, uiSchema });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  expect(result.diagnostics).toEqual([]);
  return result.definition;
}
const fields = (config: unknown) => ({
  name: { control: { name: 'relation', config } },
});
it('preserves frozen controls on fields, nested properties and row templates', () => {
  const config = { source: ['one'], showLabel: 'not an engine option' };
  const object = { type: 'object', properties: { name: leaf } };
  const source = {
    $schema,
    type: 'object',
    properties: {
      name: leaf,
      home: object,
      rows: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id'],
          properties: { id: leaf, name: leaf, home: object },
        },
      },
    },
  };
  const group = { fields: fields(config) };
  const input = {
    schema: source,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
    uiSchema: {
      fields: {
        ...group.fields,
        home: group,
        rows: { item: { fields: { ...group.fields, home: group } } },
      },
    },
  };
  const result = compileFormDefinition(input);
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  expect(result.diagnostics).toEqual([]);
  const artifact = serializeFormDefinition(result.definition);
  expect(artifact).toMatchObject({ producerVersion: 13 });
  const restored = loadFormDefinition(JSON.parse(JSON.stringify(artifact)), {
    input,
  });
  if (!restored.success) throw Error(JSON.stringify(restored.diagnostics));
  config.source[0] = 'two';
  for (const d of [
    result.definition,
    captureDefinition(result.definition).definition,
    restored.definition,
  ]) {
    const control = {
      name: 'relation',
      config: { ...config, source: ['one'] },
    };
    expect(d.nodes).toMatchObject([
      { control },
      { children: [{ control }] },
      { item: { children: [{ control }, { children: [{ control }] }] } },
    ]);
    expect(Object.isFrozen(d.fields[0]?.control?.config)).toBe(true);
  }
  expect(loadFormDefinition({ ...artifact, producerVersion: 12 }).success).toBe(
    false,
  );
  expect(
    loadFormDefinition({
      format: artifact.format,
      version: 1,
      records: artifact.records,
    }).success,
  ).toBe(false);
});
it('uses producer 12 without options even for properties named control and config', () => {
  const a = serializeFormDefinition(
    build(
      { fields: { control: { label: 'config' } } },
      { $schema, type: 'object', properties: { control: leaf, config: leaf } },
    ),
  );
  expect(a).toMatchObject({ producerVersion: 12 });
  expect(loadFormDefinition({ ...a, producerVersion: 13 }).success).toBe(false);
});
it('validates names and controls even on load', () => {
  const a = serializeFormDefinition(
    build({ fields: { name: { control: { name: 'relation' } } } }),
  );
  expect(a).toMatchObject({ producerVersion: 13 });
  const records = a.records.map((r) =>
    r && typeof r === 'object' && 'name' in r && r.name === 'relation'
      ? { ...r, name: ' ' }
      : r,
  );
  expect(loadFormDefinition({ ...a, records }).success).toBe(false);
  for (const control of [
    { name: '' },
    { name: 2 },
    { name: 'ok', extra: 1 },
    null,
  ]) {
    expect(
      compileFormDefinition({
        schema,
        uiSchema: { fields: { name: { control } } },
      }).success,
    ).toBe(false);
  }
});
it.each(['tabs', 'accordion'])(
  'carries nested presentation config for %s',
  (kind) => {
    const config = { icon: 'receipt', showMove: 'custom' };
    const grid = {
      kind: 'grid',
      id: 'g',
      label: 'G',
      config,
      columns: 2,
      items: [{ child: 'name', config }],
    };
    const panel = {
      kind: 'panel',
      id: 'p',
      label: 'P',
      config,
      children: [grid],
    };
    const section = {
      kind: 'section',
      id: 's',
      label: 'S',
      config,
      children: [{ kind, id: 't', label: 'T', config, panels: [panel] }],
    };
    const a = serializeFormDefinition(build({ presentation: [section] }));
    expect(a).toMatchObject({ producerVersion: 13 });
    const restored = loadFormDefinition(a);
    expect(restored).toMatchObject({
      success: true,
      definition: {
        presentation: [
          {
            config,
            children: [
              {
                config,
                panels: [
                  { config, children: [{ config, items: [{ config }] }] },
                ],
              },
            ],
          },
        ],
      },
    });
  },
);
it('never runs accessors and rejects inexact JSON at its path', () => {
  let reads = 0;
  const bad = {
    get items() {
      reads++;
      return 1;
    },
  };
  for (const data of [
    bad,
    { items: () => 0 },
    { items: Infinity },
    { items: undefined },
  ]) {
    const result = compileFormDefinition({
      schema,
      uiSchema: { fields: fields(data) },
    });
    expect(result).toMatchObject({
      success: false,
      diagnostics: [
        { documentPath: ['fields', 'name', 'control', 'config', 'items'] },
      ],
    });
  }
  const result = compileFormDefinition({
    schema,
    uiSchema: {
      presentation: [
        {
          kind: 'section',
          id: 's',
          label: 'S',
          children: ['name'],
          config: bad,
        },
      ],
    },
  });
  expect(result).toMatchObject({
    success: false,
    diagnostics: [{ documentPath: ['presentation', 0, 'config', 'items'] }],
  });
  expect(reads).toBe(0);
});
it('preserves compact cell metadata and checks span alignment', () => {
  const config = { icon: 'small' };
  const a = serializeFormDefinition(
    build({
      presentation: [
        {
          kind: 'section',
          id: 's',
          label: 'S',
          items: [{ child: 'name', config }],
        },
      ],
    }),
  );
  expect(loadFormDefinition(a)).toMatchObject({
    success: true,
    definition: { presentation: [{ itemConfigs: [config] }] },
  });
});
it('does not silently downgrade an unstamped configured definition', () => {
  const input = {
    schema,
    schemaPolicy: 'strict' as const,
    uiSchema: { fields: fields('x'), ignored: () => null },
  };
  const result = compileFormDefinition(input);
  if (!result.success)
    throw Error('Ignored UI options should not prevent dynamic use');
  expect(() => serializeFormDefinition(result.definition)).toThrow();
});
it('reports the exact unknown control member and nested accessor', () => {
  const control = { name: 'relation', source: 'outside' };
  const bad = compileFormDefinition({
    schema,
    uiSchema: { fields: { name: { control } } },
  });
  expect(bad).toMatchObject({
    success: false,
    diagnostics: [{ documentPath: ['fields', 'name', 'control', 'source'] }],
  });
  const s = {
    $schema,
    type: 'object',
    properties: { child: { type: 'object', properties: { name: leaf } } },
  };
  const rejected = compileFormDefinition({
    schema: s,
    uiSchema: {
      fields: {
        child: {
          fields: {
            name: {
              get control() {
                throw Error('accessed');
              },
            },
          },
        },
      },
    },
  });
  expect(rejected).toMatchObject({
    success: false,
    diagnostics: [
      { documentPath: ['fields', 'child', 'fields', 'name', 'control'] },
    ],
  });
});
it('protects the frozen editor view without affecting field inspection or document validation', () => {
  const definition = build({});
  const made = createControlledFormRuntime({
    schema,
    definition,
    value: {},
    baselineValue: {},
    locale: 'en',
    formId: 'parse',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!made.success) throw Error('runtime');
  const runtime = made.runtime;
  const original = runtime.getSnapshot();
  const view = runtime.getSnapshot({ invalidInput: true });
  expect(Object.isFrozen(view)).toBe(true);
  expect(view.valid).toBe(false);
  expect(runtime.getSnapshot()).toBe(original);
  expect(original.valid).toBe(true);
  expect(
    inspectFieldState(view, runtime.getFieldSnapshot(['name']))?.visible,
  ).toBe(true);
  runtime.dispose();
});

it('distinguishes malformed configuration from a condition', () => {
  const bad = { nested: [() => 1] };
  for (const extendedConditions of [true, false]) {
    for (const [uiSchema, path] of [
      [
        { fields: { name: { control: { name: 'custom', config: bad } } } },
        ['fields', 'name', 'control', 'config'],
      ],
      [
        {
          presentation: [
            {
              kind: 'section',
              id: 's',
              label: 'S',
              config: bad,
              children: ['name'],
            },
          ],
        },
        ['presentation', 0, 'config'],
      ],
    ] as const) {
      const result = compileFormDefinition({
        schema,
        uiSchema,
        extendedConditions,
      });
      expect(result.success).toBe(false);
      expect(result.diagnostics[0]).toMatchObject({
        code: 'INVALID_UI_CONFIG',
        documentPath: [...path, 'nested', 0],
      });
    }
  }
});
