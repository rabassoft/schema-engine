// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  Component,
  inject,
  Input,
  Output,
  model,
  signal,
  ViewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { transformedValue } from '@angular/forms/signals';
import {
  compileFormDefinition,
  type FormOperation,
} from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  provideSchemaControls,
  provideSchemaEngineAngularNative,
  SCHEMA_CONTROL,
  SchemaControlOutlet,
  type AngularControlledFormConfig,
} from '../dist/index.js';
import { SchemaItemDirective } from '../dist/item.js';
import { afterEach, expect, it } from 'vitest';

@Component({
  template: `<input
    [value]="raw()"
    (input)="raw.set($any($event.target).value)"
  />`,
})
class LocalNumber {
  value = model<number | null>(null);
  raw = transformedValue(this.value, {
    parse: (s: string) =>
      !s
        ? { value: null }
        : /^\d+(,\d+)?$/.test(s)
          ? { value: Number(s.replace(',', '.')) }
          : { error: { kind: 'parse', message: 'Not numeric' } },
    format: (v) => (v == null ? '' : String(v).replace('.', ',')),
  });
}
// Supply the model metadata when Vitest runs without the Angular compiler.
(
  Input({ isSignal: true, alias: 'value' } as Parameters<
    typeof Input
  >[0]) as PropertyDecorator
)(LocalNumber.prototype, 'value');
(Output('valueChange') as PropertyDecorator)(LocalNumber.prototype, 'value');
@Component({
  imports: [SchemaControlOutlet],
  template: `<ng-container schemaControl />{{ state.errors()[0] }}`,
})
class Frame {
  state = inject(SCHEMA_CONTROL);
}

@Component({
  imports: [SchemaFormDirective],
  template: `<form
    [schemaForm]="config()"
    (schemaOperation)="edit($event)"
    (schemaWizardIntention)="intentions.push($event)"
  ></form>`,
})
class Host {
  @ViewChild(SchemaFormDirective) editor!: SchemaFormDirective<object>;
  config = signal<AngularControlledFormConfig<object>>(null!);
  operations: FormOperation[] = [];
  intentions: unknown[] = [];
  edit(op: FormOperation) {
    this.operations.push(op);
    if (op.type === 'set-value' || op.type === 'remove-value') {
      const value: Record<string, unknown> = { ...this.config().value };
      const key = String(op.path[0]);
      if (op.type === 'set-value') value[key] = op.value;
      else delete value[key];
      this.config.update((c) => ({ ...c, value }));
    }
  }
}
afterEach(() => {
  TestBed.resetTestingModule();
});
function mount(
  custom = false,
  locale = 'es-ES',
  type = 'number',
  value: object = {},
  step?: string,
) {
  const schema = {
    type: 'object',
    properties: { n: { type }, other: { type: 'number' } },
  };
  const result = compileFormDefinition({
    schema,
    ...(step
      ? {
          uiSchema: {
            presentation: [
              {
                id: 'wizard',
                kind: 'wizard',
                label: 'Wizard',
                steps: ['n', 'other'].map((id) => ({
                  kind: 'wizard-step',
                  id,
                  label: id,
                  children: [id],
                })),
              },
            ],
          },
        }
      : {}),
  });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  TestBed.configureTestingModule({
    providers: [
      custom
        ? provideSchemaControls({
            frame: Frame,
            controls: { number: { use: LocalNumber } },
          })
        : provideSchemaEngineAngularNative(),
    ],
  });
  const f = TestBed.createComponent(Host);
  const host = f.componentInstance;
  host.config.set({
    schema,
    definition: result.definition,
    value,
    baselineValue: value,
    formId: 'parse',
    locale,
    validator: { validate: () => ({ valid: true, issues: [] }) },
    text: (key, s) => (key.startsWith('issue.') ? 'Translated' : s),
    ...(step ? { wizardState: { selectedStepId: step } } : {}),
  });
  document.body.append(f.nativeElement as HTMLElement);
  f.detectChanges();
  const input = (f.nativeElement as HTMLElement).querySelectorAll('input')[
    step === 'other' ? 1 : 0
  ] as HTMLInputElement;
  function typeText(text: string, el = input) {
    el.focus();
    f.detectChanges();
    for (let i = 1; i <= Math.max(text.length, 1); i++) {
      el.value = text.slice(0, i);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      f.detectChanges();
    }
    el.blur();
    f.detectChanges();
  }
  return { host, f, input, typeText, editor: host.editor };
}
for (const custom of [false, true]) {
  for (const [text, stored] of [
    ['12.5', 12],
    ['1.2', 1],
    ['1,234.5', 1.234],
    ['abc', undefined],
    ['12,', 12],
    ['-', undefined],
    ['12,5', 12.5],
  ] as const)
    it(
      'preserves ' + text + ' and reports parse state, custom=' + custom,
      () => {
        const { host, f, input, typeText, editor } = mount(custom);
        typeText(text);
        expect(input.value).toBe(text);
        expect(host.config().value).toEqual(
          stored === undefined ? {} : { n: stored },
        );
        const valid = text === '12,5';
        expect(editor.snapshot()?.valid).toBe(valid);
        expect(editor.parseErrors()).toMatchObject(
          valid
            ? []
            : [
                {
                  path: ['n'],
                  message: 'Translated',
                  code: custom
                    ? 'parse'
                    : text === '-' || text === '12,'
                      ? 'incomplete'
                      : 'invalid',
                },
              ],
        );
        expect(host.operations.some((o) => o.type === 'remove-value')).toBe(
          false,
        );
        if (custom) {
          const state = (
            f.debugElement.query(By.directive(Frame)).componentInstance as Frame
          ).state;
          expect(state.invalid()).toBe(!valid);
          expect(state.errors()).toEqual(valid ? [] : ['Translated']);
        } else if (!valid) {
          expect(input.getAttribute('aria-invalid')).toBe('true');
          expect((f.nativeElement as HTMLElement).textContent).toContain(
            'Translated',
          );
        }
        typeText('4');
        expect(editor.snapshot()?.valid).toBe(true);
        expect(editor.parseErrors()).toEqual([]);
        typeText('');
        expect(host.config().value).toEqual({});
      },
    );
  it(
    'keeps invalid input on equal and sibling replacement until explicit discard, custom=' +
      custom,
    () => {
      const { host, f, input, typeText, editor } = mount(
        custom,
        'en-US',
        'integer',
        { n: 5 },
      );
      typeText('abc');
      expect(editor.snapshot()?.valid).toBe(false);
      for (const value of [{ n: 5 }, { n: 5, other: 7 }]) {
        host.config.update((c) => ({ ...c, value }));
        f.detectChanges();
        expect(input.value).toBe('abc');
        expect(editor.parseErrors()).toHaveLength(1);
        expect(editor.snapshot()?.valid).toBe(false);
        expect(editor.getValidationSnapshot()?.valid).toBe(true);
        expect(editor.snapshot()?.fields[0]?.valid).toBe(true);
      }
      editor.discardPendingInput();
      f.detectChanges();
      expect(editor.parseErrors()).toEqual([]);
      expect(input.value).toBe('5');
    },
  );
}
for (const step of ['n', 'other'])
  it('blocks wizard actions on ' + step, () => {
    const { editor, typeText, host } = mount(
      false,
      'en-US',
      'integer',
      {},
      step,
    );
    typeText('abc');
    expect(editor.parseErrors()).toHaveLength(1);
    const result =
      step === 'n'
        ? editor.requestWizardNext()
        : editor.requestWizardComplete();
    expect(
      editor.snapshot()?.wizard?.controls[step === 'n' ? 'next' : 'complete'],
    ).toBe(false);
    expect(result.diagnostics).toMatchObject([
      { code: 'PENDING_INPUT', dataPath: [step] },
    ]);
    expect(result.effects.intentionEmitted).toBe(false);
    expect(host.intentions).toEqual([]);
  });
const schema = {
  type: 'object',
  properties: {
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' }, n: { type: 'number' } },
      },
    },
  },
};
const rows = compileFormDefinition({
  schema,
  collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
  uiSchema: {
    fields: { rows: { item: { presentation: ['n'], unlisted: 'omit' } } },
  },
});
if (!rows.success) throw Error(JSON.stringify(rows.diagnostics));
const definition = rows.definition;
@Component({
  imports: [SchemaItemDirective],
  template: '<div [schemaItem]="$any(config())"></div>',
})
class Selected {
  @ViewChild(SchemaItemDirective) editor!: SchemaItemDirective<object>;
  config = signal({
    schema,
    definition,
    collection: ['rows'],
    itemId: 'a',
    value: {
      rows: [
        { id: 'a', n: 2 },
        { id: 'b', n: 2 },
      ],
    },
  });
}
it('resets transformed input between equal rows in /item', () => {
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({
        frame: Frame,
        controls: { number: { use: LocalNumber } },
      }),
    ],
  });
  const f = TestBed.createComponent(Selected);
  f.detectChanges();
  const { editor, config } = f.componentInstance;
  const input = (f.nativeElement as HTMLElement).querySelector(
    'input',
  ) as HTMLInputElement;
  input.value = 'bad';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  f.detectChanges();
  expect(editor.snapshot()?.valid).toBe(false);
  expect(editor.parseErrors()[0]?.path).toEqual(['rows', 0, 'n']);
  config.update((c) => ({ ...c, itemId: 'b' }));
  f.detectChanges();
  expect(editor.snapshot()?.valid).toBe(true);
  expect(editor.parseErrors()).toEqual([]);
  expect((f.nativeElement as HTMLElement).querySelector('input')?.value).toBe(
    '2',
  );
});
for (const custom of [false, true])
  it(
    'keeps a pending parse error through sibling edits, custom=' + custom,
    () => {
      const { host, f, input, typeText, editor } = mount(
        custom,
        'en-US',
        'integer',
        { n: 5 },
      );
      typeText('bad');
      typeText(
        '3',
        (f.nativeElement as HTMLElement).querySelectorAll('input')[1],
      );
      expect(input.value).toBe('bad');
      expect(editor.snapshot()?.valid).toBe(false);
      expect(host.config().value).toEqual({ n: 5, other: 3 });
      host.config.update((c) => ({ ...c, value: { n: 7, other: 3 } }));
      f.detectChanges();
      expect(editor.parseErrors()).toEqual([]);
      expect(input.value).toBe('7');
    },
  );
it('restores a mapped draft and clears its parse error', () => {
  const { f, input, typeText, editor } = mount(true, 'es-ES', 'number', {
    n: 5,
  });
  typeText('13.');
  const state = (
    f.debugElement.query(By.directive(Frame)).componentInstance as Frame
  ).state;
  expect(state.invalid()).toBe(true);
  state.restore();
  f.detectChanges();
  expect(editor.snapshot()?.valid).toBe(true);
  expect(input.value).toBe('5');
});
for (const condition of ['visibleWhen', 'enabledWhen'])
  for (const custom of [true, false])
    it(
      'discards the parse draft on ' + condition + ', custom=' + custom,
      () => {
        const { host, f, editor, typeText } = mount(custom, 'en-US', 'number', {
          n: 2,
          other: 1,
        });
        const schema = host.config().schema;
        const built = compileFormDefinition({
          schema,
          uiSchema: {
            fields: { n: { [condition]: { path: ['other'], equals: 1 } } },
          },
        });
        if (!built.success) throw Error(JSON.stringify(built.diagnostics));
        host.config.update((c) => ({ ...c, definition: built.definition }));
        f.detectChanges();
        const inputs = () =>
          Array.from(
            (f.nativeElement as HTMLElement).querySelectorAll('input'),
          );
        typeText('bad', inputs()[0]);
        expect(editor.parseErrors()).toHaveLength(1);
        typeText('2', inputs().at(-1));
        expect(editor.parseErrors()).toEqual([]);
        typeText('1', inputs().at(-1));
        expect(editor.parseErrors()).toEqual([]);
        expect(inputs()[0]?.value).toBe('2');
      },
    );

for (const custom of [false, true])
  for (const delay of [0, 100, 150, 250]) {
    it(
      'preserves decimal input while echoes arrive, delay=' +
        delay +
        ', mapped=' +
        custom,
      () => {
        const { host, f, input, editor } = mount(custom);
        const send = host.edit.bind(host);
        const queue: { time: number; op: FormOperation }[] = [];
        let now = 0;
        host.edit = (op) => queue.push({ time: now + delay, op });
        function flush() {
          while (queue.length && queue[0]!.time <= now) {
            send(queue.shift()!.op);
            f.detectChanges();
          }
        }
        input.focus();
        f.detectChanges();
        for (const ch of '12,5') {
          flush();
          input.value += ch;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          f.detectChanges();
          flush();
          now += 120;
        }
        now += 500;
        flush();
        expect(input.value).toBe('12,5');
        expect(host.config().value).toEqual({ n: 12.5 });
        expect(host.operations).toHaveLength(3);
        expect(editor.snapshot()?.valid).toBe(true);
      },
    );
  }
for (const custom of [true, false]) {
  it(
    'keeps only the error of the surviving identity after a reorder and deletion, mapped=' +
      custom,
    () => {
      TestBed.configureTestingModule({
        providers: [
          custom
            ? provideSchemaControls({
                frame: Frame,
                controls: { number: { use: LocalNumber } },
              })
            : provideSchemaEngineAngularNative(),
        ],
      });
      const f = TestBed.createComponent(Host);
      const rest = {
        schema,
        definition,
        locale: 'es',
        formId: 'list',
        baselineValue: {},
        validator: { validate: () => ({ valid: true, issues: [] }) },
      };
      const a = { id: 'a', n: 2 },
        b = { id: 'b', n: 2 };
      const show = (items: (typeof a)[]) => {
        f.componentInstance.config.set({ ...rest, value: { rows: items } });
        f.detectChanges();
      };
      const write = () => {
        const el = (f.nativeElement as HTMLElement).querySelectorAll(
          'input',
        )[1]!;
        el.value = 'abc';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        f.detectChanges();
      };
      show([a, b]);
      write();
      show([b, a]);
      const { editor } = f.componentInstance;
      expect(editor.parseErrors().map((e) => e.path)).toEqual([
        ['rows', 0, 'n'],
      ]);
      write();
      expect(editor.parseErrors()).toHaveLength(2);
      show([b]);
      expect(editor.parseErrors().map((e) => e.path)).toEqual([
        ['rows', 0, 'n'],
      ]);
      expect(editor.snapshot()?.valid).toBe(false);
      show([]);
      expect(editor.parseErrors()).toEqual([]);
    },
  );
  it(
    'clears only on explicit reset or a different owner value in /item, mapped=' +
      custom,
    () => {
      TestBed.configureTestingModule({
        providers: [
          custom
            ? provideSchemaControls({
                frame: Frame,
                controls: { number: { use: LocalNumber } },
              })
            : provideSchemaEngineAngularNative(),
        ],
      });
      const f = TestBed.createComponent(Selected);
      document.body.append(f.nativeElement as HTMLElement);
      f.detectChanges();
      const { editor, config } = f.componentInstance;
      const el = (f.nativeElement as HTMLElement).querySelector('input')!;
      const write = () => {
        el.focus();
        el.value = 'abc';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        f.detectChanges();
      };
      write();
      config.update((c) => ({ ...c, value: structuredClone(c.value) }));
      f.detectChanges();
      expect(editor.parseErrors()).toHaveLength(1);
      editor.discardPendingInput();
      f.detectChanges();
      expect(editor.parseErrors()).toEqual([]);
      expect(el.value).toBe('2');
      write();
      config.update((c) => ({ ...c, value: { rows: [{ id: 'a', n: 4 }] } }));
      f.detectChanges();
      expect(el.value).toBe('4');
      expect(editor.snapshot()?.valid).toBe(true);
    },
  );
}
it('does not retain an unaccepted numeric proposal after explicit discard', () => {
  const { host, editor, input, f } = mount(true, 'es-ES', 'number', { n: 5 });
  host.edit = () => {};
  input.focus();
  f.detectChanges();
  input.value = '6';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  f.detectChanges();
  editor.discardPendingInput();
  f.detectChanges();
  expect(input.value).toBe('5');
});

it('returns a valid unconfirmed transformed number to the owner value on blur', () => {
  const { host, input, f } = mount(true, 'es-ES', 'number', { n: 5 });
  host.edit = () => {};
  input.focus();
  f.detectChanges();
  input.value = '6';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  f.detectChanges();
  input.blur();
  f.detectChanges();
  expect(input.value).toBe('5');
});
