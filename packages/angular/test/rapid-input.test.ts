import {
  Component,
  signal,
  computed,
  ViewChild,
  provideZonelessChangeDetection,
} from '@angular/core';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import {
  compileFormDefinition,
  applyFormOperation,
  type FormOperation,
  type RuntimeActionResult,
  type SchemaValidator,
} from '@rabassoft/schema-engine';
import { expect, it } from 'vitest';
import {
  SchemaFormDirective,
  provideSchemaEngineAngularNative,
} from '../dist/index.js';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    name: { type: 'string' },
    tags: { type: 'object', additionalProperties: { type: 'string' } },
    width: { anyOf: [{ type: 'number' }, { type: 'string', enum: ['grow'] }] },

    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          label: { type: 'string' },
          mode: { type: 'string' },
          attributes: {
            type: 'object',
            additionalProperties: { type: 'string', enum: ['a', 'b'] },
          },
        },
      },
    },
  },
};
const built = compileFormDefinition({
  schema,
  structuredValues: true,
  collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
});
if (!built.success) throw new Error(JSON.stringify(built.diagnostics));
const definition = built.definition;
const baselineValue = {
  name: '',
  tags: { a: 'x' },
  width: 2,
  rows: [
    { id: 'one', label: 'old', attributes: { color: 'a' } },
    { id: 'two', label: 'other', attributes: { color: 'b' } },
  ],
};
type Model = typeof baselineValue;

@Component({
  standalone: true,
  imports: [SchemaFormDirective],
  template:
    '<form [schemaForm]="config()" (schemaOperation)="apply($event)"></form>',
})
class Host {
  ref!: SchemaFormDirective<Model>;
  validations = 0;
  readonly config = signal({
    formId: 'editor',
    schema,
    definition,
    value: baselineValue,
    baselineValue,
    locale: 'en',
    validator: {
      validate: () => {
        this.validations++;
        return { valid: true as const, issues: [] };
      },
    },
  });
  readonly operations: FormOperation[] = [];
  readonly issues: string[] = [];
  reject = false;
  apply(op: FormOperation) {
    this.operations.push(op);
    if (this.reject) return;
    const result = applyFormOperation(definition, this.config().value, op);
    if (!result.success) {
      this.issues.push(...result.diagnostics.map((d) => d.code));
      return;
    }
    this.config.update((c) => ({ ...c, value: result.value }));
    const accepted = this.ref.confirmOperation(op, result.value);
    this.issues.push(...accepted.diagnostics.map((d) => d.code));
  }
}
function setup(customDefinition = definition) {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      provideSchemaEngineAngularNative(),
      provideZonelessChangeDetection(),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.config.update((c) => ({
    ...c,
    definition: customDefinition,
  }));
  fixture.detectChanges();
  TestBed.tick();
  const host = fixture.componentInstance;
  host.ref = fixture.debugElement
    .query(By.directive(SchemaFormDirective))
    .injector.get(SchemaFormDirective) as SchemaFormDirective<Model>;
  const inputs = Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll('input'),
  );
  const send = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  return { fixture, host, inputs, send };
}
it('accepts text and an item label before Angular repaints', () => {
  const { fixture, host, inputs, send } = setup();
  const name = inputs.find((input) => input.value === '')!;
  const label = inputs.find((input) => input.value === 'old')!;
  for (const s of ['a', 'ab', 'abc']) send(name, s);
  for (const s of ['o', 'ok']) send(label, s);
  expect(host.issues).toEqual([]);
  expect(host.config().value).toEqual({
    ...baselineValue,
    name: 'abc',
    rows: [{ ...baselineValue.rows[0]!, label: 'ok' }, baselineValue.rows[1]],
  });
  fixture.detectChanges();
  expect(name.value).toBe('abc');
  expect(label.value).toBe('ok');
  expect(host.validations).toBe(6);
});
it('protects intervening external writes and ignores late replies', () => {
  const { host, inputs, send, fixture } = setup();
  const input = inputs.find((i) => i.value === '')!;
  send(input, 'a');
  const first = host.operations[0]!;
  const old = host.config().value;
  host.config.update((c) => ({
    ...c,
    value: { ...c.value, name: 'external' },
  }));
  send(input, 'ab');
  expect(host.issues).toEqual(['STALE_OPERATION']);
  fixture.detectChanges();
  expect(host.ref.confirmOperation(first, old).success).toBe(false);
  expect(host.ref.snapshot()?.value.name).toBe('external');
  expect(input.value).toBe('external');
  expect(host.operations).toHaveLength(2);
});
it('keeps rejected edits unconfirmed and supports going back to the baseline before render', () => {
  const { host, inputs, send, fixture } = setup();
  const input = inputs.find((i) => i.value === '')!;
  host.reject = true;
  send(input, 'x');
  expect(host.ref.snapshot()?.dirty).toBe(false);
  host.reject = false;
  send(input, 'xy');
  expect(host.ref.snapshot()?.dirty).toBe(true);
  send(input, '');
  fixture.detectChanges();
  expect(host.ref.snapshot()?.dirty).toBe(false);
  expect(host.issues).toEqual([]);
  expect(host.operations).toHaveLength(3);
});
it('confirms typed drafts, blocks external conflicts, and allows cancellation', () => {
  const { fixture, host } = setup();
  const [tags, width] = Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll(
      'schema-structured-value-renderer',
    ),
  );
  function click(parent: Element, label: string) {
    const button = Array.from(parent.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === label,
    )!;
    button.click();
    fixture.detectChanges();
  }
  click(tags!, 'Edit');
  expect(tags!.querySelector('textarea')).toBeNull();
  click(tags!, 'Rename');
  const key = Array.from(tags!.querySelectorAll('input')).at(-1)!;
  key.value = 'other';
  key.dispatchEvent(new Event('input'));
  fixture.detectChanges();
  click(tags!, 'Confirm');
  expect(host.operations).toHaveLength(0);
  click(tags!, 'Apply name');
  const input = tags!.querySelector('input')!;
  input.value = 'ok';
  input.dispatchEvent(new Event('input'));
  fixture.detectChanges();
  click(tags!, 'Confirm');
  expect(host.config().value.tags).toEqual({ other: 'ok' });
  click(tags!, 'Edit');
  host.config.update((c) => ({
    ...c,
    value: { ...c.value, tags: { a: 'external' } },
  }));
  fixture.detectChanges();
  click(tags!, 'Confirm');
  expect(host.operations).toHaveLength(1);
  click(tags!, 'Cancel');
  expect(host.config().value.tags.a).toBe('external');
  click(width!, 'Edit');
  const select = width!.querySelector('select')!;
  select.value = '1';
  select.dispatchEvent(new Event('change'));
  fixture.detectChanges();
  click(width!, 'Confirm');
  expect(host.config().value.width).toBe('grow');
  expect(host.issues).toEqual([]);
});

it('confirms a draft on the original identity after an external reorder', () => {
  const { host, fixture } = setup();
  const root = fixture.nativeElement as HTMLElement;
  const item = root.querySelectorAll('schema-structured-value-renderer')[2]!;
  const click = (label: string) => {
    Array.from(item.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === label)!
      .click();
    fixture.detectChanges();
  };
  click('Edit');
  const choice = item.querySelector('select')!;
  choice.value = '1';
  choice.dispatchEvent(new Event('change'));
  fixture.detectChanges();
  host.config.update((c) => ({
    ...c,
    value: { ...c.value, rows: [...c.value.rows].reverse() },
  }));
  fixture.detectChanges();
  TestBed.tick();
  expect(root.contains(item)).toBe(true);
  click('Confirm');
  expect(host.operations).toHaveLength(1);
  expect(host.operations[0]?.type).toBe('set-item-value');
  expect(host.config().value.rows[1]).toEqual({
    id: 'one',
    label: 'old',
    attributes: { color: 'b' },
  });
  expect(host.config().value.rows[0]).toBe(baselineValue.rows[1]);
  expect(host.issues).toEqual([]);
});

it('projects live cell visibility and omits list chrome without dropping data', () => {
  const compiled = compileFormDefinition({
    schema,
    structuredValues: true,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
    uiSchema: {
      presentation: ['rows'],
      unlisted: 'omit',
      fields: {
        rows: {
          showLabel: false,
          showItemLabel: false,
          showRemove: false,
          showMove: false,
          item: {
            unlisted: 'omit',
            presentation: [
              {
                kind: 'grid',
                id: 'g',
                label: 'Cells',
                columns: 2,
                items: [{ child: 'label' }],
              },
            ],
            fields: {
              label: {
                visibleWhen: { scope: 'item', path: ['mode'], equals: 'on' },
              },
            },
          },
        },
      },
    },
  });
  expect(compiled.diagnostics).toEqual([]);
  if (!compiled.success) throw Error();
  const { fixture, host } = setup(compiled.definition);
  const root = fixture.nativeElement as HTMLElement;
  const cells = () =>
    Array.from(
      root.querySelectorAll<HTMLElement>(
        '[data-schema-presentation-grid-cell]',
      ),
    ).map((e) => e.hidden);
  expect(cells()).toEqual([true, true]);
  const rows = [
    { ...baselineValue.rows[0]!, mode: 'on' },
    baselineValue.rows[1]!,
  ];
  host.config.update((c) => ({ ...c, value: { ...baselineValue, rows } }));
  fixture.detectChanges();
  TestBed.tick();
  expect(cells()).toEqual([false, true]);
  expect(
    root.querySelector(
      'legend, [data-schema-item-key] > div > button, schema-structured-value-renderer',
    ),
  ).toBeNull();
  host.config.update((c) => ({
    ...c,
    value: { ...baselineValue, rows: [...rows].reverse() },
  }));
  fixture.detectChanges();
  TestBed.tick();
  expect(cells()).toEqual([true, false]);
  host.config.update((c) => ({
    ...c,
    value: {
      ...baselineValue,
      rows: [{ ...baselineValue.rows[0]!, id: 'three' }],
    },
  }));
  fixture.detectChanges();
  TestBed.tick();
  expect(cells()).toEqual([true]);
  expect(host.config().value.rows[0]?.label).toBe('old');
});
it('shows structured choice labels in the native draft editors', () => {
  const compiled = compileFormDefinition({
    schema,
    structuredValues: true,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
    uiSchema: {
      fields: {
        width: { enumLabels: { grow: 'Crece' } },
        rows: {
          item: {
            fields: { attributes: { enumLabels: { a: 'Rojo', b: 'Verde' } } },
          },
        },
      },
    },
  });
  expect(compiled.diagnostics).toEqual([]);
  if (!compiled.success) throw Error();
  const { fixture } = setup(compiled.definition);
  const nodes = (fixture.nativeElement as HTMLElement).querySelectorAll(
    'schema-structured-value-renderer',
  );
  for (const [index, label] of [
    [1, 'Crece'],
    [2, 'Verde'],
  ] as const) {
    const node = nodes[index]!;
    node.querySelector('button')!.click();
    fixture.detectChanges();
    if (index === 1) {
      const branch = node.querySelector('select')!;
      branch.value = '1';
      branch.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    }
    expect(node.textContent).toContain(label);
  }
});

it.each(['root', 'item'] as const)(
  'keeps a conflicted %s draft open after synchronous acceptance before repaint',
  (location) => {
    const { host, fixture, send } = setup();
    const root = fixture.nativeElement as HTMLElement;
    const item = root.querySelectorAll('schema-structured-value-renderer')[
      location === 'root' ? 0 : 2
    ]!;
    const button = (label: string) =>
      Array.from(item.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === label,
      )!;
    button('Edit').click();
    fixture.detectChanges();
    if (location === 'root') {
      send(item.querySelector('input')!, 'local');
    } else {
      const select = item.querySelector('select')!;
      select.value = '1';
      select.dispatchEvent(new Event('change'));
    }
    fixture.detectChanges();
    const accepted =
      location === 'root'
        ? host.ref.requestSetValue(['tags'], { a: 'x', added: 'a' })
        : host.ref.requestSetItemValue(
            {
              collectionPath: ['rows'],
              itemId: 'one',
              relativePath: ['attributes'],
            },
            { color: 'a', added: 'a' },
          );
    expect(accepted.success).toBe(true);
    const latest = host.config().value;
    expect(
      location === 'root' ? latest.tags : latest.rows[0]!.attributes,
    ).toHaveProperty('added', 'a');
    button('Confirm').click();
    expect(host.config().value).toBe(latest);
    expect(host.operations).toHaveLength(1);
    fixture.detectChanges();
    expect(item.querySelector('[role=alert]')?.textContent).toContain(
      'changed externally',
    );
    expect(button('Confirm').disabled).toBe(true);
    expect(
      location === 'root'
        ? item.querySelector('input')!.value
        : item.querySelector('select')!.value,
    ).toBe(location === 'root' ? 'local' : '1');
    button('Cancel').click();
    fixture.detectChanges();
    expect(button('Edit')).toBeDefined();
    expect(host.issues).toEqual([]);
  },
);

it('checks the live identity for clear, including before a new owner value is rendered', () => {
  const { host, fixture } = setup();
  const root = fixture.nativeElement as HTMLElement;
  const item = root.querySelectorAll('schema-structured-value-renderer')[2]!;
  const clear = () =>
    Array.from(item.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === 'Clear')!
      .click();
  const target = {
    collectionPath: ['rows'],
    itemId: 'one',
    relativePath: ['attributes'],
  };
  expect(host.ref.requestSetItemValue(target, { color: 'b' }).success).toBe(
    true,
  );
  clear();
  expect(host.operations).toHaveLength(1);
  expect(host.config().value.rows[0]!.attributes).toEqual({ color: 'b' });
  fixture.detectChanges();
  clear();
  expect(host.operations).toHaveLength(2);
  expect(host.config().value.rows[0]).not.toHaveProperty('attributes');
  expect(host.issues).toEqual([]);
});

const localSchema = {
  ...schema,
  properties: { ...schema.properties, count: { type: 'number' } },
};
const localBuilt = compileFormDefinition({
  schema: localSchema,
  structuredValues: true,
  collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
});
if (!localBuilt.success) throw Error('local fixture');
const localDefinition = localBuilt.definition;
const initial = { ...baselineValue, name: 'casa', count: 5 };
type DocumentValue = typeof initial;

@Component({
  imports: [SchemaFormDirective],
  template:
    '<form [schemaForm]="config()" (schemaOperation)="decide($event)"></form>',
})
class LocalOwner {
  @ViewChild(SchemaFormDirective) editor!: SchemaFormDirective<DocumentValue>;
  value = signal<Readonly<DocumentValue>>(initial);
  fail = false;
  invalid = false;
  validator: SchemaValidator = {
    validate: () => {
      if (this.fail) throw Error('failed validator');
      if (this.invalid)
        return {
          valid: false,
          issues: [
            {
              code: 'name',
              path: ['name'],
              parameters: {},
              fallbackMessage: 'Bad name',
            },
          ],
        };
      return { valid: true as const, issues: [] };
    },
  };
  config = computed(() => ({
    schema: localSchema,
    definition: localDefinition,
    value: this.value(),
    baselineValue: initial,
    formId: 'local',
    locale: 'en',
    validator: this.validator,
  }));
  results: RuntimeActionResult[] = [];
  operations: FormOperation[] = [];
  before: ((operation: FormOperation) => void) | undefined;
  decide(op: FormOperation) {
    this.operations.push(op);
    this.before?.(op);
    this.results.push(this.editor.applyOperation(op, this.value));
  }
}
function localOwner() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      provideSchemaEngineAngularNative(),
      provideZonelessChangeDetection(),
    ],
  });
  const fixture = TestBed.createComponent(LocalOwner);
  fixture.detectChanges();
  const host = fixture.componentInstance;
  const editor = host.editor;
  const codes: string[] = [];
  editor.schemaDiagnostics.subscribe((ds) =>
    codes.push(...ds.map((d) => d.code)),
  );
  const input = (value: string) =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('input'),
    ).find((el) => el.value === value)!;
  function write(el: HTMLInputElement, value: string) {
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return { fixture, host, editor, codes, input, write };
}

it('accepts native bursts, paste and deletion on the exact owner root before render', () => {
  const { host, editor, fixture, input, write, codes } = localOwner();
  const field = input('casa');
  for (const text of ['casax', 'casaxy', 'pasted text', '', 'casa']) {
    write(field, text);
    expect(host.value().name).toBe(text);
    expect(editor.snapshot()?.value).toBe(host.value());
    expect(editor.hasPendingInput()).toBe(false);
  }
  expect(host.results.map((r) => r.success)).toEqual([
    true,
    true,
    true,
    true,
    true,
  ]);
  expect(editor.snapshot()?.dirty).toBe(false);
  expect(codes).toEqual([]);
  fixture.detectChanges();
  expect(field.value).toBe('casa');
});

it('applies by identity to a reordered owner before Angular receives its new binding', () => {
  const { host, editor } = localOwner();
  const other = initial.rows[1]!;
  host.value.set({
    ...initial,
    name: 'latest',
    rows: [other, initial.rows[0]!],
  });
  editor.requestSetItemValue(
    { collectionPath: ['rows'], itemId: 'one', relativePath: ['label'] },
    'edited',
  );
  expect(host.value()).toMatchObject({
    name: 'latest',
    rows: [other, { id: 'one', label: 'edited' }],
  });
  expect(host.value().rows[0]).toBe(other);
  expect(editor.snapshot()?.value).toBe(host.value());
});

it('consumes only the exact synchronous output once, across manual and automatic decisions', () => {
  const { host, editor, codes } = localOwner();
  const results: RuntimeActionResult[] = [];
  host.before = (op) =>
    results.push(editor.applyOperation({ ...op }, host.value));
  editor.requestSetValue(['name'], 'first');
  expect(results[0]?.success).toBe(false);
  expect(host.value().name).toBe('first');
  const first = host.operations[0]!;
  expect(editor.applyOperation(first, host.value).success).toBe(false);
  host.before = (op) => results.push(editor.confirmOperation(op, host.value()));
  editor.requestSetValue(['name'], 'second');
  expect(host.results.map((r) => r.success)).toEqual([true, false]);
  expect(host.value().name).toBe('first');
  expect(codes).toEqual(Array(3).fill('STALE_CONFIRMATION'));
});

it('rejects a superseded outer decision and preserves the nested acceptance', () => {
  const { host, editor, codes } = localOwner();
  host.before = () => {
    host.before = undefined;
    editor.requestSetValue(['name'], 'inner');
  };
  editor.requestSetValue(['name'], 'outer');
  expect(host.results.map((r) => r.success)).toEqual([true, false]);
  expect(codes).toEqual(['STALE_CONFIRMATION']);
  expect(host.value().name).toBe('inner');
});

it.each(['strict', 'confirmation', 'signal'])(
  'settles a numeric %s failure without publishing or blocking the next write',
  (mode) => {
    const { host, editor, input, write, fixture, codes } = localOwner();
    const number = input('5');
    if (mode === 'strict') host.value.set({ ...initial, count: 7 });
    if (mode === 'signal')
      host.before = (op) => {
        // @ts-expect-error a readonly signal cannot accept the next root
        host.results.push(editor.applyOperation(op, host.value.asReadonly()));
      };
    host.fail = mode === 'confirmation';
    const owner = host.value();
    write(number, '8');
    expect(host.value()).toBe(owner);
    expect(editor.snapshot()?.value).toBe(initial);
    expect(host.results[0]?.success).toBe(false);
    expect(codes).toEqual(
      mode === 'strict'
        ? ['STALE_OPERATION']
        : mode === 'confirmation'
          ? ['VALIDATOR_EXCEPTION']
          : ['INVALID_OPERATION_SIGNAL', 'STALE_CONFIRMATION'],
    );
    expect(editor.pendingEdits()).toEqual([]);
    host.before = undefined;
    host.fail = false;
    fixture.detectChanges();
    expect(number.value).toBe(String(owner.count));
    write(number, '9');
    expect(host.value().count).toBe(9);
    expect(editor.snapshot()?.value).toBe(host.value());
    expect(editor.hasPendingInput()).toBe(false);
  },
);

it('keeps the accepted text after failed validation and accepts the next edit', () => {
  const { host, editor, input, write, fixture, codes } = localOwner();
  const field = input('casa');
  host.fail = true;
  write(field, 'draft');
  host.fail = false;
  fixture.detectChanges();
  expect(host.value()).toBe(initial);
  expect(editor.snapshot()?.value).toBe(initial);
  expect(codes).toEqual(['VALIDATOR_EXCEPTION']);
  expect(field.value).toBe('casa');
  write(field, 'ok');
  expect(host.value().name).toBe('ok');
});

it('does not settle a foreign editor or accept after teardown', () => {
  const { host, editor, fixture } = localOwner();
  const second = TestBed.createComponent(LocalOwner);
  second.detectChanges();
  const other = second.componentInstance;
  host.before = (op) =>
    other.results.push(other.editor.applyOperation(op, other.value));
  editor.requestSetValue(['name'], 'first');
  expect(other.results[0]?.diagnostics[0]?.code).toBe('STALE_CONFIRMATION');
  expect(other.value()).toBe(initial);
  expect(host.value().name).toBe('first');
  fixture.destroy();
  expect(editor.applyOperation(host.operations[0]!, host.value).success).toBe(
    false,
  );
});

it('accepts a document with ordinary validation issues and leaves the baseline unchanged', () => {
  const { host, editor, input, write } = localOwner();
  host.invalid = true;
  write(input('casa'), 'invalid');
  expect(host.results[0]?.success).toBe(true);
  expect(host.value().name).toBe('invalid');
  expect(editor.snapshot()).toMatchObject({ valid: false, dirty: true });
  host.invalid = false;
  editor.requestSetValue(['name'], 'casa');
  expect(editor.snapshot()).toMatchObject({ valid: true, dirty: false });
});

it('repairs only the failed edit against the last acceptance before paint', () => {
  const { host, editor, input, write, fixture } = localOwner();
  const number = input('5'),
    field = input('casa');
  write(number, 'abc');
  write(field, 'casax');
  host.fail = true;
  write(field, 'casaxy');
  host.fail = false;
  fixture.detectChanges();
  expect(field.value).toBe('casax');
  expect(number.value).toBe('abc');
  expect(editor.parseErrors().length).toBe(1);
  expect(host.value().name).toBe('casax');
});

it.each(['5', 'casa'])(
  'settles an explicitly attempted superseded local edit on %s',
  (before) => {
    const { host, editor, input, write, fixture, codes } = localOwner();
    const field = input(before);
    host.before = () => {
      host.before = undefined;
      editor.requestSetValue(
        [before === '5' ? 'name' : 'count'],
        before === '5' ? 'inner' : 7,
      );
    };
    write(field, '8');
    expect(host.results.map((r) => r.success)).toEqual([true, false]);
    expect(codes).toEqual(['STALE_CONFIRMATION']);
    expect(editor.pendingEdits()).toEqual([]);
    fixture.detectChanges();
    expect(field.value).toBe(before);
    write(field, '9');
    expect(host.value()).toMatchObject(
      before === '5' ? { count: 9, name: 'inner' } : { count: 7, name: '9' },
    );
    expect(editor.hasPendingInput()).toBe(false);
  },
);

it('tracks only an opted-in native text refusal through blur and correction', () => {
  const { host, editor, fixture, input, write } = localOwner();
  document.body.append(fixture.nativeElement as HTMLElement);
  const el = input('casa');
  el.focus();
  fixture.detectChanges();
  const opts = { nativeText: true };
  const decisions: boolean[] = [];
  const accept = host.decide.bind(host);
  host.decide = (op) => {
    decisions.push(
      editor.rejectOperation(op),
      editor.rejectOperation({ ...op }, opts),
      editor.rejectOperation(op, opts),
      editor.rejectOperation(op, opts),
    );
  };
  write(el, 'casax');
  expect(decisions).toEqual([false, false, true, false]);
  expect(editor.unresolvedRefusals()).toEqual([['name']]);
  expect(editor.hasPendingInput()).toBe(false);
  expect(host.value()).toBe(initial);
  write(el, 'casa');
  expect(editor.unresolvedRefusals()).toEqual([]);
  write(el, 'casay');
  fixture.detectChanges();
  expect(el.value).toBe('casay');
  el.blur();
  fixture.detectChanges();
  expect(el.value).toBe('casa');
  expect(editor.unresolvedRefusals()).toEqual([]);
  el.focus();
  write(el, 'next');
  editor.discardPendingInput();
  fixture.detectChanges();
  expect(el.value).toBe('casa');
  expect(editor.unresolvedRefusals()).toEqual([]);
  write(el, 'rejected');
  host.decide = accept;
  write(el, 'accepted');
  expect(editor.unresolvedRefusals()).toEqual([]);
  expect(host.value().name).toBe('accepted');
});

it('keeps refusals on the row identity until removal and excludes programmatic requests', () => {
  const { host, editor, fixture, input, write } = localOwner();
  document.body.append(fixture.nativeElement as HTMLElement);
  const decisions: boolean[] = [];
  host.decide = (op) => {
    decisions.push(editor.rejectOperation(op, { nativeText: true }));
  };
  const el = input('old');
  el.focus();
  fixture.detectChanges();
  editor.requestSetValue(['name'], 'programmatic');
  write(el, 'other name');
  expect(decisions).toEqual([false, true]);
  host.value.update((v) => ({ ...v, rows: [...v.rows].reverse() }));
  fixture.detectChanges();
  expect(editor.unresolvedRefusals()).toEqual([['rows', 1, 'label']]);
  host.value.update((v) => ({ ...v, rows: v.rows.slice(0, 1) }));
  fixture.detectChanges();
  expect(editor.unresolvedRefusals()).toEqual([]);
});

it('retains the latest refused text after a same-turn acceptance', () => {
  const { host, editor, fixture, input, write } = localOwner();
  document.body.append(fixture.nativeElement as HTMLElement);
  const el = input('casa');
  el.focus();
  fixture.detectChanges();
  write(el, 'casax');
  host.decide = (op) => {
    editor.rejectOperation(op, { nativeText: true });
  };
  write(el, 'casaxy');
  fixture.detectChanges();
  expect(el.value).toBe('casaxy');
  expect(editor.unresolvedRefusals()).toEqual([['name']]);
  el.blur();
  fixture.detectChanges();
  expect(el.value).toBe('casax');
  expect(editor.unresolvedRefusals()).toEqual([]);
});

it('preserves a nested refused text draft through a stale outer attempt', () => {
  const { host, editor, fixture, input, write } = localOwner();
  document.body.append(fixture.nativeElement as HTMLElement);
  const el = input('casa');
  el.focus();
  fixture.detectChanges();
  const decisions: boolean[] = [];
  host.decide = (op) => {
    if (op.type === 'set-value' && op.value === 'casax') {
      write(el, 'casaxy');
      decisions.push(editor.applyOperation(op, host.value).success);
    } else decisions.push(editor.rejectOperation(op, { nativeText: true }));
  };
  write(el, 'casax');
  fixture.detectChanges();
  expect(decisions).toEqual([true, false]);
  expect(el.value).toBe('casaxy');
  expect(editor.unresolvedRefusals()).toEqual([['name']]);
});

it('invalidates an in-flight text refusal on explicit discard', () => {
  const { host, editor, fixture, input, write } = localOwner();
  document.body.append(fixture.nativeElement as HTMLElement);
  const el = input('casa');
  el.focus();
  fixture.detectChanges();
  const decisions: boolean[] = [];
  host.decide = (op) => {
    editor.discardPendingInput();
    decisions.push(editor.rejectOperation(op, { nativeText: true }));
  };
  write(el, 'casax');
  fixture.detectChanges();
  expect(decisions).toEqual([false]);
  expect(editor.unresolvedRefusals()).toEqual([]);
  expect(el.value).toBe('casa');
});

for (const reconcile of ['blur', 'return'])
  it('retires the outer native draft after nested ' + reconcile, () => {
    const { host, editor, fixture, input, write } = localOwner();
    document.body.append(fixture.nativeElement as HTMLElement);
    const el = input('casa');
    el.focus();
    fixture.detectChanges();
    host.decide = (op) => {
      if (reconcile === 'blur') {
        el.blur();
        el.focus();
      } else write(el, 'casa');
      editor.rejectOperation(op, { nativeText: true });
    };
    write(el, 'casax');
    fixture.detectChanges();
    expect(editor.unresolvedRefusals()).toEqual([]);
    expect(el.value).toBe('casa');
  });
