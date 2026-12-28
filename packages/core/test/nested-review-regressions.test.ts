import { expect, it } from 'vitest';
import {
  applyFormOperation,
  applyOperation,
  commitLineageScopeToBaseline,
  commitScopeToBaseline,
  compileFormDefinition,
  createControlledFormRuntime,
  type FormOperation,
  type LineageFormScope,
  type RuntimeActionResult,
} from '../src/index.js';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    wrapper: {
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
    other: { type: 'string' },
  },
};
const policies = [
  { path: ['wrapper', 'sections'], itemIdentityProperty: 'id' },
  {
    kind: 'child' as const,
    parentCollectionPath: ['wrapper', 'sections'],
    relativePath: ['fields'],
    itemIdentityProperty: 'id',
  },
];
const collection = {
  kind: 'child-collection' as const,
  parentCollectionPath: ['wrapper', 'sections'],
  parentItemId: 'p',
  relativePath: ['fields'],
};
const item = { kind: 'child-item' as const, collection, itemId: 'c' };
const node = { kind: 'child-node' as const, item, relativePath: ['label'] };
const childOp = {
  type: 'set-child-item-value',
  metadata: { id: 1, formId: 'f' },
  source: 'user',
  target: node,
  parentIdentityProperty: 'id',
  identityProperty: 'id',
  expected: { kind: 'value', value: 'bad' },
  value: 'good',
} as const;
const rootOp = {
  type: 'set-item-value',
  metadata: { id: 1, formId: 'f' },
  source: 'user',
  target: {
    collectionPath: ['wrapper', 'sections'],
    itemId: 'p',
    relativePath: ['name'],
  },
  identityProperty: 'id',
  expected: { kind: 'missing' },
  value: 'x',
} as const;
function compile(wizard = false) {
  const uiSchema = wizard
    ? {
        presentation: [
          {
            kind: 'wizard',
            id: 'w',
            label: 'Wizard',
            steps: [
              {
                kind: 'wizard-step',
                id: 'one',
                label: 'One',
                children: ['wrapper'],
              },
              {
                kind: 'wizard-step',
                id: 'two',
                label: 'Two',
                children: ['other'],
              },
            ],
          },
        ],
      }
    : undefined;
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: policies,
    ...(uiSchema ? { uiSchema } : {}),
  });
  if (!result.success) throw new Error(JSON.stringify(result.diagnostics));
  return result.definition;
}
function runtime(wizard = false) {
  const definition = compile(wizard);
  const value = {
    wrapper: { sections: [{ id: 'p', fields: [{ id: 'c', label: 'bad' }] }] },
    other: '',
  };
  const created = createControlledFormRuntime({
    formId: 'f',
    schema,
    definition,
    value,
    baselineValue: value,
    locale: 'en',
    ...(wizard ? { wizardState: { selectedStepId: 'one' } } : {}),
    validator: {
      validate: () => ({
        valid: false,
        issues: [
          {
            code: 'bad',
            path: ['wrapper', 'sections', 0, 'fields', 0, 'label'],
            parameters: {},
          },
        ],
      }),
    },
  });
  if (!created.success) throw new Error(JSON.stringify(created.diagnostics));
  return created.runtime;
}
it('root object scope includes child issue, touched and wizard gate', () => {
  const r = runtime(true);
  expect(
    r.getValidationSnapshot({ id: 's', paths: [['wrapper']] }).issues,
  ).toHaveLength(1);
  r.focusChild(node);
  r.blurChild(node);
  r.showValidationErrors({ id: 's', paths: [['wrapper']] });
  expect(r.getChildNodeSnapshot(node)).toMatchObject({
    touched: true,
    showIssues: true,
  });
  r.resetTouched({ id: 's', paths: [['wrapper']] });
  expect(r.getChildNodeSnapshot(node)).toMatchObject({ touched: false });
  expect(r.requestWizardNext().effects.intentionEmitted).toBe(false);
  expect(r.getChildNodeSnapshot(node)).toMatchObject({ showIssues: true });
});
it('lineage validation uses issue-based validity as M10 does even for identity-invalid arrays', () => {
  const definition = compile();
  const value = {
    wrapper: { sections: [{ id: 'p', fields: [{ id: 'c' }, { id: 'c' }] }] },
    other: '',
  };
  const created = createControlledFormRuntime({
    formId: 'f',
    schema,
    definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!created.success) throw new Error('runtime creation failed');
  expect(
    created.runtime.getValidationSnapshot({ id: 'old', paths: [['wrapper']] })
      .valid,
  ).toBe(true);
  expect(
    created.runtime.getLineageValidationSnapshot({
      id: 'new',
      targets: [collection],
    }).valid,
  ).toBe(true);
});
it('own-anchor insertion does not clone before stale rejection', () => {
  let cloned = 0;
  const parent = new Proxy(
    { id: 'p', fields: [] },
    {
      ownKeys(value) {
        cloned++;
        return Reflect.ownKeys(value);
      },
    },
  );
  const root = { wrapper: { sections: [parent] } };
  const operation = {
    type: 'insert-child-item',
    metadata: { id: 1, formId: 'f' },
    source: 'user',
    collection,
    parentIdentityProperty: 'id',
    identityProperty: 'id',
    itemId: 'new',
    item: { id: 'new' },
    placement: { kind: 'before', itemId: 'new' },
  } as const;
  const result = applyOperation(root, operation);
  expect(result.diagnostics[0]).toMatchObject({
    code: 'STALE_CHILD_COLLECTION_OPERATION',
    parameters: { reason: 'anchor-not-found' },
  });
  expect(result.value).toBe(root);
  expect(cloned).toBe(0);
});
it('child operation reports the same condition diagnostic envelope as M10', () => {
  const field = {
    key: '["target"]',
    name: 'target',
    path: ['target'],
    required: false,
    label: 'target',
    kind: 'string',
    nullable: false,
    constraints: {},
    visibleWhen: { equals: 'show' },
  };
  const definition = {
    nodes: [field],
    fields: [field],
    presentation: [{ kind: 'form-node', node: field }],
  };
  const m10 = applyFormOperation(definition as never, {}, rootOp)
    .diagnostics[0];
  const child = applyFormOperation(definition as never, {}, childOp)
    .diagnostics[0];
  expect(child?.parameters).toEqual(m10?.parameters);
});
it('runtime and M10 operation include frozen child defect locators', () => {
  const definition = compile();
  const wrapper = definition.nodes[0];
  if (!wrapper || wrapper.kind !== 'object') throw new Error('wrapper');
  const parent = wrapper.children[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent');
  const child = parent.item.children[0];
  if (!child || child.kind !== 'array') throw new Error('child');
  const third = {
    ...child,
    relativePath: ['third'],
    name: 'third',
    key: JSON.stringify([
      'child-template',
      ['wrapper', 'sections'],
      ['fields'],
      ['third'],
    ]),
  };
  const alteredChild = {
    ...child,
    item: {
      ...child.item,
      children: [third],
      fields: [],
      presentation: [{ kind: 'form-node' as const, node: third }],
    },
  };
  const alteredParent = {
    ...parent,
    item: {
      ...parent.item,
      children: [alteredChild],
      presentation: [{ kind: 'form-node' as const, node: alteredChild }],
    },
  };
  const alteredWrapper = {
    ...wrapper,
    children: [alteredParent],
    presentation: [{ kind: 'form-node' as const, node: alteredParent }],
  };
  const malformed = {
    ...definition,
    nodes: [alteredWrapper, definition.nodes[1]],
    presentation: [
      { kind: 'form-node' as const, node: alteredWrapper },
      { kind: 'form-node' as const, node: definition.nodes[1] },
    ],
  };
  const op = applyFormOperation(
    malformed as never,
    {},
    rootOp as FormOperation,
  );
  const runtimeResult = createControlledFormRuntime({
    formId: 'f',
    schema,
    definition: malformed,
    value: {},
    baselineValue: {},
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  } as never);
  const setRoot = applyFormOperation(
    malformed as never,
    {},
    {
      type: 'set-value',
      metadata: { id: 1, formId: 'f' },
      path: ['other'],
      expected: { kind: 'missing' },
      value: 'x',
      source: 'user',
    },
  );
  const removeRoot = applyFormOperation(
    malformed as never,
    {},
    {
      type: 'remove-value',
      metadata: { id: 1, formId: 'f' },
      path: ['other'],
      expected: { kind: 'value', value: 'x' },
      source: 'user',
    },
  );
  for (const diagnostic of [
    op.diagnostics[0],
    runtimeResult.diagnostics[0],
    setRoot.diagnostics[0],
    removeRoot.diagnostics[0],
  ]) {
    expect(diagnostic?.parameters).toMatchObject({
      childTemplateIndexPath: [0],
      childRelativePath: ['third'],
    });
    expect(
      Object.isFrozen(diagnostic?.parameters['childTemplateIndexPath']),
    ).toBe(true);
    expect(Object.isFrozen(diagnostic?.parameters['childRelativePath'])).toBe(
      true,
    );
  }
});

it('expires wizard-forced visibility when an identified child is removed and later reappears', () => {
  const r = runtime(true);
  const original = r.getSnapshot().value;
  r.requestWizardNext();
  expect(r.getChildNodeSnapshot(node)).toMatchObject({ showIssues: true });
  r.updateExternalState({ value: { ...original, wrapper: { sections: [] } } });
  r.updateExternalState({ value: original });
  expect(r.getChildNodeSnapshot(node)).toMatchObject({ showIssues: false });
});

it('handles reflection failures at child read and lineage scope boundaries', () => {
  const r = runtime();
  const hostile = new Proxy(collection, {
    getOwnPropertyDescriptor() {
      throw new Error('secret');
    },
  });
  expect(r.getChildCollectionSnapshot(hostile)).toBeUndefined();
  const result = r.getLineageValidationSnapshot({
    id: 's',
    targets: [hostile],
  });
  expect(result).toMatchObject({
    valid: false,
    diagnostics: [
      { code: 'INVALID_SCOPE', parameters: { reason: 'inspection-failed' } },
    ],
  });
});

it('maps manual definition reflection failures to safe invalid definition diagnostics', () => {
  const definition = new Proxy(compile(), {
    getOwnPropertyDescriptor() {
      throw new Error('secret');
    },
  });
  const value = { wrapper: { sections: [] }, other: '' };
  const result = applyFormOperation(definition, value, childOp);
  expect(result).toMatchObject({
    success: false,
    value,
    diagnostics: [
      {
        code: 'INVALID_FORM_DEFINITION',
        parameters: { reason: 'inspection-failed' },
      },
    ],
  });
});

it('reports child operation reflection failure without exposing the thrown value', () => {
  const hostile = new Proxy(collection, {
    getOwnPropertyDescriptor(_target, key) {
      if (key === 'parentItemId') throw new Error('secret');
      return Reflect.getOwnPropertyDescriptor(_target, key);
    },
  });
  const value = { wrapper: { sections: [] }, other: '' };
  const op = {
    ...childOp,
    target: { ...node, item: { ...item, collection: hostile } },
  };
  const result = applyOperation(value, op);
  expect(result).toMatchObject({
    success: false,
    value,
    diagnostics: [
      {
        code: 'INVALID_CHILD_COLLECTION_OPERATION',
        parameters: {
          member: 'target.item.collection',
          expected: 'child collection address',
          reason: 'inspection-failed',
        },
      },
    ],
  });
  expect(JSON.stringify(result.diagnostics)).not.toContain('secret');
});

it('reports child action reflection failure without retrying its container', () => {
  const r = runtime();
  let hits = 0;
  const hostile = new Proxy(collection, {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'parentItemId') {
        hits++;
        throw new Error('secret');
      }
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const result = r.requestSetChildItemValue(
    { ...node, item: { ...item, collection: hostile } },
    'good',
  );
  expect(result).toMatchObject({
    success: false,
    diagnostics: [
      {
        code: 'INVALID_CHILD_COLLECTION_RUNTIME_TARGET',
        parameters: {
          action: 'requestSetChildItemValue',
          member: 'target.item.collection',
          expected: 'child collection address',
          reason: 'inspection-failed',
        },
      },
    ],
  });
  expect(hits).toBe(1);
});

it('reports throwing policy path reflection in the compiler', () => {
  const path = new Proxy(['wrapper', 'sections'], {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'length') throw new Error('secret');
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: [{ path, itemIdentityProperty: 'id' }],
  });
  expect(result).toMatchObject({
    success: false,
    diagnostics: [
      {
        code: 'INVALID_COLLECTION_POLICY',
        parameters: {
          policyIndex: 0,
          member: 'path',
          expected: 'non-empty string-only path',
          reason: 'inspection-failed',
        },
      },
    ],
  });
});

it('falls back atomically when raw wizard presentation reflection throws', () => {
  const presentation = new Proxy([], {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'length') throw new Error('secret');
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: policies,
    uiSchema: { presentation },
  });
  expect(result.success).toBe(true);
  expect(result.diagnostics).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ code: 'INVALID_UI_PRESENTATION' }),
    ]),
  );
});

it('returns inspection-failed for a throwing lineage target in baseline confirmation', () => {
  const value = { wrapper: { sections: [] }, other: '' };
  const hostile = new Proxy(collection, {
    getOwnPropertyDescriptor() {
      throw new Error('secret');
    },
  });
  const result = commitLineageScopeToBaseline(compile(), value, value, {
    id: 's',
    targets: [hostile],
  });
  expect(result).toMatchObject({
    success: false,
    value,
    diagnostics: [
      {
        code: 'INVALID_BASELINE_CONFIRMATION',
        parameters: {
          member: 'scope',
          expected: 'valid FormScope',
          reason: 'inspection-failed',
        },
      },
    ],
  });
});

it('uses the full child member when describing a revoked invalid value throws', () => {
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();
  const value = { wrapper: { sections: [] }, other: '' };
  const op = {
    ...childOp,
    target: {
      ...node,
      item: {
        ...item,
        collection: {
          ...collection,
          parentItemId: revoked.proxy as unknown as string,
        },
      },
    },
  };
  const result = applyOperation(value, op);
  expect(result).toMatchObject({
    success: false,
    diagnostics: [
      {
        code: 'INVALID_CHILD_COLLECTION_OPERATION',
        parameters: {
          member: 'target.item.collection.parentItemId',
          expected: 'non-blank string',
          reason: 'inspection-failed',
        },
      },
    ],
  });
  expect(result.diagnostics[0]?.parameters).not.toHaveProperty('actualType');
});

it('retains the safe child template locators on reflection failure', () => {
  const definition = compile();
  const wrapper = definition.nodes[0];
  if (!wrapper || wrapper.kind !== 'object') throw new Error('wrapper');
  const parent = wrapper.children[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent');
  const child = parent.item.children[0];
  if (!child || child.kind !== 'array') throw new Error('child');
  const leaf = child.item.children[0];
  if (!leaf) throw new Error('leaf');
  const hostileLeaf = new Proxy(leaf, {
    getOwnPropertyDescriptor() {
      throw new Error('secret');
    },
  });
  const childCopy = {
    ...child,
    item: { ...child.item, children: [hostileLeaf], fields: [hostileLeaf] },
  };
  const parentCopy = {
    ...parent,
    item: { ...parent.item, children: [childCopy] },
  };
  const wrapperCopy = { ...wrapper, children: [parentCopy] };
  const malformed = {
    ...definition,
    nodes: [wrapperCopy, definition.nodes[1]!],
  };
  const result = applyFormOperation(malformed as never, {}, childOp);
  expect(result.diagnostics[0]).toMatchObject({
    code: 'INVALID_FORM_DEFINITION',
    parameters: {
      reason: 'inspection-failed',
      path: ['wrapper', 'sections'],
      templateIndexPath: [0],
      relativePath: ['fields'],
      childTemplateIndexPath: [0],
    },
  });
});

it('reports a hostile definition before runtime or baseline value inspection', () => {
  const definition = new Proxy(compile(), {
    getOwnPropertyDescriptor() {
      throw new Error('secret');
    },
  });
  const data = { wrapper: { sections: [] }, other: '' };
  const r = createControlledFormRuntime({
    formId: 'f',
    schema,
    definition,
    value: data,
    baselineValue: data,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(r).toMatchObject({
    success: false,
    diagnostics: [
      {
        code: 'INVALID_RUNTIME_OPTIONS',
        parameters: {
          member: 'definition',
          expected: 'valid collection FormDefinition',
          reason: 'invalid-value',
          definitionReason: 'inspection-failed',
        },
      },
    ],
  });
  const result = commitLineageScopeToBaseline(definition, data, data, {
    id: 's',
    targets: [],
  });
  expect(result).toMatchObject({
    success: false,
    value: data,
    diagnostics: [
      {
        code: 'INVALID_FORM_DEFINITION',
        parameters: { reason: 'inspection-failed' },
      },
    ],
  });
});

it('inspects child template indices in definition order before later siblings', () => {
  const definition = compile();
  const wrapper = definition.nodes[0];
  if (!wrapper || wrapper.kind !== 'object') throw new Error('wrapper');
  const parent = wrapper.children[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent');
  const child = parent.item.children[0];
  if (!child || child.kind !== 'array') throw new Error('child');
  const visited: string[] = [];
  const children = new Proxy([child, child], {
    getOwnPropertyDescriptor(t, key) {
      if (key === '0' || key === '1') {
        visited.push(key);
        throw new Error('secret');
      }
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const parentCopy = { ...parent, item: { ...parent.item, children } };
  const wrapperCopy = { ...wrapper, children: [parentCopy] };
  const malformed = {
    ...definition,
    nodes: [wrapperCopy, definition.nodes[1]!],
  };
  const result = applyFormOperation(malformed as never, {}, childOp);
  expect(result.diagnostics[0]).toMatchObject({
    code: 'INVALID_FORM_DEFINITION',
    parameters: {
      reason: 'inspection-failed',
      path: ['wrapper', 'sections'],
      templateIndexPath: [0],
    },
  });
  expect(visited).toEqual(['0']);
});

it('covers every child action and operation at a throwing collection envelope', () => {
  const r = runtime();
  const value = { wrapper: { sections: [] }, other: '' };
  const makeHostile = () =>
    new Proxy(collection, {
      getOwnPropertyDescriptor(t, key) {
        if (key === 'parentItemId') throw new Error('secret');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
  const base = {
    metadata: { id: 1, formId: 'f' },
    source: 'user',
    parentIdentityProperty: 'id',
    identityProperty: 'id',
  } as const;
  const operations = [
    {
      ...childOp,
      target: { ...node, item: { ...item, collection: makeHostile() } },
    },
    {
      ...base,
      type: 'remove-child-item-value',
      target: { ...node, item: { ...item, collection: makeHostile() } },
      expected: { kind: 'value', value: 'bad' },
    },
    {
      ...base,
      type: 'insert-child-item',
      collection: makeHostile(),
      itemId: 'x',
      item: { id: 'x' },
      placement: { kind: 'end' },
    },
    {
      ...base,
      type: 'remove-child-item',
      target: { ...item, collection: makeHostile() },
    },
    {
      ...base,
      type: 'move-child-item',
      target: { ...item, collection: makeHostile() },
      placement: { kind: 'end' },
    },
  ];
  for (const op of operations) {
    const result = applyOperation(value, op as never);
    expect(result).toMatchObject({
      success: false,
      value,
      changed: false,
      diagnostics: [
        {
          code: 'INVALID_CHILD_COLLECTION_OPERATION',
          parameters: { reason: 'inspection-failed' },
        },
      ],
    });
  }
  const badItem = () => ({ ...item, collection: makeHostile() });
  const badNode = () => ({ ...node, item: badItem() });
  const actions = [
    () => r.requestSetChildItemValue(badNode(), 'x'),
    () => r.requestRemoveChildItemValue(badNode()),
    () =>
      r.requestInsertChildItem(
        makeHostile(),
        'x',
        { id: 'x' },
        { kind: 'end' },
      ),
    () => r.requestRemoveChildItem(badItem()),
    () => r.requestMoveChildItem(badItem(), { kind: 'end' }),
    () => r.focusChild(badNode()),
    () => r.blurChild(badNode()),
  ];
  for (const action of actions)
    expect(action()).toMatchObject({
      success: false,
      diagnostics: [
        {
          code: 'INVALID_CHILD_COLLECTION_RUNTIME_TARGET',
          parameters: { reason: 'inspection-failed' },
        },
      ],
    });
});

it('reports child presentation reflection failure with safe locators', () => {
  const definition = compile();
  const wrapper = definition.nodes[0];
  if (!wrapper || wrapper.kind !== 'object') throw new Error('wrapper');
  const parent = wrapper.children[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent');
  const child = parent.item.children[0];
  if (!child || child.kind !== 'array') throw new Error('child');
  const presentation = new Proxy(child.item.presentation, {
    getOwnPropertyDescriptor(t, key) {
      if (key === '0') throw new Error('secret');
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const childCopy = { ...child, item: { ...child.item, presentation } };
  const parentCopy = {
    ...parent,
    item: {
      ...parent.item,
      children: [childCopy],
      presentation: [{ kind: 'form-node' as const, node: childCopy }],
    },
  };
  const wrapperCopy = {
    ...wrapper,
    children: [parentCopy],
    presentation: [{ kind: 'form-node' as const, node: parentCopy }],
  };
  const malformed = {
    ...definition,
    nodes: [wrapperCopy, definition.nodes[1]!],
    presentation: [
      { kind: 'form-node' as const, node: wrapperCopy },
      { kind: 'form-node' as const, node: definition.nodes[1]! },
    ],
  };
  const result = applyFormOperation(malformed as never, {}, childOp);
  expect(result.diagnostics[0]).toMatchObject({
    code: 'INVALID_FORM_DEFINITION',
    parameters: {
      reason: 'inspection-failed',
      path: ['wrapper', 'sections'],
      relativePath: ['fields'],
      presentationIndexPath: [0],
    },
  });
});

it('attributes revoked nested members and positional arguments without leaking type information', () => {
  const r = runtime();
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();
  const badPath = {
    ...node,
    relativePath: ['label', revoked.proxy as unknown as string],
  };
  const a = r.requestSetChildItemValue(badPath, 'x');
  expect(a.diagnostics[0]).toMatchObject({
    parameters: {
      member: 'target.relativePath.1',
      expected: 'non-empty string-only relative path',
      reason: 'inspection-failed',
    },
  });
  const b = r.requestInsertChildItem(
    collection,
    revoked.proxy as unknown as string,
    {},
    { kind: 'end' },
  );
  expect(b.diagnostics[0]).toMatchObject({
    parameters: {
      member: 'itemId',
      expected: 'non-blank string',
      reason: 'inspection-failed',
    },
  });
  const c = r.requestMoveChildItem(item, revoked.proxy as never);
  expect(c.diagnostics[0]).toMatchObject({
    parameters: {
      member: 'placement',
      expected: 'collection placement',
      reason: 'inspection-failed',
    },
  });
  for (const result of [a, b, c])
    expect(result.diagnostics[0]?.parameters).not.toHaveProperty('actualType');
});

it('stops at a throwing legacy policy path without reading its ignored kind', () => {
  let hits = 0;
  const path = new Proxy(['wrapper', 'sections'], {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'length') {
        hits++;
        throw new Error('secret');
      }
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const policy = new Proxy(
    { path, itemIdentityProperty: 'id' },
    {
      getOwnPropertyDescriptor(t, key) {
        if (key === 'kind') throw new Error('kind read');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    },
  );
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: [policy],
  });
  expect(result.diagnostics[0]).toMatchObject({
    code: 'INVALID_COLLECTION_POLICY',
    parameters: {
      policyIndex: 0,
      member: 'path',
      expected: 'non-empty string-only path',
      reason: 'inspection-failed',
    },
  });
  expect(hits).toBe(1);
});

it('does not revisit a throwing wizard step container during fallback', () => {
  let hits = 0;
  const steps = new Proxy(
    [
      { kind: 'wizard-step', id: 'one', label: 'One', children: ['wrapper'] },
      { kind: 'wizard-step', id: 'two', label: 'Two', children: ['other'] },
    ],
    {
      getOwnPropertyDescriptor(t, key) {
        if (key === '0') {
          hits++;
          throw new Error('secret');
        }
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    },
  );
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: policies,
    uiSchema: {
      presentation: [{ kind: 'wizard', id: 'w', label: 'Wizard', steps }],
    },
  });
  expect(result.success).toBe(true);
  const warning = result.diagnostics.find(
    (entry) => entry.code === 'INVALID_UI_PRESENTATION',
  );
  expect(warning?.parameters['reason']).toBe('inspection-failed');
  expect(hits).toBe(1);
});

it('returns undefined for each child read on a throwing nested address', () => {
  const r = runtime();
  const broken = () =>
    new Proxy(collection, {
      getOwnPropertyDescriptor() {
        throw new Error('secret');
      },
    });
  expect(r.getChildCollectionSnapshot(broken())).toBeUndefined();
  expect(
    r.getChildItemSnapshot({ ...item, collection: broken() }),
  ).toBeUndefined();
  expect(
    r.getChildNodeSnapshot({
      ...node,
      item: { ...item, collection: broken() },
    }),
  ).toBeUndefined();
});

it('closes the child policy and outer policy-list inspection envelopes', () => {
  const badPath = new Proxy(['fields'], {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'length') throw new Error('secret');
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const result = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: [
      policies[0]!,
      { ...policies[1]!, relativePath: badPath },
    ],
  });
  expect(result.diagnostics[0]).toMatchObject({
    code: 'INVALID_COLLECTION_POLICY',
    parameters: {
      policyIndex: 1,
      member: 'relativePath',
      expected: 'non-empty string-only relative path',
      reason: 'inspection-failed',
    },
  });
  const list = new Proxy(policies, {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'length') throw new Error('secret');
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const second = compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    collectionPolicies: list,
  });
  expect(second.diagnostics[0]).toMatchObject({
    code: 'INVALID_COLLECTION_POLICY',
    parameters: {
      member: 'collectionPolicies',
      expected: 'array',
      reason: 'inspection-failed',
    },
  });
  expect(second.diagnostics[0]?.parameters).not.toHaveProperty('policyIndex');
});

it('returns the closed lineage runtime and baseline envelopes on a target-index trap', () => {
  const r = runtime();
  const value = { wrapper: { sections: [] }, other: '' };
  const brokenTargets = () =>
    new Proxy([collection], {
      getOwnPropertyDescriptor(t, key) {
        if (key === '0') throw new Error('secret');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
  const show = r.showLineageValidationErrors({
    id: 's',
    targets: brokenTargets(),
  });
  const reset = r.resetLineageTouched({ id: 's', targets: brokenTargets() });
  for (const result of [show, reset])
    expect(result).toMatchObject({
      success: false,
      diagnostics: [
        {
          code: 'INVALID_SCOPE',
          parameters: {
            member: 'scope',
            expected: 'valid FormScope',
            reason: 'inspection-failed',
          },
        },
      ],
    });
  const baseline = commitLineageScopeToBaseline(compile(), value, value, {
    id: 's',
    targets: brokenTargets(),
  });
  expect(baseline).toMatchObject({
    success: false,
    value,
    changed: false,
    diagnostics: [
      {
        code: 'INVALID_BASELINE_CONFIRMATION',
        parameters: {
          member: 'scope',
          expected: 'valid FormScope',
          reason: 'inspection-failed',
        },
      },
    ],
  });
});

it('checks exact reflection envelopes across both helpers and all child actions', () => {
  const r = runtime();
  const definition = compile();
  const value = { wrapper: { sections: [] }, other: '' };
  const base = {
    metadata: { id: 1, formId: 'f' },
    source: 'user',
    parentIdentityProperty: 'id',
    identityProperty: 'id',
  } as const;
  const variants = [
    'set-child-item-value',
    'remove-child-item-value',
    'insert-child-item',
    'remove-child-item',
    'move-child-item',
  ] as const;
  for (const type of variants)
    for (const boundary of ['collection', 'parentPath', 'childPath'] as const)
      for (const trapKey of ['0', 'length'] as const)
        for (const formAware of [false, true]) {
          let hits = 0;
          const trappedPath = (path: readonly string[], active: boolean) =>
            new Proxy([...path], {
              getOwnPropertyDescriptor(t, key) {
                if (active && key === trapKey) {
                  hits++;
                  throw new Error('secret');
                }
                return Reflect.getOwnPropertyDescriptor(t, key);
              },
            });
          const selected = new Proxy(
            {
              ...collection,
              parentCollectionPath: trappedPath(
                collection.parentCollectionPath,
                boundary === 'parentPath',
              ),
              relativePath: trappedPath(
                collection.relativePath,
                boundary === 'childPath',
              ),
            },
            {
              getOwnPropertyDescriptor(t, key) {
                if (boundary === 'collection' && key === 'parentItemId') {
                  hits++;
                  throw new Error('secret');
                }
                return Reflect.getOwnPropertyDescriptor(t, key);
              },
            },
          );
          const leaf =
            type === 'set-child-item-value' ||
            type === 'remove-child-item-value';
          const insert = type === 'insert-child-item';
          const prefix = insert
            ? 'collection'
            : leaf
              ? 'target.item.collection'
              : 'target.collection';
          const target = leaf
            ? { ...node, item: { ...item, collection: selected } }
            : { ...item, collection: selected };
          const operation = {
            ...base,
            type,
            ...(insert
              ? {
                  collection: selected,
                  itemId: 'x',
                  item: { id: 'x' },
                  placement: { kind: 'end' },
                }
              : { target }),
            ...(leaf
              ? {
                  expected: { kind: 'value', value: 'bad' },
                  ...(type === 'set-child-item-value' ? { value: 'ok' } : {}),
                }
              : {}),
            ...(type === 'move-child-item'
              ? { placement: { kind: 'end' } }
              : {}),
          };
          const result = formAware
            ? applyFormOperation(definition, value, operation as never)
            : applyOperation(value, operation as never);
          const member =
            boundary === 'collection'
              ? prefix
              : `${prefix}.${boundary === 'parentPath' ? 'parentCollectionPath' : 'relativePath'}`;
          const expected =
            boundary === 'collection'
              ? 'child collection address'
              : boundary === 'parentPath'
                ? 'non-empty string-only path'
                : 'non-empty string-only relative path';
          expect(result).toMatchObject({
            success: false,
            value,
            changed: false,
            diagnostics: [
              {
                code: 'INVALID_CHILD_COLLECTION_OPERATION',
                parameters: {
                  operationType: type,
                  member,
                  expected,
                  reason: 'inspection-failed',
                },
              },
            ],
          });
          expect(result.diagnostics[0]?.parameters).not.toHaveProperty(
            'actualType',
          );
          expect(hits).toBe(1);
          if (boundary === 'parentPath')
            expect(result.diagnostics[0]).not.toHaveProperty('dataPath');
          else
            expect(result.diagnostics[0]?.dataPath).toEqual(
              collection.parentCollectionPath,
            );
        }
  const actions = [
    {
      name: 'requestSetChildItemValue',
      run: (c: typeof collection) =>
        r.requestSetChildItemValue(
          { ...node, item: { ...item, collection: c } },
          'x',
        ),
      prefix: 'target.item.collection',
    },
    {
      name: 'requestRemoveChildItemValue',
      run: (c: typeof collection) =>
        r.requestRemoveChildItemValue({
          ...node,
          item: { ...item, collection: c },
        }),
      prefix: 'target.item.collection',
    },
    {
      name: 'requestInsertChildItem',
      run: (c: typeof collection) =>
        r.requestInsertChildItem(c, 'x', { id: 'x' }, { kind: 'end' }),
      prefix: 'collection',
    },
    {
      name: 'requestRemoveChildItem',
      run: (c: typeof collection) =>
        r.requestRemoveChildItem({ ...item, collection: c }),
      prefix: 'target.collection',
    },
    {
      name: 'requestMoveChildItem',
      run: (c: typeof collection) =>
        r.requestMoveChildItem({ ...item, collection: c }, { kind: 'end' }),
      prefix: 'target.collection',
    },
    {
      name: 'focusChild',
      run: (c: typeof collection) =>
        r.focusChild({ ...node, item: { ...item, collection: c } }),
      prefix: 'target.item.collection',
    },
    {
      name: 'blurChild',
      run: (c: typeof collection) =>
        r.blurChild({ ...node, item: { ...item, collection: c } }),
      prefix: 'target.item.collection',
    },
  ];
  for (const action of actions)
    for (const boundary of ['parentPath', 'childPath'] as const)
      for (const trapKey of ['0', 'length'] as const) {
        let hits = 0;
        const path = new Proxy(
          [
            ...(boundary === 'parentPath'
              ? collection.parentCollectionPath
              : collection.relativePath),
          ],
          {
            getOwnPropertyDescriptor(t, key) {
              if (key === trapKey) {
                hits++;
                throw new Error('secret');
              }
              return Reflect.getOwnPropertyDescriptor(t, key);
            },
          },
        );
        const input = {
          ...collection,
          [boundary === 'parentPath' ? 'parentCollectionPath' : 'relativePath']:
            path,
        };
        const result = action.run(input);
        const member = `${action.prefix}.${boundary === 'parentPath' ? 'parentCollectionPath' : 'relativePath'}`;
        expect(result).toMatchObject({
          success: false,
          diagnostics: [
            {
              code: 'INVALID_CHILD_COLLECTION_RUNTIME_TARGET',
              parameters: {
                action: action.name,
                member,
                expected:
                  boundary === 'parentPath'
                    ? 'non-empty string-only path'
                    : 'non-empty string-only relative path',
                reason: 'inspection-failed',
              },
            },
          ],
        });
        expect(hits).toBe(1);
        expect(result.diagnostics[0]?.parameters).not.toHaveProperty(
          'actualType',
        );
      }
});

it('retains the root presentation locator for throwing manual wizard steps', () => {
  const def = compile(true);
  const wizard = def.presentation[0];
  if (!wizard || wizard.kind !== 'wizard') throw new Error('wizard');
  let hits = 0;
  const steps = new Proxy(wizard.steps, {
    getOwnPropertyDescriptor(t, key) {
      if (key === '0') {
        hits++;
        throw new Error('secret');
      }
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const malformed = { ...def, presentation: [{ ...wizard, steps }] };
  const value = { wrapper: { sections: [] }, other: '' };
  const operation = applyFormOperation(malformed, value, childOp);
  expect(operation.diagnostics[0]).toMatchObject({
    code: 'INVALID_FORM_DEFINITION',
    parameters: { reason: 'inspection-failed', presentationIndexPath: [0] },
  });
  expect(hits).toBe(1);
  const runtimeResult = createControlledFormRuntime({
    formId: 'f',
    schema,
    definition: malformed,
    value,
    baselineValue: value,
    locale: 'en',
    wizardState: { selectedStepId: 'one' },
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(runtimeResult).toMatchObject({
    success: false,
    diagnostics: [
      {
        code: 'INVALID_RUNTIME_OPTIONS',
        parameters: {
          definitionReason: 'inspection-failed',
          presentationIndexPath: [0],
        },
      },
    ],
  });
});

it('closes lineage scope trap boundaries across reads, actions and confirmation', () => {
  const r = runtime();
  const value = { wrapper: { sections: [] }, other: '' };
  const definition = compile();
  const trap = <T extends object>(
    input: T,
    key: PropertyKey,
    count: { n: number },
  ): T =>
    new Proxy(input, {
      getOwnPropertyDescriptor(t, property) {
        if (property === key) {
          count.n++;
          throw new Error('secret');
        }
        return Reflect.getOwnPropertyDescriptor(t, property);
      },
    });
  const builders: Array<(count: { n: number }) => LineageFormScope> = [
    (count: { n: number }) =>
      new Proxy(
        { id: 's', targets: [collection] },
        {
          getPrototypeOf() {
            count.n++;
            throw new Error('secret');
          },
        },
      ),
    (count: { n: number }) => {
      const revocable = Proxy.revocable({ id: 's', targets: [collection] }, {});
      revocable.revoke();
      count.n = 1;
      return revocable.proxy;
    },
    (count: { n: number }) =>
      trap(
        { id: 's', targets: [collection], includeGlobalIssues: false },
        'includeGlobalIssues',
        count,
      ),
    (count: { n: number }) => ({
      id: 's',
      targets: [trap(node, 'item', count)],
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: [trap(item, 'collection', count)],
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: [
        {
          ...collection,
          parentCollectionPath: trap(
            [...collection.parentCollectionPath],
            'length',
            count,
          ),
        },
      ],
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: [
        {
          ...collection,
          parentCollectionPath: trap(
            [...collection.parentCollectionPath],
            '0',
            count,
          ),
        },
      ],
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: [
        {
          ...collection,
          relativePath: trap([...collection.relativePath], 'length', count),
        },
      ],
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: [
        { ...node, relativePath: trap([...node.relativePath], '0', count) },
      ],
    }),
    (count: { n: number }) =>
      trap({ id: 's', targets: [collection] }, 'id', count),
    (count: { n: number }) =>
      trap({ id: 's', targets: [collection] }, 'targets', count),
    (count: { n: number }) => ({
      id: 's',
      targets: trap([collection], 'length', count),
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: trap([collection], '0', count),
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: [trap(collection, 'parentItemId', count)],
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: [
        {
          ...collection,
          relativePath: trap([...collection.relativePath], '0', count),
        },
      ],
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: [{ ...node, item: trap(item, 'collection', count) }],
    }),
    (count: { n: number }) => ({
      id: 's',
      targets: [
        {
          ...node,
          relativePath: trap([...node.relativePath], 'length', count),
        },
      ],
    }),
  ];
  for (const targetKind of ['collection', 'item', 'node'] as const) {
    for (const pathKind of ['parentCollectionPath', 'relativePath'] as const)
      for (const key of ['length', '0'] as const) {
        builders.push((count: { n: number }) => {
          const c = {
            ...collection,
            [pathKind]: trap([...collection[pathKind]], key, count),
          };
          return {
            id: 's',
            targets: [
              targetKind === 'collection'
                ? c
                : targetKind === 'item'
                  ? { ...item, collection: c }
                  : { ...node, item: { ...item, collection: c } },
            ],
          };
        });
      }
    builders.push((count: { n: number }) => ({
      id: 's',
      targets: [
        trap(
          targetKind === 'collection'
            ? collection
            : targetKind === 'item'
              ? item
              : node,
          'kind',
          count,
        ),
      ],
    }));
  }
  for (const build of builders)
    for (const mode of ['get', 'show', 'reset', 'baseline'] as const) {
      const count = { n: 0 };
      const scope = build(count);
      if (mode === 'baseline') {
        const result = commitLineageScopeToBaseline(
          definition,
          value,
          value,
          scope,
        );
        expect(result).toMatchObject({
          success: false,
          value,
          changed: false,
          diagnostics: [
            {
              code: 'INVALID_BASELINE_CONFIRMATION',
              parameters: {
                member: 'scope',
                expected: 'valid FormScope',
                reason: 'inspection-failed',
              },
            },
          ],
        });
      } else {
        const result =
          mode === 'get'
            ? r.getLineageValidationSnapshot(scope)
            : mode === 'show'
              ? r.showLineageValidationErrors(scope)
              : r.resetLineageTouched(scope);
        expect(result.diagnostics[0]).toMatchObject({
          code: 'INVALID_SCOPE',
          parameters: {
            member: 'scope',
            expected: 'valid FormScope',
            reason: 'inspection-failed',
          },
        });
      }
      expect(count.n).toBe(1);
    }
});

it('stops at outer, item, node-path and placement traps before definition inspection', () => {
  const value = { wrapper: { sections: [] }, other: '' };
  for (const boundary of [
    'operation',
    'target',
    'item',
    'nodePath',
    'placement',
  ] as const)
    for (const formAware of [false, true]) {
      let hits = 0;
      let definitionHits = 0;
      const trap = <T extends object>(input: T, key: PropertyKey): T =>
        new Proxy(input, {
          getOwnPropertyDescriptor(t, property) {
            if (property === key) {
              hits++;
              throw new Error('secret');
            }
            return Reflect.getOwnPropertyDescriptor(t, property);
          },
        });
      const nestedItem = boundary === 'item' ? trap(item, 'collection') : item;
      const target =
        boundary === 'target'
          ? trap({ ...node, item: nestedItem }, 'item')
          : {
              ...node,
              item: nestedItem,
              relativePath:
                boundary === 'nodePath'
                  ? trap([...node.relativePath], '0')
                  : node.relativePath,
            };
      const raw =
        boundary === 'placement'
          ? {
              type: 'move-child-item',
              metadata: childOp.metadata,
              source: childOp.source,
              target: item,
              parentIdentityProperty: 'id',
              identityProperty: 'id',
              placement: trap({ kind: 'end' }, 'kind'),
            }
          : { ...childOp, target };
      const operation = boundary === 'operation' ? trap(raw, 'target') : raw;
      const definition = new Proxy(compile(), {
        getOwnPropertyDescriptor(t, key) {
          definitionHits++;
          return Reflect.getOwnPropertyDescriptor(t, key);
        },
      });
      const result = formAware
        ? applyFormOperation(definition, value, operation as never)
        : applyOperation(value, operation as never);
      const member =
        boundary === 'operation'
          ? 'operation'
          : boundary === 'target'
            ? 'target'
            : boundary === 'item'
              ? 'target.item'
              : boundary === 'nodePath'
                ? 'target.relativePath'
                : 'placement';
      const expected =
        boundary === 'operation'
          ? 'child operation envelope'
          : boundary === 'target'
            ? 'child node address'
            : boundary === 'item'
              ? 'child item address'
              : boundary === 'nodePath'
                ? 'non-empty string-only relative path'
                : 'collection placement';
      expect(result).toMatchObject({
        success: false,
        value,
        changed: false,
        diagnostics: [
          {
            code: 'INVALID_CHILD_COLLECTION_OPERATION',
            parameters: { member, expected, reason: 'inspection-failed' },
          },
        ],
      });
      expect(hits).toBe(1);
      expect(definitionHits).toBe(0);
    }
});

it('keeps invalid-root diagnostic before an independent child reflection failure', () => {
  const root: never[] = [];
  let hits = 0;
  const hostile = new Proxy(collection, {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'parentItemId') {
        hits++;
        throw new Error('secret');
      }
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const operation = {
    ...childOp,
    target: { ...node, item: { ...item, collection: hostile } },
  };
  for (const helper of [false, true]) {
    const result = helper
      ? applyFormOperation(compile(), root, operation)
      : applyOperation(root, operation);
    expect(result.success).toBe(false);
    expect(result.value).toBe(root);
    expect(result.changed).toBe(false);
    expect(result.diagnostics.map((entry) => entry.code)).toEqual([
      'INVALID_OPERATION_TARGET',
      'INVALID_CHILD_COLLECTION_OPERATION',
    ]);
    expect(result.diagnostics[1]?.parameters['reason']).toBe(
      'inspection-failed',
    );
  }
  expect(hits).toBe(2);
});

it('preserves definition precedence across both baseline helpers', () => {
  const value = { wrapper: { sections: [] }, other: '' };
  for (const lineage of [false, true]) {
    let dataHits = 0;
    const data = new Proxy(value, {
      getOwnPropertyDescriptor(t, key) {
        dataHits++;
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const definition = new Proxy(compile(), {
      getOwnPropertyDescriptor() {
        throw new Error('secret');
      },
    });
    const result = lineage
      ? commitLineageScopeToBaseline(definition, data, data, {
          id: 's',
          targets: [],
        })
      : commitScopeToBaseline(definition, data, data, { id: 's', paths: [] });
    expect(result.value).toBe(data);
    expect(result).toMatchObject({
      success: false,
      changed: false,
      diagnostics: [
        {
          code: 'INVALID_FORM_DEFINITION',
          parameters: { reason: 'inspection-failed' },
        },
      ],
    });
    expect(dataHits).toBe(0);
  }
});

it('copies each child action target during the first validation pass', () => {
  const r = runtime();
  for (const action of [
    'set',
    'remove-value',
    'insert',
    'remove',
    'move',
    'focus',
    'blur',
  ] as const) {
    let reads = 0;
    const c = new Proxy(collection, {
      getOwnPropertyDescriptor(t, key) {
        if (key === 'kind' && ++reads > 1) throw new Error('second inspection');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const i = { ...item, collection: c };
    const n = { ...node, item: i };
    const result =
      action === 'set'
        ? r.requestSetChildItemValue(n, 'good')
        : action === 'remove-value'
          ? r.requestRemoveChildItemValue(n)
          : action === 'insert'
            ? r.requestInsertChildItem(c, 'x', { id: 'x' }, { kind: 'end' })
            : action === 'remove'
              ? r.requestRemoveChildItem(i)
              : action === 'move'
                ? r.requestMoveChildItem(i, { kind: 'end' })
                : action === 'focus'
                  ? r.focusChild(n)
                  : r.blurChild(n);
    expect(result.success).toBe(true);
    expect(reads).toBe(1);
  }
});

it('dispatches child operation using the first type descriptor', () => {
  let reads = 0;
  const op = new Proxy(childOp, {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'type' && ++reads > 1) throw new Error('second type');
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const value = { wrapper: { sections: [] }, other: '' };
  const result = applyOperation(value, op);
  expect(result.success).toBe(false);
  expect(reads).toBe(1);
});

it('attributes throwing child policy member descriptors to the member', () => {
  for (const key of ['parentCollectionPath', 'relativePath'] as const) {
    const policy = new Proxy(policies[1]!, {
      getOwnPropertyDescriptor(t, member) {
        if (member === key) throw new Error('secret');
        return Reflect.getOwnPropertyDescriptor(t, member);
      },
    });
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: [policies[0]!, policy],
    });
    expect(result.diagnostics[0]).toMatchObject({
      code: 'INVALID_COLLECTION_POLICY',
      parameters: {
        policyIndex: 1,
        member: key,
        expected:
          key === 'parentCollectionPath'
            ? 'non-empty string-only path'
            : 'non-empty string-only relative path',
        reason: 'inspection-failed',
      },
    });
  }
});

it('parses all lineage target shapes before resolving membership', () => {
  const value = { wrapper: { sections: [] }, other: '' };
  const missing = { ...collection, relativePath: ['unknown'] };
  const result = commitLineageScopeToBaseline(compile(), value, value, {
    id: 's',
    targets: [missing, { kind: 'child-item' } as never],
  });
  expect(result.diagnostics[0]).toMatchObject({
    code: 'UNCONFIRMABLE_SCOPE_TARGET',
    parameters: { targetIndex: 1, reason: 'invalid-target' },
  });
});

it('preflights delayed definition descriptor traps before runtime value and validator', () => {
  for (let threshold = 4; threshold <= 9; threshold++) {
    const base = compile();
    let inspections = 0;
    let validatorCalls = 0;
    let valueReads = 0;
    const nodes = new Proxy(base.nodes, {
      getOwnPropertyDescriptor(t, key) {
        if (key === '0' && ++inspections === threshold)
          throw new Error('secret');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const definition = { ...base, nodes };
    const raw = { wrapper: { sections: [] }, other: '' };
    const value = new Proxy(raw, {
      getOwnPropertyDescriptor(t, key) {
        valueReads++;
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const created = createControlledFormRuntime({
      formId: 'f',
      schema,
      definition,
      value,
      baselineValue: value,
      locale: 'en',
      validator: {
        validate: () => {
          validatorCalls++;
          return { valid: true, issues: [] };
        },
      },
    });
    expect(inspections).toBe(1);
    expect(created.success).toBe(true);
    expect(validatorCalls).toBe(1);
    expect(valueReads).toBeGreaterThan(0);
  }
});

it('preflights delayed definition traps before baseline data inspection', () => {
  for (const threshold of [4, 5, 7]) {
    const base = compile();
    let inspections = 0;
    let valueReads = 0;
    const nodes = new Proxy(base.nodes, {
      getOwnPropertyDescriptor(t, key) {
        if (key === '0' && ++inspections === threshold)
          throw new Error('secret');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const definition = { ...base, nodes };
    const raw = { wrapper: { sections: [] }, other: '' };
    const value = new Proxy(raw, {
      getOwnPropertyDescriptor(t, key) {
        valueReads++;
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const result = commitLineageScopeToBaseline(definition, value, value, {
      id: 's',
      targets: [],
    });
    expect(inspections).toBe(1);
    expect(result.success).toBe(true);
    expect(valueReads).toBeGreaterThan(0);
  }
});

it('keeps exact original template sources while detaching the managed definition graph', async () => {
  const { captureDefinition } =
    await import('../src/internal/capture-definition.js');
  const { createDefinitionView } =
    await import('../src/internal/definition-view.js');
  const original = compile();
  const view = createDefinitionView(original);
  const captured = captureDefinition(view.definition, view.sources);
  const wrapper = original.nodes[0];
  const copy = captured.definition.nodes[0];
  if (!wrapper || wrapper.kind !== 'object' || !copy || copy.kind !== 'object')
    throw new Error('wrapper');
  const parent = wrapper.children[0];
  const parentCopy = copy.children[0];
  if (
    !parent ||
    parent.kind !== 'array' ||
    !parentCopy ||
    parentCopy.kind !== 'array'
  )
    throw new Error('parent');
  const child = parent.item.children[0];
  const childCopy = parentCopy.item.children[0];
  if (
    !child ||
    child.kind !== 'array' ||
    !childCopy ||
    childCopy.kind !== 'array'
  )
    throw new Error('child');
  const leaf = child.item.fields[0];
  const leafCopy = childCopy.item.fields[0];
  if (!leaf || !leafCopy) throw new Error('leaf');
  expect(captured.sources.get(leafCopy)).toBe(leaf);
  expect(childCopy.item.children[0]).toBe(leafCopy);
  const projected = childCopy.item.presentation[0];
  if (!projected || projected.kind !== 'form-node')
    throw new Error('presentation');
  expect(projected.node).toBe(leafCopy);
  expect(child.item.fields[0]).toBe(leaf);
});

it('reports an earlier definition defect before an independent later hostile sibling', () => {
  const def = compile();
  let hits = 0;
  const malformed = { ...def.nodes[0]!, kind: 'unrecognized' };
  const hostile = new Proxy(def.nodes[1]!, {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'kind') {
        hits++;
        throw new Error('secret');
      }
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const definition = { ...def, nodes: [malformed, hostile] };
  const value = { wrapper: { sections: [] }, other: '' };
  const result = createControlledFormRuntime({
    formId: 'f',
    schema,
    definition: definition as never,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(result).toMatchObject({
    success: false,
    diagnostics: [
      {
        code: 'INVALID_RUNTIME_OPTIONS',
        parameters: { definitionReason: 'invalid-node', nodeIndexPath: [0] },
      },
    ],
  });
  expect(hits).toBe(1);
});

it('does not inspect descendants of an invalid managed node', () => {
  const def = compile();
  let hits = 0;
  const bad = new Proxy(
    { ...def.nodes[0]!, kind: 'unrecognized' },
    {
      getOwnPropertyDescriptor(t, key) {
        if (key === 'children') {
          hits++;
          throw new Error('descendant read');
        }
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    },
  );
  const definition = { ...def, nodes: [bad, def.nodes[1]!] };
  const value = { wrapper: { sections: [] }, other: '' };
  const result = createControlledFormRuntime({
    formId: 'f',
    schema,
    definition: definition as never,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(result).toMatchObject({
    success: false,
    diagnostics: [
      {
        code: 'INVALID_RUNTIME_OPTIONS',
        parameters: { definitionReason: 'invalid-node', nodeIndexPath: [0] },
      },
    ],
  });
  expect(hits).toBe(0);
});

it('copies placement without a second descriptor read for insert and move', () => {
  const r = runtime();
  for (const action of ['insert', 'move'] as const) {
    let kindReads = 0;
    const placement = new Proxy(
      { kind: 'end' as const },
      {
        getOwnPropertyDescriptor(t, key) {
          if (key === 'kind' && ++kindReads > 1)
            throw new Error('second placement');
          return Reflect.getOwnPropertyDescriptor(t, key);
        },
      },
    );
    const result =
      action === 'insert'
        ? r.requestInsertChildItem(collection, 'x', { id: 'x' }, placement)
        : r.requestMoveChildItem(item, placement);
    expect(result.success).toBe(true);
    expect(kindReads).toBe(1);
  }
});

it('does not inspect variant-irrelevant definition extras while capturing child templates', () => {
  const def = compile();
  const wrapper = def.nodes[0];
  if (!wrapper || wrapper.kind !== 'object') throw new Error('wrapper');
  const parent = wrapper.children[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent');
  const child = parent.item.children[0];
  if (!child || child.kind !== 'array') throw new Error('child');
  let hits = 0;
  const childProxy = new Proxy(child, {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'path' || key === 'nullable') {
        hits++;
        throw new Error('ignored extra');
      }
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const parentCopy = {
    ...parent,
    item: {
      ...parent.item,
      children: [childProxy],
      presentation: [{ kind: 'form-node' as const, node: childProxy }],
    },
  };
  const wrapperCopy = {
    ...wrapper,
    children: [parentCopy],
    presentation: [{ kind: 'form-node' as const, node: parentCopy }],
  };
  const definition = {
    ...def,
    nodes: [wrapperCopy, def.nodes[1]!],
    presentation: [
      { kind: 'form-node' as const, node: wrapperCopy },
      { kind: 'form-node' as const, node: def.nodes[1]! },
    ],
  };
  const value = { wrapper: { sections: [] }, other: '' };
  const result = createControlledFormRuntime({
    formId: 'f',
    schema,
    definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(result.success).toBe(true);
  expect(hits).toBe(0);
});

it('copies each lineage target discriminant once before baseline resolution', () => {
  const value = { wrapper: { sections: [] }, other: '' };
  for (const address of [collection, item, node]) {
    let reads = 0;
    const guarded = new Proxy(address, {
      getOwnPropertyDescriptor(t, key) {
        if (key === 'kind' && ++reads > 1) throw new Error('second kind');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const result = commitLineageScopeToBaseline(compile(), value, value, {
      id: 's',
      targets: [guarded],
    });
    expect(result.diagnostics[0]?.parameters['reason']).not.toBe(
      'inspection-failed',
    );
    expect(reads).toBe(1);
  }
});

it('reads each runtime lineage target discriminant once', () => {
  const r = runtime();
  for (const address of [collection, item, node]) {
    let reads = 0;
    const guarded = new Proxy(address, {
      getOwnPropertyDescriptor(t, key) {
        if (key === 'kind' && ++reads > 1) throw new Error('second kind');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const result = r.getLineageValidationSnapshot({
      id: 's',
      targets: [guarded],
    });
    expect(result.diagnostics).toEqual([]);
    expect(reads).toBe(1);
  }
});

it('applies a child form operation with one read of the definition node list', () => {
  const base = compile();
  let reads = 0;
  const nodes = new Proxy(base.nodes, {
    getOwnPropertyDescriptor(t, key) {
      if (key === 'length' && ++reads === 4) throw new Error('fourth read');
      return Reflect.getOwnPropertyDescriptor(t, key);
    },
  });
  const value = {
    wrapper: { sections: [{ id: 'p', fields: [{ id: 'c', label: 'bad' }] }] },
    other: '',
  };
  const result = applyFormOperation({ ...base, nodes }, value, childOp);
  expect(result.success).toBe(true);
  expect(reads).toBe(1);
});

it('does not inspect numeric child constraints or UI internals', () => {
  const numericSchema = {
    ...schema,
    properties: {
      ...schema.properties,
      wrapper: {
        ...schema.properties.wrapper,
        properties: {
          sections: {
            ...schema.properties.wrapper.properties.sections,
            items: {
              ...schema.properties.wrapper.properties.sections.items,
              properties: {
                ...schema.properties.wrapper.properties.sections.items
                  .properties,
                fields: {
                  ...schema.properties.wrapper.properties.sections.items
                    .properties.fields,
                  items: {
                    ...schema.properties.wrapper.properties.sections.items
                      .properties.fields.items,
                    properties: {
                      id: { type: 'string' },
                      label: { type: 'number' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };
  const compiled = compileFormDefinition({
    schemaPolicy: 'strict',
    schema: numericSchema,
    collectionPolicies: policies,
  });
  if (!compiled.success) throw new Error('compile');
  const wrapper = compiled.definition.nodes[0];
  if (!wrapper || wrapper.kind !== 'object') throw new Error('wrapper');
  const parent = wrapper.children[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent');
  const child = parent.item.children[0];
  if (!child || child.kind !== 'array') throw new Error('child');
  const field = child.item.fields[0];
  if (!field || field.kind !== 'number') throw new Error('field');
  let hits = 0;
  const trap = <T extends object>(value: T) =>
    new Proxy(value, {
      getOwnPropertyDescriptor() {
        hits++;
        throw new Error('opaque internals');
      },
    });
  const fieldCopy = {
    ...field,
    constraints: trap(field.constraints),
    ui: trap(field.ui),
  };
  const childCopy = {
    ...child,
    item: {
      ...child.item,
      children: [fieldCopy],
      fields: [fieldCopy],
      presentation: [{ kind: 'form-node' as const, node: fieldCopy }],
    },
  };
  const parentCopy = {
    ...parent,
    item: {
      ...parent.item,
      children: [childCopy],
      presentation: [{ kind: 'form-node' as const, node: childCopy }],
    },
  };
  const wrapperCopy = {
    ...wrapper,
    children: [parentCopy],
    presentation: [{ kind: 'form-node' as const, node: parentCopy }],
  };
  const definition = {
    ...compiled.definition,
    nodes: [wrapperCopy, compiled.definition.nodes[1]!],
    presentation: [
      { kind: 'form-node' as const, node: wrapperCopy },
      { kind: 'form-node' as const, node: compiled.definition.nodes[1]! },
    ],
  };
  const value = { wrapper: { sections: [] }, other: '' };
  const result = createControlledFormRuntime({
    formId: 'f',
    schema: numericSchema,
    definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(result.success).toBe(true);
  const data = {
    wrapper: { sections: [{ id: 'p', fields: [{ id: 'c', label: 1 }] }] },
    other: '',
  };
  const operation = {
    ...childOp,
    expected: { kind: 'value' as const, value: 1 },
    value: 2,
  };
  expect(applyFormOperation(definition, data, operation).success).toBe(true);
  expect(
    commitScopeToBaseline(definition, data, data, { id: 's', paths: [] })
      .success,
  ).toBe(true);
  expect(
    commitLineageScopeToBaseline(definition, data, data, {
      id: 's',
      targets: [node],
    }).success,
  ).toBe(true);
  expect(hits).toBe(0);
});

it('tests every applicable operation and action envelope and leaf-path trap', () => {
  const value = { wrapper: { sections: [] }, other: '' };
  const definition = compile();
  const r = runtime();
  const types = [
    'set-child-item-value',
    'remove-child-item-value',
    'insert-child-item',
    'remove-child-item',
    'move-child-item',
  ] as const;
  for (const type of types) {
    const leaf =
      type === 'set-child-item-value' || type === 'remove-child-item-value';
    const insert = type === 'insert-child-item';
    const hasPlacement = insert || type === 'move-child-item';
    const boundaries = [
      'operation',
      'target',
      ...(leaf ? ['item', 'nodePathLength', 'nodePathIndex'] : []),
      ...(hasPlacement ? ['placement'] : []),
    ];
    for (const boundary of boundaries)
      for (const formAware of [false, true]) {
        let hits = 0;
        const trap = <T extends object>(v: T, bad: PropertyKey): T =>
          new Proxy(v, {
            getOwnPropertyDescriptor(t, key) {
              if (key === bad) {
                hits++;
                throw new Error('secret');
              }
              return Reflect.getOwnPropertyDescriptor(t, key);
            },
          });
        const itemArg = boundary === 'item' ? trap(item, 'collection') : item;
        let target: object = leaf
          ? {
              ...node,
              item: itemArg,
              relativePath: boundary.startsWith('nodePath')
                ? trap(
                    [...node.relativePath],
                    boundary === 'nodePathLength' ? 'length' : '0',
                  )
                : node.relativePath,
            }
          : item;
        if (boundary === 'target' && !insert)
          target = trap(target, leaf ? 'item' : 'collection');
        const collectionArg =
          boundary === 'target' && insert
            ? trap(collection, 'parentItemId')
            : collection;
        const placement =
          boundary === 'placement'
            ? trap({ kind: 'end' as const }, 'kind')
            : { kind: 'end' as const };
        const raw = {
          type,
          metadata: { id: 1, formId: 'f' },
          source: 'user',
          parentIdentityProperty: 'id',
          identityProperty: 'id',
          ...(insert
            ? {
                collection: collectionArg,
                itemId: 'x',
                item: { id: 'x' },
                placement,
              }
            : { target }),
          ...(leaf
            ? {
                expected: { kind: 'value', value: 'bad' },
                ...(type === 'set-child-item-value' ? { value: 'good' } : {}),
              }
            : {}),
          ...(type === 'move-child-item' ? { placement } : {}),
        };
        const operation =
          boundary === 'operation'
            ? trap(raw, insert ? 'collection' : 'target')
            : raw;
        const result = formAware
          ? applyFormOperation(definition, value, operation as never)
          : applyOperation(value, operation as never);
        const member =
          boundary === 'operation'
            ? 'operation'
            : boundary === 'item'
              ? 'target.item'
              : boundary.startsWith('nodePath')
                ? 'target.relativePath'
                : boundary === 'placement'
                  ? 'placement'
                  : insert
                    ? 'collection'
                    : 'target';
        const expected =
          boundary === 'operation'
            ? 'child operation envelope'
            : boundary === 'item'
              ? 'child item address'
              : boundary.startsWith('nodePath')
                ? 'non-empty string-only relative path'
                : boundary === 'placement'
                  ? 'collection placement'
                  : insert
                    ? 'child collection address'
                    : leaf
                      ? 'child node address'
                      : 'child item address';
        expect(result).toMatchObject({
          success: false,
          value,
          changed: false,
          diagnostics: [
            {
              code: 'INVALID_CHILD_COLLECTION_OPERATION',
              parameters: {
                operationType: type,
                member,
                expected,
                reason: 'inspection-failed',
              },
            },
          ],
        });
        expect(hits).toBe(1);
        expect(result.diagnostics[0]?.parameters).not.toHaveProperty(
          'actualType',
        );
      }
  }
  const actions: Array<{
    name: string;
    leaf: boolean;
    insert?: boolean;
    placement?: boolean;
    run: (
      n: typeof node,
      i: typeof item,
      c: typeof collection,
      p: never,
    ) => RuntimeActionResult;
  }> = [
    {
      name: 'requestSetChildItemValue',
      leaf: true,
      run: (n) => r.requestSetChildItemValue(n, 'x'),
    },
    {
      name: 'requestRemoveChildItemValue',
      leaf: true,
      run: (n) => r.requestRemoveChildItemValue(n),
    },
    {
      name: 'focusChild',
      leaf: true,
      run: (n) => r.focusChild(n),
    },
    {
      name: 'blurChild',
      leaf: true,
      run: (n) => r.blurChild(n),
    },
    {
      name: 'requestRemoveChildItem',
      leaf: false,
      run: (_n, i) => r.requestRemoveChildItem(i),
    },
    {
      name: 'requestMoveChildItem',
      leaf: false,
      placement: true,
      run: (_n: typeof node, i: typeof item, _c: typeof collection, p: never) =>
        r.requestMoveChildItem(i, p),
    },
    {
      name: 'requestInsertChildItem',
      leaf: false,
      insert: true,
      placement: true,
      run: (_n: typeof node, _i: typeof item, c: typeof collection, p: never) =>
        r.requestInsertChildItem(c, 'x', { id: 'x' }, p),
    },
  ];
  for (const action of actions)
    for (const boundary of [
      'target',
      ...(action.leaf ? ['item', 'nodePathLength', 'nodePathIndex'] : []),
      ...(action.placement ? ['placement'] : []),
    ]) {
      let hits = 0;
      const trap = <T extends object>(v: T, bad: PropertyKey): T =>
        new Proxy(v, {
          getOwnPropertyDescriptor(t, key) {
            if (key === bad) {
              hits++;
              throw new Error('secret');
            }
            return Reflect.getOwnPropertyDescriptor(t, key);
          },
        });
      const coll =
        action.insert && boundary === 'target'
          ? trap(collection, 'parentItemId')
          : collection;
      let itemArg = boundary === 'item' ? trap(item, 'collection') : item;
      let nodeArg = {
        ...node,
        item: itemArg,
        relativePath: boundary.startsWith('nodePath')
          ? trap(
              [...node.relativePath],
              boundary === 'nodePathLength' ? 'length' : '0',
            )
          : node.relativePath,
      };
      if (boundary === 'target' && !action.insert) {
        if (action.leaf) nodeArg = trap(nodeArg, 'item');
        else itemArg = trap(itemArg, 'collection');
      }
      const placement =
        boundary === 'placement'
          ? trap({ kind: 'end' as const }, 'kind')
          : { kind: 'end' as const };
      const result = action.run(nodeArg, itemArg, coll, placement as never);
      const member =
        boundary === 'item'
          ? 'target.item'
          : boundary.startsWith('nodePath')
            ? 'target.relativePath'
            : boundary === 'placement'
              ? 'placement'
              : action.insert
                ? 'collection'
                : 'target';
      const expected =
        boundary === 'item'
          ? 'child item address'
          : boundary.startsWith('nodePath')
            ? 'non-empty string-only relative path'
            : boundary === 'placement'
              ? 'collection placement'
              : action.insert
                ? 'child collection address'
                : action.leaf
                  ? 'child node address'
                  : 'child item address';
      expect(result).toMatchObject({
        success: false,
        diagnostics: [
          {
            code: 'INVALID_CHILD_COLLECTION_RUNTIME_TARGET',
            parameters: {
              action: action.name,
              member,
              expected,
              reason: 'inspection-failed',
            },
          },
        ],
      });
      expect(hits).toBe(1);
    }
});

it('returns undefined for each applicable child getter envelope and path failure', () => {
  const r = runtime();
  for (const getter of ['collection', 'item', 'node'] as const)
    for (const boundary of [
      'outer',
      ...(getter === 'node' ? ['item'] : []),
      ...(getter !== 'collection' ? ['collection'] : []),
      'parentLength',
      'parentIndex',
      'childLength',
      'childIndex',
      ...(getter === 'node' ? ['nodeLength', 'nodeIndex'] : []),
    ]) {
      let hits = 0;
      const trap = <T extends object>(v: T, bad: PropertyKey): T =>
        new Proxy(v, {
          getOwnPropertyDescriptor(t, key) {
            if (key === bad) {
              hits++;
              throw new Error('secret');
            }
            return Reflect.getOwnPropertyDescriptor(t, key);
          },
        });
      let c = {
        ...collection,
        parentCollectionPath: boundary.startsWith('parent')
          ? trap(
              [...collection.parentCollectionPath],
              boundary === 'parentLength' ? 'length' : '0',
            )
          : collection.parentCollectionPath,
        relativePath: boundary.startsWith('child')
          ? trap(
              [...collection.relativePath],
              boundary === 'childLength' ? 'length' : '0',
            )
          : collection.relativePath,
      };
      if (
        boundary === 'collection' ||
        (boundary === 'outer' && getter === 'collection')
      )
        c = trap(c, 'parentItemId');
      let i = { ...item, collection: c };
      if (boundary === 'item' || (boundary === 'outer' && getter === 'item'))
        i = trap(i, 'collection');
      let n = {
        ...node,
        item: i,
        relativePath: boundary.startsWith('node')
          ? trap(
              [...node.relativePath],
              boundary === 'nodeLength' ? 'length' : '0',
            )
          : node.relativePath,
      };
      if (boundary === 'outer' && getter === 'node') n = trap(n, 'item');
      expect(
        getter === 'collection'
          ? r.getChildCollectionSnapshot(c)
          : getter === 'item'
            ? r.getChildItemSnapshot(i)
            : r.getChildNodeSnapshot(n),
      ).toBeUndefined();
      expect(hits).toBe(1);
    }
});

it('reports manual definition reflection failures across runtime, operation and both baseline helpers', () => {
  const value = { wrapper: { sections: [] }, other: '' };
  for (const boundary of [
    'root',
    'nodes',
    'ancestorChildren',
    'parentItem',
    'childChildren',
    'childFields',
    'presentation',
  ] as const)
    for (const mode of [
      'runtime',
      'operation',
      'baseline',
      'lineage',
    ] as const) {
      const base = compile();
      const wrapper = base.nodes[0];
      if (!wrapper || wrapper.kind !== 'object') throw new Error('wrapper');
      const parent = wrapper.children[0];
      if (!parent || parent.kind !== 'array') throw new Error('parent');
      const child = parent.item.children[0];
      if (!child || child.kind !== 'array') throw new Error('child');
      let hits = 0;
      const trap = <T extends object>(v: T, bad: PropertyKey): T =>
        new Proxy(v, {
          getOwnPropertyDescriptor(t, key) {
            if (key === bad) {
              hits++;
              throw new Error('secret');
            }
            return Reflect.getOwnPropertyDescriptor(t, key);
          },
        });
      const childItem = {
        ...child.item,
        children:
          boundary === 'childChildren'
            ? trap([...child.item.children], '0')
            : child.item.children,
        fields:
          boundary === 'childFields'
            ? trap([...child.item.fields], 'length')
            : child.item.fields,
        presentation:
          boundary === 'presentation'
            ? trap([...child.item.presentation], '0')
            : child.item.presentation,
      };
      const childCopy = { ...child, item: childItem };
      let parentItem = {
        ...parent.item,
        children: [childCopy],
        presentation: [{ kind: 'form-node' as const, node: childCopy }],
      };
      if (boundary === 'parentItem') parentItem = trap(parentItem, 'children');
      const parentCopy = { ...parent, item: parentItem };
      const wrapperCopy = {
        ...wrapper,
        children:
          boundary === 'ancestorChildren'
            ? trap([parentCopy], '0')
            : [parentCopy],
        presentation: [{ kind: 'form-node' as const, node: parentCopy }],
      };
      const nodes =
        boundary === 'nodes'
          ? trap([wrapperCopy, base.nodes[1]!], '0')
          : [wrapperCopy, base.nodes[1]!];
      let definition = {
        ...base,
        nodes,
        presentation: [
          { kind: 'form-node' as const, node: wrapperCopy },
          { kind: 'form-node' as const, node: base.nodes[1]! },
        ],
      };
      if (boundary === 'root') definition = trap(definition, 'nodes');
      const result =
        mode === 'runtime'
          ? createControlledFormRuntime({
              formId: 'f',
              schema,
              definition,
              value,
              baselineValue: value,
              locale: 'en',
              validator: { validate: () => ({ valid: true, issues: [] }) },
            })
          : mode === 'operation'
            ? applyFormOperation(definition, value, childOp)
            : mode === 'baseline'
              ? commitScopeToBaseline(definition, value, value, {
                  id: 's',
                  paths: [],
                })
              : commitLineageScopeToBaseline(definition, value, value, {
                  id: 's',
                  targets: [],
                });
      const parameters =
        mode === 'runtime'
          ? { definitionReason: 'inspection-failed' }
          : { reason: 'inspection-failed' };
      expect(result).toMatchObject({
        success: false,
        diagnostics: [
          {
            code:
              mode === 'runtime'
                ? 'INVALID_RUNTIME_OPTIONS'
                : 'INVALID_FORM_DEFINITION',
            parameters,
          },
        ],
      });
      if (boundary === 'nodes')
        expect(result.diagnostics[0]?.parameters['nodeIndexPath']).toEqual([0]);
      if (boundary === 'ancestorChildren' || boundary === 'parentItem')
        expect(result.diagnostics[0]?.parameters['nodeIndexPath']).toEqual([
          0, 0,
        ]);
      if (boundary === 'childFields')
        expect(result.diagnostics[0]?.parameters).toMatchObject({
          path: ['wrapper', 'sections'],
          templateIndexPath: [0],
          relativePath: ['fields'],
        });
      if (boundary === 'childChildren')
        expect(result.diagnostics[0]?.parameters).toMatchObject({
          path: ['wrapper', 'sections'],
          templateIndexPath: [0],
          relativePath: ['fields'],
          childTemplateIndexPath: [0],
        });
      if (boundary === 'presentation')
        expect(result.diagnostics[0]?.parameters).toMatchObject({
          path: ['wrapper', 'sections'],
          relativePath: ['fields'],
          presentationIndexPath: [0],
        });
      expect(hits).toBe(1);
    }
});

it('does not add a third type-descriptor read to M10 set-value or remove-item dispatch', () => {
  const operations = [
    {
      type: 'set-value',
      metadata: { id: 1, formId: 'f' },
      source: 'user',
      path: ['title'],
      expected: { kind: 'value', value: 'old' },
      value: 'new',
    },
    {
      type: 'remove-item',
      metadata: { id: 1, formId: 'f' },
      source: 'user',
      collectionPath: ['sections'],
      itemId: 'a',
      identityProperty: 'id',
    },
  ];
  const values = [{ title: 'old' }, { sections: [{ id: 'a' }] }];
  for (let index = 0; index < operations.length; index++) {
    let reads = 0;
    const operation = new Proxy(operations[index]!, {
      getOwnPropertyDescriptor(t, key) {
        if (key === 'type' && ++reads === 3) throw new Error('third type read');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const result = applyOperation<object>(values[index]!, operation as never);
    expect(result.success).toBe(true);
    expect(reads).toBe(2);
  }
});

it('keeps lineage scope actions atomic when a later target is revoked', () => {
  const r = runtime();
  r.focusChild(node);
  r.blurChild(node);
  expect(
    r.showLineageValidationErrors({ id: 'existing', targets: [node] }).success,
  ).toBe(true);
  const value = {
    wrapper: { sections: [{ id: 'p', fields: [{ id: 'c', label: 'bad' }] }] },
    other: '',
  };
  for (const mode of ['get', 'show', 'reset', 'baseline'] as const) {
    const revoked = Proxy.revocable({}, {});
    revoked.revoke();
    const scope = { id: 'existing', targets: [node, revoked.proxy as never] };
    const before = r.getChildNodeSnapshot(node);
    if (mode === 'baseline') {
      const result = commitLineageScopeToBaseline(
        compile(),
        value,
        value,
        scope,
      );
      expect(result.value).toBe(value);
      expect(result).toMatchObject({
        success: false,
        changed: false,
        diagnostics: [
          {
            code: 'INVALID_BASELINE_CONFIRMATION',
            parameters: {
              member: 'scope',
              expected: 'valid FormScope',
              reason: 'inspection-failed',
            },
          },
        ],
      });
    } else {
      const result =
        mode === 'get'
          ? r.getLineageValidationSnapshot(scope)
          : mode === 'show'
            ? r.showLineageValidationErrors(scope)
            : r.resetLineageTouched(scope);
      expect(result.diagnostics[0]).toMatchObject({
        code: 'INVALID_SCOPE',
        parameters: {
          member: 'scope',
          expected: 'valid FormScope',
          reason: 'inspection-failed',
        },
      });
      if (mode === 'get')
        expect(result).toMatchObject({ valid: false, issues: [] });
      else
        expect(result).toMatchObject({
          success: false,
          effects: { snapshotChanged: false, operationEmitted: false },
        });
    }
    expect(r.getChildNodeSnapshot(node)).toBe(before);
  }
});

it('contains a revoked invalid scope member when safe value description throws', () => {
  const r = runtime();
  const value = {
    wrapper: { sections: [{ id: 'p', fields: [{ id: 'c', label: 'bad' }] }] },
    other: '',
  };
  for (const mode of ['get', 'show', 'reset', 'baseline'] as const) {
    const revoked = Proxy.revocable({}, {});
    revoked.revoke();
    const scope = {
      id: 's',
      targets: [node],
      includeGlobalIssues: revoked.proxy as never,
    };
    const before = r.getChildNodeSnapshot(node);
    if (mode === 'baseline') {
      const result = commitLineageScopeToBaseline(
        compile(),
        value,
        value,
        scope,
      );
      expect(result.value).toBe(value);
      expect(result).toMatchObject({
        success: false,
        changed: false,
        diagnostics: [
          {
            code: 'INVALID_BASELINE_CONFIRMATION',
            parameters: {
              member: 'scope',
              expected: 'valid FormScope',
              reason: 'inspection-failed',
            },
          },
        ],
      });
      expect(result.diagnostics[0]?.parameters).not.toHaveProperty(
        'actualType',
      );
    } else {
      const result =
        mode === 'get'
          ? r.getLineageValidationSnapshot(scope)
          : mode === 'show'
            ? r.showLineageValidationErrors(scope)
            : r.resetLineageTouched(scope);
      expect(result.diagnostics[0]).toMatchObject({
        code: 'INVALID_SCOPE',
        parameters: {
          member: 'scope',
          expected: 'valid FormScope',
          reason: 'invalid-value',
        },
      });
    }
    expect(r.getChildNodeSnapshot(node)).toBe(before);
  }
});

it('rejects decorated operation arrays before inspecting type for both helpers', () => {
  const value = {
    wrapper: { sections: [{ id: 'p', fields: [{ id: 'c', label: 'bad' }] }] },
    other: '',
  };
  for (const kind of [
    'set-value',
    'remove-item',
    'set-child-item-value',
  ] as const)
    for (const proxied of [false, true])
      for (const formAware of [false, true]) {
        let typeReads = 0;
        const array = Object.assign(
          [],
          kind === 'set-child-item-value'
            ? childOp
            : kind === 'set-value'
              ? {
                  type: kind,
                  metadata: { id: 1, formId: 'f' },
                  source: 'user',
                  path: ['other'],
                  expected: { kind: 'value', value: '' },
                  value: 'changed',
                }
              : {
                  type: kind,
                  metadata: { id: 1, formId: 'f' },
                  source: 'user',
                  collectionPath: ['wrapper', 'sections'],
                  identityProperty: 'id',
                  itemId: 'p',
                },
        );
        const operation = proxied
          ? new Proxy(array, {
              getOwnPropertyDescriptor(t, key) {
                if (key === 'type') {
                  typeReads++;
                  throw new Error('type read');
                }
                return Reflect.getOwnPropertyDescriptor(t, key);
              },
            })
          : array;
        const result = formAware
          ? applyFormOperation(compile(), value, operation as never)
          : applyOperation(value, operation as never);
        expect(result.value).toBe(value);
        expect(result).toMatchObject({
          success: false,
          changed: false,
          diagnostics: [
            {
              code: 'INVALID_OPERATION',
              severity: 'error',
              source: 'runtime',
              parameters: {
                member: 'operation',
                expected: 'non-null object',
                reason: 'invalid-value',
                actualType: 'array',
              },
              fallbackMessage: 'Operation member "operation" is invalid.',
            },
          ],
        });
        expect(result.diagnostics[0]).not.toHaveProperty('dataPath');
        expect(typeReads).toBe(0);
      }
});

it('keeps revoked child targets within the accepted inspection-failed contract', () => {
  const value = { wrapper: { sections: [] }, other: '' };
  for (const formAware of [false, true]) {
    const revoked = Proxy.revocable({}, {});
    revoked.revoke();
    const operation = { ...childOp, target: revoked.proxy as never };
    const result = formAware
      ? applyFormOperation(compile(), value, operation)
      : applyOperation(value, operation);
    expect(result.value).toBe(value);
    expect(result).toMatchObject({
      success: false,
      changed: false,
      diagnostics: [
        {
          code: 'INVALID_CHILD_COLLECTION_OPERATION',
          parameters: {
            operationType: 'set-child-item-value',
            member: 'target',
            expected: 'child node address',
            reason: 'inspection-failed',
          },
        },
      ],
    });
    expect(result.diagnostics[0]?.parameters).not.toHaveProperty('actualType');
  }
});

it('uses one safe definition view for every M10 form operation with child templates', () => {
  const extended = {
    ...schema,
    properties: {
      ...schema.properties,
      wrapper: {
        ...schema.properties.wrapper,
        properties: {
          sections: {
            ...schema.properties.wrapper.properties.sections,
            items: {
              ...schema.properties.wrapper.properties.sections.items,
              properties: {
                ...schema.properties.wrapper.properties.sections.items
                  .properties,
                name: { type: 'string' },
              },
            },
          },
        },
      },
    },
  };
  const compiled = compileFormDefinition({
    schemaPolicy: 'strict',
    schema: extended,
    collectionPolicies: policies,
  });
  if (!compiled.success) throw new Error('compile');
  const wrapper = compiled.definition.nodes[0];
  if (!wrapper || wrapper.kind !== 'object') throw new Error('wrapper');
  const parent = wrapper.children[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent');
  const metadata = { id: 1, formId: 'f' };
  const source = 'user' as const;
  const operations = [
    {
      type: 'set-value',
      metadata,
      source,
      path: ['other'],
      expected: { kind: 'value', value: 'old' },
      value: 'new',
    },
    {
      type: 'remove-value',
      metadata,
      source,
      path: ['other'],
      expected: { kind: 'value', value: 'old' },
    },
    {
      type: 'set-item-value',
      metadata,
      source,
      target: {
        collectionPath: ['wrapper', 'sections'],
        itemId: 'p',
        relativePath: ['name'],
      },
      identityProperty: 'id',
      expected: { kind: 'value', value: 'old' },
      value: 'new',
    },
    {
      type: 'remove-item-value',
      metadata,
      source,
      target: {
        collectionPath: ['wrapper', 'sections'],
        itemId: 'p',
        relativePath: ['name'],
      },
      identityProperty: 'id',
      expected: { kind: 'value', value: 'old' },
    },
    {
      type: 'insert-item',
      metadata,
      source,
      collectionPath: ['wrapper', 'sections'],
      identityProperty: 'id',
      itemId: 'q',
      item: { id: 'q' },
      placement: { kind: 'end' },
    },
    {
      type: 'remove-item',
      metadata,
      source,
      collectionPath: ['wrapper', 'sections'],
      identityProperty: 'id',
      itemId: 'p',
    },
    {
      type: 'move-item',
      metadata,
      source,
      collectionPath: ['wrapper', 'sections'],
      identityProperty: 'id',
      itemId: 'p',
      placement: { kind: 'end' },
    },
  ];
  for (const operation of operations) {
    const reads = new Map<string, number>();
    const guard = <T>(array: readonly T[], name: string): readonly T[] =>
      new Proxy(array, {
        get(_t, key) {
          throw new Error(`unexpected get ${String(key)}`);
        },
        getOwnPropertyDescriptor(t, key) {
          const k = `${name}:${String(key)}`;
          const count = (reads.get(k) ?? 0) + 1;
          reads.set(k, count);
          if (count > 1) throw new Error('second descriptor');
          return Reflect.getOwnPropertyDescriptor(t, key);
        },
      });
    const parentCopy = {
      ...parent,
      item: { ...parent.item, fields: guard(parent.item.fields, 'itemFields') },
    };
    const wrapperCopy = {
      ...wrapper,
      children: guard([parentCopy], 'children'),
      presentation: [{ kind: 'form-node' as const, node: parentCopy }],
    };
    const definition = {
      ...compiled.definition,
      nodes: guard([wrapperCopy, compiled.definition.nodes[1]!], 'nodes'),
      fields: guard(compiled.definition.fields, 'fields'),
      presentation: [
        { kind: 'form-node' as const, node: wrapperCopy },
        { kind: 'form-node' as const, node: compiled.definition.nodes[1]! },
      ],
    };
    const value = {
      wrapper: {
        sections: [
          { id: 'p', name: 'old', fields: [] },
          { id: 'z', name: 'z', fields: [] },
        ],
      },
      other: 'old',
    };
    const guardedDefinition = new Proxy(definition, {
      getOwnPropertyDescriptor(t, key) {
        if (key === 'ignoredExtra') throw new Error('ignored extra inspected');
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
    });
    const result = applyFormOperation(
      guardedDefinition,
      value,
      operation as never,
    );
    expect(result.success, operation.type).toBe(true);
    for (const key of [
      'nodes:length',
      'nodes:0',
      'fields:length',
      'fields:0',
      'children:length',
      'children:0',
      'itemFields:length',
      'itemFields:0',
    ])
      expect(reads.get(key), `${operation.type} ${key}`).toBe(1);
    expect([...reads.values()].every((count) => count === 1)).toBe(true);
  }
});

it('keeps M10 shape failures ahead of a hostile definition for all seven variants', () => {
  const metadata = { id: 1, formId: 'f' };
  const source = 'user' as const;
  const operations = [
    {
      type: 'set-value',
      metadata,
      source,
      path: ['other'],
      expected: { kind: 'value', value: 'old' },
      value: 'new',
    },
    {
      type: 'remove-value',
      metadata,
      source,
      path: ['other'],
      expected: { kind: 'value', value: 'old' },
    },
    {
      type: 'set-item-value',
      metadata,
      source,
      target: {
        collectionPath: ['wrapper', 'sections'],
        itemId: 'p',
        relativePath: ['name'],
      },
      identityProperty: 'id',
      expected: { kind: 'missing' },
      value: 'new',
    },
    {
      type: 'remove-item-value',
      metadata,
      source,
      target: {
        collectionPath: ['wrapper', 'sections'],
        itemId: 'p',
        relativePath: ['name'],
      },
      identityProperty: 'id',
      expected: { kind: 'missing' },
    },
    {
      type: 'insert-item',
      metadata,
      source,
      collectionPath: ['wrapper', 'sections'],
      identityProperty: 'id',
      itemId: 'q',
      item: { id: 'q' },
      placement: { kind: 'end' },
    },
    {
      type: 'remove-item',
      metadata,
      source,
      collectionPath: ['wrapper', 'sections'],
      identityProperty: 'id',
      itemId: 'p',
    },
    {
      type: 'move-item',
      metadata,
      source,
      collectionPath: ['wrapper', 'sections'],
      identityProperty: 'id',
      itemId: 'p',
      placement: { kind: 'end' },
    },
  ];
  const value = {
    wrapper: { sections: [{ id: 'p', fields: [] }] },
    other: 'old',
  };
  for (const operation of operations) {
    let hits = 0;
    const definition = new Proxy(compile(), {
      getOwnPropertyDescriptor(t, key) {
        hits++;
        return Reflect.getOwnPropertyDescriptor(t, key);
      },
      getPrototypeOf() {
        hits++;
        throw new Error('definition read');
      },
    });
    const result = applyFormOperation(definition, value, {
      ...operation,
      metadata: { id: 0, formId: 'f' },
    } as never);
    expect(result.value).toBe(value);
    expect(result.success).toBe(false);
    expect(result.diagnostics[0]?.code).toBe('INVALID_OPERATION');
    expect(hits).toBe(0);
  }
});
