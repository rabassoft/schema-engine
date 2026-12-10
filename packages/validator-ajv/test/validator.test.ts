import { describe, expect, it, vi } from 'vitest';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { compileFormDefinition } from '@rabassoft/schema-engine';
import { createAjvSchemaValidator } from '../src/index.js';

const DIALECT = 'https://json-schema.org/draft/2020-12/schema';

describe('createAjvSchemaValidator', () => {
  it('accepts empty strings and null while reporting an out-of-catalog value at its column', () => {
    const schema = {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          mode: { type: ['string', 'null'], enum: ['', 'null', null] },
        },
        required: ['mode'],
      },
    };
    const data = [
      { mode: '' },
      { mode: 'null' },
      { mode: null },
      {},
      { mode: 'legacy' },
    ];
    const result = createAjvSchemaValidator().validate(schema, data);
    expect(result.issues.map(({ code, path }) => ({ code, path }))).toEqual([
      { code: 'required', path: [3, 'mode'] },
      { code: 'enum', path: [4, 'mode'] },
    ]);
    expect(data[4]?.mode).toBe('legacy');
  });

  it('retains the indexed type issue and original data for an ordered primitive list', () => {
    const schema = {
      type: 'object',
      properties: { thresholds: { type: 'array', items: { type: 'number' } } },
      required: ['thresholds'],
    };
    const validator = createAjvSchemaValidator();
    expect(validator.validate(schema, { thresholds: [0, 3, 0] }).valid).toBe(
      true,
    );
    expect(validator.validate(schema, { thresholds: [] }).valid).toBe(true);
    expect(validator.validate(schema, {}).issues[0]?.path).toEqual([
      'thresholds',
    ]);
    const thresholds = Object.freeze([0, '3', 0]);
    expect(validator.validate(schema, { thresholds }).issues).toMatchObject([
      { code: 'type', path: ['thresholds', 1] },
    ]);
    expect(thresholds).toEqual([0, '3', 0]);
  });

  it('collects all Draft 2020-12 issues with specific immutable paths', () => {
    const validator = createAjvSchemaValidator();
    const schema = {
      $schema: DIALECT,
      type: 'object',
      properties: {
        profile: {
          type: 'object',
          properties: { name: { type: 'string', minLength: 3 } },
          required: ['name'],
        },
        rows: {
          type: 'array',
          items: {
            type: 'object',
            properties: { score: { type: 'number', minimum: 0 } },
          },
        },
      },
      required: ['profile'],
    };
    const result = validator.validate(schema, {
      profile: {},
      rows: [{ score: -1 }],
    });

    expect(result.valid).toBe(false);
    expect(result.issues.map(({ code, path }) => ({ code, path }))).toEqual([
      { code: 'required', path: ['profile', 'name'] },
      { code: 'minimum', path: ['rows', 0, 'score'] },
    ]);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.issues)).toBe(true);
    expect(Object.isFrozen(result.issues[0]?.path)).toBe(true);
    expect(Object.isFrozen(result.issues[0]?.parameters)).toBe(true);
  });

  it('keeps numeric object keys as strings and decodes pointer escapes', () => {
    const validator = createAjvSchemaValidator();
    const result = validator.validate(
      {
        $schema: DIALECT,
        type: 'object',
        properties: {
          '0': { type: 'object', properties: { 'a/b~c': { type: 'string' } } },
        },
      },
      { '0': { 'a/b~c': 1 } },
    );

    expect(result.issues[0]?.path).toEqual(['0', 'a/b~c']);
  });

  it('does not mutate data, asserts selected formats and tolerates opaque extensions', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const validator = createAjvSchemaValidator();
    const schema = {
      $schema: DIALECT,
      type: 'object',
      properties: {
        email: { type: 'string', format: 'email', 'x-editor': 'mail' },
        count: { type: 'number', default: 3 },
      },
    };
    const value = { email: 'not-an-email', count: '2' };
    const before = structuredClone(value);

    const result = validator.validate(schema, value);

    expect(result.issues.map((issue) => issue.code)).toEqual([
      'format',
      'type',
    ]);
    expect(result.issues[0]).toMatchObject({
      code: 'format',
      keyword: 'format',
      path: ['email'],
      parameters: { format: 'email' },
    });
    expect(value).toEqual(before);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it.each([
    ['email', 'person@example.com', 'not-an-email'],
    ['date', '2024-02-29', '2023-02-29'],
    ['date-time', '2026-07-30T12:34:56Z', '2026-07-30T12:34:56'],
  ] as const)('asserts %s in full mode', (format, validValue, invalidValue) => {
    const validator = createAjvSchemaValidator();
    const schema = { type: 'string', format };

    expect(validator.validate(schema, validValue)).toEqual({
      valid: true,
      issues: [],
    });
    const invalid = validator.validate(schema, invalidValue);
    expect(invalid).toMatchObject({
      valid: false,
      issues: [
        {
          code: 'format',
          keyword: 'format',
          path: [],
          parameters: { format },
        },
      ],
    });
    expect(Object.isFrozen(invalid.issues[0]?.parameters)).toBe(true);
  });

  it('continues to tolerate unregistered format names under strict false', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const result = createAjvSchemaValidator().validate(
      { type: 'string', format: 'hostname' },
      'not a hostname',
    );

    expect(result).toEqual({ valid: true, issues: [] });
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('keeps the browser-safe ESM subset in parity with pinned ajv-formats full mode', () => {
    const oracle = new Ajv2020({ strict: false, validateFormats: true });
    for (const format of ['email', 'date', 'date-time'] as const) {
      oracle.addFormat(format, addFormats.default.get(format, 'full'));
    }
    const validator = createAjvSchemaValidator();
    const cases = [
      ['email', 'person@example.com'],
      ['email', 'person@localhost'],
      ['date', '2000-02-29'],
      ['date', '1900-02-29'],
      ['date-time', '2026-07-30T12:34:56Z'],
      ['date-time', '2026-07-30 12:34:56+02:00'],
      ['date-time', '2026-07-30T12:34:56'],
      ['date-time', '2026-02-30T12:34:56Z'],
    ] as const;

    for (const [format, value] of cases) {
      const schema = { type: 'string', format };
      expect(validator.validate(schema, value).valid).toBe(
        oracle.validate(schema, value),
      );
    }
  });

  it('resolves same-document references', () => {
    const result = createAjvSchemaValidator().validate(
      {
        $schema: DIALECT,
        $defs: { label: { type: 'string', maxLength: 3 } },
        type: 'object',
        properties: { label: { $ref: '#/$defs/label' } },
      },
      { label: 'long' },
    );
    expect(result.issues.map((issue) => issue.code)).toEqual(['maxLength']);
  });

  it('asserts every compiler-accepted primitive const with exact ordered issues', () => {
    const validator = createAjvSchemaValidator();
    const schema = {
      $schema: DIALECT,
      type: 'object',
      properties: {
        label: { type: 'string', const: 'fixed' },
        ratio: { type: 'number', const: 1.5 },
        count: { type: 'integer', const: 2 },
        enabled: { type: 'boolean', const: false },
        optional: { type: ['string', 'null'], const: null },
      },
    };
    const compilation = compileFormDefinition({ schema });
    expect(compilation.success).toBe(true);

    const matchingValue = {
      label: 'fixed',
      ratio: 1.5,
      count: 2,
      enabled: false,
      optional: null,
    };
    const matchingSchemaBefore = structuredClone(schema);
    const matchingValueBefore = structuredClone(matchingValue);
    expect(validator.validate(schema, matchingValue)).toEqual({
      valid: true,
      issues: [],
    });
    expect(schema).toEqual(matchingSchemaBefore);
    expect(matchingValue).toEqual(matchingValueBefore);

    const mismatchingValue = {
      label: 'other',
      ratio: 2.5,
      count: 3,
      enabled: true,
      optional: 'present',
    };
    const mismatchingSchemaBefore = structuredClone(schema);
    const mismatchingValueBefore = structuredClone(mismatchingValue);
    const result = validator.validate(schema, mismatchingValue);

    expect(result.valid).toBe(false);
    expect(
      result.issues.map(({ code, keyword, path, parameters }) => ({
        code,
        keyword,
        path,
        parameters,
      })),
    ).toEqual([
      {
        code: 'const',
        keyword: 'const',
        path: ['label'],
        parameters: { allowedValue: 'fixed' },
      },
      {
        code: 'const',
        keyword: 'const',
        path: ['ratio'],
        parameters: { allowedValue: 1.5 },
      },
      {
        code: 'const',
        keyword: 'const',
        path: ['count'],
        parameters: { allowedValue: 2 },
      },
      {
        code: 'const',
        keyword: 'const',
        path: ['enabled'],
        parameters: { allowedValue: false },
      },
      {
        code: 'const',
        keyword: 'const',
        path: ['optional'],
        parameters: { allowedValue: null },
      },
    ]);
    expect(
      result.issues.every((issue) => Object.isFrozen(issue.parameters)),
    ).toBe(true);
    expect(schema).toEqual(mismatchingSchemaBefore);
    expect(mismatchingValue).toEqual(mismatchingValueBefore);
  });

  it('keeps const issue parameters detached while reusing the identity cache', () => {
    const validator = createAjvSchemaValidator();
    const fixedField = { type: 'string', const: 'initial' };
    const schema = {
      $schema: DIALECT,
      type: 'object',
      properties: { label: fixedField },
    };
    expect(compileFormDefinition({ schema }).success).toBe(true);

    const first = validator.validate(schema, { label: 'other' });
    expect(first.issues[0]?.parameters).toEqual({ allowedValue: 'initial' });

    fixedField.const = 'changed';
    const cached = validator.validate(schema, { label: 'other' });
    expect(cached.issues[0]?.parameters).toEqual({ allowedValue: 'initial' });
    expect(first.issues[0]?.parameters).toEqual({ allowedValue: 'initial' });
    expect(first.issues[0]?.parameters).not.toBe(cached.issues[0]?.parameters);
    expect(Object.isFrozen(first.issues[0]?.parameters)).toBe(true);

    const recompiledSchema = structuredClone(schema);
    expect(compileFormDefinition({ schema: recompiledSchema }).success).toBe(
      true,
    );
    expect(
      validator.validate(recompiledSchema, { label: 'other' }).issues[0]
        ?.parameters,
    ).toEqual({ allowedValue: 'changed' });
  });

  it('coexists with selected formats and compiler-accepted local references', () => {
    const validator = createAjvSchemaValidator();
    const schema = {
      $schema: DIALECT,
      $defs: {
        contact: {
          type: 'string',
          format: 'email',
          const: 'person@example.com',
        },
      },
      type: 'object',
      properties: { contact: { $ref: '#/$defs/contact' } },
    };
    expect(compileFormDefinition({ schema }).success).toBe(true);
    expect(
      validator.validate(schema, { contact: 'person@example.com' }).valid,
    ).toBe(true);

    const result = validator.validate(schema, { contact: 'not-an-email' });
    expect(
      result.issues.map(({ code, keyword, path, parameters }) => ({
        code,
        keyword,
        path,
        parameters,
      })),
    ).toEqual([
      {
        code: 'const',
        keyword: 'const',
        path: ['contact'],
        parameters: { allowedValue: 'person@example.com' },
      },
      {
        code: 'format',
        keyword: 'format',
        path: ['contact'],
        parameters: { format: 'email' },
      },
    ]);
  });

  it('caches by identity but recompiles distinct schema objects', () => {
    const validator = createAjvSchemaValidator();
    const schema = { type: 'string', minLength: 2 };
    expect(validator.validate(schema, 'abc').valid).toBe(true);
    schema.minLength = 5;
    expect(validator.validate(schema, 'abc').valid).toBe(true);
    expect(validator.validate({ ...schema }, 'abc').valid).toBe(false);
  });

  it('throws for asynchronous schemas and invalid schema values', () => {
    const validator = createAjvSchemaValidator();
    expect(() =>
      validator.validate({ $async: true, type: 'string' }, 'value'),
    ).toThrow('Asynchronous JSON Schema validation is not supported.');
    expect(() => validator.validate('invalid', 'value')).toThrow();
  });

  it('returns a frozen valid result for boolean and absent-dialect schemas', () => {
    const validator = createAjvSchemaValidator();
    const result = validator.validate({ type: 'string' }, 'value');
    expect(result).toEqual({ valid: true, issues: [] });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.issues)).toBe(true);
    expect(validator.validate(true, Symbol('value')).valid).toBe(true);
  });
});
