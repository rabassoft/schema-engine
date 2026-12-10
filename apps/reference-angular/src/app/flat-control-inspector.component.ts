import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { type FormOperation } from '@rabassoft/schema-engine';
import { ReactiveFormsModule } from '@angular/forms';
import {
  SchemaFormDirective,
  type AngularControlledFormConfig,
} from '@rabassoft/schema-engine-angular';
import {
  FieldKeyHost,
  fieldDefinition,
  flatExample,
  hostSchema,
  type Document,
  type Pending,
} from './field-key-host.js';
import { REFERENCE_SCHEMA_VALIDATOR } from './reference-validator.js';

const schema = hostSchema('fields');

@Component({
  selector: 'flat-control-inspector',
  standalone: true,
  imports: [SchemaFormDirective, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .diagnostic:not(:empty) {
        margin: 1rem 0;
        padding: 0.75rem 1rem;
        border-left: 0.25rem solid var(--color-warning);
        background: var(--color-warning-soft);
        color: var(--color-text);
      }
      .diagnostic p {
        margin: 0.25rem 0;
      }
      .diagnostic ul {
        margin: 0.5rem 0;
        padding-left: 1.5rem;
      }
      .diagnostic li {
        margin: 0.35rem 0;
      }
      .diagnostic code {
        overflow-wrap: anywhere;
      }
      .origin {
        color: var(--color-text-muted);
      }
    `,
  ],
  template: `
    <h3>Flat control names</h3>
    <p>
      Field and group keys are protected. Control names share one form-wide
      namespace.
    </p>
    <nav aria-label="Select flat group">
      @for (group of document().groups; track group.key) {
        <button
          type="button"
          [attr.aria-pressed]="selected() === group.key"
          (click)="selected.set(group.key)"
        >
          {{ group.label }}
        </button>
      }
    </nav>
    @if (config(); as fieldConfig) {
      @for (version of [epoch()]; track version) {
        <form
          aria-label="Fields inspector"
          [schemaForm]="fieldConfig"
          (schemaOperation)="capture($event)"
        ></form>
      }
    } @else {
      <p>Select an available group to inspect its fields.</p>
    }
    @if (pending()) {
      <button type="button" (click)="confirm()">Confirm pending</button>
      <button type="button" (click)="cancel()">Cancel pending</button>
    }
    <div
      role="status"
      aria-label="Field key validation"
      data-testid="flat-diagnostic"
      class="diagnostic"
    >
      @if (message()) {
        <p>{{ message() }}</p>
      }
      @for (issue of diagnostic(); track $index) {
        <p>
          <strong
            >{{ issue.heading }}
            @if (issue.key) {
              <code>{{ issue.key }}</code>
            }
          </strong>
        </p>
        @if (issue.owners.length) {
          <ul>
            @for (owner of issue.owners; track $index) {
              <li>
                {{ owner.name }} — <code>{{ owner.path }}</code>
                <span class="origin">({{ owner.origin }})</span>
              </li>
            }
          </ul>
        }
      }
    </div>
    <h3>Accepted flat form controls</h3>
    <div data-testid="flat-preview" [formGroup]="host.controls">
      @for (name of controlNames(); track name) {
        <label>{{ name }} <input [formControlName]="name" /></label>
      }
    </div>
    <h3>Accepted document</h3>
    <pre data-testid="flat-document">{{ documentText() }}</pre>
  `,
})
export class FlatControlInspectorComponent {
  private readonly validator = inject(REFERENCE_SCHEMA_VALIDATOR);
  readonly host = new FieldKeyHost();
  readonly document = computed<Document>(() => this.host.root ?? flatExample);
  readonly baseline = computed<Document>(
    () => this.host.baseline ?? flatExample,
  );
  readonly selected = signal('alpha');
  readonly pending = signal<Pending | undefined>(undefined);
  readonly epoch = signal(0);
  readonly message = signal('');
  readonly controlNames = computed(() =>
    Object.keys(this.host.controls.controls),
  );
  constructor() {
    if (!this.host.load(flatExample).ok)
      throw new Error('Invalid flat example');
  }
  readonly candidate = computed(() => {
    const pending = this.pending();
    return pending
      ? this.host.evaluate(pending)
      : { value: this.document(), issues: [] };
  });
  readonly draft = computed(() => this.candidate().value ?? this.document());
  readonly diagnostic = computed(() =>
    this.candidate().issues.map((issue) => ({
      heading:
        issue.kind === 'stale'
          ? 'Field or section changed. Cancel this draft and edit again.'
          : issue.kind === 'collision'
            ? 'Control name conflict:'
            : issue.kind === 'duplicate'
              ? 'Duplicate key:'
              : 'Invalid field:',
      key: issue.key,
      owners: (issue.locations ?? []).map((location) => {
        const path = location.path
          .map((part) => (typeof part === 'number' ? `[${part}]` : part))
          .join('.')
          .replaceAll('.[', '[');
        const group = this.draft().groups[location.path[1] as number];
        const field = group?.fields[location.path[3] as number];
        return {
          name:
            [group?.label, field?.label].filter(Boolean).join(' / ') ||
            'Document',
          path,
          origin: location.origin,
        };
      }),
    })),
  );
  readonly documentText = computed(() =>
    JSON.stringify(this.document(), null, 2),
  );
  readonly config = computed(
    (): AngularControlledFormConfig<object> | undefined => {
      const group = this.draft().groups.find(
        (item) => item.key === this.selected(),
      );
      const baseline = this.baseline().groups.find(
        (item) => item.key === this.selected(),
      );
      if (!group) return undefined;
      return {
        formId: `flat-fields-${group.key}`,
        definition: fieldDefinition,
        schema,
        value: group,
        baselineValue: baseline ?? { ...group, fields: [] },
        locale: 'en',
        validator: this.validator,
        validationVisibility: 'all',
      };
    },
  );
  capture(operation: FormOperation): void {
    if (operation.type === 'remove-item-value') {
      this.message.set('Label and type are required and cannot be cleared');
      this.epoch.update((v) => v + 1);
      return;
    }
    const prefix = 'flat-fields-';
    if (!operation.metadata.formId.startsWith(prefix)) return;
    const group = operation.metadata.formId.slice(prefix.length);
    const previous = this.pending();
    if (previous) {
      const first = previous.operation;
      if (
        previous.group === group &&
        first.type === 'set-item-value' &&
        operation.type === 'set-item-value' &&
        JSON.stringify(first.target) === JSON.stringify(operation.target)
      ) {
        this.pending.set(this.host.updateCapture(previous, operation.value));
      } else {
        this.message.set('Resolve the pending edit first');
        this.epoch.update((v) => v + 1);
        return;
      }
    } else {
      this.pending.set(this.host.capture({ group, operation }));
    }
    this.message.set('');
  }
  confirm(): void {
    const pending = this.pending();
    if (!pending) return;
    const result = this.host.confirm(pending);
    if (!result.ok) {
      this.message.set('Edit rejected');
      return;
    }
    this.pending.set(undefined);
    this.message.set('Edit accepted');
  }
  cancel(): void {
    if (this.candidate().issues.some((issue) => issue.kind === 'stale'))
      this.epoch.update((v) => v + 1);
    const pending = this.pending();
    if (pending) this.host.clearCapture(pending);
    this.pending.set(undefined);
    this.message.set('Edit cancelled');
  }
}
