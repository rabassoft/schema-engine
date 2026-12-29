import { expect, it } from 'vitest';
import {
  compileFormDefinition,
  createControlledFormRuntime,
  applyFormOperation,
  inspectStructuredValue,
  type FormOperation,
} from '../src/index.js';

const text = { type: 'string' };
const numeric = { type: 'number' };
const direction = { type: 'string', enum: ['up', 'down'] };
const none = { type: 'null' };
const option = {
  type: 'object',
  properties: { title: text, token: {} },
  required: ['title'],
  additionalProperties: true,
};
const list = { type: 'array', items: option };
const map = { type: 'object', additionalProperties: direction };
const policy = [{ path: ['rows'], itemIdentityProperty: 'id' }];
const properties = {
  id: text,
  label: text,
  direction: { anyOf: [none, direction] },
  width: { anyOf: [numeric, { type: 'string', enum: ['auto'] }] },
  style: {
    type: 'object',
    additionalProperties: false,
    properties: {
      size: { anyOf: [text, numeric] },
      truths: { type: 'array', items: {} },
    },
  },
  palette: map,
  labels: { type: 'object', additionalProperties: option },
  options: list,
};
const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  additionalProperties: true,
  properties: {
    rows: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: true,
        properties,
        required: ['id'],
      },
    },
    settings: {
      type: 'object',
      additionalProperties: false,
      properties: {
        order: { anyOf: [direction, none] },
        keys: { anyOf: [{ type: 'array', items: text }, text] },
        commands: {
          type: 'array',
          items: {
            type: 'object',
            properties: { condition: { anyOf: [list, option] }, meta: map },
          },
        },
      },
    },
  },
};
const compile = () =>
  compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    structuredValues: true,
    collectionPolicies: policy,
  });
const value = {
  rows: [
    { id: 'a', label: 'old', palette: { x: 'up' }, legacy: 1 },
    { id: 'b', label: 'other' },
  ],
  settings: { keys: 'name' },
  extra: { keep: true },
};
function make() {
  const compiled = compile();
  if (!compiled.success) throw Error(JSON.stringify(compiled.diagnostics));
  const { definition } = compiled;
  const made = createControlledFormRuntime({
    schema,
    definition,
    value,
    baselineValue: value,
    formId: 'example',
    locale: 'en',
    validator: {
      validate: (source, document) => {
        expect(source).toBe(schema);
        expect(document).toHaveProperty('extra.keep', true);
        return { valid: true, issues: [] };
      },
    },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  const operations: FormOperation[] = [];
  made.runtime.subscribeOperations((op) => operations.push(op));
  return { definition, runtime: made.runtime, operations };
}
const target = (...relativePath: string[]) => ({
  collectionPath: ['rows'],
  itemId: 'a',
  relativePath,
});

it('keeps strict mode and compiles declared children and protected identities on opt-in', () => {
  const original = structuredClone(schema);
  expect(
    compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: policy,
    }).success,
  ).toBe(false);
  const { definition, runtime } = make();
  expect(schema).toEqual(original);
  const rows = definition.nodes[0];
  if (rows?.kind !== 'array') throw Error('missing identified collection');
  expect(rows.item.fields.map((f) => f.name)).toEqual([
    'label',
    'direction',
    'width',
    'size',
    'truths',
    'palette',
    'labels',
    'options',
  ]);
  expect(rows.item.fields[1]).toMatchObject({
    kind: 'string',
    nullable: true,
    choices: [{ value: 'up' }, { value: 'down' }],
  });
  expect(definition.fields[0]).toMatchObject({
    kind: 'string',
    nullable: true,
  });
  const field = rows.item.fields[2];
  if (field?.kind !== 'structured-value') throw Error('missing field');
  expect(Object.isFrozen(field.shape)).toBe(true);
  expect(inspectStructuredValue(field.shape, 12)?.value).toBe(12);
  expect(inspectStructuredValue(field.shape, true)).toBeUndefined();
  expect(runtime.requestSetItemValue(target('id'), 'b').success).toBe(false);
});

it('detaches edits, finds moved rows, preserves siblings and rejects stale or malformed edits', () => {
  const { runtime, operations, definition } = make();
  const next = { 'one.a/b': 'down' };
  expect(runtime.requestSetItemValue(target('palette'), next).success).toBe(
    true,
  );
  const op = operations[0]!;
  next['one.a/b'] = 'up';
  expect(op).toMatchObject({ value: { 'one.a/b': 'down' } });
  if (op.type !== 'set-item-value') throw Error('missing edit');
  expect(Object.isFrozen(op.value)).toBe(true);
  const reordered = { ...value, rows: [...value.rows].reverse() };
  const applied = applyFormOperation(definition, reordered, op);
  expect(applied.success).toBe(true);
  expect(applied.value).toEqual({
    ...value,
    rows: [value.rows[1], { ...value.rows[0], palette: { 'one.a/b': 'down' } }],
  });
  expect(applied.value.rows[0]).toBe(value.rows[1]);
  const stale = applyFormOperation(definition, applied.value, op);
  expect(stale.diagnostics[0]?.code).toBe('STALE_OPERATION');
  expect(stale.value).toBe(applied.value);
  expect(
    applyFormOperation(definition, value, { ...op, value: { bad: 42 } })
      .success,
  ).toBe(false);
  expect(runtime.updateExternalState({ value: applied.value }).success).toBe(
    true,
  );
  expect(runtime.getCollectionNodeSnapshot(target('palette'))?.dirty).toBe(
    true,
  );
});
it('supports strict whole-value writes, explicit null, absence and type distinctions', () => {
  const { runtime, operations, definition } = make();
  for (const [path, next] of [
    [
      ['style', 'truths'],
      [true, 0, null, '1'],
    ],
    [['style', 'size'], '12%'],
    [['width'], 'auto'],
    [['direction'], null],
    [['options'], [{ title: 'X', token: { a: 1 } }]],
    [['labels'], { x: { title: 'X' } }],
  ] as const) {
    expect(runtime.requestSetItemValue(target(...path), next).success).toBe(
      true,
    );
    const result = applyFormOperation(
      definition,
      runtime.getSnapshot().value,
      operations.at(-1)!,
    );
    expect(result.success).toBe(true);
    expect(runtime.updateExternalState({ value: result.value }).success).toBe(
      true,
    );
  }
  expect(
    runtime.requestRemoveItemValue(target('direction')).effects
      .operationEmitted,
  ).toBe(true);
  expect(
    runtime.requestSetValue(['settings', 'keys'], ['one', 'two']).success,
  ).toBe(true);
  const op = operations.at(-1)!;
  if (op.type !== 'set-value') throw Error('expected set-value');
  expect(applyFormOperation(definition, value, op).value.settings.keys).toEqual(
    ['one', 'two'],
  );
  expect(
    applyFormOperation(definition, value, { ...op, value: [2] }).success,
  ).toBe(false);
  expect(
    runtime.requestSetValue(
      ['settings', 'commands'],
      [{ condition: { title: 'X' }, meta: { foo: 'up' } }],
    ).success,
  ).toBe(true);
  expect(
    runtime.requestSetValue(
      ['settings', 'commands'],
      [{ condition: [{ title: 3 }] }],
    ).success,
  ).toBe(false);
});
it('rejects unsafe values and shapes before invoking accessors', () => {
  const { runtime, operations, definition } = make();
  let reads = 0;
  const bad = Object.defineProperty({}, 'x', {
    enumerable: true,
    get() {
      reads++;
      return 'up';
    },
  });
  const cyclic: Record<string, unknown> = {};
  cyclic.x = cyclic;
  for (const v of [
    cyclic,
    bad,
    new Array<unknown>(1),
    [Infinity],
    [undefined],
    [() => 0],
  ]) {
    expect(
      runtime.requestSetItemValue(target('style', 'truths'), [v]).success,
    ).toBe(false);
  }
  expect(operations).toEqual([]);
  const manual = structuredClone(definition);
  Object.defineProperty(manual.fields[1]!, 'shape', {
    value: bad,
    enumerable: true,
  });
  expect(
    createControlledFormRuntime({
      definition: manual,
      schema,
      value,
      baselineValue: value,
      formId: 'x',
      locale: 'es',
      validator: {
        validate: () => {
          throw Error('unexpected');
        },
      },
    }).success,
  ).toBe(false);
  expect(reads).toBe(0);
});
it.each([
  { anyOf: [text, text] },
  { anyOf: [numeric, { type: 'string', enum: [] }] },
  { anyOf: [text, { type: 'array', items: numeric }] },
  { anyOf: [none, { type: 'string', enum: ['x', 'x'] }] },
  { type: 'object', additionalProperties: { type: 'string', pattern: 'x' } },
  { type: 'array', items: option, minItems: 1 },
])('rejects unsupported branches without a partial definition %#', (field) => {
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    structuredValues: true,
    schema: { ...schema, properties: { field } },
  });
  expect(result.success).toBe(false);
  expect(result.diagnostics[0]?.documentPath?.slice(0, 2)).toEqual([
    'properties',
    'field',
  ]);
});
it('rejects invalid activation and preserves exact failure paths in templates', () => {
  let reads = 0;
  const input = Object.defineProperty({ schema }, 'structuredValues', {
    enumerable: true,
    get() {
      reads++;
      return true;
    },
  });
  expect(compileFormDefinition(input).diagnostics[0]?.code).toBe(
    'INVALID_COMPILER_INPUT',
  );
  const bad = structuredClone(schema);
  Object.defineProperty(
    bad.properties.rows.items.properties.width.anyOf[1]!,
    'enum',
    {
      enumerable: true,
      get() {
        reads++;
        return ['x'];
      },
    },
  );
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema: bad,
    structuredValues: true,
    collectionPolicies: policy,
  });
  expect(result.diagnostics[0]).toMatchObject({
    code: 'UNSUPPORTED_STRUCTURED_SCHEMA',
    documentPath: [
      'properties',
      'rows',
      'items',
      'properties',
      'width',
      'anyOf',
      1,
      'enum',
    ],
    parameters: { templatePath: ['width'] },
  });
  expect(reads).toBe(0);
});
