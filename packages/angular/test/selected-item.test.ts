// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only
import { Component, computed, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, expect, it } from 'vitest';
import {
  compileFormDefinition,
  type ItemIssue,
  type Diagnostic,
} from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  SchemaPresentationEntryOutletComponent,
  type SchemaSectionModel,
  SchemaItemDirective,
  provideSchemaEngineAngularNative,
  provideSchemaControls,
  SchemaControlOutlet,
  SCHEMA_CONTROL,
  type SchemaText,
  type SchemaItemConfig,
} from '../dist/index.js';

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          note: { type: 'string' },
          n: { type: 'number' },
          format: {
            type: 'object',
            properties: { places: { type: 'number' } },
          },
          kind: { type: 'string', enum: ['text', 'number'] },
          width: {
            anyOf: [
              { type: 'number' },
              { type: 'string', enum: ['auto', 'grow'] },
            ],
          },
          colors: {
            type: 'object',
            additionalProperties: { type: 'string', enum: ['red', 'green'] },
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
  uiSchema: {
    fields: {
      rows: {
        showLabel: false,
        showItemLabel: false,
        item: {
          presentation: [
            {
              kind: 'section',
              id: 's',
              label: 'section.main',
              children: [
                'name',
                'note',
                'n',
                'format',
                'kind',
                'width',
                'colors',
              ],
            },
          ],
        },
      },
    },
  },
});
if (!built.success || built.diagnostics.length)
  throw Error(JSON.stringify(built.diagnostics));
const definition = built.definition;
const a = {
  id: 'a',
  name: 'Ada',
  n: 2,
  note: '',
  width: 'auto',
  colors: { x: 'red' },
};
const b = { ...a, id: 'b', name: 'Bob' };
type Row = typeof a & { format?: { places: number } };
type Table = { rows: Row[]; readonly [key: string]: unknown };
const initial: { rows: Row[] } = { rows: [a, b] };
const translate =
  (lang: string): SchemaText =>
  (k, f) =>
    [
      'name',
      'name.help',
      'format.places',
      'section.main',
      'kind.text',
      'width.auto',
      'colors.red',
      'rows',
    ].includes(k)
      ? lang + ' ' + k
      : k === 'rows.item'
        ? lang + ' item {index}'
        : f;

@Component({
  imports: [SchemaItemDirective],
  template:
    '<form [schemaItem]="config()" (itemChange)="accept($event)" (schemaDiagnostics)="log($event)"></form>',
})
class Host {
  readonly layout = signal(definition);
  readonly data = signal(initial);
  readonly id = signal('a');
  readonly issues = signal<readonly ItemIssue[]>([]);
  readonly text = signal(translate('es'));
  readonly locale = signal('es');
  readonly changes: Row[] = [];
  readonly diagnostics: Diagnostic[] = [];
  readonly config = computed<SchemaItemConfig<Table>>(() => ({
    definition: this.layout(),
    schema,
    value: this.data(),
    itemId: this.id(),
    collection: ['rows'],
    issues: this.issues(),
    text: this.text(),
    locale: this.locale(),
  }));
  accept(item: Row) {
    this.changes.push(item);
    this.data.update((t) => ({
      rows: t.rows.map((row) => (row.id === item.id ? item : row)),
    }));
  }
  log(ds: readonly Diagnostic[]) {
    this.diagnostics.push(...ds);
  }
}

function setup() {
  TestBed.configureTestingModule({
    providers: [provideSchemaEngineAngularNative()],
  });
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  const root = fixture.nativeElement as HTMLElement;
  const tick = () => {
    fixture.detectChanges();
    TestBed.tick();
    expect(host.diagnostics).toEqual([]);
  };
  tick();
  const fields = () =>
    Array.from(
      root.querySelectorAll<HTMLInputElement>('schema-string-renderer input'),
    );
  return { host, root, tick, fields };
}
function write(el: HTMLInputElement, value: string) {
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

beforeEach(() => {
  TestBed.resetTestingModule();
});

it('confirms two fields before repaint and rebinds the same controls on selection', () => {
  const { host, root, fields, tick } = setup();
  expect(
    root.querySelector('schema-item-host,schema-collection-host'),
  ).toBeNull();
  const controls = Array.from(
    root.querySelectorAll('schema-leaf-outlet-host > *'),
  );
  expect(controls.length).toBeGreaterThanOrEqual(7);
  const [first, second] = fields();
  expect(first?.value).toBe('Ada');
  write(first!, 'A');
  write(second!, 'note');
  write(first!, 'AB');
  expect(host.changes.at(-1)).toMatchObject({
    name: 'AB',
    note: 'note',
    id: 'a',
  });
  host.id.set('b');
  tick();
  const rebound = root.querySelectorAll('schema-leaf-outlet-host > *');
  expect(rebound.length).toBe(controls.length);
  for (const [index, control] of controls.entries())
    expect(rebound[index]).toBe(control);
  expect(fields()[0]).toBe(first);
  expect(fields()[1]).toBe(second);
  expect(first!.value).toBe('Bob');
  write(first!, 'B');
  tick();
  expect(host.data().rows).toEqual([
    { ...a, name: 'AB', note: 'note' },
    { ...b, name: 'B' },
  ]);
});
it('keeps the identity across reordering and retires a removed editor', () => {
  const { host, fields, tick } = setup();
  const input = fields()[0]!;
  write(input, 'Ana');
  host.data.update((t) => ({ rows: t.rows.slice().reverse() }));
  tick();
  write(input, 'Anna');
  tick();
  expect(host.data().rows).toEqual([b, { ...a, name: 'Anna' }]);
  host.data.set({ rows: [b] });
  tick();
  expect(fields()).toHaveLength(0);
  write(input, 'Lost');
  expect(host.changes).toHaveLength(2);
  expect(host.data().rows).toEqual([b]);
});
it('isolates partial numbers, focus, external issues and draft state with equal values', () => {
  const { host, root, tick } = setup();
  host.issues.set([{ code: 'bad', path: ['name'], message: 'Only Ada' }]);
  tick();
  expect(root.textContent).toContain('Only Ada');
  const input = root.querySelector<HTMLInputElement>(
    'schema-number-renderer input',
  )!;
  const edit = root.querySelector<HTMLButtonElement>(
    'schema-structured-value-renderer button',
  )!;
  edit.click();
  tick();
  expect(root.textContent).toContain('Cancel');
  input.focus();
  tick();
  write(input, '-');
  tick();
  expect(input.value).toBe('-');
  host.id.set('b');
  host.issues.set([]);
  tick();
  expect(root.querySelector('schema-number-renderer input')).toBe(input);
  expect(document.activeElement).not.toBe(input);
  expect(input.value).toBe('2');
  expect(root.textContent).not.toContain('Only Ada');
  expect(root.textContent).not.toContain('Cancel');
  expect(host.changes).toEqual([]);
});
it('resolves help without a hint, nested labels, sections and enum text without recompiling', () => {
  const { host, root, tick } = setup();
  for (const key of ['name.help', 'format.places', 'section.main', 'kind.text'])
    expect(root.textContent).toContain('es ' + key);
  host.text.set(translate('ca'));
  tick();
  for (const key of ['name.help', 'format.places', 'section.main', 'kind.text'])
    expect(root.textContent).toContain('ca ' + key);
  const localized: SchemaText = (key, fallback) =>
    translate(host.locale())(key, fallback);
  host.text.set(localized);
  host.locale.set('fr');
  tick();
  expect(root.textContent).toContain('fr name.help');
  expect(host.changes).toEqual([]);
});

@Component({
  imports: [SchemaFormDirective],
  template:
    '<form [schemaForm]="first"></form><form [schemaForm]="second"></form>',
})
class Forms {
  readonly first = {
    schema,
    definition,
    value: initial,
    baselineValue: initial,
    validator: { validate: () => ({ valid: true, issues: [] }) },
    formId: 'one',
    text: translate('es'),
  };
  readonly second = { ...this.first, formId: 'two', text: translate('ca') };
}
it('scopes accessible names to each form even for visually hidden legends', () => {
  TestBed.configureTestingModule({
    providers: [provideSchemaEngineAngularNative()],
  });
  const fixture = TestBed.createComponent(Forms);
  fixture.detectChanges();
  TestBed.tick();
  const forms = (fixture.nativeElement as HTMLElement).querySelectorAll('form');
  for (const [i, lang] of ['es', 'ca'].entries()) {
    const form = forms[i]!;
    expect(
      form
        .querySelector('schema-collection-host fieldset')
        ?.getAttribute('aria-label'),
    ).toBe(lang + ' rows');
    expect(
      form
        .querySelector('schema-item-host fieldset')
        ?.getAttribute('aria-label'),
    ).toBe(lang + ' item 1');
    expect(form.textContent).toContain(lang + ' name.help');
  }
});

@Component({
  imports: [SchemaControlOutlet],
  template:
    '<ng-container schemaControl /> @for(o of state.options();track o.value){<span>{{o.label}}</span>}',
})
class Frame {
  static created = 0;
  constructor() {
    Frame.created++;
  }
  readonly state = inject(SCHEMA_CONTROL);
}
it('reuses mapped controls and localizes structured options', () => {
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({
        frame: Frame,
        controls: { text: { use: 'input' }, union: {}, map: {} },
      }),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  const root = fixture.nativeElement as HTMLElement;
  fixture.detectChanges();
  TestBed.tick();
  expect(root.textContent).toContain('es width.auto');
  expect(root.textContent).toContain('es colors.red');
  const field = root.querySelector<HTMLInputElement>(
    'schema-generic-field input',
  )!;
  const count = Frame.created;
  expect(count).toBeGreaterThan(0);
  expect(field.value).toBe('Ada');
  write(field, 'A');
  write(field, 'Ada');
  write(field, 'Ann');
  fixture.componentInstance.id.set('b');
  fixture.detectChanges();
  TestBed.tick();
  expect(root.querySelector('schema-generic-field input')).toBe(field);
  expect(field.value).toBe('Bob');
  expect(Frame.created).toBe(count);
  expect(fixture.componentInstance.changes).toEqual([
    { ...a, name: 'A' },
    a,
    { ...a, name: 'Ann' },
  ]);
});

it('updates item errors independently of the document and switches without exposing the old messages', () => {
  const { host, root, tick } = setup();
  host.issues.set([{ code: 'bad', path: [], message: 'Duplicate row' }]);
  tick();
  expect(root.textContent).toContain('Duplicate row');
  host.issues.set([]);
  tick();
  expect(root.textContent).not.toContain('Duplicate row');
  expect(host.changes).toHaveLength(0);
});

@Component({
  imports: [SchemaPresentationEntryOutletComponent],
  inputs: ['section'],
  template: `@let model = section;
    <h2 [id]="model.legendId" [attr.data-columns]="model.columns">
      {{ model.label }}
    </h2>
    @for (item of model.items; track item.definition) {
      <div [hidden]="!item.visible" [attr.data-span]="item.span">
        <schema-presentation-entry-outlet [entry]="item.child" />
      </div>
    }`,
})
class Card {
  section!: SchemaSectionModel;
}

for (const custom of [true, false]) {
  it(
    'renders compact selected sections, nested edits and live visibility with ' +
      (custom ? 'mapped' : 'native') +
      ' containers',
    () => {
      const built = compileFormDefinition({
        schema,
        structuredValues: true,
        collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
        uiSchema: {
          fields: {
            rows: {
              item: {
                unlisted: 'omit',
                presentation: [
                  {
                    kind: 'section',
                    id: 's',
                    label: 'section.main',
                    columns: 2,
                    items: ['name', { child: 'format.places', span: 2 }],
                  },
                ],
                fields: {
                  'format.places': {
                    visibleWhen: {
                      scope: 'item',
                      path: ['name'],
                      equals: 'Ada',
                    },
                  },
                },
              },
            },
          },
        },
      });
      if (!built.success || built.diagnostics.length)
        throw Error(JSON.stringify(built.diagnostics));
      TestBed.configureTestingModule({
        providers: [
          custom
            ? provideSchemaControls({
                frame: Frame,
                controls: {},
                section: Card,
              })
            : provideSchemaEngineAngularNative(),
        ],
      });
      const fixture = TestBed.createComponent(Host);
      const host = fixture.componentInstance;
      host.layout.set(built.definition);
      host.data.set({
        rows: [
          { ...a, format: { places: 2 } },
          { ...b, format: { places: 7 } },
        ],
      });
      const root = fixture.nativeElement as HTMLElement;
      const tick = () => {
        fixture.detectChanges();
        TestBed.tick();
        expect(host.diagnostics).toEqual([]);
      };
      tick();
      const heading = root.querySelector(custom ? 'h2' : 'legend')!;
      expect(heading.textContent).toContain('es section.main');
      expect(heading.id).toBeTruthy();
      const number = root.querySelector<HTMLInputElement>(
        'schema-number-renderer input',
      )!;
      const cell = number.closest(
        'schema-presentation-entry-outlet',
      )!.parentElement!;
      if (custom) {
        expect(heading.getAttribute('data-columns')).toBe('2');
        expect(cell.getAttribute('data-span')).toBe('2');
      } else expect(cell.style.gridColumn).toBe('span 2');
      expect(number.value).toBe('2');
      expect(cell.hidden).toBe(false);
      write(number, '4');
      tick();
      expect(host.changes.at(-1)).toMatchObject({
        id: 'a',
        format: { places: 4 },
      });
      const name = root.querySelector<HTMLInputElement>(
        'schema-string-renderer input',
      )!;
      write(name, 'Other');
      tick();
      expect(cell.hidden).toBe(true);
      expect(host.changes.at(-1)).toMatchObject({
        name: 'Other',
        format: { places: 4 },
      });
      host.text.set(translate('ca'));
      host.id.set('b');
      tick();
      expect(heading.textContent).toContain('ca section.main');
      expect(root.contains(name)).toBe(true);
      expect(name.value).toBe('Bob');
      write(name, 'Ada');
      tick();
      expect(cell.hidden).toBe(false);
      expect(
        root.querySelector<HTMLInputElement>('schema-number-renderer input')!
          .value,
      ).toBe('7');
    },
  );
}
