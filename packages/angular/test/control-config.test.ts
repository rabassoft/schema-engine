// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Component, inject, Input } from '@angular/core';
import {
  SchemaItemDirective,
  provideSchemaItemControls,
} from '../dist/item.js';
import { TestBed } from '@angular/core/testing';
import {
  compileFormDefinition,
  loadFormDefinition,
  serializeFormDefinition,
  type Diagnostic,
} from '@rabassoft/schema-engine';
import {
  SchemaPresentationPanelOutletComponent,
  SchemaPresentationEntryOutletComponent,
  type AngularPresentationContainerRenderModel,
  type SchemaSectionModel,
  type SchemaControl,
  SchemaFormDirective,
  provideSchemaControls,
  SCHEMA_CONTROL,
} from '../dist/index.js';
import { afterEach, it, expect } from 'vitest';

const schema = { type: 'object', properties: { name: { type: 'string' } } };
@Component({ template: '{{state.control()}}/{{state.config()}}' })
class Frame {
  state = inject(SCHEMA_CONTROL);
}
@Component({
  imports: [SchemaPresentationEntryOutletComponent],
  template: `{{ $any(section.definition.config).icon }}
    @for (item of section.items; track item.definition) {
      <schema-presentation-entry-outlet [entry]="item.child" />
    }`,
})
class Section {
  @Input() section!: SchemaSectionModel;
}
@Component({
  imports: [SchemaPresentationPanelOutletComponent],
  template: `@for (panel of presentation.panels; track panel.definition) {
    {{ $any(panel.definition.config).icon
    }}<schema-presentation-panel-outlet [panel]="panel.definition" />
  }`,
})
class Tabs {
  @Input() presentation!: Extract<
    AngularPresentationContainerRenderModel,
    { kind: 'accordion' | 'tabs' }
  >;
}
@Component({
  imports: [SchemaFormDirective],
  template:
    '<div [schemaForm]="$any(config)" (schemaDiagnostics)="record($event)"></div>',
})
class Host {
  config!: object;
  messages: Diagnostic[] = [];
  record(d: readonly Diagnostic[]) {
    this.messages.push(...d);
  }
}
afterEach(() => {
  TestBed.resetTestingModule();
});
function render(
  uiSchema: unknown,
  choice?: string,
  nullable = false,
  controls: Record<string, SchemaControl> = { text: {}, relation: {} },
) {
  const schema = {
    type: 'object',
    properties: { name: { type: nullable ? ['string', 'null'] : 'string' } },
  };
  const result = compileFormDefinition({ schema, uiSchema });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  const loaded = loadFormDefinition(serializeFormDefinition(result.definition));
  if (!loaded.success) throw Error(JSON.stringify(loaded.diagnostics));
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({
        frame: Frame,
        controls,
        section: Section,
        tabs: Tabs,
        choose: () => choice,
      }),
    ],
  });
  const f = TestBed.createComponent(Host);
  f.componentInstance.config = {
    schema,
    definition: loaded.definition,
    value: {},
    baselineValue: {},
    formId: 'configured',
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  };
  f.detectChanges();
  f.detectChanges();
  return {
    text: (f.nativeElement as HTMLElement).textContent,
    messages: f.componentInstance.messages,
  };
}
it('prefers a configured control over choose and projects its config', () => {
  expect(
    render(
      {
        fields: {
          name: { control: { name: 'relation', config: 'customers' } },
        },
      },
      'text',
    ),
  ).toEqual({ text: 'relation/customers', messages: [] });
});
for (const explicit of [true, false])
  it('falls back once for an unknown name, explicit=' + explicit, () => {
    const { messages, text } = render(
      explicit ? { fields: { name: { control: { name: 'missing' } } } } : {},
      explicit ? 'relation' : 'missing',
    );
    expect(text).toBe('text/');
    expect(messages).toMatchObject([
      {
        code: 'UNKNOWN_SCHEMA_CONTROL',
        dataPath: ['name'],
        parameters: { name: 'missing' },
      },
    ]);
  });
it('renders section and panel icons', () => {
  const section = {
    kind: 'section',
    id: 's',
    label: 'S',
    config: { icon: 'receipt' },
    children: ['name'],
  };
  expect(render({ presentation: [section] }).text).toContain('receipt');
  TestBed.resetTestingModule();
  expect(
    render({
      presentation: [
        {
          kind: 'tabs',
          id: 't',
          label: 'T',
          panels: [{ ...section, kind: 'panel' }],
        },
      ],
    }).text,
  ).toContain('receipt');
});
@Component({
  imports: [SchemaItemDirective],
  template: '<div [schemaItem]="$any(config)"></div>',
})
class Row {
  config!: object;
}
it('reads a configured row from a loaded /item definition', () => {
  const schema = {
    type: 'object',
    properties: {
      rows: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id'],
          properties: { id: { type: 'string' }, name: { type: 'string' } },
        },
      },
    },
  };
  const result = compileFormDefinition({
    schema,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
    uiSchema: {
      fields: {
        rows: {
          item: {
            fields: {
              name: { control: { name: 'relation', config: 'customers' } },
            },
          },
        },
      },
    },
  });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  const loaded = loadFormDefinition(serializeFormDefinition(result.definition));
  if (!loaded.success) throw Error(JSON.stringify(loaded.diagnostics));
  TestBed.configureTestingModule({
    providers: [
      provideSchemaItemControls({
        frame: Frame,
        controls: { text: {}, relation: {} },
      }),
    ],
  });
  const f = TestBed.createComponent(Row);
  f.componentInstance.config = {
    schema,
    definition: loaded.definition,
    value: { rows: [{ id: 'a', name: 'A' }] },
    itemId: 'a',
    collection: ['rows'],
  };
  f.detectChanges();
  expect((f.nativeElement as HTMLElement).textContent).toContain(
    'relation/customers',
  );
});

it('diagnoses a named control skipped by the explicit-null policy', () => {
  const r = render(
    { fields: { name: { control: { name: 'relation' } } } },
    undefined,
    true,
  );
  expect(r.messages).toMatchObject([
    { code: 'NULLABLE_SCHEMA_CONTROL', dataPath: ['name'] },
  ]);
});
it('reports a missing name even without a type fallback', () => {
  const r = render(
    { fields: { name: { control: { name: 'missing' } } } },
    undefined,
    false,
    {},
  );
  expect(r.messages).toMatchObject([
    { code: 'UNKNOWN_SCHEMA_CONTROL', dataPath: ['name'] },
  ]);
});
it('protects the renderer diagnostic if the control chooser throws', () => {
  const result = compileFormDefinition({ schema });
  if (!result.success) throw Error('compile');
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({
        frame: Frame,
        controls: { text: {} },
        choose() {
          throw Error('private');
        },
      }),
    ],
  });
  const f = TestBed.createComponent(Host);
  f.componentInstance.config = {
    schema,
    definition: result.definition,
    value: {},
    baselineValue: {},
    locale: 'es',
    formId: 'one',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  };
  f.detectChanges();
  expect(f.componentInstance.messages.map((x) => x.code)).toContain(
    'RENDERER_TESTER_EXCEPTION',
  );
});
it('reports a name returned by choose even without a type fallback', () => {
  const r = render({}, 'missing', false, {});
  expect(r.messages).toMatchObject([
    {
      code: 'UNKNOWN_SCHEMA_CONTROL',
      dataPath: ['name'],
      parameters: { name: 'missing' },
    },
  ]);
});
