import { describe, expect, it } from 'vitest';
import {
  compileFormDefinition,
  type ValidationIssue,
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

describe('extended rules and identified rows', () => {
  const withSwitch = {
    ...schema,
    properties: {
      ...schema.properties,
      active: { type: 'boolean' },
      note: { type: 'string' },
    },
  };
  const guard = { path: ['active'], equals: true };
  function rows(
    n: number,
    affectRows = false,
    report: () => ValidationIssue[] = () => [],
    member = 'visibleWhen',
  ) {
    const built = compileFormDefinition({
      schema: withSwitch,
      collectionPolicies: policies,
      extendedConditions: true,
      uiSchema: {
        fields: {
          note: { enabledWhen: guard },
          ...(affectRows
            ? {
                sections: {
                  item: {
                    fields: {
                      fields: {
                        item: { fields: { label: { [member]: guard } } },
                      },
                    },
                  },
                },
              }
            : {}),
        },
      },
    });
    if (!built.success) throw Error(JSON.stringify(built.diagnostics));
    const fields = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      label: 'original',
    }));
    const value = { active: false, sections: [{ id: 'b', fields }] };
    const made = createControlledFormRuntime({
      schema: withSwitch,
      definition: built.definition,
      value,
      baselineValue: value,
      formId: 'changes',
      locale: 'en',
      validator: {
        validate: () => {
          const issues = report();
          return { valid: !issues.length, issues };
        },
      },
    });
    if (!made.success) throw Error(JSON.stringify(made.diagnostics));
    return { runtime: made.runtime, value, fields };
  }
  it.each([2, 20, 50, 100])(
    'reuses all unaffected children among %i with unrelated rules',
    (n) => {
      const { runtime, fields, value } = rows(n);
      const before = runtime.getChildCollectionSnapshot(child)!.items;
      const note = runtime.getFieldSnapshot(['note']);
      expect(note?.enabled).toBe(false);
      const edited = [{ id: '0', label: 'edited' }, ...fields.slice(1)];
      expect(
        runtime.updateExternalState({
          value: { ...value, sections: [{ id: 'b', fields: edited }] },
        }).success,
      ).toBe(true);
      const after = runtime.getChildCollectionSnapshot(child)!.items;
      expect(after.filter((row, i) => row === before[i])).toHaveLength(n - 1);
      expect(after[0]!.fields[0]!.presence).toMatchObject({ value: 'edited' });
      expect(runtime.getFieldSnapshot(['note'])).toBe(note);
      for (const row of after) {
        expect(runtime.getChildItemSnapshot(row.address)).toBe(row);
        expect(
          runtime.getChildNodeSnapshot({ ...node, item: row.address }),
        ).toBe(row.fields[0]);
        expect(runtime.getSnapshot().fields).toContain(row.fields[0]);
      }
      runtime.dispose();
    },
  );
  it('does not reproject an untouched child on an immutable sibling edit', () => {
    const { runtime, value } = rows(2);
    let reads = 0;
    const second = new Proxy(
      { id: '1', label: 'original' },
      {
        getOwnPropertyDescriptor(target, key) {
          if (key === 'label') reads++;
          return Reflect.getOwnPropertyDescriptor(target, key);
        },
      },
    );
    const data = (label: string) => ({
      ...value,
      sections: [{ id: 'b', fields: [{ id: '0', label }, second] }],
    });
    runtime.updateExternalState({ value: data('initial') });
    reads = 0;
    runtime.updateExternalState({ value: data('changed') });
    // The managed-data safety check still inspects each field once.
    expect(reads).toBe(1);
    const target = { ...node, item: { ...item, itemId: '1' } };
    expect(runtime.focusChild(target).success).toBe(true);
    expect(runtime.getChildNodeSnapshot(target)?.focused).toBe(true);
    expect(runtime.blurChild(target).success).toBe(true);
    expect(runtime.getChildNodeSnapshot(target)?.touched).toBe(true);
    runtime.updateExternalState({
      baselineValue: {
        sections: [{ id: 'b', fields: [{ id: '1', label: 'other' }] }],
        active: false,
      },
    });
    expect(runtime.getChildNodeSnapshot(target)?.dirty).toBe(true);
    runtime.updateExternalState({
      value: {
        ...value,
        sections: [{ id: 'a', fields: [] }, ...data('moved').sections],
      },
    });
    expect(
      runtime.getChildCollectionSnapshot(child)?.items[1]?.fields[0]?.path,
    ).toEqual(['sections', 1, 'fields', 1, 'label']);
    runtime.dispose();
  });
  it.each(['visibleWhen', 'enabledWhen'])(
    'rejects focus and blur on inactive children under %s',
    (member) => {
      const { runtime, value } = rows(2, true, undefined, member);
      const target = { ...node, item: { ...item, itemId: '1' } };
      for (const action of ['focusChild', 'blurChild'] as const) {
        expect(runtime[action](target)).toMatchObject({
          success: false,
          diagnostics: [
            { code: 'INACTIVE_RUNTIME_FIELD', parameters: { action } },
          ],
        });
      }
      runtime.updateExternalState({ value: { ...value, active: true } });
      expect(runtime.getChildNodeSnapshot(target)).toMatchObject({
        focused: false,
        touched: false,
      });
      expect(runtime.focusChild(target).success).toBe(true);
      runtime.updateExternalState({ value });
      runtime.updateExternalState({ value: { ...value, active: true } });
      expect(runtime.getChildNodeSnapshot(target)?.focused).toBe(false);
      runtime.dispose();
    },
  );
  it('preserves repeated peer errors but refreshes the issue when metadata changes', () => {
    const issue = {
      code: 'constant',
      keyword: 'minimum',
      fallbackMessage: 'Too low',
      path: ['sections', 0, 'fields', 1, 'label'],
      parameters: { limit: 2 },
    };
    let issues: ValidationIssue[] = [issue];
    const { runtime, fields } = rows(2, false, () => issues);
    const peer = () => runtime.getChildCollectionSnapshot(child)!.items[1]!;
    const edit = (label: string) =>
      runtime.updateExternalState({
        value: {
          active: false,
          sections: [{ id: 'b', fields: [{ id: '0', label }, fields[1]!] }],
        },
      });
    const before = peer();
    issues = [
      { ...issue, path: ['sections', 0, 'fields', 0, 'label'] },
      { ...issue, parameters: { limit: 2 } },
    ];
    edit('first');
    expect(peer()).toBe(before);
    for (const delta of [
      { parameters: { limit: 3 } },
      { fallbackMessage: 'Invalid' },
      { keyword: 'maximum' },
      { code: 'next' },
    ]) {
      const old = peer();
      issues = [{ ...issues.at(-1)!, ...delta }];
      edit('another');
      expect(peer()).not.toBe(old);
      expect(peer().fields[0]?.issues).toEqual(issues);
    }
    issues = [];
    edit('valid');
    expect(peer().valid).toBe(true);
    runtime.dispose();
  });
  it('reverses document rules even if the entire parent item is reused', () => {
    const { runtime, value } = rows(2, true);
    for (const active of [false, true, false]) {
      runtime.updateExternalState({ value: { ...value, active } });
      const list = runtime.getChildCollectionSnapshot(child)!;
      expect(list.items.map((row) => row.fields[0]?.visible)).toEqual([
        active,
        active,
      ]);
      expect(runtime.getFieldSnapshot(['note'])?.enabled).toBe(active);
      expect(
        runtime.getChildNodeSnapshot({ ...node, item: list.items[1]!.address }),
      ).toBe(list.items[1]!.fields[0]);
    }
    runtime.dispose();
  });
});

it('keeps parent and child issues separate for repeated identities and field names', () => {
  const parent = schema.properties.sections.items.properties;
  const extended = {
    ...schema,
    properties: {
      sections: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id'],
          properties: { ...parent, label: { type: 'string' } },
        },
      },
    },
  };
  const compiled = compileFormDefinition({
    schema: extended,
    collectionPolicies: policies,
  });
  if (!compiled.success) throw new Error('fixture must compile');
  const value = {
    sections: ['a', 'b'].map((id) => ({
      id,
      label: id,
      fields: [{ id: 'title', label: 'child' }],
    })),
  };
  const issues: ValidationIssue[] = [
    ['sections', 1, 'label'],
    ['sections', 1, 'fields', 0, 'id'],
    ['sections', 1, 'fields', 0, 'label'],
    ['sections', 1, 'fields', 0, 'label'],
    ['sections', 0, 'fields', 0, 'label'],
  ].map((path, i) => ({ code: String(i), path, parameters: {} }));
  const result = createControlledFormRuntime({
    formId: 'row-issues',
    definition: compiled.definition,
    schema: extended,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: false, issues }) },
  });
  if (!result.success) throw new Error('fixture runtime');
  const { runtime } = result;
  expect(
    runtime.getCollectionNodeSnapshot({
      collectionPath: ['sections'],
      itemId: 'b',
      relativePath: ['label'],
    })?.issues,
  ).toEqual([issues[0]]);
  expect(runtime.getChildItemSnapshot(item)?.issues).toEqual([issues[1]]);
  expect(runtime.getChildNodeSnapshot(node)?.issues).toEqual(
    issues.slice(2, 4),
  );
  expect(
    runtime.getChildNodeSnapshot({
      ...node,
      item: { ...item, collection: { ...child, parentItemId: 'a' } },
    })?.issues,
  ).toEqual([issues[4]]);
  runtime.dispose();
});

it.each(['field', 'collectionPath'])(
  'ignores inherited %s during row resolution',
  (key) => {
    const built = compileFormDefinition({
      schema,
      collectionPolicies: policies,
    });
    if (!built.success) throw new Error('fixture must compile');
    const value = {
      sections: ['a', 'b'].map((id) => ({
        id,
        fields: [{ id: 'title', label: 'L' }],
      })),
    };
    const original = Object.getOwnPropertyDescriptor(Object.prototype, key);
    Object.defineProperty(Object.prototype, key, {
      configurable: true,
      writable: true,
      value: ['sections'],
    });
    try {
      const made = createControlledFormRuntime({
        schema,
        definition: built.definition,
        formId: 'collection',
        value,
        baselineValue: value,
        locale: 'en',
        validator: { validate: () => ({ valid: true, issues: [] }) },
      });
      if (!made.success) throw new Error('runtime creation failed');
      const { runtime } = made;
      const a = runtime.getChildItemSnapshot({
        ...item,
        collection: { ...child, parentItemId: 'a' },
      });
      const b = runtime.getChildItemSnapshot(item);
      expect(a?.fields[0]?.key).toBeDefined();
      expect(b?.fields[0]?.key).toBeDefined();
      expect(a?.fields[0]?.key).not.toEqual(b?.fields[0]?.key);
      const unknown = {
        collectionPath: ['sections'],
        itemId: 'b',
        relativePath: ['unknown'],
      };
      for (const result of [
        runtime.focus(unknown),
        runtime.requestSetItemValue(unknown, 'v'),
      ]) {
        expect(result.diagnostics[0]?.code).toBe(
          'INVALID_COLLECTION_RUNTIME_TARGET',
        );
      }
      runtime.dispose();
    } finally {
      if (original) Object.defineProperty(Object.prototype, key, original);
      else Reflect.deleteProperty(Object.prototype, key);
    }
  },
);
