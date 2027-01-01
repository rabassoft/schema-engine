// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  Component,
  inject,
  EventEmitter,
  signal,
  forwardRef,
  ViewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { beforeEach, expect, it } from 'vitest';
import {
  applyFormOperation,
  compileFormDefinition,
} from '@rabassoft/schema-engine';
import {
  type AngularControlledFormConfig,
  type SchemaItemConfig,
  SchemaControlOutlet,
  SchemaFormDirective,
  SchemaItemDirective,
  SCHEMA_CONTROL,
  provideSchemaControls,
} from '@rabassoft/schema-engine-angular';

type Data = { address?: unknown };
type Row = Data & { id: string };
type Operation = Parameters<typeof applyFormOperation>[2];
const nullable = {
  anyOf: [
    { type: 'object', properties: { street: { type: 'string' } } },
    { type: 'null' },
  ],
};
const initial = { address: { street: 'A' } };

@Component({
  selector: 'json-input',
  inputs: ['value'],
  outputs: ['valueChange'],
  template:
    '<button type="button" (click)="valueChange.emit(null)">Set null</button>',
})
class JsonInput {
  value: unknown = null;
  readonly valueChange = new EventEmitter<unknown>();
}

@Component({
  inputs: ['value'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ClassicJson),
      multi: true,
    },
  ],
  template: '',
})
class ClassicJson implements ControlValueAccessor {
  value: unknown = null;
  readonly writes: unknown[] = [];
  change: (v: unknown) => void = () => undefined;
  writeValue(value: unknown) {
    this.value = value;
    this.writes.push(value);
  }
  registerOnChange(fn: (v: unknown) => void) {
    this.change = fn;
  }
  registerOnTouched() {
    /* No touch events in this fixture. */
  }
}

@Component({
  imports: [SchemaControlOutlet],
  template:
    '<button type="button" (click)="state.formField().value.set(null)">Null</button><ng-container schemaControl />',
})
class Frame {
  readonly state = inject(SCHEMA_CONTROL);
}

@Component({
  imports: [SchemaFormDirective, SchemaItemDirective],
  template: `
    @if (form(); as config) {
      <form
        [schemaForm]="config"
        (schemaOperation)="apply($event)"
        (schemaDiagnostics)="diagnostics.push($event)"
      ></form>
    }
    @if (item(); as config) {
      <form
        [schemaItem]="config"
        (itemChange)="replace($event)"
        (schemaDiagnostics)="diagnostics.push($event)"
      ></form>
    }
  `,
})
class Host {
  readonly form = signal<AngularControlledFormConfig<Data> | undefined>(
    undefined,
  );
  readonly item = signal<SchemaItemConfig<{ rows: Row[] }> | undefined>(
    undefined,
  );
  readonly operations: Operation[] = [];
  readonly items: Row[] = [];
  readonly diagnostics: unknown[] = [];
  @ViewChild(SchemaFormDirective) directive!: SchemaFormDirective<Data>;
  confirm = false;
  reject = false;
  apply(op: Operation) {
    this.operations.push(op);
    if (this.reject) return;
    const config = this.form()!;
    const result = applyFormOperation(config.definition, config.value, op);
    if (!result.success) throw Error(JSON.stringify(result.diagnostics));
    if (this.confirm) {
      expect(this.directive.confirmOperation(op, result.value).success).toBe(
        true,
      );
    }
    this.form.set({ ...config, value: result.value });
  }
  replace(row: Row) {
    this.items.push(row);
    const config = this.item()!;
    this.item.set({
      ...config,
      value: {
        rows: config.value.rows.map((old) => (old.id === row.id ? row : old)),
      },
    });
  }
}

beforeEach(() => TestBed.resetTestingModule());

async function render(
  mode: 'form' | 'item',
  data: Data,
  shape: unknown,
  options: {
    required?: boolean;
    legacy?: boolean;
    custom?: boolean;
    disabled?: boolean;
    outlet?: boolean | 'classic';
  } = {},
) {
  const descriptor = options.legacy
    ? {}
    : {
        jsonValues: true,
        ...(options.outlet
          ? { use: options.outlet === 'classic' ? ClassicJson : JsonInput }
          : {}),
      };
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({
        frame: Frame,
        controls: {
          opaque: descriptor,
          json: descriptor,
          custom: descriptor,
          select: descriptor,
          text: descriptor,
        },
        choose: () => (options.custom ? 'custom' : undefined),
      }),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  const item = mode === 'item';
  const record = {
    type: 'object',
    properties: {
      ...(item ? { id: { type: 'string' } } : {}),
      address: shape,
      ...(options.disabled ? { active: { type: 'boolean' } } : {}),
    },
    required: [
      ...(item ? ['id'] : []),
      ...(options.required ? ['address'] : []),
    ],
  };
  const schema = item
    ? { type: 'object', properties: { rows: { type: 'array', items: record } } }
    : record;
  const fields = {
    address: options.disabled
      ? {
          enabledWhen: {
            ...(item ? { scope: 'item' } : {}),
            path: ['active'],
            equals: true,
          },
        }
      : {},
  };

  const built = compileFormDefinition({
    schema,
    ...(item
      ? {
          collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
          uiSchema: {
            fields: {
              rows: {
                item: { fields, presentation: ['address'], unlisted: 'omit' },
              },
            },
          },
        }
      : { uiSchema: { fields, presentation: ['address'], unlisted: 'omit' } }),
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  const { definition } = built;
  if (item)
    host.item.set({
      schema,
      definition,
      value: {
        rows: [
          { id: 'one', ...data },
          { id: 'two', address: 'B' },
        ],
      },
      baselineValue: {
        rows: [
          { id: 'one', ...data },
          { id: 'two', address: 'B' },
        ],
      },
      collection: ['rows'],
      itemId: 'one',
    });
  else
    host.form.set({
      schema,
      definition,
      value: data,
      baselineValue: data,
      formId: 'json',
      validator: { validate: () => ({ valid: true, issues: [] }) },
    });
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  await flush();
  const frame: Frame = fixture.debugElement
    .query(By.directive(Frame))
    .injector.get(Frame);
  const buffer = frame.state.formField().value;
  expect(host.operations).toEqual([]);
  expect(host.items).toEqual([]);
  return { host, buffer, flush, fixture, state: frame.state };
}

for (const mode of ['form', 'item'] as const) {
  for (const [name, shape, value] of [
    ['nullable', nullable, null],
    ['free JSON', true, ''],
  ] as const) {
    for (const required of [false, true])
      for (const exists of [false, true]) {
        it(`${mode} sets ${name} (required=${required}, present=${exists}) and removes only on undefined`, async () => {
          const data = exists ? initial : {};
          const { host, buffer, flush, fixture } = await render(
            mode,
            data,
            shape,
            { required },
          );
          if (value === null)
            (fixture.nativeElement as HTMLElement)
              .querySelector('button')!
              .click();
          else buffer.set(value);
          await flush();
          if (mode === 'form') {
            expect(host.operations).toMatchObject([
              {
                type: 'set-value',
                path: ['address'],
                value,
                expected: exists
                  ? { kind: 'value', value: { street: 'A' } }
                  : { kind: 'missing' },
              },
            ]);
            expect(host.form()!.value).toStrictEqual({ address: value });
          } else
            expect(host.items).toStrictEqual([{ id: 'one', address: value }]);
          expect(buffer()).toBe(value);
          buffer.set(value);
          await flush();
          buffer.set(undefined);
          await flush();
          buffer.set(undefined);
          await flush();
          if (mode === 'form') {
            expect(host.operations.map((op) => op.type)).toEqual([
              'set-value',
              'remove-value',
            ]);
            expect(host.operations[1]).toMatchObject({
              expected: { kind: 'value', value },
            });
            expect(host.form()!.value).toStrictEqual({});
          } else
            expect(host.items).toEqual([
              { id: 'one', address: value },
              { id: 'one' },
            ]);
          expect(buffer()).toBeUndefined();
          expect(host.diagnostics).toEqual([]);
        });
      }
  }
}

it('restores rejected writes and removals, including an explicit null', async () => {
  const { host, buffer, flush } = await render(
    'form',
    { address: null },
    true,
    { custom: true },
  );
  host.reject = true;
  for (const next of [undefined, '', false, 0]) {
    buffer.set(next);
    await flush();
    expect(buffer()).toBeNull();
  }
  expect(host.operations.map((op) => op.type)).toEqual([
    'remove-value',
    'set-value',
    'set-value',
    'set-value',
  ]);
  host.form.set({ ...host.form()!, value: {} });
  await flush();
  expect(buffer()).toBeUndefined();
  expect(host.operations).toHaveLength(4);
  buffer.set(null);
  await flush();
  expect(buffer()).toBeUndefined();
  expect(host.operations).toHaveLength(5);
});

it('keeps rapid selected writes on one identity and rebinds without writing', async () => {
  const { host, buffer, flush } = await render('item', {}, true, {
    custom: true,
  });
  for (const value of [null, '', false, 0, undefined]) buffer.set(value);
  expect(host.items).toEqual([
    { id: 'one', address: null },
    { id: 'one', address: '' },
    { id: 'one', address: false },
    { id: 'one', address: 0 },
    { id: 'one' },
  ]);
  await flush();
  host.item.set({ ...host.item()!, itemId: 'two' });
  await flush();
  expect(buffer()).toBe('B');
  expect(host.items).toHaveLength(5);
  buffer.set(null);
  await flush();
  expect(host.item()!.value.rows).toStrictEqual([
    { id: 'one' },
    { id: 'two', address: null },
  ]);
});

it('keeps disabled fields unchanged', async () => {
  const { host, buffer, flush, state } = await render(
    'form',
    initial,
    nullable,
    {
      disabled: true,
    },
  );
  expect(state.formField().disabledReasons()[0]?.fieldTree).toBe(
    state.formField,
  );
  buffer.set(null);
  await flush();
  expect(buffer()).toEqual(initial.address);
  expect(host.operations).toEqual([]);
});

it('keeps the previous clear signal without opt-in', async () => {
  const { host, buffer, flush } = await render('form', initial, nullable, {
    legacy: true,
  });
  buffer.set(null);
  await flush();
  expect(host.operations).toMatchObject([{ type: 'remove-value' }]);
  expect(buffer()).toBeNull();
});

it('keeps declared empty choices and clears selections with null even with a shared descriptor', async () => {
  const { host, buffer, flush } = await render(
    'form',
    { address: 'A' },
    { type: 'string', enum: ['A', ''] },
  );
  buffer.set('');
  await flush();
  buffer.set(null);
  await flush();
  expect(host.operations).toMatchObject([
    { type: 'set-value', value: '' },
    { type: 'remove-value' },
  ]);
});

it('keeps empty free text as a removal', async () => {
  const { host, buffer, flush } = await render(
    'form',
    { address: 'A' },
    { type: 'string' },
  );
  buffer.set('');
  await flush();
  expect(host.operations).toMatchObject([{ type: 'remove-value' }]);
});

for (const mode of ['form', 'item'] as const) {
  it(`round-trips JSON through a mounted Signal Forms control in ${mode}`, async () => {
    const { fixture, host, flush, buffer } = await render(mode, {}, true, {
      outlet: true,
    });
    const control: JsonInput = fixture.debugElement
      .query(By.directive(JsonInput))
      .injector.get(JsonInput);
    expect(control.value).toBeUndefined();
    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('json-input button')!
      .click();
    await flush();
    expect(buffer()).toBeNull();
    for (const next of ['', { street: 'x' }, [0, false, null], undefined]) {
      control.valueChange.emit(next);
      await flush();
      expect(buffer()).toEqual(next);
    }
    if (mode === 'form') {
      expect(host.operations).toMatchObject([
        { type: 'set-value', value: null },
        { type: 'set-value', value: '' },
        { type: 'set-value', value: { street: 'x' } },
        { type: 'set-value', value: [0, false, null] },
        { type: 'remove-value' },
      ]);
      host.form.set({ ...host.form()!, value: { address: null } });
    } else {
      expect(host.items).toEqual([
        { id: 'one', address: null },
        { id: 'one', address: '' },
        { id: 'one', address: { street: 'x' } },
        { id: 'one', address: [0, false, null] },
        { id: 'one' },
      ]);
      host.item.set({
        ...host.item()!,
        value: { rows: [{ id: 'one', address: null }] },
      });
    }
    await flush();
    expect(control.value).toBeNull();
    expect(host.operations.length + host.items.length).toBe(5);
    expect(host.diagnostics).toEqual([]);
  });
}

for (const mode of ['form', 'item'] as const) {
  it(`delivers absent JSON to a classic ${mode} control before its first edit`, async () => {
    const { fixture, host, flush } = await render(mode, {}, nullable, {
      outlet: 'classic',
    });
    const editor = fixture.debugElement
      .query(By.directive(ClassicJson))
      .injector.get(ClassicJson);
    expect(editor.writes).toStrictEqual([undefined]);
    editor.change(null);
    await flush();
    if (mode === 'item')
      expect(host.items).toStrictEqual([{ id: 'one', address: null }]);
    else expect(host.form()!.value).toStrictEqual({ address: null });
    expect(host.diagnostics).toEqual([]);
  });

  it(`guards functional writes on disabled ${mode} controls`, async () => {
    const { host, buffer, flush } = await render(mode, initial, nullable, {
      disabled: true,
    });
    buffer.update(() => null);
    await flush();
    expect(buffer()).toEqual(initial.address);
    expect(host.operations).toEqual([]);
    expect(host.items).toEqual([]);
  });

  it(`forwards consecutive functional writes once in ${mode}`, async () => {
    const { host, buffer, flush } = await render(mode, {}, true);
    host.confirm = true;
    const seen: unknown[] = [];
    for (const next of [null, '', undefined, undefined]) {
      buffer.update((previous) => {
        seen.push(previous);
        return next;
      });
    }
    expect(seen).toStrictEqual([undefined, null, '', undefined]);
    if (mode === 'item')
      expect(host.items).toStrictEqual([
        { id: 'one', address: null },
        { id: 'one', address: '' },
        { id: 'one' },
      ]);
    else
      expect(host.operations).toMatchObject([
        { type: 'set-value', value: null, expected: { kind: 'missing' } },
        {
          type: 'set-value',
          value: '',
          expected: { kind: 'value', value: null },
        },
        { type: 'remove-value', expected: { kind: 'value', value: '' } },
      ]);
    await flush();
    expect(buffer()).toBeUndefined();
    expect(host.operations.length + host.items.length).toBe(3);
    expect(host.diagnostics).toEqual([]);
  });
}

for (const outlet of [false, true]) {
  for (const [data, next] of [
    [{}, null],
    [initial, ''],
  ] as const) {
    it(`preserves accepted ${JSON.stringify(next)} before a rejected removal (outlet=${outlet})`, async () => {
      const { fixture, buffer, host, flush } = await render(
        'form',
        data,
        true,
        { outlet },
      );
      host.confirm = true;
      const write = (value: unknown) => {
        if (outlet)
          fixture.debugElement
            .query(By.directive(JsonInput))
            .injector.get(JsonInput)
            .valueChange.emit(value);
        else buffer.set(value);
      };
      write(next);
      host.reject = true;
      write(undefined);
      expect(host.operations).toMatchObject([
        { type: 'set-value', value: next },
        { type: 'remove-value', expected: { kind: 'value', value: next } },
      ]);
      await flush();
      expect(buffer()).toBe(next);
      expect(host.form()!.value).toStrictEqual({ address: next });
      expect(host.operations).toHaveLength(2);
      expect(host.diagnostics).toEqual([]);
    });
  }
}

it('reads the last confirmed value after a rejected synchronous write', async () => {
  const { host, buffer, flush } = await render('form', {}, true);
  host.confirm = true;
  buffer.set(null);
  host.reject = true;
  buffer.set(undefined);
  host.reject = false;
  buffer.update((previous) => {
    expect(previous).toBeNull();
    return '';
  });
  await flush();
  expect(host.form()!.value).toStrictEqual({ address: '' });
  expect(host.operations).toHaveLength(3);
  expect(host.diagnostics).toEqual([]);
});

for (const mode of ['form', 'item'] as const) {
  for (const [name, address] of [
    ['dictionary', Object.assign(Object.create(null) as object, { k: 'x' })],
    [
      'ordinary key',
      JSON.parse(
        '{"k":"x","hasOwnProperty":"ok","__proto__":42,"constructor":false}',
      ) as unknown,
    ],
    ['nested key', { k: { v: 'x', hasOwnProperty: null } }],
    ['frozen array', Object.freeze([Object.freeze({ k: 'x' })])],
  ] as const) {
    it(`rebinds ${name} silently as one JSON value in ${mode}`, async () => {
      const { host, state, buffer, flush } = await render(
        mode,
        { address: { k: { v: 'old' } } },
        true,
      );
      if (mode === 'form')
        host.form.update((c) => ({ ...c!, value: { address } }));
      else
        host.item.update((c) => ({
          ...c!,
          value: { rows: [{ id: 'one', address }] },
        }));
      await flush();
      expect(buffer()).toEqual(address);
      expect(state.value()).toEqual(address);
      expect(state.formField().controlValue()).toEqual(address);
      expect(Object.keys(state.formField)).toEqual([]);
      expect(host.operations).toEqual([]);
      expect(host.items).toEqual([]);
      expect(host.diagnostics).toEqual([]);
      if (mode === 'form') expect(host.directive.hasPendingInput()).toBe(false);
    });
  }

  for (const outlet of [true, 'classic'] as const) {
    it(`edits and restores opaque JSON via ${outlet === true ? 'model' : 'accessor'} in ${mode}`, async () => {
      const original = Object.freeze({ street: 'A', hasOwnProperty: 'data' });
      const { host, state, fixture, flush, buffer } = await render(
        mode,
        { address: original },
        nullable,
        { outlet },
      );
      const control =
        outlet === true
          ? fixture.debugElement
              .query(By.directive(JsonInput))
              .injector.get(JsonInput)
          : fixture.debugElement
              .query(By.directive(ClassicJson))
              .injector.get(ClassicJson);
      expect(control.value).toEqual(original);
      const child = { hasOwnProperty: false, key: 'new' };
      const next = [child];
      if (control instanceof JsonInput) control.valueChange.emit(next);
      else control.change(next);
      await flush();
      expect(state.formField().dirty()).toBe(true);
      expect(Reflect.ownKeys(child)).toEqual(['hasOwnProperty', 'key']);
      expect(buffer()).toEqual(next);
      expect(state.value()).toEqual(next);
      expect(state.canRestore()).toBe(true);
      state.restore();
      await flush();
      expect(control.value).toEqual(original);
      expect(buffer()).toEqual(original);
      expect(state.value()).toEqual(original);
      if (mode === 'form') {
        expect(host.operations).toMatchObject([
          {
            type: 'set-value',
            value: next,
            expected: { kind: 'value', value: original },
          },
          {
            type: 'set-value',
            value: original,
            expected: { kind: 'value', value: next },
          },
        ]);
        expect(host.directive.hasPendingInput()).toBe(false);
      } else {
        host.item.update((c) => ({ ...c!, itemId: 'two' }));
        await flush();
        expect(control.value).toBe('B');
        expect(host.items).toEqual([
          { id: 'one', address: next },
          { id: 'one', address: original },
        ]);
      }
      expect(host.diagnostics).toEqual([]);
    });
  }
}
it('rolls back a rejected JSON edit and keeps touch and reset local', async () => {
  const { host, buffer, state, flush } = await render(
    'form',
    { address: { k: 1, hasOwnProperty: true } },
    true,
  );
  host.reject = true;
  const field = state.formField();
  field.markAsTouched();
  buffer.update(() => ({ k: 2, hasOwnProperty: false }));
  await flush();
  expect(buffer()).toEqual({ k: 1, hasOwnProperty: true });
  expect(field.touched()).toBe(true);
  field.reset();
  expect(field.touched()).toBe(false);
  expect(field.dirty()).toBe(false);
  expect(host.operations).toHaveLength(1);
  expect(host.directive.hasPendingInput()).toBe(false);
});

for (const mode of ['form', 'item'] as const) {
  it(`keeps legacy clearing for a frozen JSON array in ${mode}`, async () => {
    const address = Object.freeze([Object.freeze({ k: 0 })]);
    const { host, buffer, flush } = await render(mode, { address }, true, {
      legacy: true,
    });
    expect(buffer()).toEqual(address);
    buffer.set(null);
    await flush();
    if (mode === 'form') expect(host.form()!.value).toStrictEqual({});
    else expect(host.items).toEqual([{ id: 'one' }]);
  });

  it(`resets an atomic JSON control in ${mode} without retaining children`, async () => {
    const { state, buffer, host, flush } = await render(mode, {}, true, {
      required: true,
    });
    const field = state.formField();
    expect(field.required()).toBe(true);
    expect(field.fieldTree).toBe(state.formField);
    field.controlValue.update(() => ({ hasOwnProperty: 'data' }));
    await flush();
    expect(field.dirty()).toBe(true);
    expect(buffer()).toEqual({ hasOwnProperty: 'data' });
    field.reset([{ nested: null }]);
    await flush();
    expect(field.dirty()).toBe(false);
    expect(buffer()).toEqual([{ nested: null }]);
    expect(host.operations.length + host.items.length).toBe(2);
  });
}

it('restores rejected selected JSON and exposes the owner issue', async () => {
  const address = { k: 1, hasOwnProperty: 'x' };
  const { host, state, flush, buffer } = await render(
    'item',
    { address },
    true,
  );
  host.item.update((c) => ({
    ...c!,
    acceptItemChange: () => false,
    issues: [{ path: ['address'], code: 'bad', message: 'Check value' }],
  }));
  await flush();
  buffer.set([{ unconfirmed: true }]);
  await flush();
  expect(buffer()).toEqual(address);
  expect(state.formField().errors()[0]?.fieldTree).toBe(state.formField);
  expect(state.formField().getError('schema')?.fieldTree).toBe(state.formField);
  expect(state.formField().errorSummary()[0]?.fieldTree().value()).toEqual(
    address,
  );
  expect(state.formField().errors()).toMatchObject([
    { kind: 'schema', message: 'Check value' },
  ]);
  expect(host.items).toEqual([]);
});
