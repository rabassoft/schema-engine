import { describe, expect, it } from 'vitest';
import * as core from '../src/index.js';

const schema = {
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
} as const;
const child = {
  kind: 'child-collection',
  parentCollectionPath: ['sections'],
  parentItemId: 'b',
  relativePath: ['fields'],
} as const;
const item = {
  kind: 'child-item',
  collection: child,
  itemId: 'title',
} as const;
const node = { kind: 'child-node', item, relativePath: ['label'] } as const;
const baseline = {
  sections: [
    { id: 'a', fields: [{ id: 'title', label: 'A' }] },
    {
      id: 'b',
      fields: [
        { id: 'title', label: 'B' },
        { id: 'other', label: 'O' },
      ],
    },
  ],
};
const current = {
  sections: [
    {
      id: 'b',
      fields: [
        { id: 'other', label: 'O2' },
        { id: 'title', label: 'Changed' },
      ],
    },
    { id: 'a', fields: [{ id: 'title', label: 'A2' }] },
  ],
};

describe('identified child baseline confirmation through the public entry', () => {
  it('exports the pure lineage helper', () => {
    expect(
      (core as Record<string, unknown>).commitLineageScopeToBaseline,
    ).toBeTypeOf('function');
  });

  it('confirms one selected leaf by both identities despite both reorders', () => {
    const compiled = core.compileFormDefinition({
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
    expect(compiled.success).toBe(true);
    if (!compiled.success) return;
    const apply = (
      core as unknown as {
        commitLineageScopeToBaseline: (
          definition: core.FormDefinition,
          before: typeof baseline,
          after: typeof current,
          scope: core.LineageFormScope,
        ) => core.ApplyOperationResult<typeof baseline>;
      }
    ).commitLineageScopeToBaseline;
    const result = apply(compiled.definition, baseline, current, {
      id: 'selection',
      targets: [node],
    });
    expect(result.success).toBe(true);
    expect(result.value.sections[1]?.fields[0]?.label).toBe('Changed');
    expect(result.value.sections[0]).toBe(baseline.sections[0]);
    expect(result.value.sections[1]?.fields[1]).toBe(
      baseline.sections[1]?.fields[1],
    );
    expect(result.value.sections.map((entry) => entry.id)).toEqual(['a', 'b']);
    expect(result.value.sections[1]?.fields.map((entry) => entry.id)).toEqual([
      'title',
      'other',
    ]);
  });
  it('confirms child structure through a parent item without moving its parent', () => {
    const compiled = core.compileFormDefinition({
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
    expect(compiled.success).toBe(true);
    if (!compiled.success) return;
    const result = core.commitScopeToBaseline(
      compiled.definition,
      baseline,
      current,
      { id: 'parent', paths: [{ collectionPath: ['sections'], itemId: 'b' }] },
    );
    expect(result.success).toBe(true);
    expect(result.value.sections.map((entry) => entry.id)).toEqual(['a', 'b']);
    expect(result.value.sections[1]?.fields.map((entry) => entry.id)).toEqual([
      'other',
      'title',
    ]);
    expect(result.value.sections[1]?.fields[1]?.label).toBe('Changed');
    expect(result.value.sections[0]).toBe(baseline.sections[0]);
  });
  it('rejects duplicate child identity atomically for a broad parent scope', () => {
    const compiled = core.compileFormDefinition({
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
    if (!compiled.success) throw new Error('fixture must compile');
    const broken = {
      sections: [
        {
          id: 'b',
          fields: [
            { id: 'title', label: 'x' },
            { id: 'title', label: 'y' },
          ],
        },
        current.sections[1]!,
      ],
    };
    const result = core.commitScopeToBaseline(
      compiled.definition,
      baseline,
      broken,
      { id: 'parent', paths: [{ collectionPath: ['sections'], itemId: 'b' }] },
    );
    expect(result.success).toBe(false);
    expect(result.value).toBe(baseline);
    expect(result.diagnostics[0]).toMatchObject({
      code: 'UNCONFIRMABLE_CHILD_SCOPE_TARGET',
      parameters: {
        reason: 'invalid-identity',
        side: 'current',
        level: 'child',
        identityReason: 'duplicate-identity',
      },
      dataPath: ['sections', 0, 'fields'],
    });
  });
  it('rejects a vanished parent without applying an earlier valid target', () => {
    const compiled = core.compileFormDefinition({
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
    if (!compiled.success) throw new Error('fixture must compile');
    const apply = (
      core as unknown as {
        commitLineageScopeToBaseline: (
          definition: core.FormDefinition,
          before: typeof baseline,
          after: typeof current,
          scope: core.LineageFormScope,
        ) => core.ApplyOperationResult<typeof baseline>;
      }
    ).commitLineageScopeToBaseline;
    const missing = { sections: [current.sections[1]!] };
    const result = apply(compiled.definition, baseline, missing, {
      id: 'scope',
      targets: [{ kind: 'static', path: ['sections'] }, node],
    });
    expect(result.success).toBe(false);
    expect(result.value).toBe(baseline);
    expect(result.diagnostics[0]).toMatchObject({
      code: 'UNCONFIRMABLE_CHILD_SCOPE_TARGET',
      parameters: { reason: 'item-missing', side: 'current', level: 'parent' },
    });
  });
  it('confirms child collection order and empty-node alias by lineage', () => {
    const compiled = core.compileFormDefinition({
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
    if (!compiled.success) throw new Error('fixture must compile');
    const apply = core.commitLineageScopeToBaseline;
    const whole = apply(compiled.definition, baseline, current, {
      id: 'list',
      targets: [child],
    });
    expect(whole.success).toBe(true);
    expect(whole.value.sections.map((x) => x.id)).toEqual(['a', 'b']);
    expect(whole.value.sections[1]?.fields.map((x) => x.id)).toEqual([
      'other',
      'title',
    ]);
    expect(whole.value.sections[0]).toBe(baseline.sections[0]);
    const empty = apply(compiled.definition, baseline, current, {
      id: 'item',
      targets: [{ kind: 'child-node', item, relativePath: [] }],
    });
    expect(empty.value.sections[1]?.fields.map((x) => x.id)).toEqual([
      'title',
      'other',
    ]);
    expect(empty.value.sections[1]?.fields[0]?.label).toBe('Changed');
    expect(empty.value.sections[1]?.fields[1]?.label).toBe('O');
  });
  it('rejects malformed child envelope without falling back to legacy address', () => {
    const compiled = core.compileFormDefinition({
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
    if (!compiled.success) throw new Error('fixture must compile');
    const malformed = {
      kind: 'child-node',
      item: null,
      relativePath: ['label'],
      collectionPath: ['sections'],
      itemId: 'b',
    };
    const result = core.commitLineageScopeToBaseline(
      compiled.definition,
      baseline,
      current,
      { id: 'scope', targets: [malformed] } as never,
    );
    expect(result.success).toBe(false);
    expect(result.value).toBe(baseline);
    expect(result.diagnostics[0]).toMatchObject({
      code: 'UNCONFIRMABLE_SCOPE_TARGET',
      parameters: { reason: 'invalid-target', targetIndex: 0 },
    });
  });
  it('retains the original baseline when selected values already match', () => {
    const compiled = core.compileFormDefinition({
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
    if (!compiled.success) throw new Error('fixture must compile');
    const result = core.commitLineageScopeToBaseline(
      compiled.definition,
      baseline,
      baseline,
      { id: 'scope', targets: [node, item, child] },
    );
    expect(result.success).toBe(true);
    expect(result.changed).toBe(false);
    expect(result.value).toBe(baseline);
  });
  it('does not inspect an accessor through a child leaf and returns the original root', () => {
    const compiled = core.compileFormDefinition({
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
    if (!compiled.success) throw new Error('fixture must compile');
    let calls = 0;
    const unsafe = {
      id: 'title',
      get label() {
        calls++;
        return 'secret';
      },
    };
    const hostile = { sections: [{ id: 'b', fields: [unsafe] }] };
    const result = core.commitLineageScopeToBaseline(
      compiled.definition,
      baseline,
      hostile,
      { id: 'scope', targets: [node] },
    );
    expect(result.success).toBe(false);
    expect(result.value).toBe(baseline);
    expect(calls).toBe(0);
    expect(result.diagnostics[0]).toMatchObject({
      code: 'INVALID_BASELINE_CONFIRMATION',
      dataPath: ['sections', 0, 'fields', 0, 'label'],
      parameters: { member: 'currentValue', reason: 'accessor-member' },
    });
  });
  it('does not reject an unselected duplicate child list under another parent', () => {
    const compiled = core.compileFormDefinition({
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
    if (!compiled.success) throw new Error('fixture must compile');
    const otherInvalid = {
      sections: [
        current.sections[0]!,
        {
          id: 'a',
          fields: [
            { id: 'title', label: 'x' },
            { id: 'title', label: 'y' },
          ],
        },
      ],
    };
    const result = core.commitLineageScopeToBaseline(
      compiled.definition,
      baseline,
      otherInvalid,
      { id: 'scope', targets: [node] },
    );
    expect(result.success).toBe(true);
    expect(result.value.sections[1]?.fields[0]?.label).toBe('Changed');
    expect(result.value.sections[0]).toBe(baseline.sections[0]);
  });
  it('respects distinct parent wrappers and ignored M10 address extras', () => {
    const compiled = core.compileFormDefinition({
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
    if (!compiled.success) throw new Error('fixture must compile');
    const parentItem = {
      kind: 'parent-item',
      address: {
        collectionPath: ['sections'],
        itemId: 'b',
        relativePath: ['ignored'],
        kind: 'child-node',
      },
    };
    const result = core.commitLineageScopeToBaseline(
      compiled.definition,
      baseline,
      current,
      { id: 'scope', targets: [parentItem] } as never,
    );
    expect(result.success).toBe(true);
    expect(result.value.sections[1]?.fields.map((x) => x.id)).toEqual([
      'other',
      'title',
    ]);
    const missingPath = {
      kind: 'parent-node',
      address: { collectionPath: ['sections'], itemId: 'b' },
    };
    const invalid = core.commitLineageScopeToBaseline(
      compiled.definition,
      baseline,
      current,
      { id: 'scope', targets: [missingPath] } as never,
    );
    expect(invalid.success).toBe(false);
    expect(invalid.value).toBe(baseline);
  });
});

it.each([
  { target: child, path: ['sections', 1, 'fields'] },
  { target: item, path: ['sections', 1, 'fields', 0] },
  { target: node, path: ['sections', 1, 'fields', 0, 'label'] },
])(
  'reports the absolute construction failure for $target.kind after both reorders',
  ({ target, path }) => {
    const compiled = core.compileFormDefinition({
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
    if (!compiled.success) throw new Error('fixture must compile');
    const failCloning = {
      ownKeys(): never {
        throw new Error('construction only');
      },
    };
    const parent = baseline.sections[1]!;
    const fields =
      target.kind === 'child-collection'
        ? new Proxy(parent.fields, failCloning)
        : [new Proxy(parent.fields[0]!, failCloning), parent.fields[1]!];
    const before = { sections: [baseline.sections[0]!, { ...parent, fields }] };
    const result = core.commitLineageScopeToBaseline(
      compiled.definition,
      before,
      current,
      {
        id: 'selection',
        targets: [target],
      },
    );
    expect(result.success).toBe(false);
    expect(result.changed).toBe(false);
    expect(result.value).toBe(before);
    expect(result.diagnostics).toEqual([
      {
        code: 'BASELINE_CONFIRMATION_FAILED',
        severity: 'error',
        source: 'runtime',
        parameters: { reason: 'inspection-failed', path },
        dataPath: path,
        fallbackMessage: 'Baseline confirmation failed.',
      },
    ]);
    expect(Object.isFrozen(result.diagnostics[0]?.parameters['path'])).toBe(
      true,
    );
    expect(Object.isFrozen(result.diagnostics[0]?.dataPath)).toBe(true);
  },
);

describe('lineage baseline overlap elimination', () => {
  const list = (properties: Record<string, unknown>) => ({
    type: 'array',
    items: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'string' }, ...properties },
    },
  });
  const fieldList = list({
    content: {
      type: 'object',
      properties: { label: { type: 'string' }, hint: { type: 'string' } },
    },
  });
  const sectionList = list({
    model: {
      type: 'object',
      properties: { fields: fieldList, other: fieldList },
    },
  });
  const compiled = core.compileFormDefinition({
    schema: {
      type: 'object',
      properties: {
        editor: { type: 'object', properties: { sections: sectionList } },
      },
    },
    collectionPolicies: [
      { path: ['editor', 'sections'], itemIdentityProperty: 'id' },
      ...['fields', 'other'].map((name) => ({
        kind: 'child' as const,
        parentCollectionPath: ['editor', 'sections'],
        relativePath: ['model', name],
        itemIdentityProperty: 'id',
      })),
    ],
  });
  if (!compiled.success) throw new Error('fixture must compile');
  const definition = compiled.definition;
  const arrayPath = ['editor', 'sections'];
  const parentAddress = { collectionPath: arrayPath, itemId: 'b' };
  const staticObject = { kind: 'static', path: ['editor'] } as const;
  const staticList = { kind: 'static', path: arrayPath } as const;
  const parentItem = { kind: 'parent-item', address: parentAddress } as const;
  const parentAlias = {
    kind: 'parent-node',
    address: { ...parentAddress, relativePath: [] },
  } as const;
  const parentObject = {
    kind: 'parent-node',
    address: { ...parentAddress, relativePath: ['model'] },
  } as const;
  const collection = {
    ...child,
    parentCollectionPath: arrayPath,
    relativePath: ['model', 'fields'],
  };
  const childItem = { ...item, collection };
  const childAlias = { ...node, item: childItem, relativePath: [] };
  const childObject = { ...node, item: childItem, relativePath: ['content'] };
  const leaf = { ...node, item: childItem, relativePath: ['content', 'label'] };

  function document(label: string, ids: string[]) {
    return {
      editor: {
        sections: ids.map((id) => ({
          id,
          model: {
            fields: [
              { id: 'title', content: { label, hint: label + ' hint' } },
            ],
            other: [{ id: 'title', content: { label, hint: label + ' hint' } }],
          },
        })),
      },
    };
  }
  const before = document('old', ['a', 'b']);

  function confirm(
    targets: readonly core.LineageScopeTarget[],
    limit = Infinity,
  ) {
    let reads = 0;
    const value = document('new', ['b', 'a']);
    const first = value.editor.sections[0]!.model.fields[0]!;
    first.content = new Proxy(first.content, {
      getOwnPropertyDescriptor(source, key) {
        if (key === 'label' && ++reads > limit)
          throw new Error('extra construction');
        return Reflect.getOwnPropertyDescriptor(source, key);
      },
    });
    const result = core.commitLineageScopeToBaseline(
      definition,
      before,
      value,
      { id: 'scope', targets },
    );
    return { result, reads };
  }

  it.each([
    [staticObject, [staticList, parentItem, leaf]],
    [staticList, [parentObject, collection, leaf]],
    [parentItem, [parentAlias, parentObject, childItem]],
    [parentObject, [collection, leaf]],
    [collection, [childAlias, childObject, leaf]],
    [childItem, [childAlias, childObject, leaf]],
    [childObject, [leaf]],
    [leaf, [leaf]],
  ] as const)(
    'reconstructs broad selection %# once in either target order',
    (broad, others) => {
      const single = confirm([broad]);
      expect(single.result.success).toBe(true);
      for (const targets of [
        [broad, ...others],
        [...others, broad],
      ]) {
        const combined = confirm(targets, single.reads);
        expect(combined.result).toEqual(single.result);
        expect(combined.reads).toBe(single.reads);
      }
    },
  );

  it('keeps equal item IDs in other lists and parents independent', () => {
    const otherParent = {
      ...leaf,
      item: { ...childItem, collection: { ...collection, parentItemId: 'a' } },
    };
    const otherList = {
      ...leaf,
      item: {
        ...childItem,
        collection: { ...collection, relativePath: ['model', 'other'] },
      },
    };
    for (const targets of [
      [collection, otherParent, otherList],
      [otherList, otherParent, collection],
    ]) {
      const { result } = confirm(targets);
      expect(result.success).toBe(true);
      const [a, b] = result.value.editor.sections;
      expect(a?.model.fields[0]?.content.label).toBe('new');
      expect(a?.model.other).toBe(before.editor.sections[0]?.model.other);
      expect(b?.model.fields[0]?.content.label).toBe('new');
      expect(b?.model.other[0]?.content.label).toBe('new');
    }
  });

  it('inspects an unrelated managed branch once, then confirms two leaves in the same child item', () => {
    const hint = { ...leaf, relativePath: ['content', 'hint'] };
    for (const targets of [
      [leaf, hint],
      [hint, leaf],
    ]) {
      const current = document('new', ['b', 'a']);
      const baseline = document('old', ['a', 'b']);
      const reads = [0, 0];
      for (const [i, doc] of [baseline, current].entries()) {
        const parent = doc.editor.sections.find((row) => row.id === 'a')!;
        parent.model = new Proxy(parent.model, {
          getOwnPropertyDescriptor(source, key) {
            if (key === 'other') {
              reads[i] = (reads[i] ?? 0) + 1;
              if (reads[i] > 1)
                throw new Error('unselected branch read after preflight');
            }
            return Reflect.getOwnPropertyDescriptor(source, key);
          },
        });
      }
      const result = core.commitLineageScopeToBaseline(
        definition,
        baseline,
        current,
        { id: 'scope', targets },
      );
      expect(result.success).toBe(true);
      expect(reads).toEqual([1, 1]);
      expect(result.value.editor.sections[1]?.model.fields[0]?.content).toEqual(
        { label: 'new', hint: 'new hint' },
      );
      expect(result.value.editor.sections[0]).toBe(baseline.editor.sections[0]);
      expect(baseline.editor.sections[1]?.model.fields[0]?.content).toEqual({
        label: 'old',
        hint: 'old hint',
      });
    }
  });

  it.each(['baselineValue', 'currentValue'] as const)(
    'distinguishes a child accessor from a failed descriptor inspection in %s',
    (side) => {
      for (const reason of ['inspection-failed', 'accessor-member'] as const) {
        let invocations = 0;
        const root = document('old', ['a', 'b']);
        const field = root.editor.sections[0]!.model.fields[0]!;
        if (reason === 'inspection-failed') {
          field.content = new Proxy(field.content, {
            getOwnPropertyDescriptor(source, key) {
              if (key === 'label') throw new Error('descriptor unavailable');
              return Reflect.getOwnPropertyDescriptor(source, key);
            },
          });
        } else {
          Object.defineProperty(field.content, 'label', {
            get() {
              invocations++;
              return 'unused';
            },
          });
        }
        const baseline = side === 'baselineValue' ? root : before;
        const current = side === 'currentValue' ? root : before;
        for (const result of [
          core.commitScopeToBaseline(definition, baseline, current, {
            id: 'empty',
            paths: [],
          }),
          core.commitLineageScopeToBaseline(definition, baseline, current, {
            id: 'empty',
            targets: [],
          }),
        ]) {
          expect(result.value).toBe(baseline);
          expect(result.changed).toBe(false);
          expect(result.diagnostics).toEqual([
            {
              code: 'INVALID_BASELINE_CONFIRMATION',
              source: 'runtime',
              severity: 'error',
              fallbackMessage: 'Baseline confirmation input is invalid.',
              parameters: {
                member: side,
                expected: 'ordinary data tree at managed paths',
                reason,
                ...(reason === 'accessor-member'
                  ? { propertyReason: 'accessor' }
                  : {}),
              },
              ...(reason === 'accessor-member'
                ? {
                    dataPath: [
                      'editor',
                      'sections',
                      0,
                      'model',
                      'fields',
                      0,
                      'content',
                      'label',
                    ],
                  }
                : {}),
            },
          ]);
        }
        expect(invocations).toBe(0);
      }
    },
  );

  it('preflights an unavailable descendant even when the parent will dominate it', () => {
    const disappeared = { ...childItem, itemId: 'absent' };
    for (const targets of [
      [collection, disappeared],
      [disappeared, collection],
    ]) {
      const { result } = confirm(targets);
      expect(result.success).toBe(false);
      expect(result.changed).toBe(false);
      expect(result.value).toBe(before);
      expect(result.diagnostics[0]).toMatchObject({
        code: 'UNCONFIRMABLE_CHILD_SCOPE_TARGET',
        parameters: {
          reason: 'item-missing',
          targetIndex: targets.indexOf(disappeared),
        },
      });
    }
  });
});
