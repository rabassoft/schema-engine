import type { ValidationIssue } from '@rabassoft/schema-engine';
import type { ReferenceScenarioAuthoring } from '../contracts.js';
import { isRecord, issue, result } from './validation.js';

const baseline = {
  columns: [
    { id: 'alpha', mode: null },
    { id: 'beta', mode: '' },
  ],
};
const domain = ['', null, '__schema_engine_missing__', 'null', 'automatic'];
const schema = { type: ['string', 'null'], enum: domain };

export const nullableStringEnum = {
  id: 'nullable-string-enum',
  title: 'Nullable string choices',
  summary:
    'Keeps absent, null and literal string choices distinct in a field and collection items.',
  features: ['nullable-string-enum'],
  compileInput: {
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        mode: { ...schema, title: 'Mode' },
        columns: {
          type: 'array',
          title: 'Columns',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              mode: { ...schema, title: 'Column mode' },
            },
            required: ['id'],
          },
        },
      },
    },
    uiSchema: {
      fields: {
        columns: { item: { fields: { mode: { label: 'Column mode' } } } },
      },
    },
    collectionPolicies: [{ path: ['columns'], itemIdentityProperty: 'id' }],
  },
  initialState: {
    value: baseline,
    baselineValue: baseline,
    locale: 'en',
    validationVisibility: 'all',
  },
  validator: {
    validate(_schema: unknown, value: unknown) {
      if (!isRecord(value)) return result([issue('type', [], 'type')]);
      const issues: ValidationIssue[] = [];
      const check = (v: unknown, path: (string | number)[]) => {
        if (!domain.includes(v as string | null))
          issues.push(issue('enum', path, 'enum'));
      };
      if (Object.hasOwn(value, 'mode')) check(value.mode, ['mode']);
      if (!Array.isArray(value.columns))
        issues.push(issue('type', ['columns'], 'type'));
      else
        value.columns.forEach((column, i) => {
          if (isRecord(column) && Object.hasOwn(column, 'mode'))
            check(column.mode, ['columns', i, 'mode']);
        });
      return result(issues);
    },
  },
  transitions: [
    {
      id: 'set-null',
      action: 'Set the missing mode to null.',
      decision: 'confirm',
      operation: {
        type: 'set-value',
        path: ['mode'],
        expected: { kind: 'missing' },
        value: null,
      },
      expected: { value: { ...baseline, mode: null }, dirty: true },
    },
    {
      id: 'reject-empty',
      action: 'Reject an empty string selection.',
      decision: 'reject',
      operation: {
        type: 'set-value',
        path: ['mode'],
        expected: { kind: 'value', value: null },
        value: '',
      },
      expected: { value: { ...baseline, mode: null }, dirty: true },
    },
    {
      id: 'column-choice',
      action: 'Set alpha’s mode to a literal string.',
      decision: 'confirm',
      operation: {
        type: 'set-item-value',
        target: {
          collectionPath: ['columns'],
          itemId: 'alpha',
          relativePath: ['mode'],
        },
        identityProperty: 'id',
        expected: { kind: 'value', value: null },
        value: '__schema_engine_missing__',
      },
      expected: {
        value: {
          mode: null,
          columns: [
            { id: 'alpha', mode: '__schema_engine_missing__' },
            { id: 'beta', mode: '' },
          ],
        },
        dirty: true,
      },
    },
  ],
  explanation: [
    {
      id: 'distinct-values',
      title: 'Distinct values',
      body: 'Null is an explicit action; empty strings and sentinel-like literals are ordinary choices. Clear removes the property.',
    },
  ],
} satisfies ReferenceScenarioAuthoring;
