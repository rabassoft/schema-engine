import type { ValidationIssue } from '@rabassoft/schema-engine';
import type { ReferenceScenarioAuthoring } from '../contracts.js';
import { isRecord, isUnknownArray, issue, result } from './validation.js';

const baseline = {
  sections: [
    {
      id: 'alpha',
      name: 'Alpha',
      fields: [
        { id: 'title', label: 'Title', help: 'First help' },
        { id: 'summary', label: 'Summary', help: 'Summary help' },
      ],
    },
    {
      id: 'beta',
      name: 'Beta',
      fields: [
        { id: 'title', label: 'Title', help: 'Second help' },
        { id: 'note', label: 'Note', help: 'Note help' },
      ],
    },
  ],
};

export const identifiedSections = {
  id: 'identified-sections',
  title: 'Identified sections and fields',
  summary:
    'Edits two levels of application-identified collections in one controlled document.',
  features: ['nested-object-collections'],
  compileInput: {
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        sections: {
          type: 'array',
          title: 'Sections',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              fields: {
                type: 'array',
                title: 'Fields',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    label: { type: 'string' },
                    help: { type: 'string' },
                  },
                  required: ['id'],
                },
              },
            },
            required: ['id'],
          },
        },
      },
    },
    collectionPolicies: [
      { path: ['sections'], itemIdentityProperty: 'id' },
      {
        kind: 'child',
        parentCollectionPath: ['sections'],
        relativePath: ['fields'],
        itemIdentityProperty: 'id',
      },
    ],
  },
  initialState: {
    value: baseline,
    baselineValue: baseline,
    locale: 'en',
    validationVisibility: 'touched',
  },
  validator: {
    validate(_schema: unknown, value: unknown) {
      const issues: ValidationIssue[] = [];
      if (!isRecord(value) || !isUnknownArray(value.sections))
        return result([issue('sections-array', ['sections'], 'type')]);
      value.sections.forEach((section, parentIndex) => {
        if (!isRecord(section) || !isUnknownArray(section.fields)) return;
        section.fields.forEach((field, childIndex) => {
          if (
            isRecord(field) &&
            (typeof field.label !== 'string' || field.label.trim().length === 0)
          ) {
            issues.push(
              issue(
                'field-label',
                ['sections', parentIndex, 'fields', childIndex, 'label'],
                'minLength',
              ),
            );
          }
        });
      });
      return result(issues);
    },
  },
  transitions: [
    {
      id: 'preserve-sections',
      action: 'Keep both sections in their initial order.',
      decision: 'external-update',
      expected: {
        value: baseline,
        baselineValue: baseline,
        dirty: false,
        valid: true,
        issues: [],
      },
    },
  ],
  explanation: [
    {
      id: 'lineage',
      title: 'Identity follows the parent',
      body: 'Field identities are scoped to their section, so the same field ID can occur in both sections.',
    },
  ],
} satisfies ReferenceScenarioAuthoring;
