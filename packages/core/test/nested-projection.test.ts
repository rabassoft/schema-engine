import { describe, expect, it } from 'vitest';
import {
  compileFormDefinition,
  createControlledFormRuntime,
} from '../src/index.js';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    rows: {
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
  { path: ['rows'], itemIdentityProperty: 'id' },
  {
    kind: 'child' as const,
    parentCollectionPath: ['rows'],
    relativePath: ['fields'],
    itemIdentityProperty: 'id',
  },
];
const child = (parentItemId: string) => ({
  kind: 'child-collection' as const,
  parentCollectionPath: ['rows'],
  parentItemId,
  relativePath: ['fields'],
});
const item = (parentItemId: string, itemId: string) => ({
  kind: 'child-item' as const,
  collection: child(parentItemId),
  itemId,
});
const leaf = (parentItemId: string, itemId: string) => ({
  kind: 'child-node' as const,
  item: item(parentItemId, itemId),
  relativePath: ['label'],
});
const base = {
  rows: [
    { id: 'a', fields: [{ id: 'same', label: 'A' }] },
    {
      id: 'b',
      fields: [
        { id: 'same', label: 'B' },
        { id: 'other', label: 'C' },
      ],
    },
  ],
};
function make(
  value = base,
  issues: readonly {
    code: string;
    path: readonly (string | number)[];
    parameters: Readonly<Record<string, unknown>>;
  }[] = [],
) {
  const compiled = compileFormDefinition({
    schema,
    collectionPolicies: policies,
  });
  if (!compiled.success) throw new Error(JSON.stringify(compiled.diagnostics));
  return createControlledFormRuntime({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value,
    baselineValue: base,
    locale: 'en',
    validator: { validate: () => ({ valid: issues.length === 0, issues }) },
  });
}

describe('child projection', () => {
  it('projects duplicate local IDs separately and reuses an unaffected lineage', () => {
    const result = make();
    expect(result.success).toBe(true);
    if (!result.success) return;
    const runtime = result.runtime;
    const a = runtime.getChildItemSnapshot(item('a', 'same'));
    const b = runtime.getChildItemSnapshot(item('b', 'same'));
    expect(a?.key).not.toBe(b?.key);
    const bNode = runtime.getChildNodeSnapshot(leaf('b', 'same'));
    const parent = runtime.getItemSnapshot({
      collectionPath: ['rows'],
      itemId: 'b',
    });
    expect(parent?.fields[0]).toBe(bNode);
    expect(runtime.getSnapshot().fields).toContain(bNode);

    expect(runtime.getChildNodeSnapshot(leaf('b', 'same'))).toMatchObject({
      nodeKind: 'field',
      presence: { kind: 'value', value: 'B' },
    });
    runtime.updateExternalState({
      value: {
        rows: [
          base.rows[0]!,
          { ...base.rows[1]!, fields: [...base.rows[1]!.fields].reverse() },
        ],
      },
    });
    expect(runtime.getChildItemSnapshot(item('a', 'same'))).toBe(a);
    expect(runtime.getChildItemSnapshot(item('b', 'same'))?.dataPath).toEqual([
      'rows',
      1,
      'fields',
      1,
    ]);
  });
  it('rejects managed child accessors without invoking them', () => {
    let called = false;
    const value = {
      rows: [
        {
          id: 'a',
          fields: [
            {
              id: 'same',
              get label() {
                called = true;
                return 'bad';
              },
            },
          ],
        },
      ],
    };
    const result = make(value);
    expect(called).toBe(false);
    expect(result.success).toBe(false);
  });
  it('assigns a child leaf issue to its current lineage', () => {
    const issue = {
      code: 'bad',
      path: ['rows', 1, 'fields', 0, 'label'],
      parameters: {},
    };
    const result = make(base, [issue]);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(
      result.runtime.getChildNodeSnapshot(leaf('b', 'same')),
    ).toMatchObject({ issues: [issue], valid: false });
    expect(
      result.runtime.getChildNodeSnapshot(leaf('a', 'same')),
    ).toMatchObject({ issues: [], valid: true });
  });
  it('isolates invalid child identity to its concrete list and retains its issues on the collection', () => {
    const value = {
      rows: [
        base.rows[0]!,
        {
          id: 'b',
          fields: [
            { id: 'same', label: 'B' },
            { id: 'same', label: 'duplicate' },
          ],
        },
      ],
    };
    const issue = {
      code: 'bad',
      path: ['rows', 1, 'fields', 0, 'label'],
      parameters: {},
    };
    const result = make(value, [issue]);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'INVALID_COLLECTION_IDENTITY',
        dataPath: ['rows', 1, 'fields'],
      }),
    );
    expect(result.runtime.getChildCollectionSnapshot(child('b'))).toMatchObject(
      {
        identityState: { kind: 'invalid', reason: 'duplicate-identity' },
        items: [],
        issues: [issue],
        valid: false,
      },
    );
    expect(
      result.runtime.getChildItemSnapshot(item('a', 'same')),
    ).toBeDefined();
  });
  it('moves positional issues with parent and child identities after revalidation', () => {
    const compiled = compileFormDefinition({
      schema,
      collectionPolicies: policies,
    });
    if (!compiled.success)
      throw new Error(JSON.stringify(compiled.diagnostics));
    const validator = {
      validate: (_schema: unknown, value: unknown) => {
        const rows = (value as typeof base).rows;
        const parentIndex = rows.findIndex((row) => row.id === 'b');
        const childIndex = rows[parentIndex]!.fields.findIndex(
          (field) => field.id === 'same',
        );
        return {
          valid: false,
          issues: [
            {
              code: 'bad',
              path: ['rows', parentIndex, 'fields', childIndex, 'label'],
              parameters: {},
            },
          ],
        };
      },
    };
    const result = createControlledFormRuntime({
      formId: 'test',
      definition: compiled.definition,
      schema,
      value: base,
      baselineValue: base,
      locale: 'en',
      validator,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    const runtime = result.runtime;
    const reordered = {
      rows: [
        { ...base.rows[1]!, fields: [...base.rows[1]!.fields].reverse() },
        base.rows[0]!,
      ],
    };
    expect(runtime.updateExternalState({ value: reordered }).success).toBe(
      true,
    );
    expect(runtime.getChildNodeSnapshot(leaf('b', 'same'))).toMatchObject({
      path: ['rows', 0, 'fields', 1, 'label'],
      issues: [{ path: ['rows', 0, 'fields', 1, 'label'] }],
      valid: false,
    });
    expect(runtime.getChildNodeSnapshot(leaf('a', 'same'))).toMatchObject({
      issues: [],
      valid: true,
    });
  });

  it('compares child order and leaves with the baseline by identity', () => {
    const value = { rows: [base.rows[1]!, base.rows[0]!] };
    const result = make(value);
    expect(result.success).toBe(true);
    if (!result.success) return;
    const runtime = result.runtime;
    expect(runtime.getChildCollectionSnapshot(child('b'))?.dirty).toBe(false);
    const changed = {
      rows: [
        {
          ...base.rows[1]!,
          fields: [
            base.rows[1]!.fields[1]!,
            { ...base.rows[1]!.fields[0]!, label: 'changed' },
          ],
        },
        base.rows[0]!,
      ],
    };
    runtime.updateExternalState({ value: changed });
    expect(runtime.getChildCollectionSnapshot(child('b'))?.dirty).toBe(true);
    expect(runtime.getChildNodeSnapshot(leaf('b', 'same'))).toMatchObject({
      dirty: true,
    });
    expect(runtime.getChildCollectionSnapshot(child('a'))?.dirty).toBe(false);
  });
});
