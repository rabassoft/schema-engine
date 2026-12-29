// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { expect, it, vi } from 'vitest';
import {
  compileFormDefinition as compile,
  serializeFormDefinition,
  type CompileFormDefinitionInput,
} from '../src/compiler-entry.js';
import { loadFormDefinition } from '../src/runtime-entry.js';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: { active: { type: 'boolean' }, name: { type: 'string' } },
};
const input = {
  schema,
  uiSchema: {
    fields: { name: { visibleWhen: { path: ['active'], equals: true } } },
  },
};
function build(request: CompileFormDefinitionInput) {
  const result = compile(request);
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  return result.definition;
}
it('defaults to the complete editor profile and retains explicit strict semantics', () => {
  const explicit = {
    ...input,
    schemaPolicy: 'external' as const,
    extendedConditions: true,
    structuredValues: true,
  };
  const current = build(input);
  expect(current.editorRules).toHaveLength(1);
  expect(build(explicit)).toEqual(current);
  const old = build({ ...input, schemaPolicy: 'strict' });
  expect(old.editorRules).toBeUndefined();
  expect(old.fields[1]).toHaveProperty('visibleWhen');
  expect(build({ ...explicit, extendedConditions: false })).toEqual(old);
  expect(
    build({ ...input, schemaPolicy: 'strict', extendedConditions: true }),
  ).toEqual(current);
  const artifact = serializeFormDefinition(current);
  expect(artifact).toMatchObject({ version: 2, producerVersion: 12 });
  for (const equivalent of [
    explicit,
    { ...input, schemaPolicy: undefined },
    { ...input, schemaPolicy: 'external' as const },
  ]) {
    expect(serializeFormDefinition(build(equivalent))).toEqual(artifact);
    expect(loadFormDefinition(artifact, { input: equivalent }).success).toBe(
      true,
    );
  }
  for (const changed of [
    { ...input, schemaPolicy: 'strict' as const },
    { ...input, extendedConditions: false },
  ]) {
    expect(loadFormDefinition(artifact, { input: changed })).toMatchObject({
      success: false,
      diagnostics: [{ parameters: { reason: 'input-mismatch' } }],
    });
  }
  expect(loadFormDefinition({ ...artifact, producerVersion: 3 })).toMatchObject(
    {
      success: false,
      diagnostics: [{ parameters: { reason: 'producer-mismatch' } }],
    },
  );
});
it('delegates constraints with paths, retains unknown keyword warnings and supports strict structured opt-in', () => {
  const data = {
    ...schema,
    properties: { name: { type: 'string', not: { const: 'x' }, typo: true } },
  };
  const result = compile({ schema: data });
  expect(result.success).toBe(true);
  expect(result.diagnostics).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        code: 'EXTERNAL_SCHEMA_VALIDATION',
        documentPath: ['properties', 'name', 'not'],
      }),
      expect.objectContaining({ code: 'UNKNOWN_SCHEMA_KEYWORD' }),
    ]),
  );
  expect(compile({ schema: data, schemaPolicy: 'strict' }).success).toBe(false);
  const union = {
    ...schema,
    properties: { width: { anyOf: [{ type: 'number' }, { type: 'string' }] } },
  };
  expect(compile({ schema: union, schemaPolicy: 'strict' }).success).toBe(
    false,
  );
  expect(
    compile({ schema: union, schemaPolicy: 'strict', structuredValues: true })
      .success,
  ).toBe(true);
});
it('rejects contradictions in compilation and checked loading without evaluating options', () => {
  const artifact = serializeFormDefinition(build(input));
  for (const request of [
    { ...input, structuredValues: false },
    { ...input, schemaPolicy: 'external' as const, structuredValues: false },
  ]) {
    expect(compile(request)).toMatchObject({
      success: false,
      diagnostics: [
        { code: 'INVALID_COMPILER_INPUT', documentPath: ['structuredValues'] },
      ],
    });
    expect(loadFormDefinition(artifact, { input: request })).toMatchObject({
      success: false,
      diagnostics: [{ code: 'INVALID_DEFINITION_ARTIFACT' }],
    });
  }
  const get = vi.fn(() => {
    throw Error('accessor');
  });
  for (const key of [
    'structuredValues',
    'schemaPolicy',
    'extendedConditions',
  ]) {
    const request = Object.defineProperty({ ...input }, key, {
      get,
      enumerable: true,
    });
    expect(compile(request).success).toBe(false);
    expect(loadFormDefinition(artifact, { input: request }).success).toBe(
      false,
    );
  }
  expect(get).not.toHaveBeenCalled();
});
it('preserves explicit false, inherited options and invalid policy diagnostics', () => {
  const legacy = { ...input, schemaPolicy: 'strict' as const };
  const artifact = serializeFormDefinition(build(legacy));
  expect(
    loadFormDefinition(artifact, {
      input: { ...legacy, structuredValues: false, extendedConditions: false },
    }).success,
  ).toBe(true);
  expect(
    loadFormDefinition(artifact, {
      input: { ...legacy, structuredValues: true },
    }).success,
  ).toBe(false);
  const inherited = Object.assign(
    Object.create({
      schemaPolicy: 'strict',
      structuredValues: false,
      extendedConditions: false,
    }) as object,
    input,
  );
  expect(build(inherited)).toEqual(build(input));
  for (const invalid of ['unknown', true, null]) {
    const request = {
      ...input,
      schemaPolicy: invalid,
    } as unknown as CompileFormDefinitionInput;
    expect(compile(request)).toMatchObject({
      success: false,
      diagnostics: [
        { code: 'INVALID_COMPILER_INPUT', documentPath: ['schemaPolicy'] },
      ],
    });
    expect(loadFormDefinition(artifact, { input: request }).success).toBe(
      false,
    );
  }
});
