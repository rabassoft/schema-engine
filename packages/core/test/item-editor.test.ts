import { it, expect } from 'vitest';
import {
  compileFormDefinition,
  createControlledFormRuntime,
  type ItemUiSchema,
} from '../src/index.js';

const text = { type: 'string' };
const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    title: text,
    columns: {
      type: 'array',
      items: {
        type: 'object',
        required: ['field'],
        properties: {
          field: text,
          frozen: { type: 'boolean' },
          position: text,
          display: text,
          config: {
            type: 'object',
            properties: { decimals: { type: 'number' }, currency: text },
          },
          size: {
            anyOf: [
              { type: 'number' },
              { type: 'string', enum: ['auto', 'grow'] },
            ],
          },
          colors: {
            type: 'object',
            additionalProperties: { type: 'string', enum: ['red', 'green'] },
          },
        },
      },
    },
  },
};
const compile = (item: ItemUiSchema) =>
  compileFormDefinition({
    schemaPolicy: 'strict',
    schema,
    structuredValues: true,
    collectionPolicies: [{ path: ['columns'], itemIdentityProperty: 'field' }],
    uiSchema: {
      presentation: ['columns'],
      unlisted: 'omit',
      fields: { columns: { item } },
    },
  });
const item: ItemUiSchema = {
  unlisted: 'omit',
  presentation: ['position', 'config'],
  fields: {
    position: {
      visibleWhen: { scope: 'item', path: ['frozen'], equals: true },
    },
    config: {
      unlisted: 'omit',
      presentation: ['decimals'],
      fields: {
        decimals: {
          visibleWhen: { scope: 'item', path: ['display'], equals: 'number' },
        },
      },
    },
    size: { enumLabels: { grow: 'Crece' } },
    colors: { enumLabels: { green: 'Verde' } },
  },
};
it('keeps omitted sources and validation active, resolves nested targets by item and rejects hidden writes', () => {
  const built = compile(item);
  expect(built.diagnostics).toEqual([]);
  if (!built.success) throw Error();
  const rows = built.definition.nodes[1]!;
  if (rows.kind !== 'array') throw Error();
  expect(rows.item.fields.find((f) => f.name === 'size')).toMatchObject({
    choices: [
      { value: 'auto', label: 'auto' },
      { value: 'grow', label: 'Crece' },
    ],
  });
  expect(rows.item.fields.find((f) => f.name === 'colors')).toMatchObject({
    choices: [
      { value: 'red', label: 'red' },
      { value: 'green', label: 'Verde' },
    ],
  });
  const a = {
    field: 'a',
    display: 'number',
    frozen: true,
    position: 'left',
    config: { decimals: 2, currency: 'EUR' },
  };
  const b = {
    field: 'b',
    display: 'text',
    frozen: false,
    position: 'right',
    config: { decimals: 4, currency: 'USD' },
  };
  const value = { columns: [a, b], title: '' };
  const made = createControlledFormRuntime({
    schema,
    definition: built.definition,
    value,
    baselineValue: value,
    formId: 'test',
    locale: 'en',
    validator: {
      validate: (_, doc) => {
        expect(doc).toHaveProperty('title', '');
        return {
          valid: false,
          issues: [
            {
              code: 'required',
              path: ['title'],
              parameters: {},
              fallbackMessage: 'Title required',
            },
          ],
        };
      },
    },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  const { runtime } = made;
  const address = (itemId: string, ...relativePath: string[]) => ({
    collectionPath: ['columns'],
    itemId,
    relativePath,
  });
  const pos = address('a', 'position');
  expect(runtime.getSnapshot().valid).toBe(false);
  expect(runtime.getCollectionNodeSnapshot(pos)).toMatchObject({
    visible: true,
  });
  expect(runtime.focus(pos).success).toBe(true);
  expect(
    runtime.getCollectionNodeSnapshot(address('b', 'config', 'decimals')),
  ).toMatchObject({ visible: false });
  expect(
    runtime.getCollectionNodeSnapshot(address('a', 'config', 'decimals')),
  ).toMatchObject({ visible: true });
  expect(
    runtime.updateExternalState({
      value: { ...value, columns: [b, { ...a, frozen: false }] },
    }).success,
  ).toBe(true);
  expect(runtime.getCollectionNodeSnapshot(pos)).toMatchObject({
    visible: false,
    focused: false,
    presence: { value: 'left' },
  });
  expect(runtime.requestSetItemValue(pos, 'right').success).toBe(false);
  expect(runtime.requestRemoveItemValue(pos).success).toBe(false);
  expect(runtime.getSnapshot().value.columns[1]?.config).toEqual(a.config);
  runtime.dispose();
});
it('keeps presentation strict in strict mode and rejects duplicate entries and invalid condition sources', () => {
  expect(
    compile({ presentation: ['position'] }).diagnostics[0]?.parameters,
  ).toMatchObject({ reason: 'missing-node' });
  expect(
    compile({ ...item, presentation: ['position', 'position'] }).diagnostics[0]
      ?.code,
  ).toBe('INVALID_UI_PRESENTATION');
  for (const path of [['title'], ['field'], ['size'], ['missing']]) {
    expect(
      compile({
        fields: {
          position: { visibleWhen: { scope: 'item', path, equals: 'v' } },
        },
      }).success,
    ).toBe(false);
  }
  expect(
    compile({
      fields: {
        position: {
          visibleWhen: { scope: 'item', path: ['frozen'], equals: 'yes' },
        },
      },
    }).success,
  ).toBe(false);
});
