// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import {
  createSelectionRuntime,
  getChangedFields,
  getFieldChange,
  requestFieldRestore,
} from '../src/selection-entry.js';
import { it, expect } from 'vitest';
import {
  compileFormDefinition,
  applyFormOperation,
  createControlledFormRuntime,
  createItemSession,
  type FormOperation,
} from '../src/index.js';
import { createDefinitionView } from '../src/internal/definition-view.js';
import { executionDefinition } from '../src/internal/capture-definition.js';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    title: { type: 'string' },
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          format: {
            type: 'object',
            properties: { places: { type: 'number' } },
          },
        },
      },
    },
  },
};
const collection = ['rows'];
function compile() {
  const result = compileFormDefinition({
    schema,
    collectionPolicies: [{ path: collection, itemIdentityProperty: 'id' }],
  });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  return result.definition;
}
const definition = compile();
const a = { id: 'a', name: 'A' },
  b = { id: 'b', name: 'B' };
const value = { rows: [a, b] };
const selection = { definition, value, collection, itemId: 'b' };
const target = {
  collectionPath: collection,
  itemId: 'b',
  relativePath: ['name'],
};
const op = {
  type: 'set-item-value',
  target,
  identityProperty: 'id',
  value: 'C',
  expected: { kind: 'value', value: 'B' },
  metadata: { id: 1, formId: 'editor' },
  source: 'user',
} as const;

it('shares only trusted compiler views and execution copies', () => {
  const view = createDefinitionView(definition);
  expect(createDefinitionView(definition)).toBe(view);
  expect(executionDefinition(view.definition)).toBe(
    executionDefinition(view.definition),
  );
  expect(createDefinitionView(compile())).not.toBe(view);
  for (const freeze of [false, true]) {
    const manual = structuredClone(definition);
    if (freeze) Object.freeze(manual);
    expect(createDefinitionView(manual)).not.toBe(createDefinitionView(manual));
    expect(applyFormOperation(manual, value, op).success).toBe(true);
    (manual.nodes as unknown[]).length = 0;
    expect(applyFormOperation(manual, value, op).success).toBe(false);
  }
});
it('keeps strict expectations and independent root indexes after warmup', () => {
  const root = {
    type: 'set-value',
    path: ['title'],
    metadata: op.metadata,
    source: 'user',
    expected: { kind: 'missing' },
    value: 'hello',
  } as const;
  for (const d of [definition, compile()]) {
    expect(applyFormOperation(d, {}, root).success).toBe(true);
    expect(
      applyFormOperation(d, { title: 'other' }, root).diagnostics[0]?.code,
    ).toBe('STALE_OPERATION');
    const clone = structuredClone(d);
    expect(applyFormOperation(clone, {}, root).success).toBe(true);
    (clone.fields as unknown[]).length = 0;
    expect(applyFormOperation(clone, {}, root).success).toBe(false);
  }
});
it('projects only the current identity with its baseline and absolute errors', () => {
  const session = createItemSession<typeof value>();
  const state = session.project({
    ...selection,
    issuePaths: 'document',
    baselineValue: { rows: [{ ...b, name: 'before' }, a] },
    issues: [
      { code: 'other', path: ['rows', 0, 'name'] },
      { code: 'bad', path: ['rows', 1, 'name'], message: 'Bad' },
    ],
  })!;
  expect(state.value).toEqual({ rows: [b] });
  const made = createControlledFormRuntime({
    ...state,
    schema,
    locale: 'es',
    formId: 'editor',
    validationVisibility: 'all',
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  const runtime = made.runtime;
  expect(runtime.getItemSnapshot(target)?.fields[0]).toMatchObject({
    dirty: true,
    showIssues: true,
    issues: [
      { code: 'bad', path: ['rows', 0, 'name'], fallbackMessage: 'Bad' },
    ],
  });
  const items: object[] = [];
  runtime.subscribeOperations((operation: FormOperation) => {
    const result = session.apply(
      operation,
      (projection) =>
        runtime.updateExternalState({ value: projection }).success,
    );
    if (result.success) items.push(result.item);
  });
  runtime.requestSetItemValue(target, 'C');
  runtime.requestSetItemValue(
    { ...target, relativePath: ['format', 'places'] },
    2,
  );
  runtime.requestSetItemValue(target, 'CD');
  runtime.requestRemoveItemValue(target);
  expect(items).toEqual([
    { id: 'b', name: 'C' },
    { id: 'b', name: 'C', format: { places: 2 } },
    { id: 'b', name: 'CD', format: { places: 2 } },
    { id: 'b', format: { places: 2 } },
  ]);
  expect(value.rows[1]).toEqual(b);
  runtime.dispose();
});
it('protects against stale or foreign proposals and invalidates a deleted or duplicate selection', () => {
  const session = createItemSession<typeof value>();
  session.project(selection);
  session.project({ ...selection, value: { rows: [b, a] } });
  expect(session.apply(op, () => false).success).toBe(false);
  const result = session.apply(op);
  if (!result.success) throw Error('application failed');
  expect(result.value.rows[1]).toBe(a);
  expect(result.item).toEqual({ ...b, name: 'C' });
  expect(session.apply(op)).toMatchObject({
    success: false,
    diagnostics: [{ code: 'STALE_OPERATION' }],
  });
  session.project({ ...selection, itemId: 'a' });
  expect(session.apply(op).success).toBe(false);
  for (const rows of [[a], [b, b]]) {
    expect(session.project({ ...selection, value: { rows } })).toBeUndefined();
    expect(session.apply(op).success).toBe(false);
  }
});

it('reuses unchanged branches but re-evaluates position, interaction, issues and baseline', () => {
  const made = createControlledFormRuntime({
    definition,
    schema,
    value,
    baselineValue: value,
    formId: 'full',
    locale: 'en',
    validator: {
      validate: (_schema, doc) => {
        const bad = (doc as typeof value).rows[0]?.name === 'check';
        return {
          valid: !bad,
          issues: bad
            ? [{ code: 'cross-row', path: ['rows', 1, 'name'], parameters: {} }]
            : [],
        };
      },
    },
  });
  if (!made.success) throw Error('runtime creation failed');
  const runtime = made.runtime;
  const second = () => runtime.getItemSnapshot(target)!;
  const prior = second();
  runtime.updateExternalState({ value: { rows: [{ ...a, name: 'ok' }, b] } });
  expect(second()).toBe(prior);
  runtime.focus(target);
  expect(second().focused).toBe(true);
  runtime.blur(target);
  expect(second().touched).toBe(true);
  runtime.resetTouched();
  expect(second().touched).toBe(false);
  runtime.updateExternalState({
    value: { rows: [{ ...a, name: 'check' }, b] },
  });
  expect(second().valid).toBe(false);
  runtime.updateExternalState({ value });
  expect(second().valid).toBe(true);
  runtime.updateExternalState({
    baselineValue: { rows: [a, { ...b, name: 'replacement' }] },
  });
  expect(second().dirty).toBe(true);
  runtime.updateExternalState({ value: { rows: [b, a] } });
  expect(second().fields[0]?.path).toEqual(['rows', 0, 'name']);
  runtime.dispose();
});
it('does not read foreign target accessors or accept writes for a different collection', () => {
  const session = createItemSession<typeof value>();
  session.project(selection);
  expect(
    session.apply({
      ...op,
      target: { ...target, collectionPath: ['elsewhere'] },
    }).success,
  ).toBe(false);
  expect(
    session.apply({
      ...op,
      get target(): typeof target {
        throw Error('unexpected getter');
      },
    }).success,
  ).toBe(false);
});

it('keeps form and editor state private when two runtimes use the same prepared definition', () => {
  const first = createItemSession<typeof value>();
  const second = createItemSession<typeof value>();
  const left = first.project({
    ...selection,
    issues: [{ code: 'local', path: ['name'] }],
  })!;
  const right = second.project(selection)!;
  const make = (projection: typeof left) =>
    createControlledFormRuntime({
      ...projection,
      schema,
      formId: 'editor',
      locale: 'en',
    });
  const one = make(left);
  const two = make(right);
  if (!one.success || !two.success) throw Error('runtime creation failed');
  one.runtime.focus(target);
  expect(one.runtime.getItemSnapshot(target)).toMatchObject({
    focused: true,
    valid: false,
  });
  expect(two.runtime.getItemSnapshot(target)).toMatchObject({
    focused: false,
    valid: true,
  });
  first.project({
    ...selection,
    value: { rows: [a, { ...b, name: 'external' }] },
  });
  expect(first.apply(op)).toMatchObject({
    success: false,
    diagnostics: [{ code: 'STALE_OPERATION' }],
  });
  expect(second.apply(op).success).toBe(true);
  one.runtime.dispose();
  two.runtime.dispose();
});

it('uses the original document for extended item conditions without exposing other rows', () => {
  const compiled = compileFormDefinition({
    schema,
    extendedConditions: true,
    collectionPolicies: [{ path: collection, itemIdentityProperty: 'id' }],
    uiSchema: {
      fields: {
        rows: {
          item: {
            fields: {
              name: {
                visibleWhen: {
                  operator: 'any',
                  conditions: [
                    { scope: 'root', path: ['title'], equals: 'show' },
                    { scope: 'item', path: ['id'], equals: 'a' },
                  ],
                },
              },
            },
          },
        },
      },
    },
  });
  if (!compiled.success) throw Error(JSON.stringify(compiled.diagnostics));
  const session = createItemSession<typeof value & { title: string }>();
  const select = (title: string) =>
    session.project({
      ...selection,
      definition: compiled.definition,
      value: { ...value, title },
    })!;
  const state = select('hide');
  expect(state.value).toEqual({ rows: [b] });
  const result = createControlledFormRuntime({
    ...state,
    schema,
    locale: 'es',
    formId: 'editor',
  });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  const runtime = result.runtime;
  expect(runtime.getCollectionNodeSnapshot(target)).toMatchObject({
    visible: false,
  });
  expect(runtime.requestSetItemValue(target, 'no').success).toBe(false);
  runtime.updateExternalState({ value: select('show').value });
  expect(runtime.getCollectionNodeSnapshot(target)).toMatchObject({
    visible: true,
  });
});

it('restores only first-level item leaves in the selection runtime', () => {
  const built = createSelectionRuntime<object>({
    schema,
    definition,
    formId: 'restore',
    locale: 'en',
    value: { title: 'draft', rows: [b, a] },
    baselineValue: { title: 'saved', rows: [a, { id: 'b', name: 'saved' }] },
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  const { runtime } = built;
  const edits: FormOperation[] = [];
  runtime.subscribeOperations((op) => edits.push(op));
  const fields = getChangedFields(runtime.getSnapshot());
  expect(fields.map((f) => getFieldChange(f).canRestore)).toEqual([
    false,
    true,
  ]);
  for (const f of fields) requestFieldRestore(runtime, f);
  expect(edits).toMatchObject([
    { type: 'set-item-value', target, value: 'saved' },
  ]);
  runtime.updateExternalState({
    baselineValue: { title: 'draft', rows: [{ id: 'b' }, a] },
  });
  requestFieldRestore(runtime, getChangedFields(runtime.getSnapshot())[0]!);
  expect(edits[1]).toMatchObject({ type: 'remove-item-value', target });
});
