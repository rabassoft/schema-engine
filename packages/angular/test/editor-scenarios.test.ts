import {
  Component,
  inject,
  signal,
  computed,
  provideZonelessChangeDetection,
  type TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import {
  compileFormDefinition,
  applyFormOperation,
  type FormOperation,
} from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  SchemaPresentationPanelOutletComponent,
  SCHEMA_CONTROL,
  provideSchemaControls,
  type AngularPresentationContainerRenderModel,
  type SchemaObjectModel,
  type SchemaCollectionModel,
  type SchemaItemModel,
  type SchemaWizardModel,
  type SchemaWizardStepModel,
} from '../dist/index.js';

@Component({
  template: `<button
    type="button"
    [class]="state.field().name"
    [disabled]="!state.enabled()"
    (click)="state.formField().value.set(true)"
  >
    {{ state.sibling('kind') }}
  </button>`,
})
class Frame {
  protected readonly state = inject(SCHEMA_CONTROL);
}

type WrapperModel =
  | SchemaObjectModel
  | SchemaCollectionModel
  | SchemaItemModel
  | SchemaWizardModel
  | SchemaWizardStepModel;
@Component({
  inputs: ['content', 'model'],
  imports: [NgTemplateOutlet],
  template: ` <section class="custom">
    @let row = view;
    @if ('insert' in row) {
      <button
        class="add"
        type="button"
        (click)="row.insert('b', { id: 'b', kind: 'second' })"
      >
        Add
      </button>
    }
    @if ('remove' in row) {
      <span>{{ row.texts.remove }}</span>
    }
    @if ('next' in row) {
      <button type="button">Forward</button>
    }
    <ng-container *ngTemplateOutlet="content" />
  </section>`,
})
class Wrapper<T extends WrapperModel> {
  readonly content!: TemplateRef<unknown>;
  readonly model!: T;
  protected get view(): WrapperModel {
    return this.model;
  }
}
@Component({
  inputs: ['presentation'],
  imports: [SchemaPresentationPanelOutletComponent],
  template: ` <article>
    @for (panel of presentation.panels; track panel.definition.key) {
      <schema-presentation-panel-outlet [panel]="panel.definition" />
    }
  </article>`,
})
class Panels {
  readonly presentation!: Extract<
    AngularPresentationContainerRenderModel,
    { kind: 'accordion' | 'tabs' }
  >;
}
const schema = {
  type: 'object',
  properties: {
    kind: { type: 'string' },
    mixed: {
      anyOf: [{ type: 'number' }, { type: 'boolean' }, { type: 'string' }],
    },
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' }, kind: { type: 'string' } },
      },
    },
  },
};
function build(presentation: unknown[]) {
  const result = compileFormDefinition({
    schema,
    schemaPolicy: 'external',
    extendedConditions: true,
    collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }],
    uiSchema: {
      fields: { mixed: { enabledWhen: { path: ['kind'], equals: 'edit' } } },
      presentation,
    },
  });
  if (!result.success) throw Error(JSON.stringify(result.diagnostics));
  return result.definition;
}
@Component({
  imports: [SchemaFormDirective],
  template: `<form
    [schemaForm]="config()"
    (schemaOperation)="apply($event)"
    (schemaDiagnostics)="issues.push($event)"
  ></form>`,
})
class Host {
  readonly value = signal<Record<string, unknown>>({
    kind: 'locked',
    rows: [{ id: 'a', kind: 'first' }],
  });
  definition = build(['kind', 'mixed', 'rows']);
  readonly issues: unknown[] = [];
  readonly validator = { validate: () => ({ valid: true, issues: [] }) };
  readonly text = (key: string, source: string) =>
    key === 'rows.remove-item' ? 'Quitar {index}' : source;
  readonly config = computed(() => ({
    schema,
    definition: this.definition,
    value: this.value(),
    baselineValue: {},
    locale: 'es',
    formId: 'editor',
    text: this.text,
    validator: this.validator,
    ...(this.definition.presentation[0]?.kind === 'wizard'
      ? { wizardState: { selectedStepId: 'one' } }
      : {}),
  }));
  apply(op: FormOperation) {
    const result = applyFormOperation(this.definition, this.value(), op);
    if (result.success) this.value.set(result.value);
  }
}
async function render(presentation: unknown[]) {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideSchemaControls({
        frame: Frame,
        controls: { text: {}, mixed: {} },
        choose: (field) =>
          field.kind === 'structured-value' &&
          field.shape.kind === 'json' &&
          field.shape.opaqueSchema
            ? 'mixed'
            : undefined,
        collection: Wrapper<SchemaCollectionModel>,
        item: Wrapper<SchemaItemModel>,
        wizard: Wrapper<SchemaWizardModel>,
        wizardStep: Wrapper<SchemaWizardStepModel>,
        object: Wrapper<SchemaObjectModel>,
        tabs: Panels,
        accordion: Panels,
      }),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.definition = build(presentation);
  await fixture.whenStable();
  return {
    fixture,
    host: fixture.componentInstance,
    root: fixture.nativeElement as HTMLElement,
  };
}
it('edits opaque booleans, tracks sibling changes and inserts from an application collection', async () => {
  const { fixture, root, host } = await render(['kind', 'mixed', 'rows']);
  const field = root.querySelector<HTMLButtonElement>('.mixed')!;
  expect(field.disabled).toBe(true);
  expect(field.textContent?.trim()).toBe('locked');
  host.value.update((v) => ({ ...v, kind: 'edit' }));
  await fixture.whenStable();
  expect(field.disabled).toBe(false);
  expect(field.textContent?.trim()).toBe('edit');
  field.click();
  await fixture.whenStable();
  expect(host.value()['mixed']).toBe(true);
  expect(root.textContent).toContain('Quitar 1');
  root.querySelector<HTMLButtonElement>('section.custom .add')!.click();
  await fixture.whenStable();
  expect(host.value()['rows']).toHaveLength(2);
  expect(root.textContent).toContain('second');
  expect(host.issues).toEqual([]);
});
it.each(['tabs', 'accordion'])('mounts application %s panels', async (kind) => {
  const { root, host } = await render([
    {
      kind,
      id: 'tabs',
      label: 'Panels',
      panels: [
        { kind: 'panel', label: 'A', id: 'a', children: ['kind', 'mixed'] },
        { kind: 'panel', label: 'B', id: 'b', children: ['rows'] },
      ],
    },
  ]);
  expect(root.querySelector('article .mixed')).not.toBeNull();
  expect(host.issues).toEqual([]);
});
it('mounts a custom wizard around the managed steps', async () => {
  const { root, host } = await render([
    {
      kind: 'wizard',
      id: 'w',
      label: 'Wizard',
      steps: [
        {
          kind: 'wizard-step',
          label: 'A',
          id: 'one',
          children: ['kind', 'mixed'],
        },
        { kind: 'wizard-step', label: 'B', id: 'two', children: ['rows'] },
      ],
    },
  ]);
  expect(root.textContent).toContain('Forward');
  expect(
    root.querySelector('.schema-wizard-step .custom .mixed'),
  ).not.toBeNull();
  expect(root.querySelector('section.custom .mixed')).not.toBeNull();
  expect(host.issues).toEqual([]);
});
