// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Component, computed, inject, signal, ViewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  applyFormOperation,
  compileFormDefinition,
  type FormOperation,
} from '@rabassoft/schema-engine';
import {
  provideSchemaControls,
  SCHEMA_CONTROL,
  SchemaControlOutlet,
  SchemaFormDirective,
  type AngularControlledFormConfig,
} from '../dist/index.js';
import { afterEach, expect, it } from 'vitest';

@Component({
  imports: [SchemaControlOutlet],
  template: '<ng-container schemaControl />',
})
class Frame {
  state = inject(SCHEMA_CONTROL);
}

@Component({
  imports: [SchemaFormDirective],
  template:
    '<form [schemaForm]="config()" (schemaOperation)="propose($event)"></form>',
})
class Host {
  @ViewChild(SchemaFormDirective) editor!: SchemaFormDirective<object>;
  config = signal<AngularControlledFormConfig<object>>(null!);
  actions: FormOperation[] = [];
  busy = signal(false);
  canSave = computed(
    () =>
      this.editor.snapshot()?.valid &&
      !this.editor.hasPendingInput() &&
      !this.busy(),
  );
  during: boolean[] = [];
  accept = true;
  propose(op: FormOperation) {
    this.during.push(this.editor.hasPendingInput());
    this.actions.push(op);
    if (!this.accept) return;
    const c = this.config();
    const result = applyFormOperation(c.definition, c.value, op);
    if (!result.success) throw Error('Stale edit');
    this.config.set({ ...c, value: result.value });
  }
}

afterEach(() => TestBed.resetTestingModule());
function mount(step?: string, condition?: 'enabledWhen' | 'visibleWhen') {
  const schema = {
    type: 'object',
    properties: {
      title: { type: 'string' },
      note: { type: 'string' },
      count: { type: 'number' },
    },
  };
  const built = compileFormDefinition({
    schema,
    ...(condition
      ? {
          uiSchema: {
            fields: { title: { [condition]: { path: ['note'], equals: 'a' } } },
          },
        }
      : {}),
    ...(step
      ? {
          uiSchema: {
            presentation: [
              {
                id: 'flow',
                kind: 'wizard',
                label: 'Flow',
                steps: ['title', 'note', 'count'].map((id) => ({
                  id,
                  kind: 'wizard-step',
                  label: id,
                  children: [id],
                })),
              },
            ],
          },
        }
      : {}),
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({
        frame: Frame,
        controls: { text: { use: 'input' }, number: {} },
      }),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  host.config.set({
    schema,
    definition: built.definition,
    value: { title: 'casa', note: 'a', count: 3 },
    baselineValue: { title: 'saved', note: 'a', count: 3 },
    formId: 'example',
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
    ...(step ? { wizardState: { selectedStepId: step } } : {}),
  });
  fixture.detectChanges();
  const states = fixture.debugElement
    .queryAll(By.directive(Frame))
    .map((el) => el.injector.get(Frame).state);
  const state = (name: string) => states.find((s) => s.path()[0] === name)!;
  return {
    host,
    editor: host.editor,
    fixture,
    title: state('title'),
    note: state('note'),
    count: state('count'),
  };
}

it('guards computed actions before render and hands off a single strict operation to a binding-only owner', () => {
  const { host, editor, fixture, title } = mount();
  expect(host.canSave()).toBe(true);
  title.formField().value.set('casax');
  title.formField().value.update((value) => String(value) + 'y');
  expect(host.canSave()).toBe(false);
  expect(editor.pendingEdits()).toEqual([]);
  expect(editor.snapshot()?.valid).toBe(true);
  expect(host.actions).toEqual([]);
  fixture.detectChanges();
  expect(host.during).toEqual([true]);
  expect(host.config().value).toMatchObject({ title: 'casaxy' });
  expect(host.canSave()).toBe(true);
});

it('hands off to owner work and never retries a refused edit', () => {
  const { host, fixture, title, editor } = mount();
  host.accept = false;
  title.formField().value.set('draft');
  expect(host.canSave()).toBe(false);
  host.busy.set(true);
  fixture.detectChanges();
  expect(editor.hasPendingInput()).toBe(false);
  expect(host.canSave()).toBe(false);
  host.busy.set(false);
  fixture.detectChanges();
  expect(host.actions).toHaveLength(1);
  expect(host.config().value).toMatchObject({ title: 'casa' });
  expect(host.canSave()).toBe(true);
});

it('cancels the unsent value on discard, replacement and teardown', () => {
  const { host, editor, fixture, title } = mount();
  title.formField().value.set('draft');
  editor.discardPendingInput();
  expect(editor.hasPendingInput()).toBe(false);
  fixture.detectChanges();
  expect(title.formField().value()).toBe('casa');
  title.formField().value.set('new');
  host.config.update((c) => ({ ...c, formId: 'another' }));
  fixture.detectChanges();
  expect(host.actions).toEqual([]);
  expect(editor.hasPendingInput()).toBe(false);
  const state = fixture.debugElement
    .query(By.directive(Frame))
    .injector.get(Frame).state;
  state.formField().value.set('last');
  expect(editor.hasPendingInput()).toBe(true);
  fixture.destroy();
  expect(editor.hasPendingInput()).toBe(false);
  expect(host.actions).toEqual([]);
});

it('preserves a sibling across restore and settles a same-turn return to the original', () => {
  const { host, editor, fixture, title, note } = mount();
  title.formField().value.set('draft');
  note.formField().value.set('b');
  title.restore();
  expect(editor.hasPendingInput()).toBe(true);
  fixture.detectChanges();
  expect(host.config().value).toMatchObject({ title: 'saved', note: 'b' });
  expect(editor.hasPendingInput()).toBe(false);
  note.formField().value.set('c');
  note.formField().value.set('b');
  fixture.detectChanges();
  expect(host.actions).toHaveLength(2);
  expect(editor.hasPendingInput()).toBe(false);
});

it('includes numeric queues without changing their decisions', () => {
  const { host, editor, count, title, fixture } = mount();
  host.accept = false;
  count.formField().value.set(5);
  title.formField().value.set('draft');
  fixture.detectChanges();
  expect(editor.pendingEdits()).toEqual([['count']]);
  expect(editor.hasPendingInput()).toBe(true);
  expect(editor.rejectPendingOperation(host.actions[0]!)).toBe(true);
  expect(editor.hasPendingInput()).toBe(false);
});

it('blocks the affected wizard step and completion only until delivery', () => {
  const { editor, title, note, fixture } = mount('title');
  note.formField().value.set('new');
  expect(editor.snapshot()?.wizard?.controls.next).toBe(true);
  expect(editor.requestWizardComplete().diagnostics[0]?.dataPath).toEqual([
    'note',
  ]);
  title.formField().value.set('new');
  expect(editor.snapshot()?.wizard?.controls.next).toBe(false);
  expect(editor.requestWizardNext().diagnostics[0]).toMatchObject({
    code: 'PENDING_CONFIRMATION',
    dataPath: ['title'],
  });
  fixture.detectChanges();
  expect(editor.snapshot()?.wizard?.controls.next).toBe(true);
  expect(editor.hasPendingInput()).toBe(false);
});

it('ignores a retained writer after replacing the form with equal fields', () => {
  const { host, editor, fixture, title } = mount();
  host.config.update((c) => ({ ...c, formId: 'other' }));
  fixture.detectChanges();
  title.formField().value.set('stale');
  expect(editor.hasPendingInput()).toBe(false);
  fixture.detectChanges();
  expect(host.actions).toEqual([]);
});

for (const restore of [true, false]) {
  it(
    'keeps a write made inside the confirmation callback, restore=' + restore,
    () => {
      const { host, editor, fixture, title } = mount();
      const apply = host.propose.bind(host);
      host.propose = (op) => {
        apply(op);
        expect(editor.confirmOperation(op, host.config().value).success).toBe(
          true,
        );
        if (host.actions.length === 1) title.formField().value.set('second');
      };
      if (restore) title.restore();
      else title.formField().value.set('first');
      fixture.detectChanges();
      expect(host.actions).toHaveLength(2);
      expect(host.config().value).toMatchObject({ title: 'second' });
      expect(editor.hasPendingInput()).toBe(false);
    },
  );
}

for (const condition of [undefined, 'enabledWhen', 'visibleWhen'] as const) {
  it(
    'cancels a superseded draft even when the owner returns before paint, ' +
      (condition ?? 'value'),
    () => {
      const { host, title, editor, fixture } = mount(undefined, condition);
      const apply = host.propose.bind(host);
      host.propose = (op) => {
        apply(op);
        expect(editor.confirmOperation(op, host.config().value).success).toBe(
          true,
        );
      };
      title.formField().value.set('stale');
      const path = [condition ? 'note' : 'title'];
      expect(editor.hasPendingInput()).toBe(true);
      editor.requestSetValue(path, 'different');
      expect(editor.hasPendingInput()).toBe(false);
      editor.requestSetValue(path, condition ? 'a' : 'casa');
      fixture.detectChanges();
      expect(host.actions).toHaveLength(2);
      expect(title.formField().value()).toBe('casa');
    },
  );
}

it('allows synchronous teardown after confirming a mapped output', () => {
  const { host, title, editor, fixture } = mount();
  const apply = host.propose.bind(host);
  host.propose = (op) => {
    apply(op);
    editor.confirmOperation(op, host.config().value);
    fixture.destroy();
  };
  title.formField().value.set('last');
  expect(() => fixture.detectChanges()).not.toThrow();
  expect(host.config().value).toMatchObject({ title: 'last' });
  expect(editor.hasPendingInput()).toBe(false);
});

for (const remove of [true, false]) {
  it(
    'keeps unsent text only for a continuously mounted identity, remove=' +
      remove,
    () => {
      const schema = {
        type: 'object',
        properties: {
          rows: {
            type: 'array',
            items: {
              type: 'object',
              required: ['id'],
              properties: { id: { type: 'string' }, name: { type: 'string' } },
            },
          },
        },
      };
      const built = compileFormDefinition({
        schema,
        collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
      });
      if (!built.success) throw Error(JSON.stringify(built.diagnostics));
      TestBed.configureTestingModule({
        providers: [
          provideSchemaControls({
            frame: Frame,
            controls: { text: { use: 'input' } },
          }),
        ],
      });
      const fixture = TestBed.createComponent(Host);
      const host = fixture.componentInstance;
      const a = { id: 'a', name: 'same' },
        b = { id: 'b', name: 'same' };
      const value = { rows: [a, b] };
      host.config.set({
        schema,
        definition: built.definition,
        value,
        baselineValue: value,
        formId: 'rows',
        locale: 'en',
        validator: { validate: () => ({ valid: true, issues: [] }) },
      });
      fixture.detectChanges();
      const editor = host.editor;
      const apply = host.propose.bind(host);
      host.propose = (op) => {
        apply(op);
        editor.confirmOperation(op, host.config().value);
      };
      const field = fixture.debugElement
        .queryAll(By.directive(Frame))
        .map((el) => el.injector.get(Frame).state)
        .find((s) => s.path().at(-1) === 'name')!;
      field.formField().value.set('edited');
      const address = { collectionPath: ['rows'], itemId: 'a' };
      expect(editor.hasPendingInput()).toBe(true);
      if (remove) {
        expect(editor.requestRemoveItem(address).success).toBe(true);
        expect(editor.hasPendingInput()).toBe(false);
        expect(
          editor.requestInsertItem(['rows'], 'a', a, {
            kind: 'after',
            itemId: 'b',
          }).success,
        ).toBe(true);
      } else {
        expect(
          editor.requestMoveItem(address, { kind: 'after', itemId: 'b' })
            .success,
        ).toBe(true);
      }
      expect(editor.hasPendingInput()).toBe(!remove);
      fixture.detectChanges();
      expect(host.config().value).toEqual({
        rows: [b, remove ? a : { ...a, name: 'edited' }],
      });
      expect(editor.hasPendingInput()).toBe(false);
    },
  );
}

it('keeps save and close guarded until a coalesced local acceptance reaches the owner', () => {
  const { host, title, editor, fixture } = mount();
  const owner = signal(host.config().value);
  const during: boolean[] = [];
  host.propose = (op) => {
    host.actions.push(op);
    during.push(host.canSave() === true);
    const result = editor.applyOperation(op, owner);
    if (!result.success) throw Error('acceptance failed');
    host.config.update((c) => ({ ...c, value: owner() }));
  };
  title.formField().value.set('casax');
  title.formField().value.set('casaxy');
  expect(host.canSave()).toBe(false);
  expect(owner()).toMatchObject({ title: 'casa' });
  fixture.detectChanges();
  expect(host.actions).toHaveLength(1);
  expect(during).toEqual([false]);
  expect(owner()).toMatchObject({ title: 'casaxy' });
  expect(editor.snapshot()?.value).toBe(owner());
  expect(host.canSave()).toBe(true);
});
