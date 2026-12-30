// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, expect, it } from 'vitest';
import {
  compileFormDefinition,
  type Diagnostic,
  type SetItemValueOperation,
  type RemoveItemValueOperation,
} from '@rabassoft/schema-engine';
import {
  SchemaItemDirective,
  provideSchemaEngineAngularNative,
  provideSchemaControls,
  SCHEMA_CONTROL,
  type SchemaItemConfig,
} from '@rabassoft/schema-engine-angular';
import {
  SchemaItemDirective as Light,
  type SchemaItemConfig as LightConfig,
  provideSchemaControls as lightControls,
} from '@rabassoft/schema-engine-angular/item';

beforeEach(() => TestBed.resetTestingModule());
type Edit = SetItemValueOperation | RemoveItemValueOperation;
type Row = {
  id: string;
  country: string;
  extra?: unknown;
  count: number;
  active: boolean;
};
type Config = SchemaItemConfig<{ rows: Row[] }>;
const a: Row = { id: 'a', country: 'FR', extra: 1, count: 3, active: true };
const b: Row = { ...a, id: 'b', country: 'DE' };
const schema = {
  type: 'object',
  properties: {
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          country: { type: 'string' },
          extra: true,
          count: { type: 'integer' },
          active: { type: 'boolean' },
        },
      },
    },
  },
};
function config(native: boolean): Config {
  const built = compileFormDefinition({
    schema,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
    uiSchema: {
      fields: {
        rows: {
          item: {
            presentation: native
              ? ['country', 'count', 'active']
              : ['country', 'extra'],
            unlisted: 'omit',
          },
        },
      },
    },
  });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  return {
    schema,
    definition: built.definition,
    collection: ['rows'],
    itemId: 'a',
    value: { rows: [a, b] },
  };
}
@Component({
  template: `<input
      [value]="state.formField().value()"
      (input)="state.formField().value.set($any($event.target).value)"
    />
    @if (state.canRestore()) {
      <button type="button" (click)="state.restore()">Restore</button>
    }`,
})
class Frame {
  readonly state = inject(SCHEMA_CONTROL);
}
class Owner {
  readonly cfg = signal<Config>(config(false));
  readonly items: Row[] = [];
  readonly issues: Diagnostic[] = [];
  readonly decisions: Edit[] = [];
  report(ds: readonly Diagnostic[]) {
    this.issues.push(...ds);
  }
  change(row: Row) {
    this.items.push(row);
    this.cfg.update((c) => ({
      ...c,
      value: { rows: c.value.rows.map((r) => (r.id === row.id ? row : r)) },
    }));
  }
}
const template =
  '<form #editor="schemaItem" [schemaItem]="cfg()" (itemChange)="change($event)" (schemaDiagnostics)="report($event)"></form><output data-changes>{{ editor.changedFields().length }}</output>';
@Component({ imports: [SchemaItemDirective], template })
class RootHost extends Owner {}
@Component({ imports: [Light], template })
class LightHost extends Owner {}

async function mount(
  entry: 'root' | 'light' | 'native',
  decide?: (edit: Edit) => boolean,
) {
  const provide = entry === 'light' ? lightControls : provideSchemaControls;
  TestBed.configureTestingModule({
    providers: [
      entry === 'native'
        ? provideSchemaEngineAngularNative()
        : provide({
            frame: Frame,
            controls: {
              text: {},
              json: { jsonValues: true },
              opaque: { jsonValues: true },
            },
          }),
    ],
  });
  const fixture = TestBed.createComponent(
    entry === 'light' ? LightHost : RootHost,
  );
  const host = fixture.componentInstance;
  host.cfg.set({
    ...config(entry === 'native'),
    ...(decide
      ? {
          acceptItemChange: (op: Edit) => {
            host.decisions.push(op);
            return decide(op);
          },
        }
      : {}),
  });
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  await render();
  const buffer = (index: number) => {
    const field = fixture.debugElement.queryAll(By.directive(Frame))[index]!;
    return field.injector.get(Frame).state.formField().value;
  };
  const inputs = () =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('input'),
    );
  return { host, render, buffer, inputs, fixture };
}

for (const entry of ['root', 'light'] as const) {
  for (const paint of [false, true])
    for (const field of ['country', 'extra']) {
      it(`${entry} excludes rejected ${field} from the next row (render=${paint})`, async () => {
        const { host, render, buffer, inputs } = await mount(
          entry,
          (op) => op.target.relativePath[0] !== field,
        );
        const first = field === 'country' ? 0 : 1;
        buffer(first).set(first === 0 ? 'NO' : 2);
        if (paint) {
          await render();
          expect(inputs()[first]!.value).toBe(first === 0 ? 'FR' : '1');
        }
        buffer(1 - first).set(first === 0 ? 5 : 'PT');
        const expected =
          first === 0 ? { ...a, extra: 5 } : { ...a, country: 'PT' };
        expect(host.items).toStrictEqual([expected]);
        await render();
        expect(host.cfg().value.rows).toStrictEqual([expected, b]);
        expect(host.decisions).toHaveLength(2);
        expect(host.issues).toEqual([]);
      });
    }
  it(`${entry} retains the last confirmed presence through refused removals and structured values`, async () => {
    const { host, buffer, render } = await mount(
      entry,
      (op) =>
        op.type === 'set-item-value' &&
        (typeof op.value !== 'object' || op.value === null),
    );
    const json = buffer(1);
    json.set(null);
    json.set(undefined);
    json.update((previous) => {
      expect(previous).toBeNull();
      return '';
    });
    json.set({ nested: [1, null] });
    buffer(0).set('PT');
    expect(host.items).toStrictEqual([
      { ...a, extra: null },
      { ...a, extra: '' },
      { ...a, extra: '', country: 'PT' },
    ]);
    expect(host.decisions[1]).toMatchObject({
      type: 'remove-item-value',
      expected: { kind: 'value', value: null },
      target: { itemId: 'a', relativePath: ['extra'] },
    });
    await render();
    expect(json()).toBe('');
    expect(host.issues).toEqual([]);
  });
  it(`${entry} permits structured changes and explicit removal after switching identity`, async () => {
    const { host, render, buffer } = await mount(
      entry,
      (op) => op.target.itemId === 'b',
    );
    buffer(1).set(null);
    host.cfg.update((c) => ({ ...c, itemId: 'b', value: { rows: [b, a] } }));
    await render();
    buffer(1).set({ nested: [null, ''] });
    buffer(1).set(undefined);
    await render();
    expect(host.cfg().value.rows).toStrictEqual([
      { id: 'b', country: 'DE', count: 3, active: true },
      a,
    ]);
    expect(host.items).toHaveLength(2);
    expect(host.issues).toEqual([]);
  });
  it(`${entry} fails closed on broken decisions and allows later valid edits`, async () => {
    const { host, buffer, render } = await mount(entry, (op) => {
      if (op.type === 'remove-item-value') throw Error('private');
      return op.value === 'PT' ? true : ('yes' as unknown as boolean);
    });
    buffer(1).set(undefined);
    buffer(0).set('NO');
    buffer(0).set('PT');
    await render();
    expect(host.items).toStrictEqual([{ ...a, country: 'PT' }]);
    expect(host.issues).toMatchObject([
      { code: 'ITEM_DECISION_FAILED', dataPath: ['extra'] },
      { code: 'ITEM_DECISION_FAILED', dataPath: ['country'] },
    ]);
    expect(JSON.stringify(host.issues)).not.toContain('private');
  });
  it(`${entry} keeps automatic confirmation for explicit undefined`, async () => {
    const { host, buffer, render } = await mount(entry, () => false);
    const automatic: Config & LightConfig<{ rows: Row[] }> = {
      ...host.cfg(),
      acceptItemChange: undefined,
    };
    host.cfg.set(automatic);
    await render();
    buffer(0).set('PT');
    expect(host.items).toStrictEqual([{ ...a, country: 'PT' }]);
    expect(host.decisions).toEqual([]);
  });
  it(`${entry} keeps automatic confirmation when omitted`, async () => {
    const { host, buffer } = await mount(entry);
    buffer(0).set('NO');
    buffer(1).set(5);
    expect(host.items).toStrictEqual([
      { ...a, country: 'NO' },
      { ...a, country: 'NO', extra: 5 },
    ]);
  });
}
it('restores rejected native inputs in the selected row while editing', async () => {
  const { host, inputs, render } = await mount('native', () => false);
  const [text, number, check] = inputs() as [
    HTMLInputElement,
    HTMLInputElement,
    HTMLInputElement,
  ];
  for (const [element, value] of [
    [text, 'NO'],
    [number, '5'],
  ] as const) {
    element.focus();
    element.value = value;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    await render();
    expect(element.value).toBe(element === text ? 'FR' : '3');
  }
  check.click();
  await render();
  expect(check.checked).toBe(true);
  expect(host.items).toEqual([]);
  expect(host.decisions).toHaveLength(3);
});

it('rejects invalid and asynchronous policies without falling back to automatic acceptance', async () => {
  const { host, buffer, render } = await mount('root');
  for (const policy of [
    null,
    1,
    () => Promise.resolve(true),
    () => Promise.reject(Error('failure')),
  ]) {
    host.cfg.update((c) => ({
      ...c,
      acceptItemChange: policy as unknown as (edit: Edit) => boolean,
    }));
    await render();
    buffer(0).set('NO');
    await render();
    expect(buffer(0)()).toBe('FR');
  }
  expect(host.items).toEqual([]);
  expect(host.issues.map((d) => d.code)).toEqual(
    Array(4).fill('ITEM_DECISION_FAILED'),
  );
});

it('does not confirm a superseded decision after a nested edit', async () => {
  const { host, buffer, render } = await mount('root', (op) => {
    if (op.target.relativePath[0] === 'country') nested();
    return true;
  });
  function nested() {
    buffer(1).set(5);
  }
  buffer(0).set('NO');
  await render();
  expect(host.items).toStrictEqual([{ ...a, extra: 5 }]);
  expect(buffer(0)()).toBe('FR');
  expect(buffer(1)()).toBe(5);
});

it('checks the previous confirmed expectation before repaint and skips unchanged writes', async () => {
  const { host, buffer, render } = await mount(
    'light',
    (op) => op.type === 'set-item-value' && op.value !== 'NO',
  );
  const text = buffer(0);
  text.set('FR');
  text.set('ES');
  text.set('NO');
  text.update((previous) => {
    expect(previous).toBe('ES');
    return 'PT';
  });
  await render();
  expect(host.decisions.map((op) => op.expected)).toStrictEqual([
    { kind: 'value', value: 'FR' },
    { kind: 'value', value: 'ES' },
    { kind: 'value', value: 'ES' },
  ]);
  expect(host.items).toStrictEqual([
    { ...a, country: 'ES' },
    { ...a, country: 'PT' },
  ]);
  expect(text()).toBe('PT');
});

it('restores a rejected native number after a rapid accepted edit and removal', async () => {
  const { host, inputs, render } = await mount(
    'native',
    (op) => op.type === 'set-item-value' && op.value !== 5,
  );
  const quantity = inputs()[1]!;
  quantity.focus();
  for (const value of ['4', '5', '']) {
    quantity.value = value;
    quantity.dispatchEvent(new Event('input', { bubbles: true }));
  }
  await render();
  expect(quantity.value).toBe('4');
  expect(host.items).toStrictEqual([{ ...a, count: 4 }]);
  expect(host.decisions).toHaveLength(3);
});

it('never rounds an invalid external integer into an apparent accepted edit', async () => {
  const { host, inputs, render } = await mount('native', () => false);
  host.cfg.update((c) => ({
    ...c,
    value: { rows: [{ ...a, count: 3.2 }, b] },
  }));
  await render();
  const input = inputs()[1]!;
  input.focus();
  await render();
  expect(input.value).toBe('');
  input.value = '5';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await render();
  expect(input.value).toBe('');
  expect(host.decisions).toHaveLength(1);
  expect(host.items).toEqual([]);
  expect(host.cfg().value.rows[0]!.count).toBe(3.2);
});

for (const action of ['refocus', 'external', 'draft']) {
  it(
    'keeps the correct number across a rejection followed by ' + action,
    async () => {
      const { host, inputs, render } = await mount(
        'native',
        (op) => op.type === 'set-item-value' && op.value !== 5,
      );
      const input = inputs()[1]!;
      input.focus();
      await render();
      const type = (value: string) => {
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      };
      type('4');
      type('5');
      if (action === 'refocus') {
        input.blur();
        input.focus();
      }
      if (action === 'external')
        host.cfg.update((c) => ({
          ...c,
          value: { rows: [{ ...a, count: 7 }, b] },
        }));
      if (action === 'draft') type('-');
      await render();
      expect(input.value).toBe(
        action === 'refocus' ? '4' : action === 'external' ? '7' : '-',
      );
      expect(host.items).toStrictEqual([{ ...a, count: 4 }]);
    },
  );
}

it('restores every rejected number even when the owner value never changes', async () => {
  const { host, inputs, render } = await mount('native', () => false);
  const input = inputs()[1]!;
  for (const value of ['4', '5']) {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await render();
    expect(input.value).toBe('3');
  }
  expect(host.decisions).toHaveLength(2);
  expect(host.items).toEqual([]);
});

for (const entry of ['root', 'light'] as const) {
  it(`${entry} exports the selected count and applies a pending switch by identity`, async () => {
    const { host, fixture, render } = await mount(entry, () => true);
    const count = () =>
      (fixture.nativeElement as HTMLElement).querySelector('[data-changes]')!
        .textContent;
    expect(count()).toBe('0');
    host.cfg.update((c) => ({
      ...c,
      baselineValue: {
        rows: [
          { ...a, country: 'ES' },
          { ...b, country: 'IT', count: 0 },
        ],
      },
    }));
    await render();
    expect(count()).toBe('1');
    const restoreA = fixture.debugElement
      .query(By.directive(Frame))
      .injector.get(Frame).state.restore;
    host.cfg.update((c) => ({ ...c, itemId: 'b' }));
    restoreA();
    expect(host.items).toEqual([{ ...a, country: 'ES' }]);
    expect(host.cfg().value.rows).toEqual([{ ...a, country: 'ES' }, b]);
    await render();
    expect(count()).toBe('2');
    restoreA();
    expect(host.items).toHaveLength(1);
    expect(host.decisions).toHaveLength(1);
    host.cfg.update((c) => ({ ...c, itemId: 'a' }));
    await render();
    expect(count()).toBe('0');
    expect(host.issues).toEqual([]);
  });

  it(`${entry} never revives a retained restore after binding another row`, async () => {
    const { host, fixture, render } = await mount(entry, () => true);
    const state = () =>
      fixture.debugElement.query(By.directive(Frame)).injector.get(Frame).state;
    host.cfg.update((c) => ({
      ...c,
      baselineValue: { rows: [{ ...a, country: 'ES' }, b] },
    }));
    await render();
    const restoreA = state().restore;
    for (const itemId of ['b', 'a']) {
      host.cfg.update((c) => ({ ...c, itemId }));
      await render();
    }
    expect(state().canRestore()).toBe(true);
    restoreA();
    expect(host.decisions).toHaveLength(0);
    expect(host.items).toHaveLength(0);
    state().restore();
    expect(host.items).toEqual([{ ...a, country: 'ES' }]);
  });

  it(`${entry} restores by id, respects veto and keeps selected changes isolated`, async () => {
    let accept = false;
    const { host, fixture, render, inputs, buffer } = await mount(
      entry,
      () => accept,
    );
    const editor =
      entry === 'light'
        ? fixture.debugElement.query(By.directive(Light)).injector.get(Light)
        : fixture.debugElement
            .query(By.directive(SchemaItemDirective))
            .injector.get(SchemaItemDirective);
    const state = fixture.debugElement
      .query(By.directive(Frame))
      .injector.get(Frame).state;
    const button = () =>
      (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(state.dirty()).toBe(false);
    host.cfg.update((c) => ({
      ...c,
      baselineValue: {
        rows: [
          { ...b, country: 'ES' },
          { ...a, country: '', count: 0 },
        ],
      },
    }));
    await render();
    expect(host.items).toHaveLength(0);
    expect(state.baselinePresence()).toEqual({ kind: 'value', value: '' });
    expect(editor.changedFields().map((f) => f.path.at(-1))).toEqual([
      'country',
      'count',
    ]);
    button()!.click();
    await render();
    expect(host.items).toHaveLength(0);
    expect(inputs()[0]!.value).toBe('FR');
    accept = true;
    button()!.click();
    expect(host.items).toEqual([{ ...a, country: '' }]);
    await render();
    expect(button()).toBeNull();
    expect(editor.changedFields()).toHaveLength(1);
    buffer(0).set('PT');
    state.restore();
    expect(host.items.at(-1)?.country).toBe('');
    await render();
    expect(inputs()[0]!.value).toBe('');
    expect(host.issues).toEqual([]);
  });
}
for (const entry of ['root', 'light'] as const) {
  it(`${entry} ignores obsolete commands, unmatched baselines and restores saved JSON null`, async () => {
    const { host, fixture, render } = await mount(entry, () => true);
    const at = (i: number) =>
      fixture.debugElement.queryAll(By.directive(Frame))[i]!.injector.get(Frame)
        .state;
    host.cfg.update((c) => ({
      ...c,
      baselineValue: {
        rows: [
          { ...a, country: 'ES', extra: null },
          { ...b, country: 'IT' },
        ],
      },
    }));
    await render();
    const previous = at(0).restore;
    at(1).restore();
    expect(host.items).toEqual([{ ...a, extra: null }]);
    host.cfg.update((c) => ({ ...c, itemId: 'b' }));
    await render();
    previous();
    expect(host.items).toHaveLength(1);
    expect(at(0).canRestore()).toBe(true);
    host.cfg.update((c) => ({ ...c, baselineValue: { rows: [a] } }));
    await render();
    expect(at(0).baselinePresence()).toBeUndefined();
    at(0).restore();
    expect(host.items).toHaveLength(1);
  });
}

for (const entry of ['root', 'light'] as const) {
  it(`${entry} exposes conditional visibility without losing hidden edits when the selected item changes`, async () => {
    const { fixture, host, render } = await mount(entry);
    const itemSchema = {
      ...schema,
      properties: {
        rows: {
          type: 'array',
          items: {
            ...schema.properties.rows.items,
            properties: {
              ...schema.properties.rows.items.properties,
              box: {
                type: 'object',
                properties: { title: { type: 'string' } },
              },
              code: { type: 'string' },
            },
          },
        },
      },
    };
    const visibleWhen = { scope: 'item', path: ['active'], equals: true };
    const built = compileFormDefinition({
      schema: itemSchema,
      extendedConditions: true,
      collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
      uiSchema: {
        fields: {
          rows: {
            item: {
              unlisted: 'omit',
              presentation: [
                'country',
                'box.title',
                { kind: 'section', id: 's', label: 'S', items: ['code'] },
              ],
              fields: {
                country: { visibleWhen },
                box: { visibleWhen },
                code: { enabledWhen: visibleWhen },
              },
            },
          },
        },
      },
    });
    if (!built.success) throw new Error(JSON.stringify(built.diagnostics));
    const hidden = {
      ...a,
      country: 'ES',
      active: false,
      box: { title: 'Alpha' },
      code: 'hidden row',
    };
    const shown = { ...b, box: { title: 'Beta' }, code: 'shown row' };
    host.cfg.set({
      ...config(false),
      schema: itemSchema,
      definition: built.definition,
      baselineValue: { rows: [{ ...hidden, country: 'FR' }, shown] },
      value: { rows: [hidden, shown] },
    });
    await render();
    const controls = () =>
      fixture.debugElement
        .queryAll(By.directive(Frame))
        .map((el) => el.injector.get(Frame).state);
    const visibility = () => controls().map((state) => state.visible());
    expect(visibility()).toEqual([false, false, true]);
    expect(controls()[0]!.dirty()).toBe(true);
    expect(controls()[2]!.enabled()).toBe(false);
    expect(controls().some((state) => state.visible() && state.dirty())).toBe(
      false,
    );
    const switched = { ...hidden, active: true };
    host.cfg.update((c) => ({ ...c, value: { rows: [shown, switched] } }));
    await render();
    expect(visibility()).toEqual([true, true, true]);
    expect(controls()[0]!.value()).toBe('ES');
    expect(controls()[2]!.enabled()).toBe(true);
    host.cfg.update((c) => ({
      ...c,
      value: { rows: [shown, hidden] },
      itemId: 'b',
    }));
    await render();
    expect(visibility()).toEqual([true, true, true]);
    expect(controls()[0]!.dirty()).toBe(false);
    host.cfg.update((c) => ({ ...c, itemId: 'a' }));
    await render();
    expect(visibility()).toEqual([false, false, true]);
    expect(controls()[0]!.dirty()).toBe(true);
    expect(host.items).toEqual([]);
    expect(host.issues).toEqual([]);
  });
}
