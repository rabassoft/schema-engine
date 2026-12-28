import { expect, it } from 'vitest';
import {
  compileFormDefinition,
  type FormOperation,
  applyFormOperation,
  createControlledFormRuntime,
} from '../src/index.js';
import { serializeFormDefinition } from '../src/compiler-entry.js';
import { loadFormDefinition } from '../src/runtime-entry.js';

it('delegates outside strict mode and retains a detached schema with checked correspondence', () => {
  const mixed = {
    showLabel: 'metadata',
    anyOf: [{ type: 'string' }, { type: 'number' }, { type: 'boolean' }],
  };
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    properties: {
      mixed,
      amount: { type: 'number', exclusiveMinimum: 0 },
      rank: { type: 'integer', enum: [1, 2] },
    },
  };
  const input = {
    schema,
    structuredValues: true,
    schemaPolicy: 'external' as const,
  };
  expect(
    compileFormDefinition({
      schema,
      schemaPolicy: 'strict',
      structuredValues: true,
    }).success,
  ).toBe(false);
  const built = compileFormDefinition(input);
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  expect(built.diagnostics.every((d) => d.severity === 'warning')).toBe(true);
  expect(
    built.diagnostics.filter((d) => d.code === 'EXTERNAL_SCHEMA_VALIDATION'),
  ).toHaveLength(3);
  expect(
    built.diagnostics.filter((d) => d.code === 'UNKNOWN_SCHEMA_KEYWORD'),
  ).toMatchObject([{ documentPath: ['properties', 'mixed', 'showLabel'] }]);
  expect(built.definition.fields[0]).toMatchObject({
    shape: { kind: 'json', opaqueSchema: mixed },
  });
  const artifact: unknown = JSON.parse(
    JSON.stringify(serializeFormDefinition(built.definition)),
  );
  expect(loadFormDefinition(artifact, { input }).success).toBe(true);
  expect(
    loadFormDefinition(artifact, {
      input: { schema, schemaPolicy: 'strict', structuredValues: true },
    }).success,
  ).toBe(false);
  mixed.anyOf.pop();
  expect(built.definition.fields[0]).toMatchObject({
    shape: {
      opaqueSchema: {
        anyOf: [{ type: 'string' }, { type: 'number' }, { type: 'boolean' }],
      },
    },
  });
});

it('combines root and item rules and blocks hidden or disabled edits without erasing values', () => {
  const text = { type: 'string' };
  const schema = {
    type: 'object',
    properties: {
      kind: text,
      address: { type: 'object', properties: { city: text } },
      rows: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id'],
          properties: { id: text, name: text },
        },
      },
    },
  };
  const input = {
    schema,
    extendedConditions: true,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
    uiSchema: {
      fields: {
        address: { visibleWhen: { path: ['kind'], oneOf: ['show', 'edit'] } },
        rows: {
          item: {
            fields: {
              name: {
                enabledWhen: {
                  operator: 'all',
                  conditions: [
                    { scope: 'item', path: ['id'], notEquals: 'a' },
                    { path: ['kind'], filled: true },
                  ],
                },
              },
            },
          },
        },
      },
      presentation: [
        'kind',
        'address',
        {
          kind: 'section',
          id: 's',
          label: 'Rows',
          visibleWhen: { path: ['kind'], notEquals: 'hide' },
          children: ['rows'],
        },
      ],
    },
  };
  const compiled = compileFormDefinition(input);
  if (!compiled.success) throw Error(JSON.stringify(compiled.diagnostics));
  const loaded = loadFormDefinition(
    JSON.parse(JSON.stringify(serializeFormDefinition(compiled.definition))),
    { input },
  );
  if (!loaded.success) throw Error(JSON.stringify(loaded.diagnostics));
  const value = {
    kind: '',
    address: { city: 'Keep' },
    rows: [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'B' },
    ],
  };
  const made = createControlledFormRuntime({
    schema,
    definition: loaded.definition,
    value,
    baselineValue: value,
    formId: 'f',
    locale: 'es',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  const r = made.runtime;
  expect(r.getNodeSnapshot(['address'])).toMatchObject({ visible: false });
  expect(r.requestSetValue(['address', 'city'], 'lost').success).toBe(false);
  expect(r.getFieldSnapshot(['rows', 1, 'name'])?.enabled).toBe(false);
  r.updateExternalState({ value: { ...value, kind: 'edit' } });
  expect(r.getFieldSnapshot(['rows', 1, 'name'])?.enabled).toBe(true);
  expect(r.getFieldSnapshot(['rows', 0, 'name'])?.enabled).toBe(false);
  expect(r.getFieldSnapshot(['address', 'city'])?.visible).toBe(true);
  r.updateExternalState({ value: { ...value, kind: 'hide' } });
  expect(r.getNodeSnapshot(['rows'])).toMatchObject({ visible: false });
  expect(r.getSnapshot().value.address.city).toBe('Keep');
});
it('removes outgoing keys only on explicit strict switches', () => {
  const branch = (kind: string, key: string) => ({
    type: 'object',
    required: ['kind'],
    properties: {
      kind: { type: 'string', const: kind },
      [key]: { type: 'string' },
    },
  });
  const schema = {
    type: 'object',
    properties: {
      channel: {
        type: 'object',
        required: ['kind'],
        properties: { kind: { type: 'string', enum: ['email', 'webhook'] } },
        oneOf: [branch('email', 'subject'), branch('webhook', 'url')],
      },
    },
  };
  const result = compileFormDefinition({ schema });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  const value = {
    channel: { kind: 'email', subject: 'Keep', url: 'url', extra: true },
  };
  const op = {
    type: 'set-value',
    path: ['channel', 'kind'],
    source: 'user',
    metadata: { formId: 'f', id: 1 },
    expected: { kind: 'value', value: 'email' },
    value: 'webhook',
  } as const;
  expect(
    applyFormOperation(result.definition, value, op).value.channel.subject,
  ).toBe('Keep');
  const cleanup = { inactiveAlternative: 'remove' } as const;
  const made = createControlledFormRuntime({
    schema,
    definition: result.definition,
    value,
    baselineValue: value,
    formId: 'f',
    locale: 'es',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  const edits: FormOperation[] = [];
  made.runtime.subscribeOperations((o) => edits.push(o));
  made.runtime.requestSetValue(['channel', 'kind'], 'webhook');
  const emitted = edits[0]!;
  const concurrent = { channel: { ...value.channel, subject: 'New subject' } };
  const conflict = applyFormOperation(
    result.definition,
    concurrent,
    emitted,
    cleanup,
  );
  expect(conflict.success).toBe(false);
  expect(conflict.value).toBe(concurrent);
  expect(conflict.diagnostics[0]).toMatchObject({
    code: 'STALE_OPERATION',
    dataPath: ['channel', 'subject'],
  });
  expect(
    applyFormOperation(
      result.definition,
      { channel: { ...value.channel, url: 'new' } },
      emitted,
      cleanup,
    ).value,
  ).toEqual({ channel: { kind: 'webhook', url: 'new', extra: true } });
  expect(
    applyFormOperation(result.definition, value, op, cleanup).success,
  ).toBe(false);
  expect(
    applyFormOperation(result.definition, concurrent, op, {
      ...cleanup,
      expectedDocument: value,
    }).success,
  ).toBe(false);
  const changed = applyFormOperation(result.definition, value, op, {
    expectedDocument: value,
    inactiveAlternative: 'remove',
  });
  expect(changed.value).toEqual({
    channel: { kind: 'webhook', url: 'url', extra: true },
  });
  expect(
    applyFormOperation(result.definition, changed.value, op, {
      inactiveAlternative: 'remove',
    }).success,
  ).toBe(false);
  expect(value.channel.subject).toBe('Keep');
});

it('keeps strict identity and condition checks in external forms', () => {
  const schema = {
    type: 'object',
    properties: {
      list: {
        type: 'array',
        items: {
          type: 'object',
          properties: { id: { type: 'number' }, name: { type: 'string' } },
        },
      },
    },
  };
  const input = {
    schema,
    schemaPolicy: 'external' as const,
    collectionPolicies: [{ path: ['list'], itemIdentityProperty: 'id' }],
  };
  expect(compileFormDefinition(input).success).toBe(false);
  for (const visibleWhen of [
    { path: ['wrong'], filled: true },
    { path: ['name'], oneOf: [] },
    { path: ['name'], equals: 'x', filled: true },
    { scope: 'item', path: ['name'], notEquals: 'a' },
  ]) {
    const built = compileFormDefinition({
      schema: { type: 'object', properties: { name: { type: 'string' } } },
      extendedConditions: true,
      uiSchema: { fields: { name: { visibleWhen } } },
    });
    expect(built.success).toBe(false);
  }
});

it('isolates other unsupported properties after normal dialect inspection', () => {
  const schema = {
    type: 'object',
    properties: {
      title: { type: 'string' },
      open: true,
      literal: { type: 'string', oneOf: [{ const: 'a' }, { const: 'b' }] },
      items: { type: 'array', items: { type: 'integer', enum: [1, 2] } },
    },
  };
  const input = { schema, schemaPolicy: 'external' as const };
  const result = compileFormDefinition(input);
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  expect(result.definition.fields.map((f) => f.kind)).toEqual([
    'string',
    'structured-value',
    'structured-value',
    'structured-value',
  ]);
  expect(
    loadFormDefinition(serializeFormDefinition(result.definition), { input })
      .success,
  ).toBe(true);
});

const text = { type: 'string' };
const flag = { type: 'boolean' };
function conditionRuntime(properties: object, uiSchema: object, value: object) {
  const schema = { type: 'object', properties };
  const built = compileFormDefinition({
    schema,
    extendedConditions: true,
    uiSchema,
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  const made = createControlledFormRuntime({
    schema,
    definition: built.definition,
    value,
    baselineValue: value,
    formId: 'f',
    locale: 'es',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  return made.runtime;
}
it('guards the literal dotted field before an equivalent descendant', () => {
  const runtime = conditionRuntime(
    {
      enabled: flag,
      'a.b': text,
      a: { type: 'object', properties: { b: text } },
    },
    { fields: { 'a.b': { enabledWhen: { path: ['enabled'], equals: true } } } },
    { enabled: false, 'a.b': 'literal', a: { b: 'nested' } },
  );
  expect(runtime.requestSetValue(['a.b'], 'x').success).toBe(false);
  expect(runtime.requestSetValue(['a', 'b'], 'x').success).toBe(true);
});
it('resolves literal remaining names inside compact sections', () => {
  const runtime = conditionRuntime(
    { enabled: flag, a: { type: 'object', properties: { 'b.c': text } } },
    {
      presentation: [
        'enabled',
        {
          kind: 'section',
          id: 's',
          label: 'S',
          items: ['a.b.c'],
          visibleWhen: { path: ['enabled'], equals: true },
        },
      ],
    },
    { enabled: false, a: { 'b.c': 'literal' } },
  );
  expect(runtime.getFieldSnapshot(['a', 'b.c'])?.visible).toBe(false);
});
it('drops only section conditions from a rejected presentation', () => {
  const visibleWhen = { path: ['enabled'], equals: true };
  const runtime = conditionRuntime(
    { enabled: flag, a: text, b: text },
    {
      fields: { b: { visibleWhen } },
      presentation: [
        'enabled',
        { kind: 'section', id: 's', label: 'S', children: ['a'], visibleWhen },
      ],
    },
    { enabled: false, a: 'x', b: 'y' },
  );
  expect(runtime.getFieldSnapshot(['a'])?.visible).toBe(true);
  expect(runtime.getFieldSnapshot(['b'])?.visible).toBe(false);
});
it('rejects reachable recursive references even behind opaque or delegated keywords', () => {
  const ref = { $ref: '#/$defs/tree' };
  for (const child of [
    { anyOf: [{ type: 'null' }, ref] },
    { type: 'string', not: ref },
  ]) {
    const schema = {
      type: 'object',
      properties: { root: child },
      $defs: { tree: { type: 'object', properties: { child: ref } } },
    };
    const result = compileFormDefinition({ schema, schemaPolicy: 'external' });
    expect(result.success).toBe(false);
    expect(result.diagnostics.map((d) => d.code)).toContain(
      'CYCLIC_SCHEMA_REFERENCE',
    );
  }
});
it('keeps detached opaque fragments within structured lists and maps across checked load', () => {
  const token = { type: ['string', 'number', 'boolean'] };
  const item = { type: 'object', properties: { token } };
  const input = {
    schemaPolicy: 'external' as const,
    schema: {
      type: 'object',
      properties: {
        list: { type: 'array', items: item },
        map: { type: 'object', additionalProperties: item },
      },
    },
  };
  const result = compileFormDefinition(input);
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  const loaded = loadFormDefinition(
    JSON.parse(JSON.stringify(serializeFormDefinition(result.definition))),
    { input },
  );
  if (!loaded.success) throw Error(JSON.stringify(loaded.diagnostics));
  token.type.push('null');
  const record = {
    kind: 'record',
    children: [
      {
        name: 'token',
        shape: {
          kind: 'json',
          opaqueSchema: { type: ['string', 'number', 'boolean'] },
        },
      },
    ],
  };
  for (const def of [result.definition, loaded.definition])
    expect(def.fields).toMatchObject([
      { shape: { kind: 'list', item: record } },
      { shape: { kind: 'map', value: record } },
    ]);
});

it('resolves reachable local pointers without treating repeated or example references as cycles', () => {
  const schema = {
    type: 'object',
    properties: {
      node: { anyOf: [{ type: 'null' }, { $ref: '#/properties/node' }] },
    },
  };
  const built = compileFormDefinition({ schema, schemaPolicy: 'external' });
  expect(built.diagnostics.map((d) => d.code)).toContain(
    'CYCLIC_SCHEMA_REFERENCE',
  );
  const ref = { $ref: '#/$defs/name' };
  const ok = compileFormDefinition({
    schema: {
      type: 'object',
      properties: {
        a: ref,
        b: ref,
        other: { anyOf: [{ type: 'null' }, ref], examples: [{ $ref: '#' }] },
      },
      $defs: { name: { type: 'string' } },
    },
    schemaPolicy: 'external',
  });
  expect(ok.success).toBe(true);
});

it('retains the nested condition when shorthand metadata conflicts', () => {
  const enabledWhen = { path: ['enabled'], equals: true };
  const runtime = conditionRuntime(
    { enabled: flag, a: { type: 'object', properties: { b: text } } },
    {
      fields: {
        a: { fields: { b: { enabledWhen } } },
        'a.b': { enabledWhen: { ...enabledWhen, equals: false } },
      },
    },
    { enabled: true, a: { b: 'nested' } },
  );
  expect(runtime.getFieldSnapshot(['a', 'b'])?.enabled).toBe(true);
});
