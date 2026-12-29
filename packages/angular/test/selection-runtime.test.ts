// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, expect, it } from 'vitest';
import {
  compileFormDefinition,
  serializeFormDefinition,
} from '@rabassoft/schema-engine/compiler';
import {
  createControlledFormRuntime,
  loadFormDefinition as generalLoad,
} from '@rabassoft/schema-engine/runtime';
import {
  loadFormDefinition,
  createItemSession,
  createSelectionRuntime,
} from '@rabassoft/schema-engine/selection';
import {
  SchemaItemDirective,
  SCHEMA_CONTROL,
  provideSchemaItemControls,
  provideSchemaControls,
  type SchemaItemConfig,
} from '@rabassoft/schema-engine-angular/item';

import {
  SchemaItemDirective as RootItem,
  provideSchemaEngineAngularNative,
} from '@rabassoft/schema-engine-angular';

beforeEach(() => TestBed.resetTestingModule());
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
          label: { type: 'string' },
          hidden: { type: 'string' },
        },
      },
    },
  },
};
const rows = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
];
const value = { rows };
const sections = [
  {
    kind: 'section',
    id: 's',
    label: 'Details',
    children: [
      {
        kind: 'grid',
        id: 'g',
        label: 'Grid',
        columns: 1,
        items: [{ child: 'label' }],
      },
    ],
  },
];
function compiled(wizard = false, presentation: unknown = sections) {
  const input = {
    schema,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
    uiSchema: {
      fields: { rows: { item: { unlisted: 'omit', presentation } } },
      ...(wizard
        ? {
            presentation: [
              {
                kind: 'wizard',
                id: 'w',
                label: 'Edit',
                steps: ['title', 'rows'].map((name) => ({
                  kind: 'wizard-step',
                  id: name,
                  label: name,
                  children: [name],
                })),
              },
            ],
          }
        : {}),
    },
  };
  const result = compileFormDefinition(input);
  if (!result.success || result.diagnostics.length)
    throw Error(JSON.stringify(result.diagnostics));
  const artifact = serializeFormDefinition(result.definition);
  const checked = loadFormDefinition(JSON.parse(JSON.stringify(artifact)), {
    input,
  });
  if (!checked.success) throw Error(JSON.stringify(checked.diagnostics));
  return checked.definition;
}
function selection(wizard = false) {
  const definition = compiled(wizard);
  const session = createItemSession<typeof value>();
  const state = session.project({
    definition,
    value,
    collection: ['rows'],
    itemId: 'b',
  });
  if (!state) throw Error('Missing projection');
  const options = { ...state, schema, formId: 'editor', locale: 'en' };
  return { session, options };
}
it('shares admission and rejects stale or invalid artifacts through the selection entry', () => {
  expect(loadFormDefinition).toBe(generalLoad);
  const artifact = serializeFormDefinition(compiled());
  for (const [input, code] of [
    [{ ...artifact, producerVersion: 10 }, 'STALE_DEFINITION_ARTIFACT'],
    [{ ...artifact, records: [] }, 'INVALID_DEFINITION_ARTIFACT'],
  ] as const) {
    const result = loadFormDefinition(input, { schema });
    expect(result.success).toBe(false);
    expect(result.diagnostics[0]?.code).toBe(code);
  }
});
it('projects an item inside a wizard without owning navigation', () => {
  const { options } = selection(true);
  expect(createControlledFormRuntime(options).success).toBe(false);
  const built = createSelectionRuntime(options);
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  expect(built.runtime.getSnapshot().wizard).toBeUndefined();
  expect(
    built.runtime.getItemSnapshot({ collectionPath: ['rows'], itemId: 'b' }),
  ).toBeDefined();
  expect('requestWizardNext' in built.runtime).toBe(false);
  expect('requestMoveItem' in built.runtime).toBe(false);
  expect('requestSetValue' in built.runtime).toBe(false);
  built.runtime.dispose();
});
it('applies only the selected leaf and checks the next expectation against the confirmed document', () => {
  const { session, options } = selection();
  const made = createSelectionRuntime(options);
  if (!made.success) throw Error('Runtime rejected projection');
  const runtime = made.runtime;
  const address = {
    collectionPath: ['rows'],
    itemId: 'b',
    relativePath: ['label'],
  };
  const emitted: string[] = [];
  runtime.subscribeOperations((operation) => {
    const applied = session.apply(
      operation,
      (projection) =>
        runtime.updateExternalState({ value: projection }).success,
    );
    if (!applied.success) throw Error('Expected successful edit');
    expect(applied.value.rows[0]).toBe(rows[0]);
    emitted.push(applied.value.rows[1]!.label);
    expect(session.apply(operation).success).toBe(false);
  });
  for (const text of ['Ba', 'Bar'])
    expect(runtime.requestSetItemValue(address, text).diagnostics).toEqual([]);
  expect(emitted).toEqual(['Ba', 'Bar']);
  expect(rows[1]!.label).toBe('B');
  runtime.dispose();
  expect(runtime.requestSetItemValue(address, 'Bad').success).toBe(false);
});
it('rejects full-only options without evaluating getters', () => {
  const { options } = selection();
  for (const key of ['wizardState', 'asyncValidator']) {
    const input = Object.defineProperty({ ...options }, key, {
      get() {
        throw Error('unexpected getter');
      },
    });
    expect(createSelectionRuntime(input).success).toBe(false);
    expect(createSelectionRuntime({ ...options, [key]: {} }).success).toBe(
      false,
    );
  }
});
@Component({
  template:
    '<input [value]="state.value()" (input)="state.formField().value.set($any($event.target).value)">',
})
class Frame {
  readonly state = inject(SCHEMA_CONTROL);
}
@Component({
  imports: [SchemaItemDirective],
  template:
    '<form [schemaItem]="config()" (itemChange)="changed.push($event)" (schemaDiagnostics)="messages.push($event)"></form>',
})
class Host {
  readonly changed: unknown[] = [];
  readonly messages: unknown[] = [];
  readonly config = signal<SchemaItemConfig<typeof value>>({
    schema,
    definition: compiled(),
    value,
    collection: ['rows'],
    itemId: 'b',
    issues: [{ code: 'bad', path: ['hidden'], message: 'Hidden issue' }],
    acceptItemChange: (op) => op.type === 'set-item-value' && op.value !== 'no',
  });
}
for (const provider of [provideSchemaItemControls, provideSchemaControls]) {
  it(
    'keeps section, grid, omitted errors and synchronous approval with ' +
      provider.name,
    async () => {
      TestBed.configureTestingModule({
        providers: [provider({ frame: Frame, controls: { text: {} } })],
      });
      const fixture = TestBed.createComponent(Host);
      fixture.detectChanges();
      await fixture.whenStable();
      const root = fixture.nativeElement as HTMLElement;
      expect(root.textContent).toContain('Details');
      expect(root.textContent).toContain('Hidden issue');
      expect(
        root.querySelector('[data-schema-presentation-grid]'),
      ).toBeTruthy();
      const input = root.querySelector('input')!;
      expect(input.value).toBe('B');
      for (const text of ['no', 'yes']) {
        input.value = text;
        input.dispatchEvent(new Event('input'));
      }
      fixture.detectChanges();
      await fixture.whenStable();
      expect(fixture.componentInstance.changed).toEqual([
        { id: 'b', label: 'yes' },
      ]);
      expect(fixture.componentInstance.messages).toEqual([]);
    },
  );
}
for (const provider of [provideSchemaItemControls, provideSchemaControls]) {
  it('makes tab availability explicit with ' + provider.name, async () => {
    const definition = compiled(false, [
      {
        kind: 'tabs',
        id: 't',
        label: 'Fields',
        panels: [
          { kind: 'panel', id: 'one', label: 'Name', children: ['label'] },
          { kind: 'panel', id: 'two', label: 'Other', children: ['hidden'] },
        ],
      },
    ]);
    TestBed.configureTestingModule({
      providers: [provider({ frame: Frame, controls: { text: {} } })],
    });
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    host.config.update((c) => ({ ...c, definition, issues: [] }));
    fixture.detectChanges();
    await fixture.whenStable();
    const tabs = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="tab"]',
    );
    if (provider === provideSchemaItemControls) {
      expect(tabs).toBeNull();
      expect(host.messages.flat()).toContainEqual(
        expect.objectContaining({ code: 'NO_PRESENTATION_CONTAINER_MATCH' }),
      );
    } else {
      expect(tabs).toBeTruthy();
      expect(host.messages).toEqual([]);
    }
  });
}

@Component({
  selector: 'root-item-host',
  imports: [RootItem],
  template:
    '<form [schemaItem]="config()" (itemChange)="changed.push($event)" (schemaDiagnostics)="messages.push($event)"></form>',
})
class RootHost extends Host {}

for (const [name, component, provider] of [
  ['root', RootHost, provideSchemaControls],
  ['item', Host, provideSchemaItemControls],
  ['root native', RootHost, undefined],
] as const) {
  it(
    'edits a selected row inside a wizard without taking over navigation via ' +
      name,
    async () => {
      TestBed.configureTestingModule({
        providers: [
          provider
            ? provider({ frame: Frame, controls: { text: {} } })
            : provideSchemaEngineAngularNative(),
        ],
      });
      const fixture = TestBed.createComponent(component);
      const host = fixture.componentInstance;
      host.config.update((c) => ({
        ...c,
        definition: compiled(true),
        issues: [],
      }));
      fixture.detectChanges();
      await fixture.whenStable();
      const root = fixture.nativeElement as HTMLElement;
      expect(host.messages).toEqual([]);
      expect(root.querySelector('schema-wizard-outlet')).toBeNull();
      const input = root.querySelector('input')!;
      expect(input.value).toBe('B');
      input.value = 'edited';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await fixture.whenStable();
      expect(host.changed).toEqual([{ id: 'b', label: 'edited' }]);
      expect(host.messages).toEqual([]);
    },
  );
}
