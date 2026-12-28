import { describe, expect, it } from 'vitest';
import {
  compileFormDefinition,
  createControlledFormRuntime,
  type FormOperation,
} from '../src/index.js';

describe('nullable string enum', () => {
  it.each([{ type: ['string', 'null'] }, { type: ['null', 'string'] }])(
    'compiles type $type with ordered string choices',
    ({ type }) => {
      const schema = {
        type: 'object',
        properties: { value: { type, enum: ['', null, 'x'] } },
      };
      const result = compileFormDefinition({ schemaPolicy: 'strict', schema });
      expect(result.success).toBe(true);
      if (!result.success) return;
      expect(result.definition.fields[0]).toMatchObject({
        kind: 'string',
        nullable: true,
        choices: [
          { value: '', label: '""' },
          { value: 'x', label: 'x' },
        ],
      });
      const runtime = createControlledFormRuntime({
        formId: 'test',
        definition: result.definition,
        schema,
        value: {},
        baselineValue: {},
        locale: 'en',
        validator: { validate: () => ({ valid: true, issues: [] }) },
      });
      expect(runtime.success).toBe(true);
    },
  );
});

function compileEnum(
  enumeration: unknown,
  extra: Record<string, unknown> = {},
) {
  return compileFormDefinition({
    schemaPolicy: 'strict',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        value: { type: ['string', 'null'], enum: enumeration, ...extra },
      },
    },
  });
}

it.each([
  [[], 'non-empty array of unique strings and null'],
  [['a'], 'at least one string and exactly one null'],
  [[null], 'at least one string and exactly one null'],
  ['bad', 'array of unique strings and null'],
])(
  'reports the nullable enum exterior or count defect for %j',
  (value, expected) => {
    expect(compileEnum(value)).toMatchObject({
      success: false,
      diagnostics: [
        {
          code: 'INVALID_SCHEMA_KEYWORD_VALUE',
          documentPath: ['properties', 'value', 'enum'],
          parameters: { keyword: 'enum', expected },
        },
      ],
    });
  },
);

it('collects independent index defects and suppresses a derived count defect', () => {
  const values: unknown[] = ['x', 'x', null, null, 2];
  values.length = 6;
  Object.defineProperty(values, '6', {
    enumerable: true,
    get() {
      throw new Error('getter called');
    },
  });
  const result = compileEnum(values);
  expect(result.success).toBe(false);
  expect(
    result.diagnostics.map(({ documentPath, parameters }) => [
      documentPath?.at(-1),
      parameters.expected,
      parameters.actualType,
    ]),
  ).toEqual([
    [1, 'unique string', 'string'],
    [3, 'unique null', 'null'],
    [4, 'string or null', 'number'],
    [5, 'string or null', 'missing'],
    [6, 'string or null', 'accessor'],
  ]);
});

it('preserves the protected nullable enum plus const diagnostic', () => {
  const result = compileEnum(['x', null], { const: null });
  expect(result.success).toBe(false);
  expect(result.diagnostics).toContainEqual(
    expect.objectContaining({
      code: 'INCOMPATIBLE_SCHEMA_KEYWORD',
      parameters: { keyword: 'enum', fieldType: 'string' },
    }),
  );
});

it('compiles nested, referenced and collection-item descendants', () => {
  const field = { type: ['null', 'string'], enum: [null, '', 'x'] };
  const schema = {
    type: 'object',
    $defs: { field },
    properties: {
      nested: {
        type: 'object',
        properties: { value: { $ref: '#/$defs/field' } },
      },
      rows: {
        type: 'array',
        items: {
          type: 'object',
          properties: { id: { type: 'string' }, value: field },
          required: ['id'],
        },
      },
    },
  };
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
  });
  expect(result.success).toBe(true);
  if (!result.success) return;
  expect(result.definition.fields[0]).toMatchObject({
    path: ['nested', 'value'],
    nullable: true,
    choices: [{ value: '' }, { value: 'x' }],
  });
  const rows = result.definition.nodes[1];
  expect(rows).toMatchObject({
    kind: 'array',
    item: {
      fields: [
        {
          relativePath: ['value'],
          nullable: true,
          choices: [{ value: '' }, { value: 'x' }],
        },
      ],
    },
  });
});

it('retains strict direct and collection item null intentions and stale checks', async () => {
  const { applyFormOperation } = await import('../src/index.js');
  const leaf = { type: ['string', 'null'], enum: ['', 'x', null] };
  const schema = {
    type: 'object',
    properties: {
      value: leaf,
      rows: {
        type: 'array',
        items: {
          type: 'object',
          properties: { id: { type: 'string' }, value: leaf },
          required: ['id'],
        },
      },
    },
  };
  const compiled = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
  });
  if (!compiled.success) throw new Error('compile failed');
  const value = {
    value: '',
    rows: [
      { id: 'a', value: '' },
      { id: 'b', value: 'x' },
    ],
  };
  const created = createControlledFormRuntime({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!created.success) throw new Error('runtime failed');
  const operations: FormOperation[] = [];
  created.runtime.subscribeOperations((operation) =>
    operations.push(operation),
  );
  expect(created.runtime.requestSetValue(['value'], null)).toMatchObject({
    success: true,
    effects: { operationEmitted: true },
  });
  const target = {
    collectionPath: ['rows'],
    itemId: 'a',
    relativePath: ['value'],
  } as const;
  expect(created.runtime.requestSetItemValue(target, null)).toMatchObject({
    success: true,
    effects: { operationEmitted: true },
  });
  expect(operations).toMatchObject([
    { type: 'set-value', expected: { kind: 'value', value: '' }, value: null },
    {
      type: 'set-item-value',
      target,
      expected: { kind: 'value', value: '' },
      value: null,
    },
  ]);
  const applied = applyFormOperation(
    compiled.definition,
    value,
    operations[1]!,
  );
  expect(applied).toMatchObject({
    success: true,
    value: {
      rows: [
        { id: 'a', value: null },
        { id: 'b', value: 'x' },
      ],
    },
  });
  expect(
    applyFormOperation(
      compiled.definition,
      { ...value, rows: [{ id: 'a', value: 'x' }, value.rows[1]!] },
      operations[1]!,
    ).success,
  ).toBe(false);
});

it('does not inspect blocked enum labels or invoke schema accessors', () => {
  let accessed = false;
  const field = { type: ['string', 'null'] };
  Object.defineProperty(field, 'enum', {
    enumerable: true,
    get() {
      accessed = true;
      throw new Error('schema getter');
    },
  });
  const labels = {};
  Object.defineProperty(labels, 'x', {
    enumerable: true,
    get() {
      accessed = true;
      throw new Error('label getter');
    },
  });
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: { value: field },
    },
    uiSchema: { fields: { value: { enumLabels: labels } } },
  });
  expect(result.success).toBe(false);
  expect(result.diagnostics).toMatchObject([
    {
      code: 'INVALID_SCHEMA_KEYWORD_VALUE',
      parameters: {
        keyword: 'enum',
        expected: 'array of unique strings and null',
        actualType: 'accessor',
      },
    },
  ]);
  expect(accessed).toBe(false);
});

it('retains reference and item-template provenance on enum errors', () => {
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    $defs: { field: { type: ['string', 'null'], enum: ['x', null, 2] } },
    properties: {
      rows: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            value: { $ref: '#/$defs/field' },
          },
          required: ['id'],
        },
      },
    },
  };
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
  });
  expect(result.success).toBe(false);
  const error = result.diagnostics.find(
    ({ code }) => code === 'INVALID_SCHEMA_KEYWORD_VALUE',
  );
  expect(error?.documentPath).toEqual(['$defs', 'field', 'enum', 2]);
  expect(error?.dataPath).toEqual(['rows']);
  expect(error?.parameters.expected).toBe('string or null');
  expect(error?.parameters.templatePath).toEqual(['value']);
  expect(Array.isArray(error?.parameters.referenceChain)).toBe(true);
});

it('distinguishes missing, null, empty string and out-of-catalog values without repair', () => {
  const schema = {
    type: 'object',
    properties: { value: { type: ['string', 'null'], enum: ['', 'x', null] } },
  };
  const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
  if (!compiled.success) throw new Error('compile failed');
  const validatorInputs: unknown[] = [];
  const runtime = createControlledFormRuntime<Record<string, unknown>>({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value: {},
    baselineValue: {},
    locale: 'en',
    validator: {
      validate: ({ value }) => {
        validatorInputs.push(value);
        return { valid: true, issues: [] };
      },
    },
  });
  if (!runtime.success) throw new Error('runtime failed');
  expect(runtime.runtime.getFieldSnapshot(['value'])?.presence).toEqual({
    kind: 'missing',
  });
  for (const value of [null, '', 'outside']) {
    runtime.runtime.updateExternalState({ value: { value } });
    expect(runtime.runtime.getFieldSnapshot(['value'])?.presence).toEqual({
      kind: 'value',
      value,
    });
    expect(runtime.runtime.getFieldSnapshot(['value'])?.dirty).toBe(true);
  }
  expect(validatorInputs).toHaveLength(4);
});

it.each(['value', 'accessor'])(
  'rejects manual nullable choices with %s fixedValue before validation',
  async (kind) => {
    const { applyFormOperation } = await import('../src/index.js');
    const schema = {
      type: 'object',
      properties: { value: { type: ['string', 'null'], enum: ['', null] } },
    };
    const compiled = compileFormDefinition({ schemaPolicy: 'strict', schema });
    if (!compiled.success) throw new Error('compile failed');
    const field = { ...compiled.definition.fields[0] };
    let accessed = false;
    Object.defineProperty(
      field,
      'fixedValue',
      kind === 'value'
        ? { value: '', enumerable: true }
        : {
            enumerable: true,
            get() {
              accessed = true;
              throw new Error('getter called');
            },
          },
    );
    const definition = {
      ...compiled.definition,
      nodes: [field],
      fields: [field],
      presentation: [{ kind: 'form-node', node: field }],
    } as unknown as typeof compiled.definition;
    let calls = 0;
    const runtime = createControlledFormRuntime({
      formId: 'test',
      definition,
      schema,
      value: {},
      baselineValue: {},
      locale: 'en',
      validator: {
        validate: () => {
          calls++;
          return { valid: true, issues: [] };
        },
      },
    });
    expect(runtime).toMatchObject({
      success: false,
      diagnostics: [
        {
          parameters: {
            definitionReason: 'incompatible-field-capabilities',
            definitionMembers: ['nullable', 'choices'],
          },
        },
      ],
    });
    const result = applyFormOperation(
      definition,
      {},
      {
        type: 'set-value',
        metadata: { id: 1, formId: 'test' },
        path: ['value'],
        expected: { kind: 'missing' },
        value: null,
        source: 'user',
      },
    );
    expect(result).toMatchObject({
      success: false,
      diagnostics: [
        {
          parameters: {
            reason: 'incompatible-field-capabilities',
            members: ['nullable', 'choices'],
          },
        },
      ],
    });
    expect(calls).toBe(0);
    expect(accessed).toBe(false);
  },
);
