// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import { Component, inject, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import type { FormRuntimeSnapshot as FullSnapshot } from '@rabassoft/schema-engine/runtime';
import {
  type FormRuntimeSnapshot,
  inspectFieldState,
} from '@rabassoft/schema-engine/selection';
import { TestBed } from '@angular/core/testing';
import { compileFormDefinition } from '@rabassoft/schema-engine';
import * as full from '../dist/index.js';
import * as lite from '../dist/item.js';
import type { SchemaItemConfig } from '../dist/item.js';
import { afterEach, describe, expect, it } from 'vitest';
afterEach(() => TestBed.resetTestingModule());
interface Column {
  field: string;
  label?: string;
  kind?: string;
}
interface Table {
  columns: Column[];
}
const schema = {
  type: 'object',
  properties: {
    columns: {
      type: 'array',
      items: {
        type: 'object',
        required: ['field'],
        properties: {
          field: { type: 'string' },
          label: { type: 'string' },
          kind: { type: 'string', enum: ['a', 'b'] },
          format: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              aside: { type: 'string' },
            },
          },
        },
      },
    },
  },
};
const built = compileFormDefinition({
  schema,
  structuredValues: true,
  collectionPolicies: [{ path: ['columns'], itemIdentityProperty: 'field' }],
  uiSchema: {
    fields: {
      columns: {
        item: {
          unlisted: 'omit',
          presentation: ['label', 'format.title'],
          fields: {
            'format.title': {
              visibleWhen: { scope: 'item', path: ['kind'], equals: 'a' },
            },
          },
        },
      },
    },
  },
});
if (!built.success) throw new Error(JSON.stringify(built.diagnostics));
const { definition } = built;
@Component({
  template: `<input
    [value]="state.value() ?? ''"
    (blur)="state.formField().value.set($any($event.target).value)"
  />`,
})
class Frame {
  protected readonly state = inject(full.SCHEMA_CONTROL);
}
const template = `<form
        [schemaItem]="config()"
        (itemChange)="change($event)"
        (schemaDiagnostics)="diagnostics.push($event)"
      ></form>`;
abstract class Host {
  readonly summary = signal<'application' | 'default' | undefined>(undefined);
  readonly activeDefinition = signal(definition);
  readonly id = signal('a');
  readonly paths = signal<'document' | 'item'>('item');
  readonly issues = signal<
    { code: string; path: (string | number)[]; message: string }[]
  >([]);
  readonly value = signal<Table>({
    columns: [
      { field: 'a', label: 'A' },
      { field: 'b', label: 'B' },
    ],
  });
  readonly diagnostics: unknown[] = [];
  protected config(): SchemaItemConfig<Table> {
    return {
      schema,
      definition: this.activeDefinition(),
      value: this.value(),
      collection: ['columns'],
      itemId: this.id(),
      issues: this.issues(),
      issuePaths: this.paths(),
      issueSummary: this.summary(),
    };
  }
  protected change(item: unknown): void {
    const column = item as Column;
    this.value.update(({ columns }) => ({
      columns: columns.map((old) =>
        old.field === column.field ? column : old,
      ),
    }));
  }
}

@Component({ imports: [full.SchemaItemDirective], template })
class FullHost extends Host {}
@Component({ imports: [lite.SchemaItemDirective], template })
class LiteHost extends Host {}
for (const api of [full, lite])
  describe(api === full ? 'full' : 'application controls', () => {
    const { provideSchemaControls } = api;
    async function render(withControls = true) {
      TestBed.configureTestingModule({
        providers: [
          provideSchemaControls({
            frame: Frame,
            controls: !withControls
              ? {}
              : { text: {}, number: {}, boolean: {}, select: {} },
          }),
        ],
      });
      const fixture = TestBed.createComponent(
        api === full ? FullHost : LiteHost,
      );
      const root = fixture.nativeElement as HTMLElement;
      document.body.append(root);
      fixture.detectChanges();
      await fixture.whenStable();
      return { fixture, root };
    }
    it('1. lo escrito en un control que confirma al salir no se pierde en silencio', async () => {
      const { fixture, root } = await render();
      const input: HTMLInputElement = root.querySelector('input')!;
      input.focus();
      input.value = 'Escrito';
      fixture.componentInstance.id.set('b');
      fixture.detectChanges();
      await fixture.whenStable();
      const [a, b] = fixture.componentInstance.value().columns;
      expect(b!.label).toBe('B');
      expect(a!.label).toBe('A');
      expect(fixture.componentInstance.diagnostics).toEqual([
        [
          expect.objectContaining({
            code: 'ITEM_EDIT_DISCARDED',
            dataPath: ['label'],
            parameters: { itemId: 'a', collectionPath: ['columns'] },
          }),
        ],
      ]);
      expect(input.value).toBe('B');
    });
    it('2. una incidencia sin campo donde verse se avisa', async () => {
      const { fixture, root } = await render();
      fixture.componentInstance.issues.set([
        { code: 'enum', path: ['kind'], message: 'Tipo no admitido' },
      ]);
      fixture.detectChanges();
      await fixture.whenStable();
      const seen = root.textContent.includes('Tipo no admitido');
      expect(seen).toBe(true);
      expect(root.textContent).toContain('kind');
      fixture.componentInstance.issues.set([]);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(root.textContent).not.toContain('Tipo no admitido');
    });
    it('delegates only the accessible summary, keeping the bound field and all issues live', async () => {
      const { fixture, root } = await render();
      const host = fixture.componentInstance;
      const directive = api.SchemaItemDirective;
      const editor = fixture.debugElement
        .query(By.directive(directive))
        .injector.get(directive);
      const input = root.querySelector('input')!;
      input.focus();
      const list = () => root.querySelector('ul[aria-live="polite"]');
      const refresh = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
      };
      host.issues.set([
        { code: 'bad', path: ['format', 'title'], message: 'Hidden' },
        { code: 'enum', path: ['kind'], message: 'Omitted' },
        { code: 'row', path: [], message: 'Row' },
      ]);
      await refresh();
      expect(list()?.querySelectorAll('li')).toHaveLength(3);
      expect(list()?.textContent).toContain('format.title — Hidden');
      host.summary.set('application');
      await refresh();
      expect(list()).toBeNull();
      expect(root.textContent).not.toContain('Hidden');
      expect(editor.unrepresentedIssues().map((i) => i.reason)).toEqual([
        'item',
        'omitted',
        'hidden',
      ]);
      const snapshot: FormRuntimeSnapshot<object> | undefined =
        editor.snapshot();
      const fullSnapshot: FullSnapshot<object> | undefined = snapshot;
      expect(fullSnapshot?.valid).toBe(false);
      expect(root.querySelector('input')).toBe(input);
      expect(document.activeElement).toBe(input);
      host.issues.set([{ code: 'next', path: ['kind'], message: 'Updated' }]);
      host.id.set('b');
      await refresh();
      expect(list()).toBeNull();
      expect(editor.unrepresentedIssues()).toMatchObject([
        { path: ['columns', { itemId: 'b' }, 'kind'], issue: { code: 'next' } },
      ]);
      for (const mode of ['default', 'unknown', undefined] as const) {
        // Exercise an untyped consumer with an unrecognized runtime value.
        host.summary.set(mode as ReturnType<typeof host.summary>);
        await refresh();
        expect(list()?.querySelectorAll('li')).toHaveLength(1);
        expect(list()?.textContent).toContain('kind — Updated');
      }
      host.issues.set([]);
      await refresh();
      expect(list()).toBeNull();
      expect(editor.unrepresentedIssues()).toEqual([]);
      expect(host.diagnostics).toEqual([]);
    });
    it('tracks document errors, omitted siblings and conditional compact fields', async () => {
      const { fixture, root } = await render();
      const host = fixture.componentInstance;
      host.paths.set('document');
      host.issues.set([
        {
          code: 'bad',
          path: ['columns', 0, 'format', 'title'],
          message: 'hidden title',
        },
        {
          code: 'omitted',
          path: ['columns', 0, 'format', 'aside'],
          message: 'missing aside',
        },
        { code: 'enum', path: ['columns', 1, 'kind'], message: 'another row' },
      ]);
      fixture.detectChanges();
      await fixture.whenStable();
      const directive = api.SchemaItemDirective;
      const editor = fixture.debugElement
        .query(By.directive(directive))
        .injector.get(directive);
      const issues = editor.unrepresentedIssues();
      expect(issues).toMatchObject([
        {
          reason: 'hidden',
          path: ['columns', { itemId: 'a' }, 'format', 'title'],
        },
        {
          reason: 'omitted',
          path: ['columns', { itemId: 'a' }, 'format', 'aside'],
        },
      ]);
      expect(
        inspectFieldState(editor.snapshot()!, issues[0]!.field)!.failures,
      ).toMatchObject([
        { conditions: [{ availability: 'omitted', path: ['kind'] }] },
      ]);
      expect(root.textContent).toContain('format.title — hidden title');
      expect(root.textContent).toContain('format.aside — missing aside');
      expect(root.textContent).not.toContain('another row');
      host.value.update(({ columns }) => ({
        columns: columns.map((c) => ({ ...c, kind: 'a' })),
      }));
      fixture.detectChanges();
      await fixture.whenStable();
      expect(root.querySelector('ul')?.textContent).not.toContain(
        'hidden title',
      );
      expect(editor.unrepresentedIssues()).toHaveLength(1);
      expect(root.textContent).toContain('missing aside');
      host.id.set('b');
      fixture.detectChanges();
      await fixture.whenStable();
      expect(editor.unrepresentedIssues()).toMatchObject([
        { reason: 'omitted', path: ['columns', { itemId: 'b' }, 'kind'] },
      ]);
      expect(
        inspectFieldState(editor.snapshot()!, issues[0]!.field),
      ).toBeUndefined();
      expect(root.textContent).toContain('another row');
      expect(root.textContent).not.toContain('missing aside');
    });
    async function hiddenFormat() {
      const built = compileFormDefinition({
        schema,
        extendedConditions: true,
        collectionPolicies: [
          { path: ['columns'], itemIdentityProperty: 'field' },
        ],
        uiSchema: {
          fields: {
            columns: {
              item: {
                unlisted: 'omit',
                presentation: [
                  'label',
                  {
                    kind: 'section',
                    id: 's',
                    label: 'Outer',
                    children: [
                      {
                        kind: 'grid',
                        id: 'g',
                        label: 'Grid',
                        columns: 1,
                        items: [{ child: 'format' }],
                      },
                    ],
                  },
                ],
                fields: {
                  format: {
                    visibleWhen: { scope: 'item', path: ['kind'], equals: 'a' },
                  },
                },
              },
            },
          },
        },
      });
      if (!built.success) throw Error(JSON.stringify(built.diagnostics));
      const { fixture, root } = await render();
      const host = fixture.componentInstance;
      host.activeDefinition.set(built.definition);
      const show = async (kind: string) => {
        host.value.set({
          columns: [
            {
              field: 'a',
              label: 'A',
              kind,
              format: { title: 'Title' },
            } as Column,
          ],
        });
        fixture.detectChanges();
        await fixture.whenStable();
      };
      await show('b');
      const visibleText = () => {
        const copy = root.cloneNode(true) as HTMLElement;
        copy.querySelectorAll('[hidden]').forEach((node) => node.remove());
        return copy.textContent;
      };
      return { fixture, host, show, visibleText };
    }
    it('reports hidden object issues once outside the hidden subtree', async () => {
      const { fixture, host, show, visibleText } = await hiddenFormat();
      host.issues.set([{ code: 'bad', path: ['format'], message: 'Blocked' }]);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(visibleText()).toContain('format — Blocked');
      await show('a');
      expect(visibleText().match(/Blocked/g)).toHaveLength(1);
    });
    it('hides and restores section headings through a nested grid', async () => {
      const { show, visibleText } = await hiddenFormat();
      expect(visibleText()).not.toContain('Outer');
      await show('a');
      expect(visibleText()).toContain('Outer');
    });
    it('uses native fallback only on the full entry', async () => {
      const { fixture, root } = await render(false);
      if (api === full) {
        expect(root.querySelector('input')?.value).toBe('A');
        expect(fixture.componentInstance.diagnostics).toEqual([]);
      } else {
        expect(root.querySelector('input')).toBeNull();
        expect(fixture.componentInstance.diagnostics.flat()).toContainEqual(
          expect.objectContaining({ code: 'NO_RENDERER_MATCH' }),
        );
      }
    });
    it('does not warn on a clean switch or duplicate a presented error in the summary', async () => {
      const { fixture, root } = await render();
      const input: HTMLInputElement = root.querySelector('input')!;
      input.focus();
      fixture.componentInstance.id.set('b');
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.componentInstance.issues.set([
        { code: 'bad', path: ['label'], message: 'visible field' },
      ]);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(fixture.componentInstance.diagnostics).toEqual([]);
      expect(root.querySelector('ul')).toBeNull();
    });
  });
