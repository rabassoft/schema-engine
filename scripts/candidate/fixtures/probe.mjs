import assert from 'node:assert/strict';
import {
  compileFormDefinition,
  serializeFormDefinition,
} from '@rabassoft/schema-engine/compiler';
import {
  loadFormDefinition,
  createItemSession,
  createSelectionRuntime,
  getChangedFields,
  getFieldChange,
  requestFieldRestore,
} from '@rabassoft/schema-engine/selection';
import {
  applyFormOperation,
  applyOperation,
} from '@rabassoft/schema-engine/runtime';
const schema = {
  type: 'object',
  properties: {
    columns: {
      type: 'array',
      items: {
        type: 'object',
        required: ['field'],
        properties: {
          field: { type: 'string' },
          label: { type: 'string' },
          note: { type: 'string' },
          colors: { type: 'object', additionalProperties: { type: 'string' } },
        },
      },
    },
  },
};
const input = {
  schema,
  structuredValues: true,
  collectionPolicies: [{ path: ['columns'], itemIdentityProperty: 'field' }],
};
const compiled = compileFormDefinition(input);
assert.ok(compiled.success, JSON.stringify(compiled.diagnostics));
const artifact = serializeFormDefinition(compiled.definition);
assert.equal(artifact.producerVersion, 12);
const loaded = loadFormDefinition(JSON.parse(JSON.stringify(artifact)), {
  input,
});
assert.ok(loaded.success, JSON.stringify(loaded.diagnostics));
const { definition } = loaded;
const value = {
  columns: [
    { field: 'b', label: 'B' },
    { field: 'a', label: 'A', note: 'draft', colors: { x: 'blue' } },
  ],
};
const baselineValue = {
  columns: [
    { field: 'a', label: '', colors: { x: 'red' } },
    { field: 'b', label: 'other' },
  ],
};
const session = createItemSession();
const projection = session.project({
  definition,
  value,
  baselineValue,
  collection: ['columns'],
  itemId: 'a',
});
assert.ok(projection);
const result = createSelectionRuntime({
  schema,
  definition,
  value: projection.value,
  baselineValue: projection.baselineValue,
  validator: projection.validator,
  locale: 'es',
  formId: 'm59',
});
assert.ok(result.success);
const { runtime } = result;
const operations = [];
let accepted = value;
runtime.subscribeOperations((op) => {
  operations.push(op);
  const next = session.apply(
    op,
    (document) => runtime.updateExternalState({ value: document }).success,
  );
  assert.ok(next.success);
  accepted = next.value;
});
const changed = () => getChangedFields(runtime.getSnapshot());
assert.equal(changed().length, 3);
const old = changed()[0];
for (const name of ['label', 'note', 'colors']) {
  const field = changed().find((f) => f.path.at(-1) === name);
  assert.ok(getFieldChange(field).canRestore);
  assert.ok(requestFieldRestore(runtime, field)?.success);
}
assert.equal(changed().length, 0);
assert.deepEqual(globalThis.structuredClone(accepted.columns), [
  value.columns[0],
  baselineValue.columns[0],
]);
assert.equal(value.columns[1].label, 'A');
assert.equal(requestFieldRestore(runtime, old), undefined);
assert.deepEqual(
  operations.map((o) => o.type),
  ['set-item-value', 'remove-item-value', 'set-item-value'],
);
assert.ok(operations.every((o) => o.target.itemId === 'a'));
assert.equal(
  applyFormOperation(definition, accepted, operations[0]).success,
  false,
);
runtime.dispose();
console.log(
  'OK M59 · productor 12 · identidad · cadena vacía · ausencia · mapa · 3 → 0 · rechazo obsoleto',
);

const builtRoot = compileFormDefinition({
  schema: { type: 'object', properties: { label: { type: 'string' } } },
});
assert.ok(builtRoot.success);
const source = { label: 'old' };
for (const apply of [
  (op) => applyOperation(source, op),
  (op) => applyFormOperation(builtRoot.definition, source, op),
]) {
  let reads = 0;
  const path = new Proxy(['label'], {
    get() {
      throw Error('ordinary path read');
    },
    getOwnPropertyDescriptor(target, key) {
      if (key === 'length') reads++;
      return Reflect.getOwnPropertyDescriptor(target, key);
    },
  });
  const base = {
    path,
    expected: { kind: 'value', value: 'old' },
    metadata: { id: 1, formId: 'probe' },
    source: 'user',
  };
  const set = apply({ ...base, type: 'set-value', value: 'new' });
  assert.ok(set.success);
  assert.equal(set.value.label, 'new');
  assert.equal(reads, 1);
  const remove = apply({ ...base, type: 'remove-value' });
  assert.ok(remove.success);
  assert.ok(!Object.hasOwn(remove.value, 'label'));
  assert.equal(reads, 2);
  assert.equal(source.label, 'old');
}
console.log('OK 364 · set y remove · dos entradas · longitud por descriptor');

import { getFormChanges } from '@rabassoft/schema-engine/selection';
import { getFormChanges as rootQuery } from '@rabassoft/schema-engine';
import { getFormChanges as runtimeQuery } from '@rabassoft/schema-engine/runtime';
assert.equal(rootQuery, getFormChanges);
assert.equal(runtimeQuery, getFormChanges);
{
  const report = getFormChanges({ definition, baselineValue, value });
  assert.ok(report.complete && report.hasChanges);
  assert.equal(report.changedFields.length, 4);
  assert.deepEqual(report.reorderedCollections, [
    { path: ['columns'], before: ['a', 'b'], after: ['b', 'a'] },
  ]);
  assert.ok(
    report.changedFields.some(
      (c) =>
        c.path[1].itemId === 'a' &&
        c.path[2] === 'label' &&
        c.before === '' &&
        c.after === 'A',
    ),
  );
  assert.ok(Object.isFrozen(report.changedFields[0].path));
  assert.ok(!Object.isFrozen(value.columns[0]));
  const unknown = getFormChanges({
    definition,
    baselineValue,
    value: { ...baselineValue, app: {} },
  });
  assert.equal(unknown.unmanagedChanges.length, 1);
  assert.equal(unknown.changedFields.length, 0);
  const invalid = getFormChanges({
    definition,
    baselineValue,
    value: { columns: [{ field: 'a' }, { field: 'a' }] },
  });
  assert.ok(!invalid.complete && invalid.hasChanges);
  assert.equal(invalid.diagnostics[0].index, 1);
  assert.equal(invalid.removedItems.length, 0);
  console.log(
    'M60 OK, identical query in three public entries, loaded definition and identity checks',
  );
}
assert.equal(
  getFormChanges({
    definition,
    baselineValue: { custom: 0 },
    value: { custom: -0 },
  }).hasChanges,
  true,
);
const malformed = { label: undefined };
const both = getFormChanges({
  definition,
  baselineValue: { label: NaN },
  value: malformed,
});
assert.equal(both.complete, false);
assert.equal(both.hasChanges, true);
assert.deepEqual(
  both.diagnostics.map((d) => d.side),
  ['baselineValue'],
);
assert.deepEqual(
  getFormChanges({
    definition,
    baselineValue: {},
    value: malformed,
  }).diagnostics.map((d) => d.side),
  ['value'],
);
console.log(
  'M61 OK, first failure only. Check effective control visibility with the Angular tests.',
);

import {
  getUnrepresentedIssues,
  inspectFieldState,
} from '@rabassoft/schema-engine/selection';
{
  const request = {
    schema: {
      type: 'object',
      properties: {
        columns: {
          type: 'array',
          items: {
            type: 'object',
            required: ['field'],
            properties: {
              field: { type: 'string' },
              displayType: { type: 'string' },
              numberConfig: {
                type: 'object',
                properties: { decimals: { type: 'integer' } },
              },
            },
          },
        },
      },
    },
    extendedConditions: true,
    collectionPolicies: [{ path: ['columns'], itemIdentityProperty: 'field' }],
    uiSchema: {
      fields: {
        columns: {
          item: {
            unlisted: 'omit',
            presentation: ['numberConfig.decimals'],
            fields: {
              'numberConfig.decimals': {
                visibleWhen: {
                  scope: 'item',
                  path: ['displayType'],
                  equals: 'number',
                },
              },
            },
          },
        },
      },
    },
  };
  const compiled = compileFormDefinition(request);
  assert.ok(compiled.success);
  const loaded = loadFormDefinition(
    JSON.parse(JSON.stringify(serializeFormDefinition(compiled.definition))),
    { input: request },
  );
  assert.ok(loaded.success);
  const session = createItemSession();
  for (const displayType of ['number', 'text', 'number']) {
    const row = { field: 'a.b', displayType, numberConfig: { decimals: 1.5 } };
    const projected = session.project({
      definition: loaded.definition,
      value: { columns: [{ field: 'b' }, row] },
      collection: ['columns'],
      itemId: row.field,
      issues: [
        {
          path: ['numberConfig', 'decimals'],
          code: 'integer',
          message: 'Se requiere un entero',
        },
      ],
    });
    const result = createSelectionRuntime({
      ...projected,
      schema: request.schema,
      formId: 'm62',
      locale: 'es',
      validationVisibility: 'all',
    });
    assert.ok(result.success);
    const snapshot = result.runtime.getSnapshot();
    assert.equal(snapshot.valid, false);
    const missing = getUnrepresentedIssues(snapshot);
    assert.equal(missing.length, displayType === 'text' ? 1 : 0);
    if (missing.length) {
      assert.deepEqual(missing[0].path, [
        'columns',
        { itemId: 'a.b' },
        'numberConfig',
        'decimals',
      ]);
      assert.equal(missing[0].reason, 'hidden');
      const [rule] = inspectFieldState(snapshot, missing[0].field).failures;
      assert.equal(rule.conditions[0].availability, 'omitted');
      assert.equal(rule.conditions[0].equals, 'number');
    }
    assert.equal(snapshot.value.columns[0].numberConfig.decimals, 1.5);
    result.runtime.dispose();
  }
  console.log(
    'M62 OK, invalid decimal preserved, hidden issue identified, omitted source, visible again.',
  );
}
