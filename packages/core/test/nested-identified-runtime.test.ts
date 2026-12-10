import { describe, expect, it } from 'vitest';
import {
  compileFormDefinition,
  createControlledFormRuntime,
} from '../src/index.js';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    sections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          fields: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                label: { type: 'string' },
              },
              required: ['id'],
            },
          },
        },
        required: ['id'],
      },
    },
  },
};
const policies = [
  { path: ['sections'], itemIdentityProperty: 'id' },
  {
    kind: 'child' as const,
    parentCollectionPath: ['sections'],
    relativePath: ['fields'],
    itemIdentityProperty: 'id',
  },
];
const child = {
  kind: 'child-collection' as const,
  parentCollectionPath: ['sections'],
  parentItemId: 'b',
  relativePath: ['fields'],
};
const item = {
  kind: 'child-item' as const,
  collection: child,
  itemId: 'title',
};
const node = { kind: 'child-node' as const, item, relativePath: ['label'] };

describe('identified child runtime', () => {
  it('assigns validator issues at non-item indexes to the containing collection at each level', () => {
    const compiled = compileFormDefinition({
      schema,
      collectionPolicies: policies,
    });
    if (!compiled.success) throw new Error('fixture must compile');
    const value = {
      sections: [{ id: 'b', fields: [{ id: 'title', label: 'Title' }] }],
    };
    const issues = [
      {
        code: 'parent-index',
        path: ['sections', 0.5, 'fields'],
        parameters: {},
      },
      {
        code: 'child-index',
        path: ['sections', 0, 'fields', 0.5, 'label'],
        parameters: {},
      },
    ];
    const result = createControlledFormRuntime({
      formId: 'indexes',
      definition: compiled.definition,
      schema,
      value,
      baselineValue: value,
      locale: 'en',
      validator: { validate: () => ({ valid: false, issues }) },
    });
    if (!result.success) throw new Error('fixture runtime');
    const runtime = result.runtime;
    expect(runtime.getChildCollectionSnapshot(child)).toMatchObject({
      valid: false,
      issues: [issues[1]],
    });
    expect(runtime.getChildItemSnapshot(item)).toMatchObject({
      valid: true,
      issues: [],
    });
    expect(runtime.getNodeSnapshot(['sections'])).toMatchObject({
      valid: false,
      issues: [issues[0]],
    });
  });

  it('projects same child IDs by lineage and keeps a pending leaf intention through both moves', () => {
    const compiled = compileFormDefinition({
      schema,
      collectionPolicies: policies,
    });
    expect(compiled.success).toBe(true);
    if (!compiled.success) return;
    const value = {
      sections: [
        { id: 'a', fields: [{ id: 'title', label: 'same' }] },
        {
          id: 'b',
          fields: [
            { id: 'title', label: 'same' },
            { id: 'other', label: 'other' },
          ],
        },
      ],
    };
    const result = createControlledFormRuntime({
      formId: 'test',
      definition: compiled.definition,
      schema,
      value,
      baselineValue: value,
      locale: 'en',
      validator: { validate: () => ({ valid: true, issues: [] }) },
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    const runtime = result.runtime;
    expect(runtime.getChildItemSnapshot(item)?.dataPath).toEqual([
      'sections',
      1,
      'fields',
      0,
    ]);
    const operations: unknown[] = [];
    runtime.subscribeOperations((operation) => operations.push(operation));
    expect(runtime.requestSetChildItemValue(node, 'changed').success).toBe(
      true,
    );
    expect(operations).toHaveLength(1);
    expect(operations[0]).toMatchObject({
      type: 'set-child-item-value',
      target: node,
      expected: { kind: 'value', value: 'same' },
    });
    runtime.updateExternalState({
      value: {
        sections: [
          {
            ...value.sections[1]!,
            fields: [...value.sections[1]!.fields].reverse(),
          },
          value.sections[0]!,
        ],
      },
    });
    expect(runtime.getChildItemSnapshot(item)?.dataPath).toEqual([
      'sections',
      0,
      'fields',
      1,
    ]);
  });
});
