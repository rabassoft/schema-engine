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
