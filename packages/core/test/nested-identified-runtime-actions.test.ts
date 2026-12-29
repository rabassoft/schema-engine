import { describe, expect, it } from 'vitest';
import {
  getChangedFields,
  getFieldChange,
  requestFieldRestore,
  applyFormOperation,
  applyOperation,
  compileFormDefinition,
  commitLineageScopeToBaseline,
  createControlledFormRuntime,
  type FormOperation,
} from '../src/index.js';

const schema = {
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
              properties: { id: { type: 'string' }, label: { type: 'string' } },
            },
          },
        },
      },
    },
  },
};
const collection = {
  kind: 'child-collection' as const,
  parentCollectionPath: ['sections'],
  parentItemId: 'b',
  relativePath: ['fields'],
};
const item = { kind: 'child-item' as const, collection, itemId: 'title' };
const node = { kind: 'child-node' as const, item, relativePath: ['label'] };
function setup(withIssue: boolean | 'both' = false) {
  const compiled = compileFormDefinition({
    schema,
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
  if (!compiled.success) throw new Error('compile failed');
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
  const created = createControlledFormRuntime({
    formId: 'test',
    definition: compiled.definition,
    schema,
    value,
    baselineValue: value,
    locale: 'en',
    validator: {
      validate: (_schema, value) => {
        if (!withIssue) return { valid: true, issues: [] };
        const sections = (
          value as { sections: { id: string; fields: { id: string }[] }[] }
        ).sections;
        const issues = sections.flatMap((section, parent) => {
          if (withIssue !== 'both' && section.id !== 'b') return [];
          const child = section.fields.findIndex(
            (entry) => entry.id === 'title',
          );
          return child < 0
            ? []
            : [
                {
                  code: 'invalid',
                  path: ['sections', parent, 'fields', child, 'label'],
                  parameters: {},
                },
              ];
        });
        return { valid: issues.length === 0, issues };
      },
    },
  });
  if (!created.success) throw new Error('runtime failed');
  return { runtime: created.runtime, value, definition: compiled.definition };
}
describe('child runtime actions', () => {
  it.each([
    ['b', 'child', 'collection-not-managed', ['sections', 1, 'unknown']],
    ['absent', 'parent', 'item-not-found', ['sections']],
  ] as const)(
    'resolves parent %s before reporting an unmanaged child collection',
    (parentItemId, level, reason, dataPath) => {
      const { runtime } = setup();
      const unknownCollection = {
        ...collection,
        parentItemId,
        relativePath: ['unknown'],
      };
      const unknownItem = { ...item, collection: unknownCollection };
      const unknownNode = { ...node, item: unknownItem };
      for (const result of [
        runtime.focusChild(unknownNode),
        runtime.blurChild(unknownNode),
        runtime.requestSetChildItemValue(unknownNode, 'new'),
        runtime.requestRemoveChildItemValue(unknownNode),
        runtime.requestInsertChildItem(
          unknownCollection,
          'new',
          { id: 'new' },
          { kind: 'end' },
        ),
        runtime.requestMoveChildItem(unknownItem, { kind: 'end' }),
        runtime.requestRemoveChildItem(unknownItem),
      ]) {
        expect(result.success).toBe(false);
        expect(result.diagnostics).toMatchObject([
          {
            code: 'UNADDRESSABLE_CHILD_COLLECTION',
            dataPath,
            parameters: { level, reason },
          },
        ]);
      }
    },
  );

  it('keeps emitted placement immutable across subscribers', () => {
    const { runtime, value, definition } = setup();
    runtime.subscribeOperations((op) => {
      if (op.type === 'move-child-item' || op.type === 'insert-child-item') {
        expect(Reflect.set(op.placement, 'kind', 'start')).toBe(false);
      }
    });
    const applied: string[][] = [];
    runtime.subscribeOperations((op) => {
      const result = applyFormOperation(definition, value, op);
      expect(result.success).toBe(true);
      applied.push(result.value.sections[1]!.fields.map((field) => field.id));
    });
    runtime.requestMoveChildItem(item, { kind: 'after', itemId: 'other' });
    runtime.requestInsertChildItem(
      collection,
      'new',
      { id: 'new' },
      { kind: 'end' },
    );
    expect(applied).toEqual([
      ['other', 'title'],
      ['title', 'other', 'new'],
    ]);
  });

  it('applies the verified payload without re-reading application descriptors', () => {
    const { runtime, value, definition } = setup();
    const operations: FormOperation[] = [];
    runtime.subscribeOperations((op) => operations.push(op));
    runtime.requestSetChildItemValue(node, 'New');
    runtime.requestInsertChildItem(
      collection,
      'added',
      { id: 'added' },
      { kind: 'end' },
    );
    for (const original of operations) {
      for (const apply of [
        applyOperation.bind(undefined, value),
        applyFormOperation.bind(undefined, definition, value),
      ]) {
        function singleRead<T extends object>(obj: T): T {
          const observed = new Set<PropertyKey>();
          return new Proxy(obj, {
            getOwnPropertyDescriptor(target, key) {
              if (observed.has(key))
                throw new Error('member read twice: ' + String(key));
              observed.add(key);
              return Reflect.getOwnPropertyDescriptor(target, key);
            },
          });
        }
        const checked = singleRead(
          original.type === 'set-child-item-value'
            ? { ...original, expected: singleRead(original.expected) }
            : { ...original },
        );
        expect(apply(checked).success).toBe(true);
      }
    }
  });

  it('emits insert, move and remove for the selected lineage without optimistic state', () => {
    const { runtime, value } = setup();
    const operations: FormOperation[] = [];
    runtime.subscribeOperations((op) => operations.push(op));
    const inserted = { id: 'new', label: 'New' };
    expect(
      runtime.requestInsertChildItem(collection, 'new', inserted, {
        kind: 'end',
      }).effects.operationEmitted,
    ).toBe(true);
    expect(
      runtime.requestMoveChildItem(item, { kind: 'after', itemId: 'other' })
        .effects.operationEmitted,
    ).toBe(true);
    expect(runtime.requestRemoveChildItem(item).effects.operationEmitted).toBe(
      true,
    );
    expect(operations.map((op) => op.type)).toEqual([
      'insert-child-item',
      'move-child-item',
      'remove-child-item',
    ]);
    expect(operations[0]).toMatchObject({
      collection,
      item: inserted,
      parentIdentityProperty: 'id',
      identityProperty: 'id',
    });
    expect(runtime.getSnapshot().value).toBe(value);
  });
  it('tracks child focus/touched and scope by full lineage', () => {
    const { runtime } = setup();
    const scope = { id: 'child', targets: [item] };
    expect(runtime.focusChild(node).effects.snapshotChanged).toBe(true);
    expect(runtime.blurChild(node).effects.snapshotChanged).toBe(true);
    expect(runtime.getChildNodeSnapshot(node)).toMatchObject({
      touched: true,
      focused: false,
    });
    expect(runtime.showLineageValidationErrors(scope).success).toBe(true);
    expect(runtime.resetLineageTouched(scope).success).toBe(true);
    expect(runtime.getChildNodeSnapshot(node)).toMatchObject({
      touched: false,
    });
  });
});

it('reports malformed nested members without falling back and distinguishes a missing parent', () => {
  const { runtime } = setup();
  const malformed = {
    ...node,
    item: {
      ...item,
      collection: { ...collection, parentItemId: 7 },
      collectionPath: ['sections'],
      itemId: 'title',
    },
  } as unknown as typeof node;
  const bad = runtime.requestSetChildItemValue(malformed, 'changed');
  expect(bad.success).toBe(false);
  expect(bad.diagnostics[0]).toMatchObject({
    code: 'INVALID_CHILD_COLLECTION_RUNTIME_TARGET',
    parameters: {
      action: 'requestSetChildItemValue',
      member: 'target.item.collection.parentItemId',
      reason: 'invalid-value',
      actualType: 'number',
    },
    dataPath: ['sections'],
  });
  const absent = runtime.requestSetChildItemValue(
    {
      ...node,
      item: { ...item, collection: { ...collection, parentItemId: 'gone' } },
    },
    'changed',
  );
  expect(absent.diagnostics[0]).toMatchObject({
    code: 'UNADDRESSABLE_CHILD_COLLECTION',
    parameters: {
      action: 'requestSetChildItemValue',
      level: 'parent',
      reason: 'item-not-found',
    },
    dataPath: ['sections'],
  });
});

it('scopes a positional issue by lineage through reorder and shares only the public visibility namespace', () => {
  const { runtime, value } = setup(true);
  const targetScope = { id: 'scope', targets: [item] };
  const other = {
    kind: 'child-item' as const,
    collection: { ...collection, parentItemId: 'a' },
    itemId: 'title',
  };
  expect(runtime.getLineageValidationSnapshot(targetScope).issues).toHaveLength(
    1,
  );
  expect(
    runtime.getLineageValidationSnapshot({ id: 'other', targets: [other] })
      .issues,
  ).toHaveLength(0);
  runtime.showLineageValidationErrors(targetScope);
  expect(runtime.getChildNodeSnapshot(node)).toMatchObject({
    showIssues: true,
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
  expect(
    runtime.getLineageValidationSnapshot(targetScope).issues[0]?.path,
  ).toEqual(['sections', 0, 'fields', 1, 'label']);
  expect(runtime.getChildNodeSnapshot(node)).toMatchObject({
    showIssues: true,
  });
  runtime.showValidationErrors({ id: 'scope', paths: [['sections']] });
  runtime.hideValidationErrors('scope');
  expect(runtime.getChildNodeSnapshot(node)).toMatchObject({
    showIssues: false,
  });
});

it('warns for malformed child scope without interpreting extra M10 members', () => {
  const { runtime } = setup();
  const malformed = {
    kind: 'child-item',
    collection: { ...collection, parentItemId: 7 },
    itemId: 'title',
    collectionPath: ['sections'],
  };
  const result = runtime.getLineageValidationSnapshot({
    id: 'x',
    targets: [malformed],
  } as never);
  expect(result.diagnostics[0]).toMatchObject({
    code: 'UNKNOWN_SCOPE_PATH',
    parameters: { scopeId: 'x', path: [] },
  });
  expect(result.issues).toHaveLength(0);
});

it('parses each lineage wrapper as its declared kind, preserving M10 extra-member rules', () => {
  const { runtime } = setup(true);
  const parent = { collectionPath: ['sections'], itemId: 'b' };
  const itemScope = {
    id: 'item',
    targets: [
      {
        kind: 'parent-item',
        address: { ...parent, relativePath: ['not-managed'] },
      },
    ],
  } as const;
  expect(runtime.getLineageValidationSnapshot(itemScope).issues).toHaveLength(
    1,
  );
  const nodeScope = {
    id: 'node',
    targets: [{ kind: 'parent-node', address: parent }],
  };
  expect(
    runtime.getLineageValidationSnapshot(nodeScope as never).diagnostics[0]
      ?.code,
  ).toBe('UNKNOWN_SCOPE_PATH');
  const staticScope = {
    id: 'static',
    targets: [{ kind: 'static', path: parent }],
  };
  expect(
    runtime.getLineageValidationSnapshot(staticScope as never).diagnostics[0]
      ?.code,
  ).toBe('UNKNOWN_SCOPE_PATH');
});

it('reports child availability at the correct level and permits only end/start materialization', () => {
  const { runtime } = setup();
  runtime.updateExternalState({ value: { sections: [] } });
  expect(runtime.requestRemoveChildItem(item).diagnostics[0]).toMatchObject({
    parameters: { level: 'parent', reason: 'item-not-found' },
    dataPath: ['sections'],
  });
  runtime.updateExternalState({ value: { sections: [{ id: 'b' }] } } as never);
  expect(runtime.requestRemoveChildItem(item).diagnostics[0]).toMatchObject({
    parameters: { level: 'child', reason: 'collection-missing' },
    dataPath: ['sections', 0, 'fields'],
  });
  expect(
    runtime.requestInsertChildItem(
      collection,
      'new',
      { id: 'new' },
      { kind: 'end' },
    ).effects.operationEmitted,
  ).toBe(true);
  expect(
    runtime.requestInsertChildItem(
      collection,
      'new',
      { id: 'new' },
      { kind: 'before', itemId: 'title' },
    ).diagnostics[0],
  ).toMatchObject({
    parameters: { level: 'child', reason: 'collection-missing' },
  });
  runtime.updateExternalState({
    value: {
      sections: [{ id: 'b', fields: [{ id: 'title' }, { id: 'title' }] }],
    },
  } as never);
  expect(
    runtime.requestMoveChildItem(item, { kind: 'end' }).diagnostics[0],
  ).toMatchObject({
    parameters: { level: 'child', reason: 'invalid-identity' },
    dataPath: ['sections', 0, 'fields'],
  });
  expect(
    runtime.getLineageValidationSnapshot({
      id: 'invalid',
      targets: [collection],
    }).valid,
  ).toBe(true);
});

it('applies a pending child edit after parent and child movement and rejects a replaced expectation', () => {
  const { runtime, value, definition } = setup();
  let pending: FormOperation | undefined;
  runtime.subscribeOperations((op) => {
    pending = op;
  });
  runtime.requestSetChildItemValue(node, 'changed');
  expect(pending).toBeDefined();
  const moved = {
    sections: [
      {
        ...value.sections[1]!,
        fields: [...value.sections[1]!.fields].reverse(),
      },
      value.sections[0]!,
    ],
  };
  const applied = applyFormOperation(definition, moved, pending!);
  expect(applied.success).toBe(true);
  expect(applied.value.sections[0]?.fields[1]?.label).toBe('changed');
  expect(applied.value.sections[1]).toBe(value.sections[0]);
  const stale = {
    sections: [
      {
        ...moved.sections[0]!,
        fields: [
          moved.sections[0]!.fields[0]!,
          { id: 'title', label: 'external' },
        ],
      },
      moved.sections[1]!,
    ],
  };
  const rejected = applyFormOperation(definition, stale, pending!);
  expect(rejected.success).toBe(false);
  expect(rejected.value).toBe(stale);
  expect(rejected.diagnostics[0]?.code).toBe('STALE_OPERATION');
});

it('expires forced lineage visibility on removal and invalid identity but preserves reorder and other parents', () => {
  const { runtime, value } = setup('both');
  const otherCollection = { ...collection, parentItemId: 'a' };
  const otherItem = { ...item, collection: otherCollection };
  const otherNode = { ...node, item: otherItem };
  runtime.showLineageValidationErrors({
    id: 'both',
    targets: [item, otherItem],
  });
  runtime.updateExternalState({
    value: { sections: [value.sections[1]!, value.sections[0]!] },
  });
  expect(runtime.getChildNodeSnapshot(node)).toMatchObject({
    showIssues: true,
  });
  expect(runtime.getChildNodeSnapshot(otherNode)).toMatchObject({
    showIssues: true,
  });
  runtime.updateExternalState({ value: { sections: [value.sections[0]!] } });
  runtime.updateExternalState({ value });
  expect(runtime.getChildNodeSnapshot(node)).toMatchObject({
    showIssues: false,
  });
  expect(runtime.getChildNodeSnapshot(otherNode)).toMatchObject({
    showIssues: true,
  });
  runtime.showLineageValidationErrors({ id: 'b', targets: [item] });
  runtime.updateExternalState({
    value: {
      sections: [
        value.sections[0]!,
        { id: 'b', fields: [{ id: 'other', label: 'other' }] },
      ],
    },
  });
  runtime.updateExternalState({ value });
  expect(runtime.getChildNodeSnapshot(node)).toMatchObject({
    showIssues: false,
  });
  expect(runtime.getChildNodeSnapshot(otherNode)).toMatchObject({
    showIssues: true,
  });
  runtime.showLineageValidationErrors({ id: 'b', targets: [item] });
  runtime.updateExternalState({
    value: {
      sections: [
        value.sections[0]!,
        {
          id: 'b',
          fields: [
            { id: 'title', label: 'same' },
            { id: 'title', label: 'other' },
          ],
        },
      ],
    },
  });
  runtime.updateExternalState({ value });
  expect(runtime.getChildNodeSnapshot(node)).toMatchObject({
    showIssues: false,
  });
  expect(runtime.getChildNodeSnapshot(otherNode)).toMatchObject({
    showIssues: true,
  });
});

it('reads policy and child paths without triggering a proxy length getter', () => {
  let gets = 0;
  const path = <T>(value: T[]): T[] =>
    new Proxy(value, {
      get(target, key, receiver) {
        if (key === 'length') {
          gets++;
          throw new Error('length getter');
        }
        return Reflect.get(target, key, receiver) as unknown;
      },
    });
  const parentPath = path(['sections']);
  const childPath = path(['fields']);
  const leafPath = path(['label']);
  const compiled = compileFormDefinition({
    schema,
    collectionPolicies: [
      { path: parentPath, itemIdentityProperty: 'id' },
      {
        kind: 'child',
        parentCollectionPath: parentPath,
        relativePath: childPath,
        itemIdentityProperty: 'id',
      },
    ],
  });
  expect(compiled.success).toBe(true);
  if (!compiled.success) throw new Error('compile failed');
  const { runtime } = setup();
  const address = {
    ...collection,
    parentCollectionPath: parentPath,
    relativePath: childPath,
  };
  const target = {
    ...node,
    item: { ...item, collection: address },
    relativePath: leafPath,
  };
  expect(runtime.getChildNodeSnapshot(target)?.nodeKind).toBe('field');
  expect(runtime.requestSetChildItemValue(target, 'changed').success).toBe(
    true,
  );
  expect(
    runtime.getLineageValidationSnapshot({ id: 'proxy', targets: [target] })
      .diagnostics,
  ).toHaveLength(0);
  expect(
    runtime.getItemSnapshot({ collectionPath: parentPath, itemId: 'b' }),
  ).toBeDefined();
  expect(runtime.getNodeSnapshot(parentPath)?.nodeKind).toBe('array');
  expect(
    runtime.requestMoveItem(
      { collectionPath: parentPath, itemId: 'b' },
      { kind: 'start' },
    ).success,
  ).toBe(true);
  expect(
    runtime.getValidationSnapshot({ id: 'm10', paths: [parentPath] })
      .diagnostics,
  ).toHaveLength(0);
  expect(
    applyFormOperation(compiled.definition, runtime.getSnapshot().value, {
      type: 'move-item',
      metadata: { id: 1, formId: 'test' },
      source: 'user',
      collectionPath: parentPath,
      identityProperty: 'id',
      itemId: 'b',
      placement: { kind: 'start' },
    }).success,
  ).toBe(true);
  const childOperation = {
    type: 'set-child-item-value',
    metadata: { id: 2, formId: 'test' },
    source: 'user',
    target,
    parentIdentityProperty: 'id',
    identityProperty: 'id',
    expected: { kind: 'value', value: 'same' },
    value: 'new',
  } as const;
  expect(
    applyOperation(runtime.getSnapshot().value, childOperation).success,
  ).toBe(true);
  expect(gets).toBe(0);
});

it('retains the M10 numeric static path warning in all lineage scope actions', () => {
  const { runtime } = setup();
  const legacy = { id: 'legacy', paths: [['title', 0]] };
  const scope = {
    id: 'legacy',
    targets: [{ kind: 'static' as const, path: ['title', 0] }],
  };
  const expected = runtime.getValidationSnapshot(legacy).diagnostics[0];
  for (const result of [
    runtime.getLineageValidationSnapshot(scope),
    runtime.showLineageValidationErrors(scope),
    runtime.resetLineageTouched(scope),
  ]) {
    expect(result.diagnostics[0]).toEqual(expected);
    expect(result.diagnostics[0]?.parameters['path']).toEqual(['title', 0]);
  }
});

it('inspects policy and scope target container lengths through descriptors, including sparse indices', () => {
  let gets = 0;
  const proxy = <T>(array: T[]) =>
    new Proxy(array, {
      get(target, key, receiver) {
        if (key === 'length') {
          gets++;
          throw new Error('length getter');
        }
        return Reflect.get(target, key, receiver) as unknown;
      },
    });
  const validPolicies = proxy([
    { path: ['sections'], itemIdentityProperty: 'id' },
    {
      kind: 'child' as const,
      parentCollectionPath: ['sections'],
      relativePath: ['fields'],
      itemIdentityProperty: 'id',
    },
  ]);
  expect(
    compileFormDefinition({ schema, collectionPolicies: validPolicies })
      .success,
  ).toBe(true);
  const sparse = proxy(new Array(1));
  expect(
    compileFormDefinition({ schema, collectionPolicies: sparse })
      .diagnostics[0],
  ).toMatchObject({
    code: 'INVALID_COLLECTION_POLICY',
    parameters: { reason: 'sparse-policy', policyIndex: 0 },
  });
  const { runtime } = setup();
  expect(
    runtime.getLineageValidationSnapshot({
      id: 'proxy',
      targets: proxy([item]),
    }).diagnostics,
  ).toHaveLength(0);
  expect(
    runtime.getLineageValidationSnapshot({ id: 'sparse', targets: sparse })
      .diagnostics[0],
  ).toMatchObject({
    code: 'UNKNOWN_SCOPE_PATH',
    parameters: { scopeId: 'sparse', path: [] },
  });
  expect(gets).toBe(0);
});

it('inspects controlled parent and child arrays without getting length during creation, update and operation', () => {
  const compiled = compileFormDefinition({
    schema,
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
  if (!compiled.success) throw new Error('compile failed');
  let gets = 0;
  let validations = 0;
  const proxy = <T>(array: T[]) =>
    new Proxy(array, {
      get(target, key, receiver) {
        if (key === 'length') {
          gets++;
          throw new Error('length getter');
        }
        return Reflect.get(target, key, receiver) as unknown;
      },
    });
  const value = {
    sections: proxy([
      {
        id: 'b',
        fields: proxy([
          { id: 'title', label: 'same' },
          { id: 'other', label: 'other' },
        ]),
      },
    ]),
  };
  const validator = {
    validate: () => {
      validations++;
      return { valid: true, issues: [] };
    },
  };
  const created = createControlledFormRuntime({
    formId: 'f',
    schema,
    definition: compiled.definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator,
  });
  expect(created.success).toBe(true);
  if (!created.success) return;
  const next = {
    sections: proxy([
      {
        id: 'b',
        fields: proxy([
          { id: 'title', label: 'same' },
          { id: 'other', label: 'other' },
        ]),
      },
    ]),
  };
  expect(created.runtime.updateExternalState({ value: next }).success).toBe(
    true,
  );
  const operation = {
    type: 'move-child-item',
    metadata: { id: 1, formId: 'f' },
    source: 'user',
    target: item,
    parentIdentityProperty: 'id',
    identityProperty: 'id',
    placement: { kind: 'end' },
  } as const;
  const applied = applyFormOperation(compiled.definition, next, operation);
  expect(applied.success).toBe(true);
  const confirmed = commitLineageScopeToBaseline(
    compiled.definition,
    value,
    applied.value,
    { id: 'baseline', targets: proxy([collection]) },
  );
  expect(confirmed.success).toBe(true);
  expect(validations).toBe(2);
  expect(gets).toBe(0);
});

it('restores children by both identities after reordering, never by position', () => {
  const { runtime, value, definition } = setup();
  const operations: FormOperation[] = [];
  runtime.subscribeOperations((op) => operations.push(op));
  const saved = {
    sections: [
      {
        id: 'b',
        fields: [
          { id: 'other', label: 'other' },
          { id: 'title', label: 'B' },
        ],
      },
      { id: 'a', fields: [{ id: 'title', label: 'A' }] },
    ],
  };
  runtime.updateExternalState({ baselineValue: saved });
  const changes = () => getChangedFields(runtime.getSnapshot());
  expect(changes().map((f) => getFieldChange(f).baselinePresence)).toEqual([
    { kind: 'value', value: 'A' },
    { kind: 'value', value: 'B' },
  ]);
  const stale = changes()[1]!;
  const moved = { sections: [...value.sections].reverse() };
  runtime.updateExternalState({ value: moved });
  expect(requestFieldRestore(runtime, stale)).toBeUndefined();
  expect(requestFieldRestore(runtime, changes()[0]!)?.success).toBe(true);
  expect(operations).toMatchObject([
    { type: 'set-child-item-value', target: node, value: 'B' },
  ]);
  expect(
    applyFormOperation(definition, value, operations[0]!).value.sections[1]!
      .fields[0]!.label,
  ).toBe('B');
  runtime.updateExternalState({
    baselineValue: { sections: [saved.sections[1]!] },
  });
  expect(changes()).toHaveLength(1);
  expect(
    getFieldChange(runtime.getSnapshot().fields[0]!).baselinePresence,
  ).toBeUndefined();
});
