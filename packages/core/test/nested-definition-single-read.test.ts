import { describe, expect, it, vi } from 'vitest';
import {
  commitLineageScopeToBaseline,
  compileFormDefinition,
  createControlledFormRuntime,
  type ArrayNodeDefinition,
  type FormDefinition,
} from '../src/index.js';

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
const policies = [
  { path: ['sections'], itemIdentityProperty: 'id' },
  {
    kind: 'child' as const,
    parentCollectionPath: ['sections'],
    relativePath: ['fields'],
    itemIdentityProperty: 'id',
  },
];
const target = {
  kind: 'child-node' as const,
  item: {
    kind: 'child-item' as const,
    collection: {
      kind: 'child-collection' as const,
      parentCollectionPath: ['sections'],
      parentItemId: 'b',
      relativePath: ['fields'],
    },
    itemId: 'title',
  },
  relativePath: ['label'],
};
const baseline = {
  sections: [
    { id: 'a', fields: [{ id: 'title', label: 'A' }] },
    { id: 'b', fields: [{ id: 'title', label: 'B' }] },
  ],
};
const current = {
  sections: [
    { id: 'b', fields: [{ id: 'title', label: 'changed' }] },
    baseline.sections[0]!,
  ],
};

function fixture(failFirst = false, guardReads = true) {
  const compiled = compileFormDefinition({
    schema,
    collectionPolicies: policies,
  });
  if (!compiled.success) throw new Error('fixture must compile');
  const original = compiled.definition.nodes[0] as ArrayNodeDefinition;
  const child = original.item.children.find((entry) => entry.kind === 'array');
  if (!child || child.kind !== 'array') throw new Error('missing child');
  const label = child.item.fields.find((entry) => entry.name === 'label');
  if (!label) throw new Error('missing label');
  const reads = new Map<string, number>();
  const guarded = <T>(array: readonly T[], name: string): readonly T[] =>
    !guardReads
      ? array
      : new Proxy(array, {
          getOwnPropertyDescriptor(target, key) {
            const id = `${name}:${String(key)}`;
            const count = (reads.get(id) ?? 0) + 1;
            reads.set(id, count);
            if ((failFirst && id === 'nodes:length') || count > 1)
              throw new Error('private descriptor failure');
            return Reflect.getOwnPropertyDescriptor(target, key);
          },
        });
  const parent = { ...original, path: guarded(original.path, 'path') };
  const definition: FormDefinition = {
    nodes: guarded([parent], 'nodes'),
    fields: guarded([], 'fields'),
    presentation: [{ kind: 'form-node', node: parent }],
  };
  Object.defineProperty(definition, 'ignoredExtra', {
    get() {
      throw new Error('extra accessed');
    },
  });
  return { definition, reads, child, label };
}

function create(
  definition: FormDefinition,
  value = current,
  validate = vi.fn(() => ({ valid: true, issues: [] })),
) {
  return createControlledFormRuntime({
    formId: 'test',
    schema,
    definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate },
  });
}

function expectSingleReads(reads: Map<string, number>) {
  for (const key of [
    'nodes:length',
    'nodes:0',
    'fields:length',
    'path:length',
    'path:0',
  ])
    expect(reads.get(key), key).toBe(1);
  expect([...reads.values()].every((count) => count === 1)).toBe(true);
}

describe('manual child definition single-read inspection', () => {
  it('accepts the same manual fixture without descriptor traps', () => {
    const { definition } = fixture(false, false);
    expect(create(definition).success).toBe(true);
    expect(
      commitLineageScopeToBaseline(definition, baseline, current, {
        id: 'selection',
        targets: [target],
      }).success,
    ).toBe(true);
  });

  it('creates and projects child snapshots with one descriptor read and ignores extras', () => {
    const { definition, reads, child, label } = fixture();
    const result = create(definition);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expectSingleReads(reads);
    expect(child.item.children.find((entry) => entry.name === 'label')).toBe(
      label,
    );
    expect(
      child.item.presentation.find(
        (entry) => entry.kind === 'form-node' && entry.node === label,
      ),
    ).toBeDefined();
    expect(result.runtime.getChildNodeSnapshot(target)).toMatchObject({
      nodeKind: 'field',
      presence: { kind: 'value', value: 'changed' },
    });
  });

  it('confirms a selected child leaf with one descriptor read and ignores extras', () => {
    const { definition, reads } = fixture();
    const result = commitLineageScopeToBaseline(definition, baseline, current, {
      id: 'selection',
      targets: [target],
    });
    expect(result.success).toBe(true);
    expectSingleReads(reads);
    expect(result.value.sections[1]?.fields[0]?.label).toBe('changed');
    expect(result.value.sections[0]).toBe(baseline.sections[0]);
  });

  it('fails safely on first definition inspection before data or validator at runtime', () => {
    const { definition } = fixture(true);
    let dataReads = 0;
    const data = new Proxy(current, {
      getOwnPropertyDescriptor(target, key) {
        dataReads++;
        return Reflect.getOwnPropertyDescriptor(target, key);
      },
    });
    const validate = vi.fn(() => ({ valid: true, issues: [] }));
    const result = create(definition, data, validate);
    expect(result).toMatchObject({
      success: false,
      diagnostics: [
        {
          code: 'INVALID_RUNTIME_OPTIONS',
          parameters: { definitionReason: 'inspection-failed' },
        },
      ],
    });
    expect(JSON.stringify(result.diagnostics)).not.toContain(
      'private descriptor failure',
    );
    expect(dataReads).toBe(0);
    expect(validate).not.toHaveBeenCalled();
  });

  it('fails safely on first definition inspection before baseline or current data', () => {
    const { definition } = fixture(true);
    let dataReads = 0;
    const guard = (data: typeof baseline) =>
      new Proxy(data, {
        getOwnPropertyDescriptor(target, key) {
          dataReads++;
          return Reflect.getOwnPropertyDescriptor(target, key);
        },
      });
    const before = guard(baseline);
    const result = commitLineageScopeToBaseline(
      definition,
      before,
      guard(current),
      { id: 'selection', targets: [target] },
    );
    expect(result).toMatchObject({
      success: false,
      diagnostics: [
        {
          code: 'INVALID_FORM_DEFINITION',
          parameters: { reason: 'inspection-failed' },
        },
      ],
    });
    expect(result.value).toBe(before);
    expect(JSON.stringify(result.diagnostics)).not.toContain(
      'private descriptor failure',
    );
    expect(dataReads).toBe(0);
  });
});

it('scales indexed descriptor reads linearly with the width of ordinary forms', () => {
  function countReads(width: number) {
    const properties = Object.fromEntries(
      Array.from({ length: width }, (_, index) => [
        'field' + index,
        { type: 'string' },
      ]),
    );
    const schema = {
      type: 'object',
      properties: { ...properties, nested: { type: 'object', properties } },
    };
    const compiled = compileFormDefinition({ schema });
    if (!compiled.success) throw new Error('fixture must compile');
    const value = { nested: {} };
    const changed = { nested: { field0: 'new' } };
    let reads = 0;
    const getDescriptor = Object.getOwnPropertyDescriptor;
    const spy = vi
      .spyOn(Object, 'getOwnPropertyDescriptor')
      .mockImplementation((object, key) => {
        if (Array.isArray(object) && object.length >= width && key === '0')
          reads++;
        return getDescriptor(object, key);
      });
    try {
      const created = createControlledFormRuntime({
        formId: 'wide',
        definition: compiled.definition,
        schema,
        value,
        baselineValue: value,
        locale: 'en',
        validator: { validate: () => ({ valid: true, issues: [] }) },
      });
      if (!created.success) throw new Error('fixture must create a runtime');
      if (!created.runtime.focus(['field0']).success)
        throw new Error('failed to focus');
      if (!created.runtime.updateExternalState({ value: changed }).success)
        throw new Error('failed to update');
      const confirmation = commitLineageScopeToBaseline(
        compiled.definition,
        value,
        changed,
        {
          id: 'group',
          targets: [{ kind: 'static', path: ['nested'] }],
        },
      );
      if (!confirmation.success) throw new Error('failed to confirm');
      return reads;
    } finally {
      spy.mockRestore();
    }
  }

  // Each traversal reads the first slot once regardless of how many siblings follow.
  expect(countReads(32)).toBe(countReads(16));
});
