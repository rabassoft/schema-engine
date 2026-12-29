import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  compileFormDefinition,
  type FieldRuntimeSnapshot,
} from '@rabassoft/schema-engine';
import { beforeEach, describe, expect, it } from 'vitest';
import { SchemaPrimitiveArrayRendererComponent } from '../dist/index.js';

const texts = {
  label: 'Labels',
  clearLabel: 'Clear',
  setNullLabel: 'Set null',
  nullValueLabel: 'Null value',
  fixedMissingLabel: 'Missing value',
  fixedUnavailableLabel: 'Unavailable value',
  fixedIncompatibleLabel: 'Incompatible value',
  choiceLabels: [],
  missingSelectionLabel: 'No value provided.',
  emptySelectionLabel: 'No values selected.',
  issueMessages: [],
};
function render(type: 'string' | 'number', value: unknown) {
  const result = compileFormDefinition({
    schema: {
      type: 'object',
      properties: { labels: { type: 'array', items: { type } } },
    },
  });
  if (!result.success) throw new Error('list compilation failed');
  const field = result.definition.fields[0]!;
  const snapshot = (next: unknown): FieldRuntimeSnapshot => ({
    nodeKind: 'field',
    key: field.key,
    path: field.path,
    presence:
      next === undefined ? { kind: 'missing' } : { kind: 'value', value: next },
    dirty: false,
    touched: false,
    focused: false,
    visible: true,
    enabled: true,
    valid: true,
    issues: [],
    showIssues: false,
  });
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection()],
  });
  const fixture = TestBed.createComponent(
    SchemaPrimitiveArrayRendererComponent,
  );
  for (const [key, input] of Object.entries({
    field,
    snapshot: snapshot(value),
    formId: 'form',
    locale: 'en',
    texts,
  }))
    fixture.componentRef.setInput(key, input);
  fixture.detectChanges();
  TestBed.tick();
  return { fixture, snapshot };
}
function button(root: HTMLElement, label: string): HTMLButtonElement {
  return [...root.querySelectorAll('button')].find(
    (item) => item.textContent?.trim() === label,
  )!;
}

describe('primitive array renderer', () => {
  beforeEach(() => TestBed.resetTestingModule());
  it('initializes missing, edits and moves ordered duplicate strings without rewriting untouched multiline data', async () => {
    const { fixture, snapshot } = render('string', undefined);
    const root = fixture.nativeElement as HTMLElement;
    const emitted: unknown[] = [];
    fixture.componentInstance.setValue.subscribe((value) =>
      emitted.push(value),
    );
    button(root, 'Initialize empty list').click();
    expect(emitted).toEqual([[]]);
    fixture.componentRef.setInput(
      'snapshot',
      snapshot(['line\r\nbreak', 'same', 'same']),
    );
    fixture.detectChanges();
    TestBed.tick();
    button(root, 'Move item 3 earlier').click();
    expect(emitted.at(-1)).toEqual(['line\r\nbreak', 'same', 'same']);
    const row = root.querySelectorAll('textarea')[1]!;
    row.value = 'changed';
    row.dispatchEvent(new Event('input'));
    row.dispatchEvent(new Event('change'));
    await Promise.resolve();
    expect(emitted.at(-1)).toEqual(['line\r\nbreak', 'changed', 'same']);
    expect(row.value).toBe('same');
  });
  it('keeps incomplete number drafts and incompatible data from emitting edits', async () => {
    const { fixture, snapshot } = render('number', [0, 2]);
    const root = fixture.nativeElement as HTMLElement;
    const emitted: unknown[] = [];
    fixture.componentInstance.setValue.subscribe((value) =>
      emitted.push(value),
    );
    const input = root.querySelector('input')!;
    input.value = '1e';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    await Promise.resolve();
    expect(emitted).toEqual([]);
    input.value = '-0';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    await Promise.resolve();
    expect(Object.is((emitted[0] as number[])[0], -0)).toBe(true);
    fixture.componentRef.setInput('snapshot', snapshot([0, 'bad']));
    fixture.detectChanges();
    TestBed.tick();
    expect(root.textContent).toContain('List cannot be edited');
    expect(root.querySelector('input')).toBeNull();
    expect(button(root, 'Clear')).toBeDefined();
  });
  it('discards a pending row draft before a structural action', async () => {
    const { fixture } = render('string', ['first', 'second']);
    const root = fixture.nativeElement as HTMLElement;
    const emitted: unknown[] = [];
    fixture.componentInstance.setValue.subscribe((value) =>
      emitted.push(value),
    );
    const row = root.querySelector('textarea')!;
    const remove = button(root, 'Remove item 1');
    row.value = 'draft';
    row.dispatchEvent(new Event('input'));
    row.dispatchEvent(new Event('change'));
    row.dispatchEvent(new FocusEvent('blur', { relatedTarget: remove }));
    remove.click();
    await Promise.resolve();
    expect(emitted).toEqual([['second']]);
  });
  it('never invokes caller array methods and preserves exact unchanged members', () => {
    const values = ['a', 'b'];
    Object.defineProperty(values, Symbol.iterator, {
      value: () => {
        throw new Error('iterator invoked');
      },
    });
    Object.defineProperty(values, 'filter', {
      value: () => {
        throw new Error('filter invoked');
      },
    });
    const { fixture } = render('string', values);
    const emitted: unknown[] = [];
    fixture.componentInstance.setValue.subscribe((value) =>
      emitted.push(value),
    );
    button(fixture.nativeElement as HTMLElement, 'Remove item 1').click();
    expect(emitted).toEqual([['b']]);
  });
});
