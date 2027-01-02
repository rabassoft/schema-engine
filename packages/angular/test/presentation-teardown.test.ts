// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Component, Input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  compileFormDefinition,
  type Diagnostic,
} from '@rabassoft/schema-engine';
import {
  provideSchemaControls,
  provideSchemaEngineAngularNative,
  SchemaFormDirective,
  SchemaPresentationEntryOutletComponent,
  type AngularControlledFormConfig,
  type SchemaSectionModel,
} from '../dist/index.js';
import { afterEach, expect, it } from 'vitest';

@Component({ template: '<input />' })
class Frame {}

@Component({
  imports: [SchemaPresentationEntryOutletComponent],
  template: `@if (visible()) {
    @for (item of section.items; track item.definition) {
      <schema-presentation-entry-outlet [entry]="item.child" />
    }
  }`,
})
class CustomSection {
  readonly visible = signal(true);
  @Input() section!: SchemaSectionModel;
}

@Component({
  imports: [SchemaFormDirective],
  template: `@if (forms().length) {
    @for (config of forms(); track config.formId) {
      <form
        [schemaForm]="config"
        (schemaDiagnostics)="messages.push($event)"
      ></form>
    }
  }`,
})
class Host {
  readonly forms = signal<AngularControlledFormConfig<object>[]>([]);
  readonly messages: (readonly Diagnostic[])[] = [];
}

const fields = ['a', 'b'];
const layouts = {
  section: { children: fields },
  grid: { columns: 2, items: fields.map((child) => ({ span: 1, child })) },
  wizard: {
    steps: fields.map((id) => ({
      kind: 'wizard-step',
      id,
      label: id,
      children: [{ kind: 'section', id: 's' + id, label: id, children: [id] }],
    })),
  },
  panels: {
    panels: fields.map((id) => ({
      kind: 'panel',
      id,
      label: id,
      children: [id],
    })),
  },
};
const kinds = ['section', 'tabs', 'accordion', 'grid', 'wizard'] as const;
function form(
  kind: (typeof kinds)[number],
  formId = 'first',
): AngularControlledFormConfig<object> {
  const schema = {
    type: 'object',
    properties: { a: { type: 'string' }, b: { type: 'string' } },
  };
  const layout =
    kind === 'tabs' || kind === 'accordion' ? layouts.panels : layouts[kind];
  const presentation = [{ kind, id: 'layout', label: 'Layout', ...layout }];
  const built = compileFormDefinition({ schema, uiSchema: { presentation } });
  if (!built.success) throw Error(JSON.stringify(built.diagnostics));
  const value = { a: 'one', b: 'two' };
  return {
    formId,
    schema,
    definition: built.definition,
    value,
    baselineValue: value,
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
    ...(kind === 'wizard' ? { wizardState: { selectedStepId: 'a' } } : {}),
  };
}

afterEach(() => {
  TestBed.resetTestingModule();
});

function mount(forms: AngularControlledFormConfig<object>[], custom = false) {
  TestBed.configureTestingModule({
    providers: [
      custom
        ? provideSchemaControls({
            frame: Frame,
            controls: { text: {} },
            section: CustomSection,
          })
        : provideSchemaEngineAngularNative(),
    ],
  });
  const f = TestBed.createComponent(Host);
  f.componentInstance.forms.set(forms);
  f.detectChanges();
  const root = f.nativeElement as HTMLElement;
  expect(root.querySelectorAll('input')).toHaveLength(forms.length * 2);
  expect(f.componentInstance.messages).toEqual([]);
  function render(next: AngularControlledFormConfig<object>[]) {
    f.componentInstance.forms.set(next);
    f.detectChanges();
  }
  return {
    root,
    f,
    render,
    update: async (next: AngularControlledFormConfig<object>[]) => {
      render(next);
      await f.whenStable();
      await Promise.resolve();
      expect(root.querySelectorAll('form')).toHaveLength(next.length);
      expect(f.componentInstance.messages).toEqual([]);
    },
  };
}

it.each(kinds)('closes %s without reporting a lost child', async (layout) => {
  const { update } = mount([form(layout)], layout === 'section');
  await update([]);
});

it('retires two forms with different owners in the same render', async () => {
  const { update } = mount([form('section'), form('tabs', 'second')]);
  await update([]);
});

it('keeps new panel outlets live after replacing a section and closes cleanly', async () => {
  const { root, update } = mount([form('section')]);
  await update([form('tabs')]);
  expect(root.querySelectorAll('[role=tab]')).toHaveLength(2);
  await update([]);
});

it('closes before the previous definition finishes retiring', async () => {
  const { render, update } = mount([form('accordion')]);
  render([form('section')]);
  await update([]);
});

it('reports a single failure when a live custom section drops both outlets', async () => {
  const { f, root } = mount([form('section')], true);
  const section = f.debugElement
    .query(By.directive(CustomSection))
    .injector.get(CustomSection);
  section.visible.set(false);
  f.detectChanges();
  await f.whenStable();
  await Promise.resolve();
  expect(f.componentInstance.messages.flat()).toMatchObject([
    { code: 'SECTION_HOST_INSTANTIATION_FAILED' },
  ]);
  expect(root.querySelector('form')).not.toBeNull();
  expect(root.querySelector('input')).toBeNull();
});
