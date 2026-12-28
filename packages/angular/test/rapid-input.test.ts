import {
  Component,
  signal,
  provideZonelessChangeDetection,
} from '@angular/core';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import {
  compileFormDefinition,
  applyFormOperation,
  type FormOperation,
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
