import { describe, expect, it } from 'vitest';
import {
  applyFormOperation,
  applyOperation,
  compileFormDefinition,
  type FormOperation,
} from '../src/index.js';
import { applyChildCollectionOperation } from '../src/internal/child-collection-operation.js';

const operation = {
  type: 'set-child-item-value',
  metadata: { id: 1, formId: 'form' },
  source: 'user',
  target: {
    kind: 'child-node',
    item: {
      kind: 'child-item',
      collection: {
        kind: 'child-collection',
        parentCollectionPath: ['sections'],
        parentItemId: 'second',
        relativePath: ['fields'],
      },
      itemId: 'title',
    },
    relativePath: ['label'],
  },
  parentIdentityProperty: 'id',
  identityProperty: 'id',
  expected: { kind: 'value', value: 'Title' },
  value: 'Changed',
} as unknown as FormOperation;

describe('identified child operations through the public helper', () => {
  it('rejects unreadable metadata before inspecting the controlled value', () => {
    const unreadable = new Proxy(
      {},
      {
        getOwnPropertyDescriptor() {
          throw new Error('unreadable');
        },
      },
    );
    const guarded = { ...operation, metadata: unreadable } as FormOperation;
    const root = {};
    const result = applyOperation(root, guarded);
    expect(result.success).toBe(false);
    expect(result.value).toBe(root);
    expect(result.diagnostics).toMatchObject([
      {
        code: 'INVALID_CHILD_COLLECTION_OPERATION',
        parameters: { member: 'metadata', reason: 'inspection-failed' },
      },
    ]);
  });

  it.each([
    ['public', (current: object) => applyOperation(current, operation)],
    [
      'isolated',
      (current: object) =>
        applyChildCollectionOperation(undefined, current, operation),
    ],
  ] as const)(
    '%s helper edits the selected lineage after both levels move, preserving siblings',
    (_label, apply) => {
      const first = { id: 'first', fields: [{ id: 'title', label: 'Title' }] };
      const sibling = { id: 'other', label: 'Other' };
      const current = {
        sections: [
          { id: 'second', fields: [sibling, { id: 'title', label: 'Title' }] },
          first,
        ],
        metadata: { opaque: true },
      };
      const result = apply(current) as ReturnType<
        typeof applyOperation<typeof current>
      >;
      expect(result.success).toBe(true);
      expect(result.value.sections[0]?.fields[1]?.label).toBe('Changed');
      expect(result.value.sections[0]?.fields[0]).toBe(sibling);
      expect(result.value.sections[1]).toBe(first);
      expect(result.value.metadata).toBe(current.metadata);
      expect(current.sections[0]?.fields[1]?.label).toBe('Title');
    },
  );
});

describe('isolated child operation safety', () => {
  const base = operation as unknown as Record<string, unknown>;
  const run = (root: object, change: Record<string, unknown> = {}) =>
    applyChildCollectionOperation(undefined, root, {
      ...base,
      ...change,
    } as unknown as FormOperation);
  it('rejects a missing parent, duplicate child and stale expectation without replacing root', () => {
    const roots = [
      { sections: [] },
      {
        sections: [
          {
            id: 'second',
            fields: [
              { id: 'title', label: 'Title' },
              { id: 'title', label: 'Title' },
            ],
          },
        ],
      },
      { sections: [{ id: 'second', fields: [{ id: 'title', label: 'New' }] }] },
    ];
    const codes = [
      'STALE_CHILD_COLLECTION_OPERATION',
      'STALE_CHILD_COLLECTION_OPERATION',
      'STALE_OPERATION',
    ];
    roots.forEach((root, index) => {
      const result = run(root);
      expect(result.success).toBe(false);
      expect(result.value).toBe(root);
      expect(result.diagnostics[0]?.code).toBe(codes[index]);
    });
  });
  it('inserts the opaque item and rejects missing anchor on the intact root', () => {
    const collection = (base['target'] as { item: { collection: object } }).item
      .collection;
    const item = { id: 'new', label: 'New', opaque: {} };
    const root = {
      sections: [{ id: 'second', fields: [{ id: 'title', label: 'Title' }] }],
    };
    const change = {
      type: 'insert-child-item',
      collection,
      itemId: 'new',
      item,
      placement: { kind: 'end' },
    };
    const inserted = run(root, change);
    expect(inserted.success).toBe(true);
    expect((inserted.value as typeof root).sections[0]?.fields[1]).toBe(item);
    const rejected = run(root, {
      ...change,
      placement: { kind: 'before', itemId: 'missing' },
    });
    expect(rejected.success).toBe(false);
    expect(rejected.value).toBe(root);
    expect(rejected.diagnostics[0]).toMatchObject({
      code: 'STALE_CHILD_COLLECTION_OPERATION',
      parameters: { level: 'child', reason: 'anchor-not-found' },
    });
  });
});

describe('isolated child operation exterior precedence', () => {
  it('reports the invalid root before the missing child target without inspecting definition', () => {
    let inspected = 0;
    const definition = new Proxy(
      {},
      {
        getOwnPropertyDescriptor() {
          inspected++;
          throw new Error('definition inspected');
        },
      },
    );
    const malformed = {
      type: 'set-child-item-value',
      metadata: { id: 1, formId: 'form' },
      source: 'user',
      parentIdentityProperty: 'id',
      identityProperty: 'id',
      expected: { kind: 'value', value: 'Title' },
      value: 'Changed',
    } as unknown as FormOperation;
    const root: never[] = [];
    const result = applyChildCollectionOperation(
      definition as never,
      root,
      malformed,
    );
    expect(result.value).toBe(root);
    expect(result.diagnostics.map(({ code }) => code)).toEqual([
      'INVALID_OPERATION_TARGET',
      'INVALID_CHILD_COLLECTION_OPERATION',
    ]);
    expect(result.diagnostics[1]?.parameters).toMatchObject({
      member: 'target',
      expected: 'child node address',
      reason: 'missing-member',
    });
    expect(inspected).toBe(0);
  });
  it('never calls accessors on malformed target or stringifies hostile placement', () => {
    let invoked = 0;
    const hostile = {
      toString() {
        invoked++;
        throw new Error('coercion');
      },
    };
    const broken = {
      ...operation,
      type: 'move-child-item',
      target: {
        kind: 'child-item',
        collection: {
          kind: 'child-collection',
          parentCollectionPath: ['sections'],
          parentItemId: 'second',
          relativePath: ['fields'],
        },
        itemId: 'title',
      },
      placement: { kind: hostile },
    } as unknown as FormOperation;
    const root = { sections: [] };
    const result = applyChildCollectionOperation(undefined, root, broken);
    expect(result.value).toBe(root);
    expect(result.diagnostics[0]).toMatchObject({
      code: 'INVALID_CHILD_COLLECTION_OPERATION',
      parameters: { member: 'placement.kind', reason: 'invalid-value' },
    });
    expect(invoked).toBe(0);
  });
});

it('isolated insertion at its own absent ID is a missing anchor, not a move self-anchor', () => {
  const target = operation as unknown as {
    target: { item: { collection: object } };
  };
  const insert = {
    type: 'insert-child-item',
    metadata: { id: 1, formId: 'form' },
    source: 'user',
    collection: target.target.item.collection,
    parentIdentityProperty: 'id',
    identityProperty: 'id',
    itemId: 'new',
    item: { id: 'new' },
    placement: { kind: 'before', itemId: 'new' },
  } as unknown as FormOperation;
  const root = { sections: [{ id: 'second', fields: [] }] };
  const result = applyChildCollectionOperation(undefined, root, insert);
  expect(result.value).toBe(root);
  expect(result.diagnostics[0]).toMatchObject({
    code: 'STALE_CHILD_COLLECTION_OPERATION',
    parameters: {
      level: 'child',
      reason: 'anchor-not-found',
      itemId: 'new',
      anchorItemId: 'new',
    },
  });
});

it('isolated structural operations stay in the selected parent and materialize an absent child array', () => {
  const target = operation as unknown as {
    target: { item: { collection: object } };
  };
  const collection = target.target.item.collection;
  const metadata = { id: 1, formId: 'form' };
  const common = {
    metadata,
    source: 'user',
    parentIdentityProperty: 'id',
    identityProperty: 'id',
  };
  const first = { id: 'first', fields: [{ id: 'title', label: 'Keep' }] };
  const sibling = { id: 'other', label: 'Other' };
  const title = { id: 'title', label: 'Title' };
  const root = {
    sections: [first, { id: 'second', fields: [sibling, title] }],
  };
  const itemTarget = { kind: 'child-item', collection, itemId: 'title' };
  const move = {
    ...common,
    type: 'move-child-item',
    target: itemTarget,
    placement: { kind: 'start' },
  } as unknown as FormOperation;
  const moved = applyChildCollectionOperation(undefined, root, move);
  expect(moved.success).toBe(true);
  expect(moved.value.sections[1]?.fields).toEqual([title, sibling]);
  expect(moved.value.sections[0]).toBe(first);
  const remove = {
    ...common,
    type: 'remove-child-item',
    target: itemTarget,
  } as unknown as FormOperation;
  const removed = applyChildCollectionOperation(undefined, root, remove);
  expect(removed.success).toBe(true);
  expect(removed.value.sections[1]?.fields).toEqual([sibling]);
  expect(removed.value.sections[0]).toBe(first);
  const empty = { sections: [{ id: 'second' }] };
  const insert = {
    ...common,
    type: 'insert-child-item',
    collection,
    itemId: 'title',
    item: title,
    placement: { kind: 'end' },
  } as unknown as FormOperation;
  const inserted = applyChildCollectionOperation(undefined, empty, insert);
  expect(inserted.success).toBe(true);
  expect(inserted.value).toEqual({
    sections: [{ id: 'second', fields: [title] }],
  });
});

describe('form-aware child operations', () => {
  it('validates definition, both identities and the child leaf value before applying', () => {
    const compiled = compileFormDefinition({
      schema: {
        $schema: 'https://json-schema.org/draft/2020-12/schema',
        type: 'object',
        properties: {
          sections: {
            type: 'array',
            items: {
              type: 'object',
              required: ['id'],
              properties: {
                id: { type: 'string' },
                fields: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['id'],
                    properties: {
                      id: { type: 'string' },
                      label: { type: 'string' },
                    },
                  },
                },
              },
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
    });
    expect(compiled.success).toBe(true);
    if (!compiled.success) return;
    const root = {
      sections: [{ id: 'second', fields: [{ id: 'title', label: 'Title' }] }],
    };
    const applied = applyFormOperation(compiled.definition, root, operation);
    expect(applied.success).toBe(true);
    expect(applied.value.sections[0]?.fields[0]?.label).toBe('Changed');
    const wrongIdentity = applyFormOperation(compiled.definition, root, {
      ...operation,
      parentIdentityProperty: 'wrong',
    } as FormOperation);
    expect(wrongIdentity.value).toBe(root);
    expect(wrongIdentity.diagnostics[0]).toMatchObject({
      code: 'INVALID_CHILD_COLLECTION_OPERATION',
      parameters: {
        member: 'parentIdentityProperty',
        reason: 'identity-property-mismatch',
      },
    });
    const wrongValue = applyFormOperation(compiled.definition, root, {
      ...operation,
      value: 3,
    } as FormOperation);
    expect(wrongValue.value).toBe(root);
    const staleAndWrong = applyFormOperation(compiled.definition, root, {
      ...operation,
      expected: { kind: 'value', value: 'Old' },
      value: 3,
    } as FormOperation);
    expect(staleAndWrong.value).toBe(root);
    expect(staleAndWrong.diagnostics[0]?.code).toBe('STALE_OPERATION');
    let inspectedRoot = 0;
    const guardedRoot = new Proxy(root, {
      getOwnPropertyDescriptor() {
        inspectedRoot++;
        throw new Error('managed data inspected');
      },
    });
    const invalidDefinition = {
      ...compiled.definition,
      nodes: [null],
    } as unknown as typeof compiled.definition;
    const invalid = applyFormOperation(
      invalidDefinition,
      guardedRoot,
      operation,
    );
    expect(invalid.value).toBe(guardedRoot);
    expect(invalid.diagnostics[0]?.code).toBe('INVALID_FORM_DEFINITION');
    expect(inspectedRoot).toBe(0);
    expect(wrongValue.diagnostics[0]).toMatchObject({
      code: 'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
      parameters: { reason: 'leaf-type', field: 'label', fieldType: 'string' },
      dataPath: ['sections', 0, 'fields', 0, 'label'],
    });
  });
});

it('rejects an incompatible child value before cloning any managed ancestor', () => {
  const compiled = compileFormDefinition({
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        sections: {
          type: 'array',
          items: {
            type: 'object',
            required: ['id'],
            properties: {
              id: { type: 'string' },
              fields: {
                type: 'array',
                items: {
                  type: 'object',
                  required: ['id'],
                  properties: {
                    id: { type: 'string' },
                    label: { type: 'string' },
                  },
                },
              },
            },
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
  });
  expect(compiled.success).toBe(true);
  if (!compiled.success) return;
  let cloned = 0;
  const parent = new Proxy(
    { id: 'second', fields: [{ id: 'title', label: 'Title' }] },
    {
      ownKeys(value) {
        cloned++;
        return Reflect.ownKeys(value);
      },
    },
  );
  const root = { sections: [parent] };
  const result = applyFormOperation(compiled.definition, root, {
    ...operation,
    value: 3,
  } as FormOperation);
  expect(result.value).toBe(root);
  expect(result.diagnostics[0]?.code).toBe(
    'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
  );
  expect(cloned).toBe(0);
});

it('rejects an incompatible value at an absent nested leaf without materializing ancestors', () => {
  const compiled = compileFormDefinition({
    schema: {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        sections: {
          type: 'array',
          items: {
            type: 'object',
            required: ['id'],
            properties: {
              id: { type: 'string' },
              fields: {
                type: 'array',
                items: {
                  type: 'object',
                  required: ['id'],
                  properties: {
                    id: { type: 'string' },
                    detail: {
                      type: 'object',
                      properties: { label: { type: 'string' } },
                    },
                  },
                },
              },
            },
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
  });
  expect(compiled.success).toBe(true);
  if (!compiled.success) return;
  let cloned = 0;
  const child = new Proxy(
    { id: 'title' },
    {
      ownKeys(value) {
        cloned++;
        return Reflect.ownKeys(value);
      },
    },
  );
  const root = { sections: [{ id: 'second', fields: [child] }] };
  const target = operation as unknown as { target: Record<string, unknown> };
  const next = {
    ...operation,
    target: { ...target.target, relativePath: ['detail', 'label'] },
    expected: { kind: 'missing' },
    value: 3,
  } as unknown as FormOperation;
  const result = applyFormOperation(compiled.definition, root, next);
  expect(result.value).toBe(root);
  expect(result.diagnostics[0]).toMatchObject({
    code: 'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
    dataPath: ['sections', 0, 'fields', 0, 'detail', 'label'],
  });
  expect(cloned).toBe(0);
});
