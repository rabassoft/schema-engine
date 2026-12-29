import { describe, expect, it } from 'vitest';
import {
  compileFormDefinition,
  type ArrayNodeDefinition,
} from '../src/index.js';
import { validateCollectionFormDefinition } from '../src/internal/nested-definition.js';

const DIALECT = 'https://json-schema.org/draft/2020-12/schema';

function collectionSchema() {
  return {
    $schema: DIALECT,
    type: 'object',
    properties: {
      rows: {
        type: 'array',
        title: 'Rows',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string', minLength: 1 },
            details: {
              type: 'object',
              properties: { active: { type: 'boolean' } },
              required: ['active'],
            },
          },
          required: ['id', 'name'],
        },
      },
    },
  };
}

function policy(path: readonly string[] = ['rows']) {
  return [{ path, itemIdentityProperty: 'id' }];
}

describe('M10 collection compiler', () => {
  it('builds an immutable array definition and ordered item template without projecting identity globally', () => {
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: collectionSchema(),
      collectionPolicies: policy(),
      uiSchema: {
        fields: {
          rows: {
            label: 'People',
            item: {
              order: ['details', 'name'],
              fields: {
                name: { label: 'Full name' },
                details: {
                  label: 'Flags',
                  fields: { active: { label: 'Enabled' } },
                },
              },
            },
          },
        },
      },
    });

    expect(result.success).toBe(true);
    if (!result.success) return;
    const collection = result.definition.nodes[0] as ArrayNodeDefinition;
    expect(collection).toMatchObject({
      kind: 'array',
      key: '["rows"]',
      path: ['rows'],
      label: 'People',
      identity: { property: 'id' },
      item: {
        kind: 'item-template',
        children: [
          {
            kind: 'object',
            relativePath: ['details'],
            label: 'Flags',
            children: [
              {
                kind: 'boolean',
                nullable: false,
                relativePath: ['details', 'active'],
                label: 'Enabled',
              },
            ],
          },
          {
            kind: 'string',
            nullable: false,
            relativePath: ['name'],
            label: 'Full name',
          },
        ],
        fields: [
          { relativePath: ['details', 'active'] },
          { relativePath: ['name'] },
        ],
      },
    });
    expect(collection.item.children.some(({ name }) => name === 'id')).toBe(
      false,
    );
    expect(result.definition.fields).toEqual([]);
    expect(validateCollectionFormDefinition(result.definition)).toEqual({
      success: true,
    });
    expect(Object.isFrozen(collection.item.fields)).toBe(true);
  });

  it('reports missing, unused, and incompatible policies with exact envelopes', () => {
    const missing = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: collectionSchema(),
    });
    expect(missing.success).toBe(false);
    expect(missing.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'MISSING_COLLECTION_POLICY',
        dataPath: ['rows'],
        parameters: { arrayPath: ['rows'] },
      }),
    );

    const unused = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: collectionSchema(),
      collectionPolicies: policy(['other']),
    });
    expect(unused.diagnostics.map(({ code }) => code)).toEqual([
      'MISSING_COLLECTION_POLICY',
      'UNUSED_COLLECTION_POLICY',
    ]);

    const schema = collectionSchema();
    schema.properties.rows.items.required = ['name'];
    const incompatible = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: policy(),
    });
    expect(incompatible.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'INVALID_COLLECTION_POLICY',
        dataPath: ['rows'],
        parameters: {
          reason: 'identity-property-not-required',
          policyIndex: 0,
          member: 'itemIdentityProperty',
          expected: 'required item property',
        },
      }),
    );
  });

  it('rejects hostile policy containers without invoking accessors', () => {
    let executed = false;
    const entry = Object.create(null) as Record<string, unknown>;
    Object.defineProperty(entry, 'path', {
      enumerable: true,
      get() {
        executed = true;
        return ['rows'];
      },
    });
    Object.defineProperty(entry, 'itemIdentityProperty', {
      enumerable: true,
      value: 'id',
    });
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: collectionSchema(),
      collectionPolicies: [entry as never],
    });
    expect(executed).toBe(false);
    expect(result.diagnostics[0]).toMatchObject({
      code: 'INVALID_COLLECTION_POLICY',
      parameters: {
        reason: 'member-accessor',
        policyIndex: 0,
        member: 'path',
        expected: 'non-empty string-only path',
      },
    });
  });

  it('uses array paths plus templatePath and stops nested arrays before items traversal', () => {
    const schema = collectionSchema();
    let executed = false;
    schema.properties.rows.items.properties.details = {
      type: 'array',
      get items() {
        executed = true;
        return schema.properties.rows;
      },
    } as never;
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: policy(),
    });
    expect(executed).toBe(false);
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'UNSUPPORTED_FIELD_TYPE',
        dataPath: ['rows'],
        documentPath: [
          'properties',
          'rows',
          'items',
          'properties',
          'details',
          'type',
        ],
        parameters: {
          field: 'details',
          reason: 'nested-array-not-supported',
          templatePath: ['details'],
        },
      }),
    );
  });

  it('does not call a matched policy unused when the target array has invalid items', () => {
    const schema = collectionSchema();
    schema.properties.rows.items = null as never;
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: policy(),
    });
    expect(result.diagnostics.map(({ code }) => code)).toEqual([
      'INVALID_SCHEMA_KEYWORD_VALUE',
    ]);
  });

  it('classifies direct string items as the atomic M31 family before item members', () => {
    const schema = collectionSchema();
    schema.properties.rows.items = {
      title: 'Not allowed',
      type: 'string',
      enum: ['a'],
      properties: null,
    } as never;
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: policy(),
    });
    expect(result.diagnostics.slice(0, 3)).toMatchObject([
      {
        code: 'INVALID_SCHEMA_KEYWORD_VALUE',
        documentPath: ['properties', 'rows', 'uniqueItems'],
      },
      {
        code: 'INCOMPATIBLE_SCHEMA_KEYWORD',
        documentPath: ['properties', 'rows', 'items', 'title'],
        parameters: { fieldType: 'string-enum-array-item' },
      },
      {
        code: 'INCOMPATIBLE_SCHEMA_KEYWORD',
        documentPath: ['properties', 'rows', 'items', 'properties'],
        parameters: { fieldType: 'string-enum-array-item' },
      },
    ]);
  });

  it('classifies items on non-array nodes as incompatible', () => {
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: {
        $schema: DIALECT,
        type: 'object',
        properties: {
          value: { type: 'string', items: {} },
          group: { type: 'object', properties: {}, items: {} },
        },
      },
    });
    expect(
      result.diagnostics.map(({ code, parameters }) => ({ code, parameters })),
    ).toEqual([
      {
        code: 'INCOMPATIBLE_SCHEMA_KEYWORD',
        parameters: { keyword: 'items', fieldType: 'string' },
      },
      {
        code: 'INCOMPATIBLE_SCHEMA_KEYWORD',
        parameters: { keyword: 'items', fieldType: 'object' },
      },
    ]);
  });

  it('compiles independent arrays at root and below an ordinary object', () => {
    const item = collectionSchema().properties.rows.items;
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: {
        $schema: DIALECT,
        type: 'object',
        properties: {
          rootRows: { type: 'array', items: item },
          group: {
            type: 'object',
            properties: { nestedRows: { type: 'array', items: item } },
          },
        },
      },
      collectionPolicies: [
        { path: ['rootRows'], itemIdentityProperty: 'id' },
        { path: ['group', 'nestedRows'], itemIdentityProperty: 'id' },
      ],
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.definition.nodes).toMatchObject([
      { kind: 'array', path: ['rootRows'] },
      {
        kind: 'object',
        children: [{ kind: 'array', path: ['group', 'nestedRows'] }],
      },
    ]);
  });

  it('compiles a deep finite item template without recursive traversal', () => {
    const depth = 1_200;
    let child: Record<string, unknown> = { type: 'string' };
    for (let index = depth - 1; index >= 0; index -= 1) {
      child = {
        type: 'object',
        properties: { [`level-${index}`]: child },
      };
    }
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: {
        $schema: DIALECT,
        type: 'object',
        properties: {
          rows: {
            type: 'array',
            items: {
              type: 'object',
              properties: { id: { type: 'string' }, root: child },
              required: ['id'],
            },
          },
        },
      },
      collectionPolicies: policy(),
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    const collection = result.definition.nodes[0] as ArrayNodeDefinition;
    expect(collection.item.fields[0]?.relativePath).toHaveLength(depth + 1);
  });

  it('rejects identity UI entries and preserves template diagnostic paths', () => {
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: collectionSchema(),
      collectionPolicies: policy(),
      uiSchema: {
        fields: {
          rows: {
            item: {
              fields: {
                id: { label: 'Editable ID' },
                name: { options: { decimalPlaces: 2 } },
              },
            },
          },
        },
      },
    });
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'INCOMPATIBLE_UI_OPTION',
        dataPath: ['rows'],
        documentPath: ['fields', 'rows', 'item', 'fields', 'id'],
        parameters: {
          field: 'id',
          fieldType: 'string',
          option: 'identity',
          reason: 'identity-property',
          templatePath: ['id'],
        },
      }),
    );
    const optionDiagnostic = result.diagnostics.find(
      ({ code, parameters }) =>
        code === 'INCOMPATIBLE_UI_OPTION' &&
        parameters.option === 'decimalPlaces',
    );
    expect(optionDiagnostic).toMatchObject({
      dataPath: ['rows'],
      parameters: { templatePath: ['name'] },
    });
  });

  it('detects a cycle from an array UI node into its item without recursing', () => {
    const arrayUi: Record<string, unknown> = {};
    arrayUi.item = arrayUi;
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: collectionSchema(),
      collectionPolicies: policy(),
      uiSchema: { fields: { rows: arrayUi } },
    });
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'CYCLIC_UI_SCHEMA_OBJECT',
        dataPath: ['rows'],
        documentPath: ['fields', 'rows', 'item'],
        parameters: { firstDocumentPath: ['fields', 'rows'] },
      }),
    );
  });
});

describe('two-level identified collection compiler', () => {
  it('compiles a child collection with separate immutable item projections', () => {
    const schema = {
      $schema: DIALECT,
      type: 'object',
      properties: {
        sections: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              content: {
                type: 'object',
                properties: {
                  fields: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        key: { type: 'string' },
                        label: { type: 'string' },
                      },
                      required: ['key'],
                    },
                  },
                },
              },
            },
            required: ['id'],
          },
        },
      },
    };
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      uiSchema: {
        fields: {
          sections: {
            item: {
              fields: {
                content: {
                  fields: {
                    fields: {
                      label: 'Fields',
                      item: { fields: { label: { label: 'Field label' } } },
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
          relativePath: ['content', 'fields'],
          itemIdentityProperty: 'key',
        },
      ] as never,
    });
    expect(result.success, JSON.stringify(result.diagnostics)).toBe(true);
    if (!result.success) return;
    const section = result.definition.nodes[0] as ArrayNodeDefinition;
    expect(section.item.fields.map((field) => field.relativePath)).toEqual([
      ['title'],
    ]);
    const content = section.item.children.find(
      (node) => node.name === 'content',
    );
    expect(content?.kind).toBe('object');
    if (content?.kind !== 'object') return;
    const fields = content.children[0] as unknown as {
      kind: string;
      key: string;
      label: string;
      identity: { property: string };
      item: {
        fields: readonly {
          key: string;
          label: string;
          relativePath: readonly string[];
        }[];
      };
    };
    expect(fields.kind).toBe('array');
    expect(fields.label).toBe('Fields');
    expect(fields.item.fields[0]?.label).toBe('Field label');
    expect(fields.key).toBe(
      JSON.stringify(['template', ['sections'], ['content', 'fields']]),
    );
    expect(fields.identity.property).toBe('key');
    expect(fields.item.fields).toHaveLength(1);
    expect(fields.item.fields[0]).toMatchObject({
      key: JSON.stringify([
        'child-template',
        ['sections'],
        ['content', 'fields'],
        ['label'],
      ]),
      relativePath: ['label'],
    });
    expect(Object.isFrozen(fields.item.fields)).toBe(true);
    expect(validateCollectionFormDefinition(result.definition)).toEqual({
      success: true,
    });
  });
});

describe('child collection policy boundaries', () => {
  const childPolicy = {
    kind: 'child',
    parentCollectionPath: ['rows'],
    relativePath: ['details', 'children'],
    itemIdentityProperty: 'key',
  } as const;
  function input() {
    const schema = collectionSchema();
    schema.properties.rows.items.properties.details = {
      type: 'object',
      properties: {
        children: {
          type: 'array',
          items: {
            type: 'object',
            properties: { key: { type: 'string' }, label: { type: 'string' } },
            required: ['key'],
          },
        },
      },
    } as never;
    return schema;
  }
  it('reports a missing child policy with its separate template address', () => {
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: input(),
      collectionPolicies: policy(),
    });
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'MISSING_COLLECTION_POLICY',
        parameters: {
          parentCollectionPath: ['rows'],
          relativePath: ['details', 'children'],
          templatePath: ['details', 'children'],
        },
      }),
    );
  });
  it('rejects duplicate child policies and leaves legacy policies with extra kind as M10', () => {
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: input(),
      collectionPolicies: [
        { path: ['rows'], itemIdentityProperty: 'id', kind: 'child' },
        childPolicy,
        childPolicy,
      ] as never,
    });
    expect(result.diagnostics[0]).toMatchObject({
      code: 'INVALID_COLLECTION_POLICY',
      parameters: {
        reason: 'duplicate-array-path',
        firstPolicyIndex: 1,
        policyIndex: 2,
      },
    });
  });
  it('rejects a child item third collection without inspecting its items', () => {
    const schema = input();
    const child = (
      schema.properties.rows.items.properties.details as unknown as {
        properties: {
          children: {
            items: { properties: Record<string, unknown>; required: string[] };
          };
        };
      }
    ).properties.children;
    let executed = false;
    child.items.properties.third = {
      type: 'array',
      get items() {
        executed = true;
        return {};
      },
    };
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: [...policy(), childPolicy] as never,
    });
    expect(executed).toBe(false);
    expect(
      result.diagnostics.find(({ code }) => code === 'UNSUPPORTED_FIELD_TYPE')
        ?.parameters,
    ).toMatchObject({
      reason: 'nested-array-not-supported',
      templatePath: ['details', 'children'],
      childTemplatePath: ['third'],
    });
  });
  it('diagnoses a child items accessor without invoking it or marking its policy unused', () => {
    const schema = input();
    const child = (
      schema.properties.rows.items.properties.details as unknown as {
        properties: {
          children: {
            items: { properties: Record<string, unknown>; required: string[] };
          };
        };
      }
    ).properties.children;
    let called = false;
    Object.defineProperty(child, 'items', {
      enumerable: true,
      get() {
        called = true;
        return {};
      },
    });
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: [...policy(), childPolicy] as never,
    });
    expect(called).toBe(false);
    expect(result.diagnostics.map(({ code }) => code)).toContain(
      'INVALID_SCHEMA_KEYWORD_VALUE',
    );
    expect(result.diagnostics.map(({ code }) => code)).not.toContain(
      'UNUSED_COLLECTION_POLICY',
    );
  });
  it('never coerces a hostile child item type while classifying it', () => {
    const schema = input();
    const child = (
      schema.properties.rows.items.properties.details as unknown as {
        properties: { children: { items: { type: unknown } } };
      }
    ).properties.children;
    let called = false;
    child.items.type = {
      toString() {
        called = true;
        throw new Error('must not coerce');
      },
    };
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: [...policy(), childPolicy] as never,
    });
    expect(called).toBe(false);
    expect(result.success).toBe(false);
  });
  it('rejects a child identity not required', () => {
    const schema = input();
    (
      schema.properties.rows.items.properties.details as unknown as {
        properties: {
          children: {
            items: { properties: Record<string, unknown>; required: string[] };
          };
        };
      }
    ).properties.children.items.required = [];
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema,
      collectionPolicies: [...policy(), childPolicy] as never,
    });
    expect(
      result.diagnostics.find(
        ({ code }) => code === 'INVALID_COLLECTION_POLICY',
      )?.parameters,
    ).toMatchObject({
      reason: 'identity-property-not-required',
      templatePath: ['details', 'children'],
    });
  });
});

describe('child manual definition validation', () => {
  it('reports the child location for an inconsistent leaf projection', () => {
    const result = compileFormDefinition({
      schemaPolicy: 'strict',
      schema: {
        $schema: DIALECT,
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
                      key: { type: 'string' },
                      label: { type: 'string' },
                    },
                    required: ['key'],
                  },
                },
              },
              required: ['id'],
            },
          },
        },
      },
      collectionPolicies: [
        { path: ['rows'], itemIdentityProperty: 'id' },
        {
          kind: 'child',
          parentCollectionPath: ['rows'],
          relativePath: ['fields'],
          itemIdentityProperty: 'key',
        },
      ] as never,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    const parent = result.definition.nodes[0] as ArrayNodeDefinition;
    const child = parent.item.children[0];
    if (child?.kind !== 'array') throw new Error('Expected child array');
    const malformed = {
      ...result.definition,
      nodes: [
        {
          ...parent,
          item: {
            ...parent.item,
            children: [{ ...child, item: { ...child.item, fields: [] } }],
          },
        },
      ],
    };
    expect(validateCollectionFormDefinition(malformed)).toMatchObject({
      success: false,
      defect: {
        reason: 'inconsistent-template-leaf-projection',
        path: ['rows'],
        relativePath: ['fields'],
        templateIndexPath: [0],
        childTemplateIndexPath: [0],
      },
    });
    const childWithoutPresentation = {
      ...child,
      item: { ...child.item, presentation: [] },
    };
    const parentWithoutPresentation = {
      ...parent,
      item: {
        ...parent.item,
        children: [childWithoutPresentation],
        presentation: [
          { kind: 'form-node' as const, node: childWithoutPresentation },
        ],
      },
    };
    const missingPresentation = {
      ...result.definition,
      nodes: [parentWithoutPresentation],
      presentation: [
        { kind: 'form-node' as const, node: parentWithoutPresentation },
      ],
    };
    expect(validateCollectionFormDefinition(missingPresentation)).toMatchObject(
      {
        success: false,
        defect: { reason: 'missing-presented-node' },
      },
    );
    const third = {
      ...child,
      relativePath: ['third'],
      name: 'third',
      key: JSON.stringify(['child-template', ['rows'], ['fields'], ['third']]),
    };
    const childWithThird = {
      ...child,
      item: {
        ...child.item,
        children: [third],
        fields: [],
        presentation: [{ kind: 'form-node' as const, node: third }],
      },
    };
    const parentWithThird = {
      ...parent,
      item: {
        ...parent.item,
        children: [childWithThird],
        presentation: [{ kind: 'form-node' as const, node: childWithThird }],
      },
    };
    expect(
      validateCollectionFormDefinition({
        ...result.definition,
        nodes: [parentWithThird],
        presentation: [{ kind: 'form-node' as const, node: parentWithThird }],
      }),
    ).toMatchObject({
      success: false,
      defect: {
        reason: 'nested-array-template',
        templateIndexPath: [0],
        childTemplateIndexPath: [0],
        relativePath: ['fields'],
        childRelativePath: ['third'],
      },
    });
  });
});
