import {
  Component,
  output,
  provideZonelessChangeDetection,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { compileFormDefinition } from '@rabassoft/schema-engine';
import { expect, it } from 'vitest';
import {
  SchemaStructuredValueRendererComponent,
  provideStructuredControls,
  type StructuredControlContext,
  type StructuredScalarControl,
} from '../dist/index.js';

@Component({
  inputs: ['context', 'value'],
  outputs: ['valueChange'],
  template:
    '<button type="button" class="custom" (click)="valueChange.emit(\'picked\')">{{context.label}} {{value}}</button>',
})
class Picker implements StructuredScalarControl {
  context!: StructuredControlContext;
  value!: string | number | boolean;
  readonly valueChange = output<string | number | boolean>();
}
const record = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    active: { type: 'boolean' },
    extra: {},
    icon: { type: 'string' },
    color: { type: 'string', enum: ['a', 'b'] },
    rule: {
      anyOf: [
        { type: 'object', properties: { min: { type: 'number' } } },
        {
          type: 'array',
          items: { type: 'object', properties: { min: { type: 'number' } } },
        },
      ],
    },
  },
  required: ['title'],
};
const list = { type: 'array', items: record };
function setup(schema: unknown, initial?: unknown) {
  TestBed.resetTestingModule();
  const result = compileFormDefinition({
    structuredValues: true,
    schema: { type: 'object', properties: { options: schema } },
  });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  const field = result.definition.fields[0]!;
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideStructuredControls(({ path }) =>
        path.at(-1) === 'icon'
          ? { label: 'Symbol', component: Picker }
          : path.length
            ? undefined
            : { keyLabel: 'Code', labelProperty: 'title' },
      ),
    ],
  });
  const fixture = TestBed.createComponent(
    SchemaStructuredValueRendererComponent,
  );
  for (const [key, value] of Object.entries({
    field,
    snapshot: {
      key: field.key,
      visible: true,
      enabled: true,
      presence:
        initial === undefined
          ? { kind: 'missing' }
          : { kind: 'value', value: initial },
    },
    texts: { label: 'Options', issueMessages: [], clearLabel: 'Clear' },
    formId: 'example',
    locale: 'en',
  }))
    fixture.componentRef.setInput(key, value);
  const emitted: unknown[] = [];
  fixture.componentInstance.setValue.subscribe((v) => emitted.push(v));
  const root = fixture.nativeElement as HTMLElement;
  const tick = () => {
    fixture.detectChanges();
    TestBed.tick();
  };
  tick();
  const buttons = (text: string) =>
    Array.from(root.querySelectorAll('button')).filter(
      (b) => b.textContent?.trim() === text,
    );
  const click = (text: string, i = 0) => {
    buttons(text)[i]!.click();
    tick();
  };
  const send = (selector: string, value: string, i = 0) => {
    const el = root.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
      selector,
    )[i]!;
    el.value = value;
    el.dispatchEvent(
      new Event(el.tagName === 'SELECT' ? 'change' : 'input', {
        bubbles: true,
      }),
    );
    tick();
  };
  click('Edit');
  return { click, send, buttons, root, emitted, tick };
}
it('generates rows from a missing list, delegates at depth, and commits exactly once', () => {
  const { click, send, root, emitted, tick } = setup(list);
  click('Add item');
  send('input', 'one');
  expect(root.querySelector('summary')?.textContent).toBe('one');
  click('Add icon');
  expect(root.querySelector('.custom')?.textContent).toContain('Symbol');
  root.querySelector<HTMLButtonElement>('.custom')!.click();
  tick();
  click('Add active');
  root.querySelector<HTMLInputElement>('[type=checkbox]')!.click();
  tick();
  click('Duplicate');
  send('input[type=text]', 'two', 1);
  click('Move up', 1);
  click('Remove active');
  click('Add color');
  send('select', '1');
  expect(emitted).toEqual([]);
  click('Confirm');
  expect(emitted).toEqual([
    [
      { title: 'two', icon: 'picked', color: 'b' },
      { title: 'one', icon: 'picked', active: true },
    ],
  ]);
  expect(root.querySelector('output')).toBeNull();
});
it('prevents collisions, discards pending names and supports open records', () => {
  const { root, click, send, emitted, buttons } = setup(
    { type: 'object', additionalProperties: record },
    { one: { title: 'a', keep: true }, two: { title: 'b' } },
  );
  expect(root.textContent).toContain('Code');
  click('Rename', 2);
  send('input:not([type])', 'one');
  click('Apply name');
  expect(root.querySelector('[role=alert]')?.textContent).toContain('already');
  expect(buttons('Confirm')[0]?.disabled).toBe(true);
  click('Discard');
  click('Confirm');
  expect(emitted).toEqual([]);
  click('Edit');
  click('Remove key', 2);
  click('Add key', 1);
  send('input:not([type])', 'three');
  click('Create');
  click('Confirm');
  expect(emitted).toEqual([
    { one: { title: 'a', keep: true }, three: { title: '' } },
  ]);
});
it('preserves exact types, invalid number buffers, and cancellation', () => {
  const { click, send, emitted, buttons } = setup(
    { type: 'array', items: {} },
    ['1', 1, false, null],
  );
  send('input[type=number]', '');
  expect(buttons('Confirm')[0]?.disabled).toBe(true);
  click('Cancel');
  click('Edit');
  click('Add item');
  send('select', '4', 4);
  click('Add key');
  send('input:not([type])', 'nested');
  click('Create');
  send('select', '5', 5);
  click('Add item', 0);
  send('select', '1', 6);
  send('input[type=number]', '-1.25', 1);
  click('Confirm');
  expect(emitted).toEqual([['1', 1, false, null, { nested: [-1.25] }]]);
});
it('edits a nested object/list alternative and keeps unedited fields', () => {
  const { click, send, emitted } = setup(list, [
    { title: 'x', rule: { min: 1 }, other: 'intact' },
  ]);
  send('select', '1');
  click('Add item');
  click('Add min');
  send('input[type=number]', '42');
  click('Confirm');
  expect(emitted).toEqual([
    [{ title: 'x', rule: [{ min: 42 }], other: 'intact' }],
  ]);
});

it('routes input by the rendered row token even before the move repaints', () => {
  const { buttons, root, click, emitted, tick } = setup(list, [
    { title: 'one' },
    { title: 'two' },
  ]);
  const input = root.querySelectorAll('input')[1]!;
  buttons('Move up')[1]!.click();
  input.value = 'changed';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  tick();
  click('Confirm');
  expect(emitted).toEqual([[{ title: 'changed' }, { title: 'one' }]]);
});

it('ignores a removed row and targets the same row for two moves in one turn', () => {
  const { buttons, root, click, emitted, tick } = setup(list, [
    { title: 'one' },
    { title: 'two' },
    { title: 'three' },
  ]);
  const stale = root.querySelectorAll('input')[0]!;
  const up = buttons('Move up')[2]!;
  up.click();
  up.click();
  buttons('Delete item')[0]!.click();
  stale.value = 'orphan';
  stale.dispatchEvent(new Event('input', { bubbles: true }));
  tick();
  click('Confirm');
  expect(emitted).toEqual([[{ title: 'three' }, { title: 'two' }]]);
});
