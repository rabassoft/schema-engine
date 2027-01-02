// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  Component,
  computed,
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
  applyFormOperation,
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
    properties: {
      n: { type },
      other: { type: type === 'string' ? 'string' : 'number' },
    },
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
  const state = (
    f.debugElement.query(By.directive(Frame)).componentInstance as Frame
  ).state;
  expect(state.path()).toEqual(['rows', 0, 'n']);
  expect(Object.isFrozen(state.path())).toBe(true);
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
        host.edit = (op) => host.operations.push(op);
        typeText('8', inputs()[0]);
        const pending = host.operations.at(-1)!;
        expect(editor.pendingEdits()).toEqual([['n']]);
        host.config.update((c) => ({ ...c, value: { n: 2, other: 2 } }));
        f.detectChanges();
        expect(editor.pendingEdits()).toEqual([]);
        expect(editor.rejectPendingOperation(pending)).toBe(false);
        if (custom) {
          // A condition can change before FormField has observed the new model.
          const enable = (other: number) => {
            host.config.update((c) => ({ ...c, value: { n: 2, other } }));
            f.detectChanges();
          };
          enable(1);
          typeNumber(inputs()[0]!)('9');
          enable(2);
          enable(1);
          expect(editor.pendingEdits()).toEqual([]);
          expect(inputs()[0]?.value).toBe('2');
          typeNumber(inputs()[0]!)('9');
          expect(editor.pendingEdits()).toEqual([['n']]);
        }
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
          const deadline = now;
          while (queue.length && queue[0]!.time <= deadline) {
            // Acknowledgements may release a later intent at this instant.
            now = queue[0]!.time;
            send(queue.shift()!.op);
            f.detectChanges();
          }
          now = deadline;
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
      const write = (value = 'abc') => {
        const el = (f.nativeElement as HTMLElement).querySelectorAll(
          'input',
        )[1]!;
        el.value = value;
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
      f.componentInstance.edit = (op) =>
        f.componentInstance.operations.push(op);
      show([a, b]);
      write('8');
      const first = editor.pendingEdits();
      expect(first).toEqual([['rows', 1, 'n']]);
      show([b, a]);
      expect(editor.pendingEdits()).toEqual([['rows', 0, 'n']]);
      expect(first).toEqual([['rows', 1, 'n']]);
      write('9');
      expect(editor.pendingEdits()).toHaveLength(2);
      show([a]);
      expect(editor.pendingEdits()).toEqual([['rows', 0, 'n']]);
      show([]);
      expect(editor.pendingEdits()).toEqual([]);
      document.body.append(f.nativeElement as HTMLElement);
      show([a, b]);
      f.componentInstance.edit = (op) => {
        editor.rejectOperation(op);
      };
      (f.nativeElement as HTMLElement).querySelectorAll('input')[1]!.focus();
      write('7');
      expect(editor.unresolvedRefusals()).toEqual([['rows', 1, 'n']]);
      show([b, a]);
      expect(editor.unresolvedRefusals()).toEqual([['rows', 0, 'n']]);
      show([a]);
      expect(editor.unresolvedRefusals()).toEqual([]);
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

for (const mapped of [false, true]) {
  function delayedNumber() {
    const m = mount(mapped, 'es-ES', 'number', { n: 5 });
    const { host, f, input } = m;
    const queue: FormOperation[] = [];
    host.edit = (op) => {
      queue.push(op);
      host.operations.push(op);
    };
    input.focus();
    f.detectChanges();
    const write = (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      f.detectChanges();
    };
    const confirm = () => {
      const c = host.config();
      const result = applyFormOperation(c.definition, c.value, queue.shift()!);
      if (!result.success) throw Error(JSON.stringify(result.diagnostics));
      host.config.set({ ...c, value: result.value });
      f.detectChanges();
    };
    return { ...m, queue, write, confirm };
  }
  it(
    'keeps an incomplete draft safe after refusing and blurring, mapped=' +
      mapped,
    () => {
      const { host, editor, input, write, f } = delayedNumber();
      host.edit = (op) => {
        editor.rejectOperation(op);
      };
      write('7');
      write('7,');
      input.blur();
      f.detectChanges();
      expect(input.value).toBe('7,');
      expect(editor.snapshot()?.valid).toBe(false);
      input.focus();
      f.detectChanges();
      write('7');
      expect(editor.snapshot()?.valid).toBe(true);
      expect(editor.unresolvedRefusals()).toEqual([['n']]);
      input.blur();
      f.detectChanges();
      expect(input.value).toBe('5');
      expect(editor.unresolvedRefusals()).toEqual([]);
    },
  );
  it(
    'retains the guard after an earlier same-turn acceptance, mapped=' + mapped,
    () => {
      const { host, editor, input, f } = delayedNumber();
      const seen: number[] = [];
      host.edit = (op) => {
        if (!seen.length)
          expect(editor.applyOperation(op, owner).success).toBe(true);
        else expect(editor.rejectOperation(op)).toBe(true);
        seen.push(1);
      };
      const owner = signal<Readonly<object>>(host.config().value);
      for (const text of ['6', '67']) {
        input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      host.config.update((c) => ({ ...c, value: owner() }));
      f.detectChanges();
      expect(input.value).toBe('67');
      expect(editor.unresolvedRefusals()).toEqual([['n']]);
      input.blur();
      f.detectChanges();
      expect(input.value).toBe('6');
      expect(editor.unresolvedRefusals()).toEqual([]);
    },
  );
  for (const lateRefusal of [false, true])
    it(
      'keeps a refused successor editable after settling an older proposal, lateRefusal=' +
        lateRefusal +
        ', mapped=' +
        mapped,
      () => {
        const { host, editor, input, write, confirm, queue, f } =
          delayedNumber();
        write('6');
        write('67');
        host.edit = (op) => {
          editor.rejectOperation(op);
        };
        if (lateRefusal)
          expect(editor.rejectPendingOperation(queue[0]!)).toBe(true);
        else confirm();
        f.detectChanges();
        expect(editor.unresolvedRefusals()).toEqual([['n']]);
        expect(editor.hasPendingInput()).toBe(false);
        expect(input.value).toBe('67');
        input.blur();
        f.detectChanges();
        expect(input.value).toBe(lateRefusal ? '5' : '6');
        expect(editor.unresolvedRefusals()).toEqual([]);
      },
    );
  if (mapped)
    for (const refocus of [false, true])
      it(
        'checks focus when a correction settles after a refusal, refocus=' +
          refocus,
        () => {
          const { host, editor, input, write, queue, f } = delayedNumber();
          write('6');
          write('67');
          write('67,');
          host.edit = (op) => {
            editor.rejectOperation(op);
          };
          expect(editor.rejectPendingOperation(queue[0]!)).toBe(true);
          f.detectChanges();
          if (refocus) {
            input.blur();
            f.detectChanges();
            input.focus();
          }
          input.value = '67';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          if (!refocus) input.blur();
          f.detectChanges();
          expect(editor.unresolvedRefusals()).toEqual(refocus ? [['n']] : []);
          expect(input.value).toBe(refocus ? '67' : '5');
        },
      );
  if (mapped)
    it('reconciles an explicit refusal from a mapped control after blur', () => {
      const { host, editor, input, write, f } = delayedNumber();
      host.edit = (op) => {
        editor.rejectOperation(op);
      };
      input.blur();
      f.detectChanges();
      write('67');
      expect(editor.unresolvedRefusals()).toEqual([]);
      expect(input.value).toBe('5');
    });
  if (mapped)
    it('keeps a correction observable after a late model write and a parse error', () => {
      const { host, editor, input, f } = delayedNumber();
      host.edit = (op) => {
        editor.rejectOperation(op);
      };
      input.blur();
      f.detectChanges();
      const type = typeNumber(input);
      type('67');
      type('67,');
      f.detectChanges();
      expect(input.value).toBe('67,');
      expect(editor.snapshot()?.valid).toBe(false);
      input.focus();
      f.detectChanges();
      type('67');
      expect(editor.hasPendingInput()).toBe(true);
      f.detectChanges();
      expect(editor.unresolvedRefusals()).toEqual([['n']]);
      expect(editor.hasPendingInput()).toBe(false);
      input.blur();
      f.detectChanges();
      expect(input.value).toBe('5');
    });
  it('repairs a refused queued successor after blur, mapped=' + mapped, () => {
    const { host, editor, input, write, confirm, f } = delayedNumber();
    write('6');
    write('67');
    input.blur();
    f.detectChanges();
    host.edit = (op) => {
      editor.rejectOperation(op);
    };
    confirm();
    f.detectChanges();
    expect(editor.unresolvedRefusals()).toEqual([]);
    expect(input.value).toBe('6');
  });
  if (mapped)
    it('restores a refused draft even if the baseline already matches', () => {
      const { host, editor, input, write, f } = delayedNumber();
      host.edit = (op) => {
        editor.rejectOperation(op);
      };
      write('67');
      const control = (
        f.debugElement.query(By.directive(Frame)).componentInstance as Frame
      ).state;
      expect(control.canRestore()).toBe(false);
      control.restore();
      f.detectChanges();
      expect(editor.unresolvedRefusals()).toEqual([]);
      expect(input.value).toBe('5');
    });
  it('guards a refused draft through retry and blur, mapped=' + mapped, () => {
    const { host, editor, input, f, write } = delayedNumber();
    const seen: boolean[] = [];
    const submitBlocked = computed(
      () => editor.unresolvedRefusals().length > 0,
    );
    expect(submitBlocked()).toBe(false);
    host.edit = (op) => {
      seen.push(editor.rejectOperation(op), submitBlocked());
    };
    write('57');
    expect(seen).toEqual([true, true]);
    expect(input.value).toBe('57');
    expect(editor.hasPendingInput()).toBe(false);
    expect(editor.pendingEdits()).toEqual([]);
    expect(editor.snapshot()).toMatchObject({
      valid: true,
      dirty: false,
      value: { n: 5 },
    });
    const refused = editor.unresolvedRefusals();
    expect(refused).toEqual([['n']]);
    expect(Object.isFrozen(refused) && Object.isFrozen(refused[0])).toBe(true);
    host.config.update((c) => ({ ...c, value: { n: 5, other: 7 } }));
    f.detectChanges();
    expect(submitBlocked()).toBe(true);
    write('5');
    expect(submitBlocked()).toBe(false);
    write('7');
    write('78');
    expect(editor.unresolvedRefusals()).toEqual([['n']]);
    input.blur();
    f.detectChanges();
    expect(input.value).toBe('5');
    expect(submitBlocked()).toBe(false);
    expect(refused).toEqual([['n']]);
  });
  it(
    'distinguishes rejection, silence and later acceptance, mapped=' + mapped,
    () => {
      const { host, editor, input, write, confirm, f } = delayedNumber();
      const hold = host.edit.bind(host);
      host.edit = (op) => {
        editor.rejectOperation(op);
      };
      write('1');
      expect(editor.unresolvedRefusals()).toHaveLength(1);
      host.edit = hold;
      write('12');
      expect(editor.unresolvedRefusals()).toEqual([]);
      expect(editor.hasPendingInput()).toBe(true);
      confirm();
      write('123');
      confirm();
      expect(input.value).toBe('123');
      host.edit = (op) => {
        editor.rejectOperation(op);
      };
      write('');
      expect(editor.unresolvedRefusals()).toHaveLength(1);
      editor.discardPendingInput();
      f.detectChanges();
      expect(editor.unresolvedRefusals()).toEqual([]);
      expect(input.value).toBe('123');
      write('9');
      host.config.update((c) => ({ ...c, value: { n: 3 } }));
      f.detectChanges();
      expect(input.value).toBe('3');
      expect(editor.unresolvedRefusals()).toEqual([]);
      write('4');
      expect(editor.unresolvedRefusals()).toHaveLength(1);
      f.destroy();
      expect(editor.unresolvedRefusals()).toEqual([]);
    },
  );
  for (const late of [false, true])
    it(
      'guards a correction after a failed local successor, late refusal=' +
        late +
        ', mapped=' +
        mapped,
      () => {
        const { host, editor, input, write, confirm, f, queue } =
          delayedNumber();
        write('7');
        write('8');
        write('8,');
        const attempts: boolean[] = [];
        host.edit = (op) => {
          attempts.push(
            // @ts-expect-error a readonly target forces a failed local decision
            editor.applyOperation(op, signal(host.config().value).asReadonly())
              .success,
          );
        };
        if (late) expect(editor.rejectPendingOperation(queue[0]!)).toBe(true);
        else confirm();
        f.detectChanges();
        expect(attempts).toEqual([false]);
        expect(input.value).toBe('8,');
        expect(editor.hasPendingInput()).toBe(false);
        const owner = signal(host.config().value);
        host.edit = (op) => {
          attempts.push(editor.applyOperation(op, owner).success);
          host.config.update((c) => ({ ...c, value: owner() }));
        };
        input.value = '8';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        if (!editor.hasPendingInput()) expect(owner()).toEqual({ n: 8 });
        f.detectChanges();
        expect(editor.hasPendingInput()).toBe(false);
        expect(attempts).toEqual([false, true]);
        expect(owner()).toEqual({ n: 8 });
      },
    );
  it(
    'refuses only the exact pending head after dispatch, mapped=' + mapped,
    () => {
      const { host, editor, input, write, queue, f } = delayedNumber();
      const during: boolean[] = [];
      host.edit = (op) => {
        queue.push(op);
        during.push(editor.rejectPendingOperation(op));
      };
      write('7');
      const first = queue[0]!;
      expect(during).toEqual([false]);
      expect(editor.rejectPendingOperation({ ...first })).toBe(false);
      expect(editor.rejectOperation(first)).toBe(false);
      expect(editor.rejectPendingOperation(first)).toBe(true);
      expect(editor.pendingEdits()).toEqual([]);
      f.detectChanges();
      expect(input.value).toBe('5');
      expect(host.config().baselineValue).toEqual({ n: 5 });
      expect(editor.snapshot()?.valid).toBe(true);
      write('7');
      expect(queue).toHaveLength(2);
      expect(editor.rejectPendingOperation(first)).toBe(false);
      expect(editor.pendingEdits()).toEqual([['n']]);
      expect(editor.rejectPendingOperation(queue[1]!)).toBe(true);
    },
  );

  it(
    'retains the next distinct intent including removal, mapped=' + mapped,
    () => {
      const { host, editor, input, write, queue, f, confirm } = delayedNumber();
      write('7');
      write('5');
      write('0');
      write('');
      const first = queue.shift()!;
      const seen: unknown[] = [];
      host.edit = (op) => {
        seen.push(editor.pendingEdits());
        queue.push(op);
      };
      expect(editor.rejectPendingOperation(first)).toBe(true);
      expect(seen).toEqual([[['n']]]);
      expect(queue).toMatchObject([{ type: 'set-value', value: 0 }]);
      expect(input.value).toBe('');
      confirm();
      expect(queue).toMatchObject([{ type: 'remove-value' }]);
      expect(editor.pendingEdits()).toEqual([['n']]);
      confirm();
      input.blur();
      f.detectChanges();
      expect(host.config().value).toEqual({});
      expect(input.value).toBe('');
      expect(editor.pendingEdits()).toEqual([]);
    },
  );

  it(
    'leaves unfinished input and unrelated queues alone, mapped=' + mapped,
    () => {
      const { editor, write, input, queue, f } = delayedNumber();
      const other = (f.nativeElement as HTMLElement).querySelectorAll(
        'input',
      )[1]!;
      write('7');
      write('7,');
      input.blur();
      other.focus();
      typeNumber(other)('9');
      typeNumber(other)('9,');
      f.detectChanges();
      expect(editor.parseErrors()).toHaveLength(2);
      expect(editor.rejectPendingOperation(queue[0]!)).toBe(true);
      f.detectChanges();
      expect(editor.pendingEdits()).toEqual([['other']]);
      expect([input.value, other.value]).toEqual(['7,', '9,']);
      expect(editor.rejectPendingOperation(queue[1]!)).toBe(true);
      f.detectChanges();
      expect([input.value, other.value]).toEqual(['7,', '9,']);
      expect(editor.parseErrors()).toHaveLength(2);
      expect(editor.snapshot()?.valid).toBe(false);
    },
  );

  for (const reason of [
    'echo',
    'external',
    'discard',
    'destroy',
    'replacement',
  ]) {
    it('expires the proposal on ' + reason + ', mapped=' + mapped, () => {
      const { editor, write, queue, host, f, confirm } = delayedNumber();
      write('7');
      const first = queue[0]!;
      if (reason === 'echo') confirm();
      if (reason === 'discard') editor.discardPendingInput();
      if (reason === 'destroy') f.destroy();
      if (reason === 'external' || reason === 'replacement') {
        host.config.update((c) =>
          reason === 'external'
            ? { ...c, value: { n: 9 } }
            : { ...c, formId: 'new' },
        );
        f.detectChanges();
      }
      expect(editor.rejectPendingOperation(first)).toBe(false);
      expect(editor.pendingEdits()).toEqual([]);
    });
  }

  it(
    'unblocks the wizard only after the last decision, mapped=' + mapped,
    () => {
      const { host, editor, input, f } = mount(
        mapped,
        'es-ES',
        'number',
        { n: 5 },
        'n',
      );
      host.edit = (op) => host.operations.push(op);
      input.focus();
      const write = typeNumber(input);
      write('7');
      write('8');
      input.blur();
      f.detectChanges();
      expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
      expect(editor.requestWizardNext().success).toBe(false);
      expect(editor.rejectPendingOperation(host.operations[1]!)).toBe(true);
      expect(host.intentions).toEqual([]);
      expect(editor.requestWizardNext().success).toBe(true);
    },
  );

  it(
    'warns about withheld edits on blur without assuming a veto, mapped=' +
      mapped,
    () => {
      const { editor, write, queue, input, f, host, confirm } = delayedNumber();
      const diagnostics: unknown[] = [];
      editor.schemaDiagnostics.subscribe((d) => diagnostics.push(...d));
      write('1');
      input.blur();
      f.detectChanges();
      expect(diagnostics).toEqual([]);
      input.focus();
      write('8');
      input.blur();
      f.detectChanges();
      expect(diagnostics).toMatchObject([
        {
          code: 'PENDING_CONFIRMATION',
          severity: 'warning',
          parameters: { action: 'blur' },
          dataPath: ['n'],
        },
      ]);
      expect(queue).toHaveLength(1);
      expect(editor.pendingEdits()).toEqual([['n']]);
      confirm();
      expect(queue).toMatchObject([{ value: 8 }]);
      confirm();
      expect(host.config().value).toEqual({ n: 8 });
      expect(editor.pendingEdits()).toEqual([]);
    },
  );
  it(
    'guards close through the final decimal confirmation, mapped=' + mapped,
    () => {
      const { editor, write, input, f, host, confirm, queue } = delayedNumber();
      const canClose = () =>
        editor.snapshot()?.valid && !editor.pendingEdits().length;
      for (const text of ['1', '12', '12,', '12,5']) {
        write(text);
        expect(editor.pendingEdits()).toEqual([['n']]);
      }
      input.blur();
      f.detectChanges();
      expect(editor.snapshot()?.valid).toBe(true);
      expect(host.config().value).toEqual({ n: 5 });
      expect(canClose()).toBe(false);
      confirm();
      expect(queue).toMatchObject([{ value: 12.5 }]);
      expect(canClose()).toBe(false);
      confirm();
      expect(canClose()).toBe(true);
      expect(host.config().value).toEqual({ n: 12.5 });
    },
  );
  it(
    'rejects only the live numeric output and releases the field, mapped=' +
      mapped,
    () => {
      const { editor, write, host, f, input } = delayedNumber();
      const decisions: boolean[] = [];
      const ops: FormOperation[] = [];
      host.edit = (op) => {
        ops.push(op);
        if (ops.length === 1) {
          decisions.push(
            editor.rejectOperation({ ...op }),
            editor.rejectOperation(op),
            editor.rejectOperation(op),
            editor.confirmOperation(op, { n: 1 }).success,
          );
        } else {
          const c = host.config();
          const applied = applyFormOperation(c.definition, c.value, op);
          if (!applied.success) throw Error('stale operation');
          host.config.set({ ...c, value: applied.value });
          decisions.push(
            editor.confirmOperation(op, applied.value).success,
            editor.rejectOperation(op),
          );
        }
      };
      write('1');
      expect(decisions).toEqual([false, true, false, false]);
      expect(editor.pendingEdits()).toEqual([]);
      expect(editor.rejectOperation(ops[0]!)).toBe(false);
      write('12');
      write('123');
      input.blur();
      f.detectChanges();
      expect(decisions.slice(4)).toEqual([true, false, true, false]);
      expect(host.config().value).toEqual({ n: 123 });
      expect(input.value).toBe('123');
      expect(editor.pendingEdits()).toEqual([]);
    },
  );
  it(
    'drops only a refused head when successors are waiting, mapped=' + mapped,
    () => {
      const { editor, host, write, confirm, queue } = delayedNumber();
      write('1');
      write('12');
      write('123');
      const first = queue[0]!;
      expect(editor.rejectOperation(first)).toBe(false);
      const results: boolean[] = [];
      host.edit = (op) => {
        if (!results.length)
          results.push(
            editor.rejectOperation(first),
            editor.rejectOperation(op),
          );
        else queue.push(op);
      };
      confirm();
      expect(results).toEqual([false, true]);
      expect(queue).toMatchObject([{ value: 123 }]);
      confirm();
      expect(host.config().value).toEqual({ n: 123 });
      expect(editor.pendingEdits()).toEqual([]);
    },
  );
  it(
    'warns without erasing incomplete text or unrelated queues, mapped=' +
      mapped,
    () => {
      const { editor, write, input, f, host, queue, confirm } = delayedNumber();
      const seen: unknown[] = [];
      editor.schemaDiagnostics.subscribe((d) => seen.push(...d));
      write('1');
      write('12');
      write('12,');
      input.blur();
      f.detectChanges();
      expect(seen).toMatchObject([
        { code: 'PENDING_CONFIRMATION', parameters: { action: 'blur' } },
      ]);
      const other = (f.nativeElement as HTMLElement).querySelectorAll(
        'input',
      )[1]!;
      const rejected: boolean[] = [];
      host.edit = (op) => {
        rejected.push(editor.rejectOperation(op));
      };
      other.focus();
      other.value = '7';
      other.dispatchEvent(new Event('input', { bubbles: true }));
      other.blur();
      f.detectChanges();
      expect(rejected).toEqual([true]);
      expect(editor.pendingEdits()).toEqual([['n']]);
      expect(queue).toHaveLength(1);
      confirm();
      expect(rejected).toEqual([true, true]);
      expect(input.value).toBe('12,');
      expect(editor.snapshot()?.valid).toBe(false);
      expect(editor.pendingEdits()).toEqual([]);
    },
  );
  it(
    'cannot refuse a nested programmatic operation or its superseded parent, mapped=' +
      mapped,
    () => {
      const { editor, write, host } = delayedNumber();
      const decisions: boolean[] = [];
      let outer: FormOperation | undefined;
      host.edit = (op) => {
        if (!outer) {
          outer = op;
          editor.requestSetValue(['other'], 2);
        }
        decisions.push(editor.rejectOperation(op));
      };
      write('6');
      expect(decisions).toEqual([false, false]);
      expect(editor.pendingEdits()).toEqual([['n']]);
    },
  );
  it(
    'switches to synchronous confirmation without stranding later inputs, mapped=' +
      mapped,
    () => {
      const { host, editor, write, confirm, input, queue } = delayedNumber();
      write('57');
      write('58');
      write('59');
      write('59,');
      host.edit = (op) => {
        const c = host.config();
        const result = applyFormOperation(c.definition, c.value, op);
        if (!result.success) throw Error('rejected');
        host.config.set({ ...c, value: result.value });
        expect(editor.confirmOperation(op, result.value).success).toBe(true);
      };
      confirm();
      expect(host.config().value).toEqual({ n: 59 });
      expect(queue).toEqual([]);
      expect(input.value).toBe('59,');
      expect(editor.snapshot()?.valid).toBe(false);
    },
  );
  it(
    'coalesces unsent values at the bound without losing the last edit, mapped=' +
      mapped,
    () => {
      const { host, write, confirm, queue } = delayedNumber();
      for (let i = 10; i < 74; i++) write(String(i));
      write('10');
      write('5');
      expect(queue).toHaveLength(1);
      confirm();
      confirm();
      expect(queue).toEqual([]);
      expect(host.config().value).toEqual({ n: 5 });
    },
  );
  it(
    'displays the latest confirmed value between replies after blur, mapped=' +
      mapped,
    () => {
      const { host, write, confirm, input, f } = delayedNumber();
      write('57');
      write('58');
      input.blur();
      f.detectChanges();
      expect(input.value).toBe('5');
      confirm();
      expect(host.config().value).toEqual({ n: 57 });
      expect(input.value).toBe('57');
      confirm();
      expect(input.value).toBe('58');
    },
  );
  for (const invalid of [false, true])
    it(
      'can refocus while awaiting replies, mapped=' +
        mapped +
        ', invalid=' +
        invalid,
      () => {
        const { host, write, confirm, input, f, editor } = delayedNumber();
        write('57');
        write('58');
        input.blur();
        f.detectChanges();
        input.focus();
        f.detectChanges();
        if (invalid) write('5,');
        confirm();
        confirm();
        expect(host.config().value).toEqual({ n: 58 });
        expect(input.value).toBe(invalid ? '5,' : '58');
        expect(editor.snapshot()?.valid).toBe(!invalid);
      },
    );
  it(
    'cancels the tail inside synchronous acknowledgement, mapped=' + mapped,
    () => {
      const { host, editor, input, write, confirm } = delayedNumber();
      write('57');
      write('58');
      write('59');
      host.edit = (op) => {
        const c = host.config();
        const result = applyFormOperation(c.definition, c.value, op);
        if (!result.success) throw Error('rejected');
        host.config.set({ ...c, value: result.value });
        expect(editor.confirmOperation(op, result.value).success).toBe(true);
        editor.discardPendingInput();
      };
      confirm();
      expect(host.config().value).toEqual({ n: 58 });
      expect(input.value).toBe('58');
    },
  );
  it('allows immediate re-entry after cancellation, mapped=' + mapped, () => {
    const { host, editor, write, queue, confirm } = delayedNumber();
    write('57');
    write('58');
    queue.length = 0;
    editor.discardPendingInput();
    write('59');
    expect(queue).toHaveLength(1);
    confirm();
    expect(host.config().value).toEqual({ n: 59 });
  });
  it(
    'retains a refocused draft even if the first echo shares the next render, mapped=' +
      mapped,
    () => {
      const { write, confirm, input, f, editor } = delayedNumber();
      write('57');
      write('58');
      input.blur();
      f.detectChanges();
      input.focus();
      f.detectChanges();
      input.value = '5,';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      confirm();
      confirm();
      expect(input.value).toBe('5,');
      expect(editor.snapshot()?.valid).toBe(false);
    },
  );
  it(
    'replaces a focused confirmed number on an external edit, mapped=' + mapped,
    () => {
      const { host, write, confirm, input, f } = delayedNumber();
      write('57');
      confirm();
      host.config.update((c) => ({ ...c, value: { n: 9 } }));
      f.detectChanges();
      expect(input.value).toBe('9');
    },
  );
  it(
    'can re-enter the accepted number while refocused before the echo, mapped=' +
      mapped,
    () => {
      const { host, write, confirm, input, f, queue } = delayedNumber();
      write('57');
      input.blur();
      f.detectChanges();
      input.focus();
      f.detectChanges();
      write('5,0');
      input.blur();
      f.detectChanges();
      confirm();
      if (queue.length) confirm();
      expect(host.config().value).toEqual({ n: 5 });
      expect(input.value).toBe('5');
    },
  );
  it(
    'can finish a refocused draft by removing a decimal separator, mapped=' +
      mapped,
    () => {
      const { host, write, confirm, input, f, queue, editor } = delayedNumber();
      write('57');
      input.blur();
      f.detectChanges();
      input.focus();
      f.detectChanges();
      write('5,');
      confirm();
      expect(input.value).toBe('5,');
      write('5');
      input.blur();
      f.detectChanges();
      if (queue.length) confirm();
      expect(editor.snapshot()?.valid).toBe(true);
      expect(host.config().value).toEqual({ n: 5 });
      expect(input.value).toBe('5');
    },
  );
  for (const clear of [false, true])
    for (const early of [false, true])
      it(
        'serializes a return to the accepted number, mapped=' +
          mapped +
          ', clear=' +
          clear +
          ', early=' +
          early,
        () => {
          const { write, confirm, queue, editor, host, f, input } =
            delayedNumber();
          write('57');
          write('5');
          expect(queue).toHaveLength(1);
          if (early) {
            confirm();
            expect(input.value).toBe('5');
          }
          if (clear) write('');
          input.blur();
          f.detectChanges();
          for (let i = 0; i < 4 && queue.length; i++) confirm();
          expect(queue).toEqual([]);
          expect(host.config().value).toEqual(clear ? {} : { n: 5 });
          expect(input.value).toBe(clear ? '' : '5');
          expect(editor.snapshot()?.valid).toBe(true);
        },
      );
  for (const cancel of ['discard', 'conflict', 'destroy'])
    it('drops unsent edits on ' + cancel + ' mapped=' + mapped, () => {
      const { host, f, write, queue, confirm, editor } = delayedNumber();
      write('57');
      write('58');
      expect(queue).toHaveLength(1);
      expect(editor.pendingEdits()).toEqual([['n']]);
      if (cancel === 'destroy') f.destroy();
      else if (cancel === 'discard') {
        editor.discardPendingInput();
        f.detectChanges();
        confirm();
      } else {
        const c = host.config();
        host.config.set({ ...c, value: { n: 9 } });
        f.detectChanges();
        expect(
          applyFormOperation(c.definition, { n: 9 }, queue[0]!).diagnostics[0]
            ?.code,
        ).toBe('STALE_OPERATION');
      }
      expect(editor.pendingEdits()).toEqual([]);
      expect(host.operations).toHaveLength(1);
    });
  it(
    'retains a later parse error through ordered strict writes, mapped=' +
      mapped,
    () => {
      const { write, confirm, queue, host, editor, input } = delayedNumber();
      write('57');
      write('5');
      write('5,');
      confirm();
      expect(queue).toHaveLength(1);
      confirm();
      expect(host.config().value).toEqual({ n: 5 });
      expect(input.value).toBe('5,');
      expect(editor.snapshot()?.valid).toBe(false);
    },
  );
}

for (const mapped of [false, true])
  it(
    'preserves invalid input after same-turn confirmation, mapped=' + mapped,
    () => {
      const { host, editor, input, f } = mount(mapped, 'es-ES', 'number', {
        n: 5,
      });
      const sent: FormOperation[] = [];
      host.edit = (op) => {
        const c = host.config();
        const result = applyFormOperation(c.definition, c.value, op);
        if (!result.success) throw Error('rejected');
        sent.push(op);
        host.config.set({ ...c, value: result.value });
        expect(editor.confirmOperation(op, result.value).success).toBe(true);
      };
      input.focus();
      f.detectChanges();
      for (const text of ['57', '58', '58,']) {
        input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      f.detectChanges();
      expect(sent).toHaveLength(2);
      expect(host.config().value).toEqual({ n: 58 });
      expect(input.value).toBe('58,');
      expect(editor.snapshot()?.valid).toBe(false);
    },
  );

it('a selected rejection cannot overwrite a later incomplete transformed edit', () => {
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({
        frame: Frame,
        controls: { number: { use: LocalNumber } },
      }),
    ],
  });
  const f = TestBed.createComponent(Selected);
  document.body.append(f.nativeElement as HTMLElement);
  const { config } = f.componentInstance;
  config.update((c) => ({ ...c, acceptItemChange: () => false }));
  f.detectChanges();
  const input = (f.nativeElement as HTMLElement).querySelector('input')!;
  input.focus();
  f.detectChanges();
  for (const text of ['35', '35,']) {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  f.detectChanges();
  expect(input.value).toBe('35,');
  expect(f.componentInstance.editor.snapshot()?.valid).toBe(false);
  expect(config().value.rows[0]?.n).toBe(2);
});
it('continues after an incompatible integer edit does not produce an operation', () => {
  const { host, f, input, typeText } = mount(true, 'es-ES', 'integer', {
    n: 5,
  });
  input.focus();
  f.detectChanges();
  typeText('5,5');
  expect(input.value).toBe('5');
  expect(host.editor.pendingEdits()).toEqual([]);
  expect(host.operations).toEqual([]);
  typeText('6');
  input.blur();
  f.detectChanges();
  expect(host.config().value).toEqual({ n: 6 });
  expect(input.value).toBe('6');
});
it('shows only accepted selected numbers when an older echo arrives after blur', () => {
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({
        frame: Frame,
        controls: { number: { use: LocalNumber } },
      }),
    ],
  });
  const f = TestBed.createComponent(Selected);
  document.body.append(f.nativeElement as HTMLElement);
  const { config } = f.componentInstance;
  f.detectChanges();
  const input = (f.nativeElement as HTMLElement).querySelector('input')!;
  input.focus();
  f.detectChanges();
  for (const text of ['35', '37']) {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    f.detectChanges();
  }
  input.blur();
  f.detectChanges();
  config.update((c) => ({ ...c, value: { rows: [{ id: 'a', n: 35 }] } }));
  f.detectChanges();
  expect(input.value).toBe('35');
});
for (const count of [2, 64])
  it(
    'a rejection does not forget ' + count + ' earlier accepted row edits',
    () => {
      TestBed.configureTestingModule({
        providers: [
          provideSchemaControls({
            frame: Frame,
            controls: { number: { use: LocalNumber } },
          }),
        ],
      });
      const f = TestBed.createComponent(Selected);
      document.body.append(f.nativeElement as HTMLElement);
      const { config } = f.componentInstance;
      config.update((c) => ({
        ...c,
        acceptItemChange: (op: { value: number }) => op.value !== 99,
      }));
      f.detectChanges();
      const input = (f.nativeElement as HTMLElement).querySelector('input')!;
      input.focus();
      f.detectChanges();
      const values = Array.from({ length: count }, (_, i) => 10 + i);
      const last = String(values.at(-1));
      for (const text of [...values.map(String), '99', last + ',']) {
        input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        f.detectChanges();
        if (text === '99') expect(input.value).toBe(last);
      }
      for (const n of values) {
        config.update((c) => ({ ...c, value: { rows: [{ id: 'a', n }] } }));
        f.detectChanges();
        expect(input.value).toBe(last + ',');
        expect(f.componentInstance.editor.snapshot()?.valid).toBe(false);
      }
    },
  );
it('does not count a sibling operation emitted from a diagnostic as an integer acknowledgement', () => {
  const { host, editor, typeText } = mount(true, 'es-ES', 'integer', { n: 5 });
  editor.schemaDiagnostics.subscribe((d) => {
    if (d.some((x) => x.code === 'INCOMPATIBLE_OPERATION_VALUE'))
      editor.requestSetValue(['other'], 1);
  });
  typeText('5,5');
  typeText('6');
  expect(host.config().value).toEqual({ n: 6, other: 1 });
});

for (const mapped of [false, true]) {
  for (const step of ['n', 'other']) {
    for (const last of ['5', ''])
      it(
        'guards pending wizard ' +
          step +
          ' through acknowledgement and ' +
          (last || 'removal') +
          ', mapped=' +
          mapped,
        () => {
          const { host, f, input, editor } = mount(
            mapped,
            'es-ES',
            'number',
            { n: 5, other: 5 },
            step,
          );
          const queue: FormOperation[] = [];
          const seen: unknown[] = [];
          host.edit = (op) => {
            queue.push(op);
            seen.push(editor.pendingEdits());
          };
          const request = () =>
            step === 'n'
              ? editor.requestWizardNext()
              : editor.requestWizardComplete();
          const action = step === 'n' ? 'next' : 'complete';
          const button = (f.nativeElement as HTMLElement).querySelector(
            'button[id$="--' + action + '"]',
          ) as HTMLButtonElement;
          const diagnostics: unknown[] = [];
          editor.schemaDiagnostics.subscribe((d) => diagnostics.push(...d));
          input.focus();
          for (const text of ['57', last]) {
            input.value = text;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            f.detectChanges();
          }
          input.blur();
          f.detectChanges();
          expect(diagnostics.shift()).toMatchObject({
            code: 'PENDING_CONFIRMATION',
            severity: 'warning',
            parameters: { action: 'blur' },
            dataPath: [step],
          });
          for (let i = 0; i < 2; i++) {
            expect(editor.snapshot()?.valid).toBe(true);
            expect(editor.snapshot()?.wizard?.controls[action]).toBe(false);
            expect(button.disabled).toBe(true);
            button.click();
            expect(editor.pendingEdits()).toEqual([[step]]);
            expect(Object.isFrozen(editor.pendingEdits())).toBe(true);
            expect(Object.isFrozen(editor.pendingEdits()[0])).toBe(true);
            const result = request();
            expect(result.success).toBe(false);
            expect(result.effects.intentionEmitted).toBe(false);
            expect(result.diagnostics).toMatchObject([
              {
                code: 'PENDING_CONFIRMATION',
                dataPath: [step],
                parameters: { action },
              },
            ]);
            expect(diagnostics).toHaveLength(i + 1);
            expect(host.intentions).toEqual([]);
            expect(queue).toHaveLength(1);
            const c = host.config();
            const applied = applyFormOperation(
              c.definition,
              c.value,
              queue.shift()!,
            );
            if (!applied.success) throw Error('rejected');
            host.config.set({ ...c, value: applied.value });
            f.detectChanges();
          }
          expect(seen).toEqual([[[step]], [[step]]]);
          expect(editor.pendingEdits()).toEqual([]);
          expect(Object.hasOwn(host.config().value, step)).toBe(!!last);
          expect(host.intentions).toEqual([]);
          expect(button.disabled).toBe(false);
          button.click();
          expect(host.intentions).toHaveLength(1);
        },
      );
  }
  it(
    'retains the pending field after Previous and allows Next on another step, mapped=' +
      mapped,
    () => {
      const { host, editor, f, typeText } = mount(
        mapped,
        'es-ES',
        'number',
        { n: 5, other: 5 },
        'other',
      );
      host.edit = (op) => host.operations.push(op);
      typeText('8');
      expect(editor.requestWizardPrevious().success).toBe(true);
      const { requestId } = host.intentions[0] as { requestId: number };
      expect(
        editor.confirmWizardSelection({ requestId, selectedStepId: 'n' })
          .success,
      ).toBe(true);
      f.detectChanges();
      expect(editor.pendingEdits()).toEqual([['other']]);
      expect(editor.snapshot()?.wizard?.controls.next).toBe(true);
      expect(editor.requestWizardNext().success).toBe(true);
      const next = host.intentions[1] as { requestId: number };
      expect(
        editor.confirmWizardSelection({
          requestId: next.requestId,
          selectedStepId: 'other',
        }).success,
      ).toBe(true);
      f.detectChanges();
      expect(editor.requestWizardComplete().diagnostics[0]?.code).toBe(
        'PENDING_CONFIRMATION',
      );
      host.config.update((c) => ({ ...c, value: { n: 5, other: 8 } }));
      f.detectChanges();
      expect(editor.pendingEdits()).toEqual([]);
      expect(editor.requestWizardComplete().success).toBe(true);
    },
  );
  it(
    'separates parse errors, independent pending fields and explicit cancellation, mapped=' +
      mapped,
    () => {
      const { host, editor, input, f, typeText } = mount(
        mapped,
        'es-ES',
        'number',
        { n: 5, other: 5 },
        'n',
      );
      host.edit = (op) => host.operations.push(op);
      typeText('7');
      typeText('bad');
      expect(editor.requestWizardNext().diagnostics[0]?.code).toBe(
        'PENDING_INPUT',
      );
      expect(editor.pendingEdits()).toEqual([['n']]);
      expect(editor.snapshot()?.valid).toBe(false);
      host.config.update((c) => ({ ...c, value: { n: 7, other: 8 } }));
      f.detectChanges();
      expect(editor.pendingEdits()).toEqual([]);
      expect(editor.snapshot()?.valid).toBe(false);
      expect(input.value).toBe('bad');
      editor.discardPendingInput();
      f.detectChanges();
      expect(editor.snapshot()?.valid).toBe(true);
    },
  );
  it(
    'observes synchronous dispatch only until it returns, mapped=' + mapped,
    () => {
      const { host, editor, input } = mount(mapped, 'es-ES', 'number', {
        n: 5,
      });
      const seen: unknown[] = [];
      host.edit = (op) => {
        seen.push(editor.pendingEdits());
        const c = host.config();
        const applied = applyFormOperation(c.definition, c.value, op);
        if (!applied.success) throw Error('rejected');
        host.config.set({ ...c, value: applied.value });
        editor.confirmOperation(op, applied.value);
      };
      input.value = '57';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      expect(seen).toEqual([[['n']]]);
      expect(editor.pendingEdits()).toEqual([]);
    },
  );
}

it('keeps other queues through restore and handles equal copies and replacement', () => {
  const { host, editor, f, typeText } = mount(true, 'es-ES', 'number', {
    n: 5,
    other: 5,
  });
  host.edit = (op) => host.operations.push(op);
  const [first, second] = Array.from(
    (f.nativeElement as HTMLElement).querySelectorAll('input'),
  );
  typeText('6', first);
  typeText('7', second);
  expect(editor.pendingEdits()).toEqual([['n'], ['other']]);
  const state = (
    f.debugElement.query(By.directive(Frame)).componentInstance as Frame
  ).state;
  state.restore();
  f.detectChanges();
  expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(false);
  expect(editor.pendingEdits()).toEqual([['other']]);
  host.config.update((c) => ({ ...c, value: { n: 9, other: 5 } }));
  f.detectChanges();
  expect(editor.pendingEdits()).toEqual([['other']]);
  host.config.update((c) => ({ ...c, formId: 'replacement' }));
  f.detectChanges();
  expect(editor.pendingEdits()).toEqual([]);
});
for (const mapped of [false, true])
  for (const action of ['reorder', 'remove', 'same'])
    it('same-turn ' + action + ' pending path ' + mapped, () => {
      TestBed.configureTestingModule({
        providers: [
          mapped
            ? provideSchemaControls({
                frame: Frame,
                controls: { number: { use: LocalNumber } },
              })
            : provideSchemaEngineAngularNative(),
        ],
      });
      const f = TestBed.createComponent(Host),
        h = f.componentInstance;
      const a = { id: 'a', n: 1 },
        b = { id: 'b', n: 2 };
      h.config.set({
        schema,
        definition,
        locale: 'es',
        formId: 'list',
        baselineValue: { rows: [a, b] },
        value: { rows: [a, b] },
        validator: { validate: () => ({ valid: true, issues: [] }) },
      });
      f.detectChanges();
      const e = h.editor;
      let num = 0;
      h.edit = (op) => {
        num++;
        if (num === 1) {
          h.operations.push(op);
          return;
        }
        const val = {
          rows:
            action === 'remove'
              ? [{ ...b, n: 4 }]
              : action === 'same'
                ? [a, { ...b, n: 4 }]
                : [{ ...b, n: 4 }, a],
        };
        h.config.update((c) => ({ ...c, value: val }));
        const r = e.confirmOperation(op, val);
        if (!r.success) throw Error('rejected');
      };
      const ins = Array.from(
        (f.nativeElement as HTMLElement).querySelectorAll('input'),
      );
      const write = (index: number, t: string) => {
        ins[index]!.value = t;
        ins[index]!.dispatchEvent(new Event('input', { bubbles: true }));
      };
      write(0, '3');
      f.detectChanges();
      expect(e.pendingEdits()).toEqual([['rows', 0, 'n']]);
      write(1, '4');
      expect(num).toBe(2);
      const before = e.pendingEdits();
      const expected =
        action === 'remove'
          ? []
          : [['rows', action === 'reorder' ? 1 : 0, 'n']];
      f.detectChanges();
      const after = e.pendingEdits();
      expect(before).toEqual(expected);
      expect(after).toEqual(expected);
      expect(e.rejectPendingOperation(h.operations[0]!)).toBe(
        action !== 'remove',
      );
      expect(e.pendingEdits()).toEqual([]);
    });

it('retains the correction submitted during a failed integer dispatch', () => {
  const { host, f, editor, input } = mount(
    true,
    'es-ES',
    'integer',
    { n: 5 },
    'n',
  );
  host.edit = (op) => host.operations.push(op);
  let corrected = false;
  const ctrl = (
    f.debugElement.query(By.directive(Frame)).componentInstance as Frame
  ).state;
  editor.schemaDiagnostics.subscribe(() => {
    if (!corrected) {
      corrected = true;
      editor.discardPendingInput();
      ctrl.formField().value.set(6);
    }
  });
  input.value = '5,6';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  f.detectChanges();
  expect(host.operations).toMatchObject([{ type: 'set-value', value: 6 }]);
  expect(editor.pendingEdits()).toEqual([['n']]);
  expect(editor.requestWizardNext().success).toBe(false);
  host.config.update((c) => ({ ...c, value: { n: 6 } }));
  f.detectChanges();
  expect(editor.pendingEdits()).toEqual([]);
  expect(editor.requestWizardNext().success).toBe(true);
});

for (const key of ['n', 'other']) {
  it(
    'does not veto a programmatic correction from a diagnostic on ' + key,
    () => {
      const { host, editor, input, f } = mount(true, 'es-ES', 'integer', {
        n: 5,
      });
      const decisions: boolean[] = [];
      host.edit = (op) => {
        decisions.push(editor.rejectOperation(op));
        const value = { n: 5, [key]: 1 };
        host.config.update((c) => ({ ...c, value }));
        decisions.push(editor.confirmOperation(op, value).success);
      };
      editor.schemaDiagnostics.subscribe((d) => {
        if (d.some((x) => x.code === 'INCOMPATIBLE_OPERATION_VALUE'))
          editor.requestSetValue([key], 1);
      });
      input.value = '5,5';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      f.detectChanges();
      expect(decisions).toEqual([false, true]);
      expect(editor.pendingEdits()).toEqual([]);
    },
  );
}

function typeNumber(input: HTMLInputElement) {
  return (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
}

function mountSelectedNumber(acceptItemChange: () => boolean) {
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({
        frame: Frame,
        controls: { number: { use: LocalNumber } },
      }),
    ],
  });
  const f = TestBed.createComponent(Selected);
  document.body.append(f.nativeElement as HTMLElement);
  const { config } = f.componentInstance;
  config.update((c) => ({ ...c, acceptItemChange }));
  f.detectChanges();
  const input = (f.nativeElement as HTMLElement).querySelector('input')!;
  return { f, input, config };
}

for (const mode of ['reject', 'ignore', 'discard'] as const) {
  it(
    'resynchronizes a transformed burst before identical retry after ' + mode,
    async () => {
      const { host, editor, input, f } = mount(true, 'es-ES', 'number', {
        n: 5,
      });
      const seen: unknown[] = [];
      const accept = host.edit.bind(host);
      let retry = false;
      host.edit = (op) => {
        seen.push(op.type === 'set-value' ? op.value : undefined);
        if (retry) accept(op);
        else if (mode === 'reject') editor.rejectOperation(op);
      };
      const write = typeNumber(input);
      input.focus();
      f.detectChanges();
      for (const text of ['1', '12', '123']) write(text);
      if (mode === 'discard') editor.discardPendingInput();
      input.blur();
      f.detectChanges();
      await f.whenStable();
      const control = f.debugElement.query(By.directive(LocalNumber))
        .componentInstance as LocalNumber;
      expect([input.value, control.value()]).toEqual(['5', 5]);
      expect(seen).toEqual(mode === 'reject' ? [1, 12, 123] : [1]);
      if (mode === 'ignore') editor.discardPendingInput();
      retry = true;
      input.focus();
      write('123');
      input.blur();
      f.detectChanges();
      await f.whenStable();
      expect(seen.at(-1)).toBe(123);
      expect(host.config().value).toEqual({ n: 123 });
    },
  );
}
it('restores a rejected selected burst in the transformed model and allows retry', async () => {
  let allow = false;
  const { f, input } = mountSelectedNumber(() => allow);
  const write = (texts: string[]) => {
    input.focus();
    texts.forEach(typeNumber(input));
    input.blur();
    f.detectChanges();
  };
  write(['1', '12', '123']);
  await f.whenStable();
  const control = f.debugElement.query(By.directive(LocalNumber))
    .componentInstance as LocalNumber;
  expect([input.value, control.value()]).toEqual(['2', 2]);
  allow = true;
  const changes: unknown[] = [];
  f.componentInstance.editor.itemChange.subscribe((item) => changes.push(item));
  write(['123']);
  await f.whenStable();
  expect(changes).toEqual([{ id: 'a', n: 123 }]);
});

for (const following of ['', '6', '6,']) {
  it(
    'keeps the newest draft on immediate refocus after a refusal: ' +
      JSON.stringify(following),
    async () => {
      const { host, editor, input, f } = mount(true, 'es-ES', 'number', {
        n: 5,
      });
      const accept = host.edit.bind(host);
      host.edit = (op) => {
        editor.rejectOperation(op);
      };
      const write = typeNumber(input);
      input.focus();
      f.detectChanges();
      write('123');
      input.blur();
      input.focus();
      host.edit = accept;
      if (following) write(following);
      f.detectChanges();
      await f.whenStable();
      const control = f.debugElement.query(By.directive(LocalNumber))
        .componentInstance as LocalNumber;
      const expected = following === '6' ? 6 : 5;
      expect(input.value).toBe(following || '5');
      expect(host.config().value).toEqual({ n: expected });
      if (following !== '6,') expect(control.value()).toBe(expected);
      expect(editor.snapshot()?.valid).toBe(following !== '6,');
    },
  );
}
it('handles selected rejection followed by same-turn selection to equal row', async () => {
  const { f, input, config } = mountSelectedNumber(() => false);
  input.focus();
  input.value = '123';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.blur();
  config.update((c) => ({ ...c, itemId: 'b' }));
  f.detectChanges();
  await f.whenStable();
  const control = f.debugElement.query(By.directive(LocalNumber))
    .componentInstance as LocalNumber;
  expect([
    (f.nativeElement as HTMLElement).querySelector('input')!.value,
    control.value(),
  ]).toEqual(['2', 2]);
});
it('resumes 57 on same-turn re-entry and then proposes the return to 5', async () => {
  const { host, editor, input, f } = mount(true, 'es-ES', 'number', { n: 5 });
  const queue: FormOperation[] = [];
  const accept = host.edit.bind(host);
  host.edit = (op) => queue.push(op);
  const write = typeNumber(input);
  input.focus();
  f.detectChanges();
  write('57');
  input.blur();
  input.focus();
  f.detectChanges();
  await f.whenStable();
  expect(input.value).toBe('57');
  write('5,0');
  input.blur();
  f.detectChanges();
  await f.whenStable();
  const seen: unknown[] = [];
  while (queue.length && seen.length < 3) {
    const op = queue.shift()!;
    seen.push(op.type === 'set-value' ? op.value : undefined);
    accept(op);
    f.detectChanges();
    await f.whenStable();
  }
  expect(editor.pendingEdits()).toEqual([]);
  expect([seen, host.config().value, input.value]).toEqual([
    [57, 5],
    { n: 5 },
    '5',
  ]);
});
it('preserves selected decimal input when the first echo shares the second edit render', async () => {
  const { f, input, config } = mountSelectedNumber(() => true);
  input.focus();
  const write = typeNumber(input);
  write('1');
  f.detectChanges();
  write('12');
  config.update((c) => ({ ...c, value: { rows: [{ id: 'a', n: 1 }] } }));
  f.detectChanges();
  await f.whenStable();
  expect(input.value).toBe('12');
  write('12,');
  f.detectChanges();
  expect(input.value).toBe('12,');
});

for (const painted of [false, true]) {
  for (const rejected of [false, true])
    it(
      'preserves selection on immediate refocus, rejected=' +
        rejected +
        ', rendered=' +
        painted,
      async () => {
        const { host, editor, input, f } = mount(true, 'es-ES', 'number', {
          n: 5,
        });
        const accept = host.edit.bind(host);
        const queue: FormOperation[] = [];
        const seen: unknown[] = [];
        host.edit = (op) => {
          seen.push(op.type === 'set-value' ? op.value : undefined);
          if (!rejected) queue.push(op);
          else if (seen.length === 1)
            expect(editor.rejectOperation(op)).toBe(true);
          else accept(op);
        };
        input.focus();
        f.detectChanges();
        const write = typeNumber(input);
        write(rejected ? '1' : '57');
        if (painted) f.detectChanges();
        input.blur();
        input.focus();
        input.select();
        const resumed = rejected ? '5' : '57';
        expect(input.value).toBe(resumed);
        f.detectChanges();
        await f.whenStable();
        expect([input.selectionStart, input.selectionEnd]).toEqual([
          0,
          resumed.length,
        ]);
        write(
          input.value.slice(0, input.selectionStart!) +
            '8' +
            input.value.slice(input.selectionEnd!),
        );
        input.blur();
        f.detectChanges();
        await f.whenStable();
        for (let i = 0; i < 2 && queue.length; i++) {
          accept(queue.shift()!);
          f.detectChanges();
          await f.whenStable();
        }
        expect(seen).toEqual([rejected ? 1 : 57, 8]);
        expect(host.config().value).toEqual({ n: 8 });
        expect(input.value).toBe('8');
        expect(editor.pendingEdits()).toEqual([]);
      },
    );
}

it('replaces the full selection immediately after discarding a pending edit', async () => {
  const { host, editor, input, f } = mount(true, 'es-ES', 'number', { n: 5 });
  const accept = host.edit.bind(host);
  const seen: unknown[] = [];
  host.edit = (op) => {
    seen.push(op.type === 'set-value' ? op.value : undefined);
    if (seen.length > 1) accept(op);
  };
  const write = typeNumber(input);
  input.focus();
  f.detectChanges();
  write('157');
  editor.discardPendingInput();
  input.blur();
  input.focus();
  input.select();
  f.detectChanges();
  await f.whenStable();
  write(
    input.value.slice(0, input.selectionStart!) +
      '8' +
      input.value.slice(input.selectionEnd!),
  );
  input.blur();
  f.detectChanges();
  await f.whenStable();
  expect([seen, host.config().value, input.value]).toEqual([
    [157, 8],
    { n: 8 },
    '8',
  ]);
});

it('preserves selection after explicitly discarding a rejected item edit', async () => {
  const { f, input } = mountSelectedNumber(() => false);
  input.focus();
  f.detectChanges();
  typeNumber(input)('157');
  f.componentInstance.editor.discardPendingInput();
  input.blur();
  input.focus();
  input.select();
  f.detectChanges();
  await f.whenStable();
  expect([input.value, input.selectionStart, input.selectionEnd]).toEqual([
    '2',
    0,
    1,
  ]);
});

for (const mapped of [false, true]) {
  for (const intermediate of [7, 8]) {
    it(
      'never revives a superseded operation before repaint, intermediate=' +
        intermediate +
        ', mapped=' +
        mapped,
      () => {
        const { host, f, input, editor } = mount(mapped, 'es-ES', 'number', {
          n: 5,
        });
        host.edit = (op) => host.operations.push(op);
        input.focus();
        f.detectChanges();
        const write = typeNumber(input);
        write('7');
        write('6');
        f.detectChanges();
        const first = host.operations[0]!;
        host.edit = (op) => {
          host.operations.push(op);
          if (op.type !== 'set-value') throw Error('Unexpected operation');
          const value = { n: op.value };
          host.config.update((c) => ({ ...c, value }));
          expect(editor.confirmOperation(op, value).success).toBe(true);
        };
        for (const value of [intermediate, 5])
          expect(editor.requestSetValue(['n'], value).success).toBe(true);
        expect(editor.rejectPendingOperation(first)).toBe(false);
        f.detectChanges();
        expect(host.operations).toHaveLength(3);
        expect(editor.pendingEdits()).toEqual([]);
        expect(input.value).toBe('5');
      },
    );
  }

  it(
    'keeps the third proposal pending when render confirms the second inside dispatch, mapped=' +
      mapped,
    () => {
      const { host, f, input, editor } = mount(mapped, 'es-ES', 'number', {
        n: 5,
      });
      host.edit = (op) => {
        host.operations.push(op);
        if (op.type === 'set-value' && op.value === 8) {
          const value = { n: 8 };
          host.config.update((c) => ({ ...c, value }));
          expect(editor.confirmOperation(op, value).success).toBe(true);
          f.detectChanges();
        }
      };
      input.focus();
      f.detectChanges();
      const write = typeNumber(input);
      write('7');
      write('8');
      write('9');
      f.detectChanges();
      expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
      f.detectChanges();
      expect(host.operations).toMatchObject([
        { value: 7 },
        { value: 8 },
        { value: 9 },
      ]);
      expect(editor.pendingEdits()).toEqual([['n']]);
      expect(input.value).toBe('9');
      expect(editor.rejectPendingOperation(host.operations[1]!)).toBe(false);
      expect(editor.rejectPendingOperation(host.operations[2]!)).toBe(true);
      f.detectChanges();
      expect(input.value).toBe('8');
    },
  );
}

it('restores editing precision after late rejection until blur', () => {
  const { host, f, editor } = mount(false, 'en-US', 'number', { n: 5.1234 });
  const result = compileFormDefinition({
    schema: host.config().schema,
    uiSchema: { fields: { n: { options: { decimalPlaces: 2 } } } },
  });
  if (!result.success) throw Error('Compilation failed');
  host.config.update((c) => ({ ...c, definition: result.definition }));
  f.detectChanges();
  const el = (f.nativeElement as HTMLElement).querySelector('input')!;
  host.edit = (op) => host.operations.push(op);
  el.focus();
  f.detectChanges();
  expect(el.value).toBe('5.1234');
  typeNumber(el)('7');
  f.detectChanges();
  expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
  f.detectChanges();
  expect(el.value).toBe('5.1234');
  el.blur();
  f.detectChanges();
  expect(el.value).toBe('5.12');
  expect(host.config().value).toEqual({ n: 5.1234 });
});

for (const mapped of [false, true]) {
  it(
    'refuses late without clearing a same-turn parse error, mapped=' + mapped,
    () => {
      const { host, f, input, editor } = mount(mapped, 'es-ES', 'number', {
        n: 5,
      });
      host.edit = (op) => host.operations.push(op);
      input.focus();
      f.detectChanges();
      const write = typeNumber(input);
      write('7');
      write('7,');
      expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
      f.detectChanges();
      expect(input.value).toBe('7,');
      expect(editor.parseErrors()).toHaveLength(1);
      expect(editor.snapshot()?.valid).toBe(false);
    },
  );

  it(
    'rejects neither programmatic nor foreign operations and protects nested callbacks, mapped=' +
      mapped,
    () => {
      const { host, f, input, editor } = mount(mapped, 'es-ES', 'number', {
        n: 5,
      });
      const second = TestBed.createComponent(Host);
      second.componentInstance.config.set({
        ...host.config(),
        formId: 'second',
      });
      second.detectChanges();
      const decisions: boolean[] = [];
      host.edit = (op) => {
        host.operations.push(op);
        if (host.operations.length > 1)
          decisions.push(editor.rejectPendingOperation(host.operations[0]!));
      };
      input.focus();
      f.detectChanges();
      typeNumber(input)('7');
      const first = host.operations[0]!;
      expect(
        second.componentInstance.editor.rejectPendingOperation(first),
      ).toBe(false);
      expect(editor.requestSetValue(['other'], 2).success).toBe(true);
      expect(decisions).toEqual([false]);
      expect(editor.rejectPendingOperation(host.operations[1]!)).toBe(false);
      host.config.update((c) => ({ ...c, value: { n: 5, other: 2 } }));
      f.detectChanges();
      expect(editor.rejectPendingOperation(first)).toBe(true);
      expect(editor.pendingEdits()).toEqual([]);
    },
  );

  it('rebases the successor on a moved identity, mapped=' + mapped, () => {
    const { host, f, editor } = mount(mapped);
    const a = { id: 'a', n: 1 },
      b = { id: 'b', n: 2 };
    host.config.update((c) => ({
      ...c,
      schema,
      definition,
      value: { rows: [a, b] },
      baselineValue: { rows: [a, b] },
    }));
    host.edit = (op) => host.operations.push(op);
    f.detectChanges();
    const input = (f.nativeElement as HTMLElement).querySelector('input')!;
    input.focus();
    f.detectChanges();
    const write = typeNumber(input);
    write('7');
    write('8');
    host.config.update((c) => ({ ...c, value: { rows: [b, a] } }));
    f.detectChanges();
    expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
    expect(editor.pendingEdits()).toEqual([['rows', 1, 'n']]);
    const op = host.operations[1]!;
    expect(op).toMatchObject({
      type: 'set-item-value',
      target: { itemId: 'a' },
      value: 8,
    });
    const applied = applyFormOperation(definition, host.config().value, op);
    if (!applied.success) throw Error(JSON.stringify(applied.diagnostics));
    expect(applied.value).toEqual({ rows: [b, { id: 'a', n: 8 }] });
    host.config.update((c) => ({ ...c, value: applied.value }));
    f.detectChanges();
    expect(editor.rejectPendingOperation(op)).toBe(false);
    expect(editor.pendingEdits()).toEqual([]);
  });
}

it('distinguishes a refused null from removing the numeric property', () => {
  const { host, f, editor } = mount(false);
  const schema = {
    type: 'object',
    properties: { n: { type: ['number', 'null'] } },
  };
  const built = compileFormDefinition({ schema });
  if (!built.success) throw Error('Compilation failed');
  host.config.update((c) => ({
    ...c,
    schema,
    definition: built.definition,
    value: { n: 5 },
    baselineValue: { n: 5 },
  }));
  host.edit = (op) => host.operations.push(op);
  f.detectChanges();
  const root = f.nativeElement as HTMLElement;
  root.querySelector<HTMLButtonElement>('[id$="-set-null"]')!.click();
  f.detectChanges();
  expect(host.operations).toMatchObject([{ type: 'set-value', value: null }]);
  typeNumber(root.querySelector('input')!)('');
  expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
  expect(host.operations[1]).toMatchObject({ type: 'remove-value' });
  expect(editor.rejectPendingOperation(host.operations[1]!)).toBe(true);
  f.detectChanges();
  expect(root.querySelector('input')?.value).toBe('5');
  expect(host.config().value).toEqual({ n: 5 });
});

for (const mapped of [false, true]) {
  for (const later of ['9', '9,', 'replace', 'second', 'roundtrip']) {
    it(
      'reconciles an owner change before the next render, subsequent=' +
        later +
        ', mapped=' +
        mapped,
      () => {
        const { host, f, input, editor } = mount(mapped, 'es-ES', 'number', {
          n: 5,
        });
        const hold = (op: FormOperation) => host.operations.push(op);
        host.edit = hold;
        input.focus();
        f.detectChanges();
        const write = typeNumber(input);
        write('7');
        write('6');
        f.detectChanges();
        if (later === 'replace') {
          const original = host.config();
          host.config.set({ ...original, formId: '' });
          f.detectChanges();
          host.config.set(original);
          f.detectChanges();
          expect(editor.pendingEdits()).toEqual([['n']]);
        }
        host.edit = (op) => {
          if (op.type !== 'set-value') throw Error('Unexpected operation');
          const value = { n: op.value };
          host.config.update((c) => ({ ...c, value }));
          expect(editor.confirmOperation(op, value).success).toBe(true);
        };
        expect(editor.requestSetValue(['n'], 8).success).toBe(true);
        if (later === 'replace')
          expect(editor.requestSetValue(['n'], 5).success).toBe(true);
        const again = later === 'second' || later === 'roundtrip';
        if (again) {
          write('9,');
          expect(editor.requestSetValue(['n'], 10).success).toBe(true);
          if (later === 'roundtrip')
            expect(editor.requestSetValue(['n'], 8).success).toBe(true);
        } else {
          host.edit = hold;
          if (later !== 'replace') write(later);
        }
        expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(false);
        f.detectChanges();
        expect(input.value).toBe(
          again || later === 'replace'
            ? String((host.config().value as { n: number }).n)
            : later,
        );
        expect(editor.parseErrors().length).toBe(later === '9,' ? 1 : 0);
        expect(editor.pendingEdits()).toEqual(later === '9' ? [['n']] : []);
        if (later === '9') {
          expect(editor.rejectPendingOperation(host.operations[1]!)).toBe(true);
          f.detectChanges();
          expect(input.value).toBe('8');
        } else expect(host.operations).toHaveLength(1);
      },
    );
  }
}

it('keeps native selected discard formatting unchanged', () => {
  TestBed.configureTestingModule({
    providers: [provideSchemaEngineAngularNative()],
  });
  const f = TestBed.createComponent(Selected);
  f.componentInstance.config.update((c) => ({
    ...c,
    acceptItemChange: () => false,
    locale: 'en-US',
    value: { rows: [{ id: 'a', n: 12345 }] },
  }));
  document.body.append(f.nativeElement as HTMLElement);
  f.detectChanges();
  const el = (f.nativeElement as HTMLElement).querySelector('input')!;
  el.focus();
  f.detectChanges();
  expect(el.value).toBe('12345');
  typeNumber(el)('7');
  f.detectChanges();
  f.componentInstance.editor.discardPendingInput();
  f.detectChanges();
  expect(el.value).toBe('12,345');
});

for (const mapped of [false, true]) {
  it(
    'retires the prior editor before reporting initial wizard correction, mapped=' +
      mapped,
    () => {
      const { host, f, input, editor } = mount(
        mapped,
        'es-ES',
        'number',
        { n: 5 },
        'n',
      );
      host.edit = (op) => host.operations.push(op);
      const write = typeNumber(input);
      write('7');
      write('6');
      f.detectChanges();
      const answers: boolean[] = [];
      editor.schemaWizardSelectionCorrected.subscribe(() =>
        answers.push(editor.rejectPendingOperation(host.operations[0]!)),
      );
      host.config.update((c) => ({
        ...c,
        formId: 'replacement',
        wizardState: { selectedStepId: 'other' },
        validator: {
          validate: () => ({
            valid: false,
            issues: [{ code: 'required', path: ['n'], parameters: {} }],
          }),
        },
      }));
      f.detectChanges();
      expect(answers).toEqual([false]);
      expect(host.operations).toHaveLength(1);
    },
  );
}

for (const mapped of [false, true]) {
  for (const after of [
    'correct',
    'immediate',
    'refocus',
    'other',
    'discard',
    'owner',
  ]) {
    it(
      'handles a correction of the refused number after an incomplete draft, ' +
        after +
        ', mapped=' +
        mapped,
      () => {
        const { host, f, input, editor } = mount(mapped, 'es-ES', 'number', {
          n: 5,
        });
        host.edit = (op) => host.operations.push(op);
        input.focus();
        f.detectChanges();
        const write = typeNumber(input);
        write('7');
        write('7,');
        expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
        if (after !== 'immediate') {
          f.detectChanges();
          expect(input.value).toBe('7,');
          expect(editor.parseErrors()).toHaveLength(1);
          expect(host.operations).toHaveLength(1);
        }
        if (after === 'refocus') {
          input.blur();
          f.detectChanges();
          input.focus();
          f.detectChanges();
        }
        if (after === 'discard' || after === 'owner') {
          if (after === 'discard') editor.discardPendingInput();
          else host.config.update((c) => ({ ...c, value: { n: 6 } }));
          f.detectChanges();
          expect(host.operations).toHaveLength(1);
          expect(editor.pendingEdits()).toHaveLength(0);
          expect(input.value).toBe(after === 'discard' ? '5' : '6');
        } else {
          write(after === 'other' ? '8' : '7');
          f.detectChanges();
          expect(host.operations).toMatchObject([
            { value: 7 },
            { value: after === 'other' ? 8 : 7 },
          ]);
          expect(editor.pendingEdits()).toEqual([['n']]);
          expect(editor.rejectPendingOperation(host.operations[1]!)).toBe(true);
          f.detectChanges();
          expect(input.value).toBe('5');
        }
        expect(editor.parseErrors()).toHaveLength(0);
      },
    );
  }
}

for (const accepted of [true, false]) {
  it(
    'uses the last transformed model when correcting a draft after settling a successor, accepted=' +
      accepted,
    () => {
      const { host, f, input, editor } = mount(true, 'es-ES', 'number', {
        n: 5,
      });
      host.edit = (op) => host.operations.push(op);
      input.focus();
      f.detectChanges();
      const write = typeNumber(input);
      write('7');
      write('8');
      write('8,');
      f.detectChanges();
      host.edit = (op) => {
        host.operations.push(op);
        if (!accepted) expect(editor.rejectOperation(op)).toBe(true);
        else {
          const value = { n: 8 };
          host.config.update((c) => ({ ...c, value }));
          expect(editor.confirmOperation(op, value).success).toBe(true);
        }
      };
      expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
      host.edit = (op) => host.operations.push(op);
      f.detectChanges();
      expect(input.value).toBe('8,');
      expect(host.operations).toHaveLength(2);
      write('8');
      f.detectChanges();
      expect(host.operations).toMatchObject(
        accepted
          ? [{ value: 7 }, { value: 8 }]
          : [{ value: 7 }, { value: 8 }, { value: 8 }],
      );
      expect(editor.pendingEdits()).toHaveLength(accepted ? 0 : 1);
    },
  );
}

for (const mapped of [false, true]) {
  it(
    'blocks navigation across a correction before paint, mapped=' + mapped,
    () => {
      const { host, f, input, editor } = mount(
        mapped,
        'es-ES',
        'number',
        { n: 5 },
        'n',
      );
      host.edit = (op) => host.operations.push(op);
      input.focus();
      f.detectChanges();
      const write = typeNumber(input);
      write('7');
      write('7,');
      f.detectChanges();
      expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
      f.detectChanges();
      expect(editor.pendingEdits()).toHaveLength(0);
      expect(editor.snapshot()?.valid).toBe(false);
      write('7');
      expect(editor.pendingEdits()).toEqual([['n']]);
      expect(editor.requestWizardNext().diagnostics[0]?.code).toBe(
        'PENDING_CONFIRMATION',
      );
      f.detectChanges();
      expect(editor.pendingEdits()).toEqual([['n']]);
      expect(host.operations).toHaveLength(2);
      expect(editor.rejectPendingOperation(host.operations[1]!)).toBe(true);
      expect(editor.pendingEdits()).toHaveLength(0);
      expect(editor.requestWizardNext().success).toBe(true);
    },
  );
}

it('does not report a refused native Clear button as an editable draft', () => {
  const { host, f, input, editor } = mount(false, 'es-ES', 'number', { n: 5 });
  const button = (f.nativeElement as HTMLElement).querySelector('button')!;
  const decisions: boolean[] = [];
  host.edit = (op) => {
    decisions.push(editor.rejectOperation(op));
  };
  button.focus();
  button.click();
  f.detectChanges();
  expect(decisions).toEqual([true]);
  expect(input.value).toBe('5');
  expect(editor.unresolvedRefusals()).toEqual([]);
});

for (const control of ['native', 'mapped', 'text']) {
  for (const action of ['next', 'complete'] as const) {
    it(
      'guards wizard ' +
        action +
        ' through an explicit ' +
        control +
        ' refusal and retry',
      () => {
        const text = control === 'text';
        const step = action === 'next' ? 'n' : 'other';
        const original = text ? 'casa' : 5;
        const proposed = text ? 'casax' : '57';
        const initial = { n: original, other: original };
        const { host, f, input, editor } = mount(
          control === 'mapped',
          'en-US',
          text ? 'string' : 'number',
          initial,
          step,
        );
        const button = (
          f.nativeElement as HTMLElement
        ).querySelector<HTMLButtonElement>('button[id$="--' + action + '"]')!;
        const request = () =>
          action === 'next'
            ? editor.requestWizardNext()
            : editor.requestWizardComplete();
        const diagnostics: unknown[] = [];
        editor.schemaDiagnostics.subscribe((d) => diagnostics.push(...d));
        const decisions: boolean[] = [];
        host.edit = (op) =>
          decisions.push(editor.rejectOperation(op, { nativeText: true }));
        input.focus();
        f.detectChanges();
        expect(button.disabled).toBe(false);
        typeNumber(input)(proposed);
        expect(decisions).toEqual([true]);
        expect(editor.unresolvedRefusals()).toEqual([[step]]);
        expect(editor.hasPendingInput()).toBe(false);
        expect(editor.snapshot()?.valid).toBe(true);
        for (const paint of [false, true]) {
          if (paint) {
            f.detectChanges();
            expect(button.disabled).toBe(true);
            button.click();
          }
          const before = editor.snapshot();
          const result = request();
          expect(result).toMatchObject({
            success: false,
            effects: { snapshotChanged: false, intentionEmitted: false },
            diagnostics: [
              {
                code: 'UNRESOLVED_REFUSAL',
                source: 'runtime',
                severity: 'error',
                dataPath: [step],
                parameters: { action },
              },
            ],
          });
          expect(diagnostics.splice(0)).toEqual(result.diagnostics);
          expect(JSON.stringify(result.diagnostics)).not.toContain(proposed);
          expect(before?.wizard?.controls[action]).toBe(false);
          expect(editor.snapshot()).toBe(before);
          expect(host.intentions).toEqual([]);
          expect(input.value).toBe(proposed);
          expect(document.activeElement).toBe(input);
          expect(host.config().value).toBe(initial);
        }
        typeNumber(input)(String(original));
        f.detectChanges();
        expect(editor.unresolvedRefusals()).toEqual([]);
        expect(button.disabled).toBe(false);
        expect(document.activeElement).toBe(input);
        typeNumber(input)(proposed);
        expect(editor.unresolvedRefusals()).toEqual([[step]]);
        input.blur();
        f.detectChanges();
        expect(input.value).toBe(String(original));
        expect(editor.unresolvedRefusals()).toEqual([]);
        expect(button.disabled).toBe(false);
        expect(host.intentions).toEqual([]);
        button.click();
        expect(host.intentions).toMatchObject([{ kind: action, requestId: 1 }]);
      },
    );
  }
}

it('keeps Previous available and gates only the applicable step and completion', () => {
  const { host, input, editor, f } = mount(
    false,
    'en-US',
    'number',
    { n: 5, other: 5 },
    'other',
  );
  host.edit = (op) => {
    editor.rejectOperation(op);
  };
  input.focus();
  typeNumber(input)('57');
  expect(editor.snapshot()?.wizard?.controls.previous).toBe(true);
  expect(editor.requestWizardPrevious().success).toBe(true);
  expect(editor.snapshot()?.wizard?.controls.previous).toBe(false);
  expect(
    editor.confirmWizardSelection({ requestId: 1, selectedStepId: 'n' })
      .success,
  ).toBe(true);
  // Before the new heading takes focus the refusal is outside the current step.
  expect(editor.unresolvedRefusals()).toEqual([['other']]);
  expect(editor.snapshot()?.wizard?.controls.next).toBe(true);
  expect(editor.requestWizardNext().success).toBe(true);
  expect(
    editor.confirmWizardSelection({ requestId: 2, selectedStepId: 'other' })
      .success,
  ).toBe(true);
  expect(editor.requestWizardComplete().diagnostics[0]?.code).toBe(
    'UNRESOLVED_REFUSAL',
  );
  editor.discardPendingInput();
  f.detectChanges();
  expect(editor.unresolvedRefusals()).toEqual([]);
  expect(editor.requestWizardComplete().success).toBe(true);
});

it('prioritizes parse errors, then refusals, then pending input across wizard steps', () => {
  const { host, f, input, editor } = mount(
    false,
    'en-US',
    'number',
    { n: 5, other: 5 },
    'other',
  );
  const first = (f.nativeElement as HTMLElement).querySelector('input')!;
  const complete = () => editor.requestWizardComplete().diagnostics[0];
  host.edit = (op) => {
    host.operations.push(op);
  };
  first.focus();
  typeNumber(first)('6');
  input.focus();
  host.edit = (op) => {
    editor.rejectOperation(op);
  };
  const type = typeNumber(input);
  type('57');
  expect(complete()).toMatchObject({
    code: 'UNRESOLVED_REFUSAL',
    dataPath: ['other'],
  });
  type('57.');
  expect(complete()).toMatchObject({
    code: 'PENDING_INPUT',
    dataPath: ['other'],
  });
  type('5');
  expect(complete()).toMatchObject({
    code: 'PENDING_CONFIRMATION',
    dataPath: ['n'],
  });
  expect(host.intentions).toEqual([]);
  expect(editor.rejectPendingOperation(host.operations[0]!)).toBe(true);
  f.detectChanges();
  expect(editor.requestWizardComplete().success).toBe(true);
});

it.each(['number', 'integer'])(
  'rejects pasted zero-led groups in a native %s and accepts a correction',
  (type) => {
    const { host, f, input, editor } = mount(false, 'es-ES', type, { n: 5 });
    const paste = (text: string) => {
      input.focus();
      f.detectChanges();
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      f.detectChanges();
      input.blur();
      f.detectChanges();
    };
    paste('0.234');
    expect(input.value).toBe('0.234');
    expect(host.operations).toEqual([]);
    expect(host.config().value).toEqual({ n: 5 });
    expect(editor.snapshot()?.valid).toBe(false);
    expect(editor.parseErrors()).toMatchObject([
      { path: ['n'], code: 'invalid' },
    ]);
    paste('1.234');
    expect(host.config().value).toEqual({ n: 1234 });
    expect(editor.snapshot()?.valid).toBe(true);
  },
);

it('retains the last accepted prefix when typing an ambiguous Spanish number', () => {
  const { host, input, typeText, editor } = mount();
  typeText('0.234');
  expect(input.value).toBe('0.234');
  expect(host.config().value).toEqual({ n: 0 });
  expect(editor.snapshot()?.valid).toBe(false);
  typeText('0,234');
  expect(host.config().value).toEqual({ n: 0.234 });
  expect(editor.snapshot()?.valid).toBe(true);
});

it('keeps a zero-led grouping error local to the selected item', () => {
  TestBed.configureTestingModule({
    providers: [provideSchemaEngineAngularNative()],
  });
  const f = TestBed.createComponent(Selected);
  const { config } = f.componentInstance;
  config.update((c) => ({ ...c, locale: 'es-ES' }));
  document.body.append(f.nativeElement as HTMLElement);
  f.detectChanges();
  const { editor } = f.componentInstance;
  const rows: unknown[] = [];
  editor.itemChange.subscribe((item) => rows.push(item));
  const input = (f.nativeElement as HTMLElement).querySelector('input')!;
  input.focus();
  input.value = '-0.234';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  f.detectChanges();
  input.blur();
  f.detectChanges();
  expect(rows).toEqual([]);
  expect(editor.snapshot()?.valid).toBe(false);
  expect(editor.parseErrors()).toMatchObject([
    { path: ['rows', 0, 'n'], code: 'invalid' },
  ]);
});
