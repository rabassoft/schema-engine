// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import {
  compileFormDefinition,
  createControlledFormRuntime,
  applyFormOperation,
  getChangedFields,
  getFieldChange,
  requestFieldRestore,
  type FormOperation,
} from '../src/index.js';

const schema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    flag: { type: 'boolean' },
    amount: { type: 'number' },
    option: { type: ['string', 'null'] },
    map: { type: 'object', additionalProperties: { type: 'string' } },
    list: { type: 'array', items: { type: 'string' } },
    details: { type: 'object', properties: { title: { type: 'string' } } },
  },
};
function setup(value: object, baselineValue: object, uiSchema: object = {}) {
  const built = compileFormDefinition({
    schema,
    uiSchema,
    structuredValues: true,
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  const init = createControlledFormRuntime({
    schema,
    definition: built.definition,
    value,
    baselineValue,
    formId: 'restore',
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!init.success) throw Error(JSON.stringify(init.diagnostics));
  const { runtime } = init;
  const edits: FormOperation[] = [];
  runtime.subscribeOperations((op) => edits.push(op));
  const changes = () => getChangedFields(runtime.getSnapshot());
  return { runtime, edits, changes, definition: built.definition };
}
const cases = JSON.parse(
  readFileSync(
    new URL('./conformance/field-restoration.json', import.meta.url),
    'utf8',
  ),
) as [string, unknown, unknown][];
it.each(cases)(
  'restores literal %s once, without changing the owner',
  (key, saved, next) => {
    const value = { [key]: next };
    const { runtime, edits, changes, definition } = setup(value, {
      [key]: saved,
    });
    const [field] = changes();
    expect(changes()).toHaveLength(1);
    expect(Object.isFrozen(changes())).toBe(true);
    const change = getFieldChange(field!);
    expect(Object.isFrozen(change)).toBe(true);
    expect(Object.isFrozen(change.baselinePresence)).toBe(true);
    expect(change).toStrictEqual({
      dirty: true,
      baselinePresence: { kind: 'value', value: saved },
      canRestore: true,
    });
    expect(requestFieldRestore(runtime, field!)?.success).toBe(true);
    expect(edits).toHaveLength(1);
    expect(edits[0]).toMatchObject({
      type: 'set-value',
      path: [key],
      value: saved,
      expected: { kind: 'value', value: next },
    });
    expect(runtime.getSnapshot().value).toBe(value);
    const accepted = applyFormOperation(definition, value, edits[0]!);
    if (!accepted.success) throw Error('apply failed');
    runtime.updateExternalState({ value: accepted.value });
    expect(changes()).toHaveLength(0);
    expect(requestFieldRestore(runtime, field!)).toBeUndefined();
    expect(edits).toHaveLength(1);
  },
);
it('distinguishes a missing property, a missing parent and an incompatible parent', () => {
  const { runtime, edits, changes, definition } = setup(
    { name: 'x', details: { title: 'a' } },
    {},
  );
  for (const f of changes())
    expect(requestFieldRestore(runtime, f)?.success).toBe(true);
  expect(edits).toMatchObject([
    { type: 'remove-value', path: ['name'] },
    { type: 'remove-value', path: ['details', 'title'] },
  ]);
  const out = applyFormOperation(
    definition,
    runtime.getSnapshot().value,
    edits[1]!,
  );
  expect(out.value).toEqual({ name: 'x', details: {} });
  const last = applyFormOperation(definition, out.value, edits[0]!);
  expect(last.value).toEqual({ details: {} });
  runtime.updateExternalState({ value: last.value });
  expect(changes()).toHaveLength(0);
  expect(runtime.getSnapshot().dirty).toBe(true);
  runtime.updateExternalState({
    value: {},
    baselineValue: { details: { title: 'saved' } },
  });
  expect(requestFieldRestore(runtime, changes()[0]!)?.success).toBe(true);
  expect(applyFormOperation(definition, {}, edits[2]!).value).toEqual({
    details: { title: 'saved' },
  });
  runtime.updateExternalState({ value: { details: null } });
  expect(
    getFieldChange(runtime.getFieldSnapshot(['details', 'title'])!).canRestore,
  ).toBe(false);
  runtime.updateExternalState({
    value: { details: { title: 'x' } },
    baselineValue: { details: null },
  });
  expect(
    requestFieldRestore(
      runtime,
      runtime.getFieldSnapshot(['details', 'title'])!,
    ),
  ).toBeUndefined();
  expect(edits).toHaveLength(3);
});
it('rejects stale handles, detached copies and foreign fields even while dirty stays true', () => {
  const { runtime, edits, changes, definition } = setup(
    { name: 'x' },
    { name: 'a' },
  );
  const before = changes()[0]!;
  const other = runtime.getFieldSnapshot(['flag']);
  runtime.updateExternalState({ baselineValue: { name: 'b' } });
  expect(runtime.getFieldSnapshot(['flag'])).toBe(other);
  expect(getFieldChange(before).baselinePresence).toEqual({
    kind: 'value',
    value: 'a',
  });
  const current = changes()[0]!;
  expect(getFieldChange(current).baselinePresence).toEqual({
    kind: 'value',
    value: 'b',
  });
  for (const f of [
    before,
    { ...current },
    setup({ name: 'x' }, { name: 'b' }).changes()[0]!,
  ])
    expect(requestFieldRestore(runtime, f)).toBeUndefined();
  expect(edits).toHaveLength(0);
  requestFieldRestore(runtime, current);
  expect(edits[0]).toMatchObject({ value: 'b' });
  expect(
    applyFormOperation(definition, { name: 'newer' }, edits[0]!).success,
  ).toBe(false);
});
it('compares maps by content and preserves legacy reference-based expectations', () => {
  const map = { b: 'b', a: 'a' };
  const { runtime, changes, edits } = setup(
    { map, list: ['x', 'y', 'x'] },
    { map: { a: 'a', b: 'b' }, list: ['x', 'x', 'y'] },
  );
  expect(runtime.getFieldSnapshot(['map'])?.dirty).toBe(true);
  expect(changes().map((f) => f.path)).toEqual([['list']]);
  runtime.updateExternalState({ baselineValue: { map: { a: 'x' } } });
  requestFieldRestore(runtime, changes()[0]!);
  expect(edits[0]).toMatchObject({ expected: { value: map } });
  expect(Object.isFrozen(map)).toBe(false);
});
it('does not request incompatible saved values or evaluate JSON getters', () => {
  let reads = 0;
  const map = {
    get key() {
      reads++;
      return 'bad';
    },
  };
  const { runtime, changes, edits } = setup({}, { amount: 'wrong', map });
  expect(changes()).toHaveLength(2);
  for (const field of changes()) {
    expect(getFieldChange(field).canRestore).toBe(false);
    expect(requestFieldRestore(runtime, field)).toBeUndefined();
  }
  expect(edits).toEqual([]);
  expect(reads).toBe(0);
});
it('keeps projected hidden and disabled fields in the summary, without writing either', () => {
  const { runtime, edits, changes } = setup(
    { flag: false, name: 'x', amount: 3 },
    { flag: false, name: 'b', amount: 1 },
    {
      fields: {
        name: { visibleWhen: { path: ['flag'], equals: true } },
        amount: { enabledWhen: { path: ['flag'], equals: true } },
      },
    },
  );
  expect(changes().map((f) => f.path)).toEqual([['name'], ['amount']]);
  for (const field of changes())
    expect(requestFieldRestore(runtime, field)).toBeUndefined();
  runtime.updateExternalState({
    value: { flag: true, name: 'x', amount: 3 },
    baselineValue: { flag: true, name: 'c', amount: 2 },
  });
  for (const field of changes())
    expect(requestFieldRestore(runtime, field)?.success).toBe(true);
  expect(edits).toMatchObject([{ value: 'c' }, { value: 2 }]);
});
