import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Input,
  type OnDestroy,
  signal,
} from '@angular/core';
import { type FormOperation } from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  type AngularControlledFormConfig,
} from '@rabassoft/schema-engine-angular';
import type { FieldKeyHost, Pending } from './field-key-host.js';
import { REFERENCE_SCHEMA_VALIDATOR } from './reference-validator.js';
import {
  projectedLabelDefinition,
  projectedLabelSchema,
} from './projected-label-schema.js';

@Component({
  selector: 'projected-label-inspector',
  standalone: true,
  imports: [SchemaFormDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h3>Projected label</h3>
    <p>
      Select a rendered field, edit its label, and confirm it into the source.
    </p>
    @for (version of [viewEpoch()]; track version) {
      <section aria-label="Projected preview">
        @for (group of projected(); track group.key) {
          <h4>{{ group.label }}</h4>
          @for (field of group.fields; track field.key) {
            <div>
              @if (field.type === 'presentation') {
                <span>{{ field.label }}</span>
              } @else {
                <label>{{ field.label }} <input /></label>
              }
              <small>{{ field.hint }}</small>
              <button type="button" (click)="select(group.key, field.key)">
                Edit {{ group.label }} / {{ field.label }}
              </button>
            </div>
          }
        }
      </section>
    }
    <button type="button" (click)="rebuild()">Rebuild projected view</button>
    @if (config(); as fieldConfig) {
      @for (version of [inspectorEpoch()]; track version) {
        <form
          aria-label="Projected field inspector"
          [schemaForm]="fieldConfig"
          (schemaOperation)="capture($event)"
        ></form>
      }
    }
    @if (pending()) {
      <button type="button" (click)="confirm()">Confirm projected edit</button>
      <button type="button" (click)="cancel()">Cancel projected edit</button>
    }
    <p role="status">{{ message() }}</p>
    <h3>Authoritative source</h3>
    <pre data-testid="projected-source">{{ sourceText() }}</pre>
  `,
})
export class ProjectedLabelInspectorComponent implements OnDestroy {
  private readonly validator = inject(REFERENCE_SCHEMA_VALIDATOR);
  @Input({ required: true }) host!: FieldKeyHost;
  readonly selected = signal<
    { group: string; field: string; formId: string } | undefined
  >(undefined);
  private nextSession = 0;
  readonly pending = signal<Pending | undefined>(undefined);
  readonly viewEpoch = signal(0);
  readonly inspectorEpoch = signal(0);
  readonly message = signal('');
  ngOnDestroy(): void {
    const pending = this.pending();
    if (pending) this.host.clearCapture(pending);
  }
  readonly source = computed(() => this.host.root!);
  readonly sourceText = computed(() => JSON.stringify(this.source(), null, 2));
  readonly projected = computed(() => {
    this.viewEpoch();
    return this.source().groups.map((group) => ({
      ...group,
      fields: group.fields.map((field) => ({
        ...field,
        hint: `Prepared hint for ${field.key}`,
      })),
    }));
  });
  readonly config = computed(
    (): AngularControlledFormConfig<object> | undefined => {
      const selected = this.selected();
      if (!selected) return undefined;
      const sourceGroup = this.source().groups.find(
        (group) => group.key === selected.group,
      );
      const field = sourceGroup?.fields.find(
        (item) => item.key === selected.field,
      );
      if (!sourceGroup || !field) return undefined;
      const candidate = this.pending()
        ? this.host.evaluate(this.pending()!).value
        : undefined;
      const draftField =
        candidate?.groups
          .find((group) => group.key === selected.group)
          ?.fields.find((item) => item.key === selected.field) ?? field;
      const value = { label: draftField.label };
      const baselineField = this.host.baseline?.groups
        .find((group) => group.key === selected.group)
        ?.fields.find((item) => item.key === selected.field);
      return {
        formId: selected.formId,
        definition: projectedLabelDefinition,
        schema: projectedLabelSchema,
        value,
        baselineValue: baselineField ? { label: baselineField.label } : {},
        locale: 'en',
        validator: this.validator,
        validationVisibility: 'all',
      };
    },
  );
  select(group: string, field: string): void {
    if (this.pending()) this.cancel();
    this.selected.set({
      group,
      field,
      formId: `projected-${++this.nextSession}`,
    });
    this.inspectorEpoch.update((value) => value + 1);
  }
  capture(operation: FormOperation): void {
    const selected = this.selected();
    if (
      !selected ||
      operation.metadata.formId !== selected.formId ||
      operation.type !== 'set-value' ||
      operation.path.length !== 1 ||
      operation.path[0] !== 'label'
    ) {
      this.inspectorEpoch.update((value) => value + 1);
      this.message.set('Only the selected label can be edited in this pilot');
      return;
    }
    const pending = this.pending();
    const itemOperation: FormOperation = {
      type: 'set-item-value',
      metadata: operation.metadata,
      source: operation.source,
      target: {
        collectionPath: ['fields'],
        itemId: selected.field,
        relativePath: ['label'],
      },
      identityProperty: 'key',
      expected: operation.expected,
      value: operation.value,
    };
    this.pending.set(
      pending
        ? this.host.updateCapture(pending, operation.value)
        : this.host.capture({
            group: selected.group,
            operation: itemOperation,
          }),
    );
    this.message.set('');
  }
  confirm(): void {
    const pending = this.pending();
    if (!pending) return;
    if (!this.host.confirm(pending).ok) {
      this.message.set('Edit rejected');
      return;
    }
    this.pending.set(undefined);
    this.message.set('Edit accepted');
    this.rebuild();
  }
  cancel(): void {
    const pending = this.pending();
    if (pending) this.host.clearCapture(pending);
    this.pending.set(undefined);
    this.inspectorEpoch.update((value) => value + 1);
    this.message.set('Edit cancelled');
  }
  rebuild(): void {
    this.viewEpoch.update((value) => value + 1);
  }
}
