import { describe, expect, expectTypeOf, it } from 'vitest';
import type {
  PrimitiveArrayFieldDefinition,
  PrimitiveArrayTextMember,
  PrimitiveArrayTextResolutionContext,
  TextResolutionContext,
} from '../src/index.js';
import { compileFormDefinition } from '../src/index.js';

describe('free primitive array fields', () => {
  it.each(['string', 'number'])(
    'compiles a free %s array as one field',
    (itemType) => {
      const result = compileFormDefinition({
        schemaPolicy: 'strict',
        schema: {
          type: 'object',
          properties: { values: { type: 'array', items: { type: itemType } } },
        },
      });
      expect(result.success).toBe(true);
      if (!result.success) return;
      expect(result.definition.fields[0]).toMatchObject({
        kind: 'primitive-array',
        itemType,
        nullable: false,
        path: ['values'],
      });
    },
  );
});

it('keeps duplicates and ordered values in detached controlled requests', async () => {
  const { createControlledFormRuntime } = await import('../src/index.js');
  const schema = {
    type: 'object',
    properties: { values: { type: 'array', items: { type: 'string' } } },
  };
  const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
  expect(compiled.success).toBe(true);
  if (!compiled.success) return;
  const created = createControlledFormRuntime<Record<string, unknown>>({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value: {},
    baselineValue: {},
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(created.success).toBe(true);
  if (!created.success) return;
  const operations: unknown[] = [];
  created.runtime.subscribeOperations((operation) =>
    operations.push(operation),
  );
  const input = ['', 'a', 'a'];
  created.runtime.requestSetValue(['values'], input);
  expect(operations).toHaveLength(1);
  expect(operations[0]).toMatchObject({ type: 'set-value', value: input });
  expect((operations[0] as { value: unknown }).value).not.toBe(input);
});

it('applies whole numeric arrays with ordered no-op and stale protection', async () => {
  const { applyFormOperation } = await import('../src/index.js');
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema: {
      type: 'object',
      properties: { values: { type: 'array', items: { type: 'number' } } },
    },
  });
  expect(result.success).toBe(true);
  if (!result.success) return;
  const previous = [0, 1, 1];
  const operation = {
    type: 'set-value' as const,
    metadata: { id: 1, formId: 'test' },
    path: ['values'],
    expected: { kind: 'value' as const, value: previous },
    value: [1, 0, 1],
    source: 'user' as const,
  };
  const applied = applyFormOperation(
    result.definition,
    { values: previous },
    operation,
  );
  expect(applied.success).toBe(true);
  if (applied.success) expect(applied.value).toEqual({ values: [1, 0, 1] });
  expect(
    applyFormOperation(result.definition, { values: [...previous] }, operation)
      .success,
  ).toBe(false);
});

it('copies a request by own indices without invoking a custom iterator', async () => {
  const { createControlledFormRuntime } = await import('../src/index.js');
  const schema = {
    type: 'object',
    properties: { values: { type: 'array', items: { type: 'string' } } },
  };
  const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
  if (!compiled.success) throw new Error('compile failed');
  const created = createControlledFormRuntime<Record<string, unknown>>({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value: {},
    baselineValue: {},
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!created.success) throw new Error('runtime failed');
  const input = ['a'];
  input[Symbol.iterator] = () => {
    throw new Error('iterator called');
  };
  expect(() =>
    created.runtime.requestSetValue(['values'], input),
  ).not.toThrow();
});

it('rejects unsafe item accessors before calling the validator', async () => {
  const { createControlledFormRuntime } = await import('../src/index.js');
  const schema = {
    type: 'object',
    properties: { values: { type: 'array', items: { type: 'number' } } },
  };
  const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
  if (!compiled.success) throw new Error('compile failed');
  const input = [1];
  Object.defineProperty(input, '0', {
    get() {
      throw new Error('getter called');
    },
  });
  let calls = 0;
  const result = createControlledFormRuntime<Record<string, unknown>>({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value: { values: input },
    baselineValue: {},
    locale: 'en',
    validator: {
      validate: () => {
        calls++;
        return { valid: true, issues: [] };
      },
    },
  });
  expect(result.success).toBe(false);
  expect(calls).toBe(0);
});

it('confirms the whole list scope without iterating its values', async () => {
  const { commitScopeToBaseline, deriveSchemaDefaultCandidate } =
    await import('../src/index.js');
  const schema = {
    type: 'object',
    properties: {
      values: { type: 'array', items: { type: 'string' }, default: ['unused'] },
    },
  };
  const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
  if (!compiled.success) throw new Error('compile failed');
  const list = ['a'];
  list[Symbol.iterator] = () => {
    throw new Error('iterator called');
  };
  const confirmed = commitScopeToBaseline<Record<string, unknown>>(
    compiled.definition,
    {},
    { values: list },
    { id: 'list', paths: [['values']] },
  );
  expect(confirmed.success).toBe(true);
  if (confirmed.success) expect(confirmed.value.values).toBe(list);
  const candidate = deriveSchemaDefaultCandidate(schema, {});
  expect(candidate.success).toBe(true);
  expect(candidate.value).toEqual({});
});

it('rejects array assertions, item constraints and list conditions', () => {
  const compile = (field: object, uiSchema?: object) =>
    compileFormDefinition({
      schemaPolicy: 'strict',
      schema: { type: 'object', properties: { values: field } },
      ...(uiSchema ? { uiSchema } : {}),
    });
  expect(
    compile({ type: 'array', items: { type: 'number' }, minItems: 1 }).success,
  ).toBe(false);
  expect(
    compile({ type: 'array', items: { type: 'number', minimum: 0 } }).success,
  ).toBe(false);
  expect(
    compile(
      { type: 'array', items: { type: 'string' } },
      {
        fields: { values: { visibleWhen: { path: ['values'], equals: 'x' } } },
      },
    ).success,
  ).toBe(false);
});

it('rejects malformed manual fields, including own choices', async () => {
  const { createControlledFormRuntime } = await import('../src/index.js');
  const schema = {
    type: 'object',
    properties: { values: { type: 'array', items: { type: 'string' } } },
  };
  const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
  if (!compiled.success) throw new Error('compile failed');
  const field = { ...compiled.definition.fields[0], choices: undefined };
  const definition = {
    ...compiled.definition,
    nodes: [field],
    fields: [field],
  } as unknown as typeof compiled.definition;
  const result = createControlledFormRuntime<Record<string, unknown>>({
    formId: 'test',
    definition,
    schema,
    value: {},
    baselineValue: {},
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(result.success).toBe(false);
});

it('exports list field and text declarations', () => {
  expectTypeOf<PrimitiveArrayFieldDefinition['itemType']>().toEqualTypeOf<
    'string' | 'number'
  >();
  expectTypeOf<PrimitiveArrayTextResolutionContext>().toMatchTypeOf<TextResolutionContext>();
  expectTypeOf<PrimitiveArrayTextMember>().toEqualTypeOf<
    | 'list-initialize'
    | 'list-add'
    | 'list-empty'
    | 'list-unavailable'
    | 'list-item'
    | 'list-remove'
    | 'list-move-earlier'
    | 'list-move-later'
  >();
});

it('preserves numeric order, dirty, strict expectations and invalid controlled data', async () => {
  const { createControlledFormRuntime, applyFormOperation } =
    await import('../src/index.js');
  const schema = {
    type: 'object',
    properties: { values: { type: 'array', items: { type: 'number' } } },
  };
  const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
  if (!compiled.success) throw new Error('compile failed');
  const current = [0, -0, 2, 2];
  const created = createControlledFormRuntime<Record<string, unknown>>({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value: { values: current },
    baselineValue: { values: [0, -0, 2, 2] },
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!created.success) throw new Error('runtime failed');
  const runtime = created.runtime;
  expect(runtime.getSnapshot().fields[0]?.dirty).toBe(false);
  expect(runtime.requestSetValue(['values'], [...current])).toMatchObject({
    success: true,
    effects: { operationEmitted: false },
  });
  expect(runtime.requestSetValue(['values'], [0, 0, 2, 2])).toMatchObject({
    success: true,
    effects: { operationEmitted: true },
  });
  expect(runtime.requestSetValue(['values'], [Infinity])).toMatchObject({
    success: false,
  });
  const invalid = [1, 'bad'];
  expect(
    runtime.updateExternalState({ value: { values: invalid } }),
  ).toMatchObject({ success: true });
  expect(runtime.getSnapshot().fields[0]?.presence).toEqual({
    kind: 'value',
    value: invalid,
  });
  const stale = applyFormOperation(
    compiled.definition,
    { values: [...current] },
    {
      type: 'set-value',
      metadata: { id: 1, formId: 'test' },
      path: ['values'],
      expected: { kind: 'value', value: current },
      value: [1],
      source: 'user',
    },
  );
  expect(stale.success).toBe(false);
});

it('copies the same descriptor value that it validates', async () => {
  const { createControlledFormRuntime } = await import('../src/index.js');
  const schema = {
    type: 'object',
    properties: { values: { type: 'array', items: { type: 'string' } } },
  };
  const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
  if (!compiled.success) throw new Error('compile failed');
  const created = createControlledFormRuntime<Record<string, unknown>>({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value: {},
    baselineValue: {},
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!created.success) throw new Error('runtime failed');
  let reads = 0;
  const input = new Proxy(['safe'], {
    getOwnPropertyDescriptor(target, key) {
      if (key === '0')
        return {
          configurable: true,
          enumerable: true,
          writable: true,
          value: ++reads === 1 ? 'safe' : 42,
        };
      return Reflect.getOwnPropertyDescriptor(target, key);
    },
  });
  const operations: unknown[] = [];
  created.runtime.subscribeOperations((operation) =>
    operations.push(operation),
  );
  created.runtime.requestSetValue(['values'], input);
  expect(operations[0]).toMatchObject({ value: ['safe'] });
});

it('assigns item and out-of-range validation issues to the whole field', async () => {
  const { createControlledFormRuntime } = await import('../src/index.js');
  const schema = {
    type: 'object',
    properties: { values: { type: 'array', items: { type: 'string' } } },
  };
  const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
  if (!compiled.success) throw new Error('compile failed');
  const issues = [
    { code: 'item', path: ['values', 0], parameters: {} },
    { code: 'deep', path: ['values', 99, 'detail'], parameters: {} },
  ];
  const created = createControlledFormRuntime({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value: { values: ['a'] },
    baselineValue: { values: ['a'] },
    locale: 'en',
    validator: { validate: () => ({ valid: false, issues }) },
  });
  if (!created.success) throw new Error('runtime failed');
  expect(
    created.runtime
      .getFieldSnapshot(['values'])
      ?.issues.map(({ code }) => code),
  ).toEqual(['item', 'deep']);
});
