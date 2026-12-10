import type { ReferenceScenarioAuthoring } from '../contracts.js';
import { isRecord, issue, result } from './validation.js';
import type { ValidationIssue } from '@rabassoft/schema-engine';

const initialValue = {
  thresholds: [0, 2, 0],
  profile: { tags: [] as string[] },
};

export const primitiveArray = {
  id: 'primitive-array',
  title: 'Controlled primitive lists',
  summary: 'Edit ordered strings and numbers as controlled whole-list values.',
  features: ['primitive-array'],
  compileInput: {
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        labels: { type: 'array', title: 'Labels', items: { type: 'string' } },
        thresholds: {
          type: 'array',
          title: 'Thresholds',
          items: { type: 'number' },
        },
        profile: {
          type: 'object',
          title: 'Profile',
          properties: {
            tags: { type: 'array', title: 'Tags', items: { type: 'string' } },
          },
        },
      },
    },
  },
  initialState: {
    value: initialValue,
    baselineValue: initialValue,
    locale: 'en',
    validationVisibility: 'all',
  },
  validator: {
    validate(_schema: unknown, value: unknown) {
      if (!isRecord(value)) return result([issue('type', [], 'type')]);
      const issues: ValidationIssue[] = [];
      const check = (
        v: unknown,
        path: (string | number)[],
        type: 'string' | 'number',
      ) => {
        if (!Array.isArray(v)) {
          issues.push(issue('type', path, 'type'));
          return;
        }
        for (let i = 0; i < v.length; i++) {
          const d = Object.getOwnPropertyDescriptor(v, i);
          if (
            !d ||
            !('value' in d) ||
            typeof d.value !== type ||
            (typeof d.value === 'number' && !Number.isFinite(d.value))
          )
            issues.push(issue('type', [...path, i], 'type'));
        }
      };
      if (Object.hasOwn(value, 'labels'))
        check(value.labels, ['labels'], 'string');
      if (Object.hasOwn(value, 'thresholds'))
        check(value.thresholds, ['thresholds'], 'number');
      if (isRecord(value.profile) && Object.hasOwn(value.profile, 'tags'))
        check(value.profile.tags, ['profile', 'tags'], 'string');
      return result(issues);
    },
  },
  transitions: [
    {
      id: 'initialize',
      action: 'Initialize the missing labels list.',
      decision: 'confirm',
      operation: {
        type: 'set-value',
        path: ['labels'],
        expected: { kind: 'missing' },
        value: [],
      },
      expected: { value: { ...initialValue, labels: [] }, dirty: true },
    },
    {
      id: 'reject-add',
      action: 'Reject an added label.',
      decision: 'reject',
      operation: {
        type: 'set-value',
        path: ['labels'],
        expected: { kind: 'value', value: [] },
        value: [''],
      },
      expected: { value: { ...initialValue, labels: [] }, dirty: true },
    },
  ],
  explanation: [
    {
      id: 'atomic',
      title: 'Whole-list edits',
      body: 'Each edit requests a complete ordered list. The application confirms or rejects it.',
    },
  ],
} satisfies ReferenceScenarioAuthoring;
