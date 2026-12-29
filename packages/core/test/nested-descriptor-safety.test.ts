import { expect, it } from 'vitest';
import {
  applyFormOperation,
  commitLineageScopeToBaseline,
  compileFormDefinition,
  createControlledFormRuntime,
  type ArrayNodeDefinition,
} from '../src/index.js';

let gets = 0;
function guarded<T>(value: T[]): T[] {
  return new Proxy(value, {
    get(_target, key) {
      gets++;
      throw new Error(`unexpected get ${String(key)}`);
    },
  });
}
const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    rows: {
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
              required: ['key'],
              properties: {
                key: { type: 'string' },
                label: { type: 'string' },
              },
            },
          },
        },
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
    itemIdentityProperty: 'key',
  },
];

it('does not inspect the extra kind on a legacy policy', () => {
  const policy = new Proxy(
    { path: ['rows'], itemIdentityProperty: 'id' },
    {
      getOwnPropertyDescriptor(target, key) {
        if (key === 'kind') throw new Error('kind inspected');
        return Reflect.getOwnPropertyDescriptor(target, key);
      },
    },
  );
  expect(
    compileFormDefinition({
      schema: {
        ...schema,
        properties: {
          rows: {
            type: 'array',
            items: {
              type: 'object',
              required: ['id'],
              properties: { id: { type: 'string' } },
            },
          },
        },
      },
      collectionPolicies: [policy],
    }).success,
  ).toBe(true);
});

it('compiles child required, nullable enum and UI order through descriptors with multiple children and a reference', () => {
  gets = 0;
  const child = (key: string) => ({
    type: 'array',
    items: {
      type: 'object',
      required: guarded([key]),
      properties: {
        [key]: { type: 'string' },
        label: { $ref: '#/$defs/label' },
        description: { type: 'string' },
      },
    },
  });
  const input = {
    ...schema,
    $defs: {
      label: {
        type: guarded(['string', 'null']),
        enum: guarded(['', 'text', null]),
      },
    },
    properties: {
      rows: {
        type: 'array',
        items: {
          type: 'object',
          required: guarded(['id']),
          properties: {
            id: { type: 'string' },
            fields: child('key'),
            controls: child('key'),
          },
        },
      },
    },
  };
  const result = compileFormDefinition({
    schema: input,
    collectionPolicies: [
      ...policies,
      {
        kind: 'child',
        parentCollectionPath: ['rows'],
        relativePath: ['controls'],
        itemIdentityProperty: 'key',
      },
    ],
    uiSchema: {
      fields: {
        rows: {
          item: {
            order: guarded(['controls', 'fields']),
            fields: {
              fields: { item: { order: guarded(['description', 'label']) } },
              controls: { item: { order: guarded(['label', 'description']) } },
            },
          },
        },
      },
    },
  });
  expect(result.success).toBe(true);
  if (!result.success) throw new Error('compile failed');
  const parent = result.definition.nodes[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent missing');
  expect(parent.item.children.map((node) => node.relativePath)).toEqual([
    ['controls'],
    ['fields'],
  ]);
  const fields = parent.item.children[1];
  if (!fields || fields.kind !== 'array') throw new Error('fields missing');
  expect(fields.item.children.map((node) => node.relativePath)).toEqual([
    ['description'],
    ['label'],
  ]);
  const label = fields.item.fields.find(
    (field) => field.relativePath[0] === 'label',
  );
  if (!label || label.kind !== 'string') throw new Error('label missing');
  expect(label.nullable).toBe(true);
  expect(label.choices?.map((choice) => choice.value)).toEqual(['', 'text']);
  expect(gets).toBe(0);
});

it('renders child manual children/fields and validator issues without executing array get traps', () => {
  gets = 0;
  const compiled = compileFormDefinition({
    schema,
    collectionPolicies: policies,
  });
  if (!compiled.success) throw new Error('compile failed');
  const parent = compiled.definition.nodes[0] as ArrayNodeDefinition;
  const child = parent.item.children[0];
  if (!child || child.kind !== 'array') throw new Error('child missing');
  const childField = child.item.children[0];
  if (!childField || childField.kind !== 'string')
    throw new Error('field missing');
  const clonedField = {
    ...childField,
    nullable: true,
    choices: guarded([{ value: 'text', label: 'Text' }]),
    relativePath: guarded([...childField.relativePath]),
  };
  const clonedChild = {
    ...child,
    relativePath: guarded([...child.relativePath]),
    item: {
      ...child.item,
      children: guarded([clonedField]),
      fields: guarded([clonedField]),
      presentation: guarded([
        { kind: 'form-node' as const, node: clonedField },
      ]),
    },
  };
  const clonedParent = {
    ...parent,
    item: {
      ...parent.item,
      children: guarded([clonedChild]),
      fields: guarded([...parent.item.fields]),
      presentation: guarded([
        { kind: 'form-node' as const, node: clonedChild },
      ]),
    },
  };
  const definition = {
    ...compiled.definition,
    nodes: [clonedParent],
    presentation: [{ kind: 'form-node' as const, node: clonedParent }],
  };
  const value = { rows: [{ id: 'p', fields: [{ key: 'c', label: 'bad' }] }] };
  const issues = guarded([
    {
      code: 'bad',
      path: guarded(['rows', 0, 'fields', 0, 'label']),
      parameters: {},
    },
  ]);
  const created = createControlledFormRuntime({
    formId: 'test',
    schema,
    definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: false, issues }) },
  });
  expect(created.success).toBe(true);
  if (!created.success) return;
  expect(
    created.runtime.getNodeSnapshot(['rows', 0, 'fields', 0, 'label']),
  ).toMatchObject({ valid: false });
  const collection = {
    kind: 'child-collection' as const,
    parentCollectionPath: ['rows'],
    parentItemId: 'p',
    relativePath: ['fields'],
  };
  const item = { kind: 'child-item' as const, collection, itemId: 'c' };
  const target = { kind: 'child-node' as const, item, relativePath: ['label'] };
  let pending: Parameters<typeof applyFormOperation>[2] | undefined;
  created.runtime.subscribeOperations((operation) => {
    pending = operation;
  });
  expect(
    created.runtime.requestSetChildItemValue(target, 'changed').success,
  ).toBe(true);
  expect(created.runtime.focusChild(target).success).toBe(true);
  const applied = applyFormOperation(definition, value, pending!);
  expect(applied.success).toBe(true);
  const confirmed = commitLineageScopeToBaseline(
    definition,
    value,
    applied.value,
    { id: 's', targets: [target] },
  );
  if (!confirmed.success)
    throw new Error(JSON.stringify(confirmed.diagnostics));
  expect(gets).toBe(0);
});

it('parses FormScope.paths through descriptors for a parent selecting a child', () => {
  gets = 0;
  const compiled = compileFormDefinition({
    schema,
    collectionPolicies: policies,
  });
  if (!compiled.success) throw new Error('compile failed');
  const value = { rows: [{ id: 'p', fields: [{ key: 'c', label: 'bad' }] }] };
  const created = createControlledFormRuntime({
    formId: 'test',
    schema,
    definition: compiled.definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator: {
      validate: () => ({
        valid: false,
        issues: [
          {
            code: 'bad',
            path: ['rows', 0, 'fields', 0, 'label'],
            parameters: {},
          },
        ],
      }),
    },
  });
  if (!created.success) throw new Error('runtime failed');
  const snapshot = created.runtime.getValidationSnapshot({
    id: 's',
    paths: guarded([{ collectionPath: ['rows'], itemId: 'p' }]),
  });
  expect(snapshot.issues).toHaveLength(1);
  expect(gets).toBe(0);
});

it('uses own descriptors for nested manual child object templates during runtime and baseline', () => {
  gets = 0;
  const nestedSchema = {
    ...schema,
    properties: {
      rows: {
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
                required: ['key'],
                properties: {
                  key: { type: 'string' },
                  details: {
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
  };
  const compiled = compileFormDefinition({
    schema: nestedSchema,
    collectionPolicies: policies,
  });
  if (!compiled.success) throw new Error('compile failed');
  const parent = compiled.definition.nodes[0] as ArrayNodeDefinition;
  const child = parent.item.children[0];
  if (!child || child.kind !== 'array') throw new Error('child');
  const object = child.item.children[0];
  if (!object || object.kind !== 'object') throw new Error('object');
  const field = object.children[0];
  if (!field || field.kind !== 'string') throw new Error('field');
  const fieldCopy = {
    ...field,
    relativePath: guarded([...field.relativePath]),
  };
  const objectCopy = {
    ...object,
    relativePath: guarded([...object.relativePath]),
    children: guarded([fieldCopy]),
    presentation: [{ kind: 'form-node' as const, node: fieldCopy }],
  };
  const childCopy = {
    ...child,
    relativePath: guarded([...child.relativePath]),
    item: {
      ...child.item,
      children: guarded([objectCopy]),
      fields: guarded([fieldCopy]),
      presentation: [{ kind: 'form-node' as const, node: objectCopy }],
    },
  };
  const parentCopy = {
    ...parent,
    item: {
      ...parent.item,
      children: guarded([childCopy]),
      fields: guarded([]),
      presentation: [{ kind: 'form-node' as const, node: childCopy }],
    },
  };
  const definition = {
    ...compiled.definition,
    nodes: [parentCopy],
    presentation: [{ kind: 'form-node' as const, node: parentCopy }],
  };
  const value = {
    rows: [{ id: 'p', fields: [{ key: 'c', details: { label: 'old' } }] }],
  };
  const created = createControlledFormRuntime({
    formId: 'test',
    schema: nestedSchema,
    definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(created.success).toBe(true);
  if (!created.success) return;
  const collection = {
    kind: 'child-collection' as const,
    parentCollectionPath: ['rows'],
    parentItemId: 'p',
    relativePath: ['fields'],
  };
  const target = {
    kind: 'child-node' as const,
    item: { kind: 'child-item' as const, collection, itemId: 'c' },
    relativePath: ['details', 'label'],
  };
  let pending: Parameters<typeof applyFormOperation>[2] | undefined;
  created.runtime.subscribeOperations((op) => {
    pending = op;
  });
  expect(created.runtime.requestSetChildItemValue(target, 'new').success).toBe(
    true,
  );
  const applied = applyFormOperation(definition, value, pending!);
  expect(applied.success).toBe(true);
  expect(
    commitLineageScopeToBaseline(definition, value, applied.value, {
      id: 's',
      targets: [target, collection],
    }).success,
  ).toBe(true);
  expect(gets).toBe(0);
});

it('accepts raw wizard arrays guarded against gets with a child collection', () => {
  gets = 0;
  const input = {
    ...schema,
    properties: { ...schema.properties, other: { type: 'string' } },
  };
  const result = compileFormDefinition({
    schema: input,
    collectionPolicies: policies,
    uiSchema: {
      presentation: guarded([
        {
          kind: 'wizard',
          id: 'w',
          label: 'Wizard',
          steps: guarded([
            {
              kind: 'wizard-step',
              id: 'one',
              label: 'One',
              children: guarded([
                {
                  kind: 'section',
                  id: 'group',
                  label: 'Group',
                  children: guarded(['rows']),
                },
              ]),
            },
            {
              kind: 'wizard-step',
              id: 'two',
              label: 'Two',
              children: guarded(['other']),
            },
          ]),
        },
      ]),
    },
  });
  expect(result.success).toBe(true);
  expect(gets).toBe(0);
});

it('accepts manual wizard arrays and parent paths guarded against gets with a child collection', () => {
  gets = 0;
  const input = {
    ...schema,
    properties: { ...schema.properties, other: { type: 'string' } },
  };
  const compiled = compileFormDefinition({
    schema: input,
    collectionPolicies: policies,
    uiSchema: {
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
              children: ['rows'],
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
    },
  });
  if (!compiled.success) throw new Error('compile failed');
  const parent = compiled.definition.nodes[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent');
  const parentCopy = { ...parent, path: guarded([...parent.path]) };
  const other = compiled.definition.nodes[1]!;
  const wizard = compiled.definition.presentation[0];
  if (!wizard || wizard.kind !== 'wizard') throw new Error('wizard');
  const scope = (s: typeof wizard.completionScope) => ({
    ...s,
    paths: guarded(
      s.paths.map((path) => {
        if (!Array.isArray(path)) throw new Error('wizard path expected');
        return guarded([...(path as readonly string[])]);
      }),
    ),
  });
  const steps = wizard.steps.map((step) => ({
    ...step,
    children: guarded(
      step.children.map((entry) =>
        entry.kind === 'form-node' && entry.node === parent
          ? { ...entry, node: parentCopy }
          : entry,
      ),
    ),
    scope: scope(step.scope),
  }));
  const definition = {
    ...compiled.definition,
    nodes: guarded([parentCopy, other]),
    fields: guarded([...compiled.definition.fields]),
    presentation: guarded([
      {
        ...wizard,
        steps: guarded(steps),
        completionScope: scope(wizard.completionScope),
      },
    ]),
  };
  const value = {
    rows: [{ id: 'p', fields: [{ key: 'c', label: 'ok' }] }],
    other: '',
  };
  const created = createControlledFormRuntime({
    formId: 'wizard',
    schema: input,
    definition,
    value,
    baselineValue: value,
    locale: 'en',
    wizardState: { selectedStepId: 'one' },
    validator: {
      validate: () => ({
        valid: false,
        issues: [
          {
            code: 'bad',
            path: ['rows', 0, 'fields', 0, 'label'],
            parameters: {},
          },
        ],
      }),
    },
  });
  expect(created.success).toBe(true);
  if (created.success) {
    expect(created.runtime.getSnapshot().wizard).toBeDefined();
    created.runtime.requestWizardNext();
    expect(
      created.runtime.getSnapshot().wizard?.steps[0]?.validation.state,
    ).toBe('invalid');
  }
  expect(gets).toBe(0);
});

it('traverses guarded manual ancestor object children enclosing a child collection', () => {
  gets = 0;
  const input = {
    ...schema,
    properties: {
      wrapper: { type: 'object', properties: { rows: schema.properties.rows } },
    },
  };
  const scopedPolicies = [
    { path: ['wrapper', 'rows'], itemIdentityProperty: 'id' },
    {
      kind: 'child' as const,
      parentCollectionPath: ['wrapper', 'rows'],
      relativePath: ['fields'],
      itemIdentityProperty: 'key',
    },
  ];
  const compiled = compileFormDefinition({
    schema: input,
    collectionPolicies: scopedPolicies,
  });
  if (!compiled.success) throw new Error('compile failed');
  const object = compiled.definition.nodes[0];
  if (!object || object.kind !== 'object') throw new Error('object missing');
  const parent = object.children[0];
  if (!parent || parent.kind !== 'array') throw new Error('parent missing');
  const parentCopy = { ...parent, path: guarded([...parent.path]) };
  const objectCopy = {
    ...object,
    children: guarded([parentCopy]),
    presentation: [{ kind: 'form-node' as const, node: parentCopy }],
  };
  const definition = {
    ...compiled.definition,
    nodes: guarded([objectCopy]),
    fields: guarded([...compiled.definition.fields]),
    presentation: [{ kind: 'form-node' as const, node: objectCopy }],
  };
  const value = {
    wrapper: { rows: [{ id: 'p', fields: [{ key: 'c', label: 'ok' }] }] },
  };
  const created = createControlledFormRuntime({
    formId: 'ancestor',
    schema: input,
    definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  expect(created.success).toBe(true);
  if (created.success) {
    expect(created.runtime.getSnapshot().nodes).toHaveLength(1);
    expect(
      created.runtime.getValidationSnapshot({ id: 's', paths: [['wrapper']] })
        .valid,
    ).toBe(true);
    const collection = {
      kind: 'child-collection' as const,
      parentCollectionPath: ['wrapper', 'rows'],
      parentItemId: 'p',
      relativePath: ['fields'],
    };
    const target = {
      kind: 'child-node' as const,
      item: { kind: 'child-item' as const, collection, itemId: 'c' },
      relativePath: ['label'],
    };
    expect(created.runtime.focusChild(target).success).toBe(true);
    const baselineResult = commitLineageScopeToBaseline(
      definition,
      value,
      value,
      { id: 's', targets: [target] },
    );
    if (!baselineResult.success)
      throw new Error(JSON.stringify(baselineResult.diagnostics));
  }
  expect(gets).toBe(0);
});
