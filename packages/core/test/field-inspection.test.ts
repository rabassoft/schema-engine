// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs';
import {
  createItemSession,
  createSelectionRuntime,
} from '../src/selection-entry.js';
import { expect, it } from 'vitest';
import {
  compileFormDefinition,
  createControlledFormRuntime,
  inspectFieldState,
  locateField,
  getUnrepresentedIssues,
  type ValidationVisibility,
} from '../src/index.js';

const text = { type: 'string' };
const schema = {
  type: 'object',
  properties: {
    mode: text,
    columns: {
      type: 'array',
      items: {
        type: 'object',
        required: ['field'],
        properties: {
          field: text,
          displayType: text,
          numberConfig: {
            type: 'object',
            properties: { decimals: { type: 'integer' } },
          },
          label: text,
        },
      },
    },
  },
};
const a = {
  field: 'a.b',
  displayType: 'text',
  numberConfig: { decimals: 1.5 },
  label: 'A',
};
const b = { ...a, field: 'b', displayType: 'number' };
function editor(validationVisibility: ValidationVisibility = 'all') {
  const built = compileFormDefinition({
    schema,
    extendedConditions: true,
    structuredValues: true,
    collectionPolicies: [{ path: ['columns'], itemIdentityProperty: 'field' }],
    uiSchema: {
      fields: {
        columns: {
          item: {
            unlisted: 'omit',
            presentation: ['numberConfig.decimals', 'label'],
            fields: {
              'numberConfig.decimals': {
                visibleWhen: {
                  operator: 'all',
                  conditions: [
                    { scope: 'item', path: ['displayType'], equals: 'number' },
                    { path: ['mode'], filled: true },
                  ],
                },
              },
              label: {
                enabledWhen: {
                  operator: 'any',
                  conditions: [
                    { path: ['mode'], oneOf: ['edit', 'full'] },
                    { scope: 'item', path: ['field'], notEquals: 'a.b' },
                  ],
                },
              },
            },
          },
        },
      },
      presentation: [
        'mode',
        {
          kind: 'section',
          id: 's',
          label: 'Rows',
          visibleWhen: { path: ['mode'], notEquals: 'hide' },
          children: ['columns'],
        },
      ],
    },
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  const value = { mode: 'read', columns: [a, b] };
  const made = createControlledFormRuntime({
    schema,
    definition: built.definition,
    value,
    baselineValue: value,
    formId: 'f',
    locale: 'es',
    validationVisibility,
    validator: {
      validate: () => ({
        valid: false,
        issues: [
          ...['numberConfig', 'displayType', 'label'].map((name) => ({
            code: name,
            path: [
              'columns',
              0,
              name,
              ...(name === 'numberConfig' ? ['decimals'] : []),
            ],
            parameters: {},
          })),
          { code: 'global', path: [], parameters: {} },
        ],
      }),
    },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  return made.runtime;
}
it('locates hidden and omitted issues without treating a disabled field or global issue as missing', () => {
  const r = editor(),
    s = r.getSnapshot();
  const f = r.getFieldSnapshot(['columns', 0, 'numberConfig', 'decimals'])!;
  const issues = getUnrepresentedIssues(s);
  expect(issues).toMatchObject([
    { reason: 'omitted', path: ['columns', { itemId: 'a.b' }, 'displayType'] },
    {
      reason: 'hidden',
      path: ['columns', { itemId: 'a.b' }, 'numberConfig', 'decimals'],
      issue: { code: 'numberConfig' },
      field: f,
    },
  ]);
  expect(Object.isFrozen(issues[1]!.path[1])).toBe(true);
  const state = inspectFieldState(s, f)!;
  expect(state).toMatchObject({
    visible: false,
    enabled: true,
    valid: false,
    presented: true,
    failures: [
      {
        member: 'visibleWhen',
        operator: 'all',
        conditions: [
          {
            scope: 'item',
            path: ['displayType'],
            equals: 'number',
            sourcePath: ['columns', { itemId: 'a.b' }, 'displayType'],
            availability: 'omitted',
          },
        ],
      },
    ],
  });
  expect(
    locateField(s, state.failures[0]!.conditions[0]!.sourcePath)?.path,
  ).toEqual(['columns', 0, 'displayType']);
  expect(Object.isFrozen(state.failures[0]!.conditions[0]!.sourcePath)).toBe(
    true,
  );
  expect(
    inspectFieldState(s, r.getFieldSnapshot(['columns', 0, 'label']))!.failures,
  ).toMatchObject([
    {
      operator: 'any',
      conditions: [
        { availability: 'editable', oneOf: ['edit', 'full'] },
        { availability: 'unavailable' },
      ],
    },
  ]);
  expect(
    inspectFieldState(s, r.getFieldSnapshot(['columns', 1, 'label']))!.failures,
  ).toEqual([]);
  expect(getUnrepresentedIssues(editor('touched').getSnapshot())).toEqual([]);
  expect(inspectFieldState(s, { ...f })).toBeUndefined();
  expect(s.value.columns[0]!.numberConfig.decimals).toBe(1.5);
  r.dispose();
});
it('explains section inheritance and changes without caching a previous failure on the same field', () => {
  const r = editor();
  const inspect = () =>
    inspectFieldState(
      r.getSnapshot(),
      r.getFieldSnapshot(['columns', 0, 'numberConfig', 'decimals']),
    )!;
  const first = inspect();
  r.updateExternalState({ value: { mode: 'hide', columns: [a, b] } });
  expect(inspect().failures).toHaveLength(2);
  r.updateExternalState({ value: { mode: '', columns: [a, b] } });
  expect(inspect().failures[0]!.conditions).toHaveLength(2);
  expect(first.failures[0]!.conditions).toHaveLength(1);
  r.updateExternalState({ value: { mode: 'edit', columns: [b, a] } });
  expect(inspect().failures).toEqual([]);
  expect(getUnrepresentedIssues(r.getSnapshot()).map((i) => i.path)).toEqual([
    ['columns', { itemId: 'b' }, 'displayType'],
  ]);
  r.dispose();
});

it('inspects standard conditions, including an unavailable fixed source and a hidden source', () => {
  const schema = {
    type: 'object',
    properties: {
      lock: { type: 'string', const: 'locked' },
      mode: text,
      name: text,
      detail: text,
    },
  };
  const built = compileFormDefinition({
    schema,
    uiSchema: {
      fields: {
        name: { visibleWhen: { path: ['mode'], equals: 'edit' } },
        detail: {
          enabledWhen: {
            operator: 'all',
            conditions: [
              { path: ['name'], equals: 'yes' },
              { path: ['lock'], equals: 'locked' },
            ],
          },
        },
      },
    },
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  const value = { mode: 'see', lock: 'other' };
  const made = createControlledFormRuntime({
    schema,
    definition: built.definition,
    value,
    baselineValue: value,
    formId: 'f',
    locale: 'es',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  const r = made.runtime;
  expect(
    inspectFieldState(r.getSnapshot(), r.getFieldSnapshot(['detail']))!
      .failures,
  ).toMatchObject([
    {
      member: 'enabledWhen',
      conditions: [{ availability: 'hidden' }, { availability: 'unavailable' }],
    },
  ]);
  r.dispose();
});

it('preserves both row identities including literal dots and numeric-looking keys', () => {
  const row = {
    type: 'object',
    required: ['id'],
    properties: { id: text, code: text, description: text, note: text },
  };
  const schema = {
    type: 'object',
    properties: {
      rows: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id'],
          properties: { id: text, sub: { type: 'array', items: row } },
        },
      },
    },
  };
  const built = compileFormDefinition({
    schema,
    collectionPolicies: [
      { path: ['rows'], itemIdentityProperty: 'id' },
      {
        kind: 'child',
        parentCollectionPath: ['rows'],
        relativePath: ['sub'],
        itemIdentityProperty: 'id',
      },
    ],
    uiSchema: {
      fields: {
        rows: {
          item: {
            fields: {
              sub: {
                item: {
                  unlisted: 'omit',
                  presentation: ['description', 'note'],
                  fields: {
                    note: {
                      visibleWhen: {
                        scope: 'item',
                        path: ['description'],
                        equals: 'yes',
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    extendedConditions: true,
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  const value = { rows: [{ id: 'p.1', sub: [{ id: '0', code: 'x' }] }] };
  const made = createControlledFormRuntime({
    schema,
    definition: built.definition,
    value,
    baselineValue: value,
    formId: 'f',
    locale: 'es',
    validationVisibility: 'all',
    validator: {
      validate: () => ({
        valid: false,
        issues: [
          { code: 'bad', path: ['rows', 0, 'sub', 0, 'code'], parameters: {} },
        ],
      }),
    },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  const r = made.runtime;
  expect(getUnrepresentedIssues(r.getSnapshot())).toMatchObject([
    {
      path: ['rows', { itemId: 'p.1' }, 'sub', { itemId: '0' }, 'code'],
      reason: 'omitted',
    },
  ]);
  const path = ['rows', 0, 'sub', 0, 'note'];
  expect(
    inspectFieldState(r.getSnapshot(), r.getFieldSnapshot(path))!.failures[0]!
      .conditions[0]!.availability,
  ).toBe('editable');
  const projected = createItemSession().project({
    definition: built.definition,
    collection: ['rows'],
    itemId: 'p.1',
    value,
  })!;
  const selected = createSelectionRuntime({
    schema,
    definition: built.definition,
    value: projected.value,
    baselineValue: projected.baselineValue,
    validator: projected.validator,
    formId: 'f',
    locale: 'es',
  });
  if (!selected.success) throw Error(JSON.stringify(selected.diagnostics));
  const child = selected.runtime
    .getSnapshot()
    .fields.find((f) => f.path.at(-1) === 'note');
  expect(
    inspectFieldState(selected.runtime.getSnapshot(), child)!.failures[0]!
      .conditions[0]!.availability,
  ).toBe('unavailable');
  selected.runtime.dispose();
  r.dispose();
});

const cases = JSON.parse(
  readFileSync(
    new URL('./conformance/field-inspection.json', import.meta.url),
    'utf8',
  ),
) as {
  before: string;
  after: string;
  reason: string | null;
  source: string | null;
}[];
it.each(cases)(
  'keeps the invalid decimal on $before to $after in an isolated item',
  ({ before, after, reason, source }) => {
    const built = compileFormDefinition({
      schema,
      collectionPolicies: [
        { path: ['columns'], itemIdentityProperty: 'field' },
      ],
      extendedConditions: true,
      uiSchema: {
        unlisted: 'omit',
        presentation: ['mode'],
        fields: {
          columns: {
            item: {
              unlisted: 'omit',
              presentation: ['numberConfig'],
              fields: {
                numberConfig: {
                  visibleWhen: {
                    operator: 'any',
                    conditions: [
                      {
                        scope: 'item',
                        path: ['displayType'],
                        equals: 'number',
                      },
                      { path: ['mode'], equals: 'force' },
                    ],
                  },
                },
              },
            },
          },
        },
      },
    });
    if (!built.success) throw Error(JSON.stringify(built.diagnostics));
    const select = (type: string, mode: string) =>
      createItemSession().project({
        definition: built.definition,
        collection: ['columns'],
        itemId: a.field,
        value: { mode, columns: [b, { ...a, displayType: type }] },
        issues: [
          {
            path: ['numberConfig', 'decimals'],
            code: 'integer',
            message: 'Integer required',
          },
          { path: [], code: 'row', message: 'Row' },
        ],
      })!;
    for (const [type, mode, missing] of [
      [before, 'edit', false],
      [after, 'edit', !!reason],
      [after, 'force', false],
    ] as const) {
      const p = select(type, mode);
      const made = createSelectionRuntime({
        schema,
        definition: p.definition,
        value: p.value,
        baselineValue: p.baselineValue,
        validator: p.validator,
        formId: 's',
        locale: 'en',
        validationVisibility: 'all',
      });
      if (!made.success) throw Error(JSON.stringify(made.diagnostics));
      const snap = made.runtime.getSnapshot();
      // The projection carries placeholders outside the row, not editors for the document.
      expect(
        inspectFieldState(
          snap,
          snap.fields.find((f) => f.path[0] === 'mode'),
        ),
      ).toBeUndefined();
      const issues = getUnrepresentedIssues(snap);
      expect(issues.map((i) => i.reason)).toEqual(
        missing ? ['item', reason] : ['item'],
      );
      if (missing) {
        const info = inspectFieldState(snap, issues[1]!.field)!;
        expect(info.failures).toMatchObject([
          {
            target: ['columns', { itemId: a.field }, 'numberConfig'],
            operator: 'any',
            conditions: [
              { availability: source },
              { availability: 'unavailable' },
            ],
          },
        ]);
        expect(issues[1]!.field!.presence).toEqual({
          kind: 'value',
          value: 1.5,
        });
      }
      made.runtime.dispose();
    }
  },
);

it('ignores a foreign field or form without reading getters', () => {
  const r = editor();
  const s = r.getSnapshot(),
    f = r.getFieldSnapshot(['mode'])!;
  const trap = () => {
    throw Error('must not inspect foreign data');
  };
  expect(
    inspectFieldState(
      s,
      Object.defineProperty({ ...f }, 'path', { get: trap }),
    ),
  ).toBeUndefined();
  expect(
    getUnrepresentedIssues(
      Object.defineProperty({ ...s }, 'valid', { get: trap }),
    ),
  ).toEqual([]);
  r.dispose();
});

it('accepts an absent issue field and does not offer a root edit in the reduced runtime', () => {
  const schema = {
    type: 'object',
    properties: { controller: text, child: text },
  };
  const built = compileFormDefinition({
    schema,
    uiSchema: {
      fields: {
        child: { visibleWhen: { path: ['controller'], equals: 'show' } },
      },
    },
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  const made = createSelectionRuntime({
    schema,
    definition: built.definition,
    value: {},
    baselineValue: {},
    formId: 'f',
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
  if (!made.success) throw Error(JSON.stringify(made.diagnostics));
  const r = made.runtime;
  expect(inspectFieldState(r.getSnapshot(), undefined)).toBeUndefined();
  expect(
    inspectFieldState(
      r.getSnapshot(),
      r.getSnapshot().fields.find((f) => f.path[0] === 'child'),
    )!.failures[0]!.conditions[0]!.availability,
  ).toBe('unavailable');
  r.dispose();
});
