import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  HostListener,
  Injector,
  ViewChild,
  afterNextRender,
  effect,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  applyFormOperation,
  compileFormDefinition,
  type FormOperation,
} from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  type AngularControlledFormConfig,
} from '@rabassoft/schema-engine-angular';
import { FlatControlInspectorComponent } from './flat-control-inspector.component.js';
import { ProjectedLabelInspectorComponent } from './projected-label-inspector.component.js';
import { FieldKeyHost, flatExample } from './field-key-host.js';
import { REFERENCE_SCHEMA_VALIDATOR } from './reference-validator.js';

type Entry = {
  readonly id: string;
  readonly name: string;
  readonly caption?: string;
  readonly [key: string]: unknown;
};
type Group = {
  readonly id: string;
  readonly name: string;
  readonly entries: readonly Entry[];
  readonly [key: string]: unknown;
};
type Document = {
  readonly groups: readonly Group[];
  readonly [key: string]: unknown;
};
type Pending = {
  readonly parentId?: string;
  readonly operation: FormOperation;
};

// Caption is deliberately declared only here: the generated renderer and host write
// path do not need a property-specific branch.
const itemProperties = {
  id: { type: 'string' },
  name: { type: 'string', minLength: 1 },
  caption: { type: 'string', minLength: 1 },
};
const schema = (collection: 'groups' | 'entries') => ({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    [collection]: {
      type: 'array',
      title: collection === 'groups' ? 'Groups' : 'Entries',
      items: {
        type: 'object',
        properties: itemProperties,
        required: ['id', 'name'],
      },
    },
  },
});
const outerSchema = schema('groups');
const innerSchema = schema('entries');
function definition(collection: 'groups' | 'entries') {
  const result = compileFormDefinition({
    schema: schema(collection),
    collectionPolicies: [{ path: [collection], itemIdentityProperty: 'id' }],
  });
  if (!result.success) throw new Error('Trial schema did not compile');
  return result.definition;
}
const outerDefinition = definition('groups');
const innerDefinition = definition('entries');
const initial: Document = {
  groups: [
    {
      id: 'a',
      name: 'Group A',
      entries: [
        { id: 'shared', name: 'Same', extra: 'keep A' },
        { id: 'second', name: 'Second A' },
      ],
      extra: 'group A',
    },
    {
      id: 'b',
      name: 'Group B',
      entries: [
        { id: 'shared', name: 'Same', extra: 'keep B' },
        { id: 'second', name: 'Second B' },
      ],
      extra: 'group B',
    },
  ],
  extra: 'document',
};

@Component({
  selector: 'nested-inspector',
  standalone: true,
  imports: [
    SchemaFormDirective,
    FlatControlInspectorComponent,
    ProjectedLabelInspectorComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="reference-card" aria-labelledby="trial-title">
      <h2 id="trial-title">Nested inspector trial</h2>
      <nav aria-label="Inspector example">
        <button
          type="button"
          [attr.aria-pressed]="mode() === 'nested'"
          (click)="mode.set('nested')"
        >
          Nested groups
        </button>
        <button
          type="button"
          [attr.aria-pressed]="mode() === 'flat'"
          (click)="mode.set('flat')"
        >
          Flat control names
        </button>
        <button
          type="button"
          [attr.aria-pressed]="mode() === 'projected'"
          (click)="mode.set('projected')"
        >
          Projected label
        </button>
      </nav>
      <div [hidden]="mode() !== 'nested'">
        <p>
          Select a group, edit generated fields, and confirm pending intentions
          against the latest document.
        </p>
        <nav #groupNav aria-label="Select group">
          @for (option of groupOptions(); track option.key) {
            <button
              type="button"
              [attr.aria-pressed]="
                selectedId() === option.group.id && !option.duplicate
              "
              [disabled]="option.duplicate"
              [attr.data-group-id]="option.group.id"
              (click)="select(option.group.id)"
            >
              {{ option.group.name }}
            </button>
          }
        </nav>
        <section aria-label="Group preview">
          @if (selected(); as group) {
            <h3>{{ group.name }}</h3>
            <ul>
              @for (entry of group.entries; track entry.id) {
                <li>
                  {{ entry.name }}
                  @if (entry.caption !== undefined) {
                    — {{ entry.caption }}
                  }
                </li>
              }
            </ul>
          }
        </section>
        <button type="button" (click)="commitBaseline()">
          Commit baseline
        </button>
        <button type="button" (click)="reset()">Reset trial</button>
        <p role="status">
          {{ status() }} · {{ dirty() ? 'Modified' : 'Matches baseline' }}
        </p>
        <h3>Groups inspector</h3>
        @for (epoch of [outerEpoch()]; track epoch) {
          <form
            aria-label="Groups inspector"
            [schemaForm]="outerConfig()"
            (schemaOperation)="captureOuter($event)"
          ></form>
        }
        <button type="button" (click)="insertGroup()">Insert group</button>
        <button type="button" (click)="moveGroup()">
          Move first group after second
        </button>
        <button type="button" (click)="removeGroup()">
          Remove selected group
        </button>
        @if (innerConfig(); as config) {
          <h3>Entries inspector for {{ selectedId() }}</h3>
          @for (epoch of [innerEpoch()]; track epoch) {
            <form
              #inner="schemaForm"
              aria-label="Entries inspector"
              [schemaForm]="config"
              (schemaOperation)="captureInner($event)"
            ></form>
          }
          <button type="button" (click)="insertEntry()">Insert entry</button>
          <button type="button" (click)="moveEntry()">
            Move first entry after second
          </button>
          <button type="button" (click)="removeEntry()">
            Remove last entry
          </button>
        } @else {
          <p>Select a uniquely identified group to inspect its entries.</p>
        }
        @if (pending(); as intention) {
          <p>Pending for {{ intention.parentId ?? 'groups' }}</p>
          <pre data-testid="pending-proposal">{{ proposalText() }}</pre>
          <button type="button" (click)="confirm()">Confirm pending</button>
          <button type="button" (click)="cancel()">Cancel pending</button>
        }
        <h3>Validation paths in document</h3>
        <pre data-testid="validation-paths">{{ validationPaths() }}</pre>
        <h3>Document</h3>
        <pre data-testid="trial-document">{{ documentText() }}</pre>
      </div>
      <div [hidden]="mode() !== 'flat'">
        <flat-control-inspector />
      </div>
      @if (mode() === 'projected') {
        <projected-label-inspector [host]="projectedHost" />
      }
    </section>
  `,
})
export class NestedInspectorComponent {
  readonly mode = signal<'nested' | 'flat' | 'projected'>('nested');
  readonly projectedHost = (() => {
    const host = new FieldKeyHost();
    const result = host.load({
      groups: flatExample.groups.map((group) =>
        group.key === 'beta'
          ? {
              ...group,
              fields: group.fields.map((field) =>
                field.key === 'access' ? { ...field, label: 'Access' } : field,
              ),
            }
          : group,
      ),
    });
    if (!result.ok) throw new Error('Invalid projected example');
    return host;
  })();
  @ViewChild('groupNav') groupNav?: ElementRef<HTMLElement>;
  private readonly dom = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private interactionVersion = 0;
  @HostListener('document:keydown')
  @HostListener('document:pointerdown')
  recordInteraction(): void {
    this.interactionVersion++;
  }

  constructor() {
    let previous: readonly string[] = [];
    effect(() => {
      const options = this.groupOptions();
      const keys = options.map((option) => option.key);
      const reordered =
        keys.length === previous.length &&
        keys.some((key, index) => key !== previous[index]) &&
        keys.every((key) => previous.includes(key));
      previous = keys;
      if (!reordered) return;
      const active = this.dom.activeElement;
      const nav = this.groupNav?.nativeElement;
      if (!(active instanceof HTMLButtonElement) || !nav?.contains(active))
        return;
      const id = active.dataset['groupId'];
      if (
        !id ||
        options.filter((option) => option.group.id === id && !option.duplicate)
          .length !== 1
      )
        return;
      const version = this.interactionVersion;
      afterNextRender(
        () => {
          if (
            this.interactionVersion !== version ||
            this.dom.activeElement !== this.dom.body
          )
            return;
          const button = [
            ...(this.groupNav?.nativeElement.querySelectorAll<HTMLButtonElement>(
              'button',
            ) ?? []),
          ].find(
            (candidate) =>
              candidate.dataset['groupId'] === id && !candidate.disabled,
          );
          button?.focus();
        },
        { injector: this.injector },
      );
    });
  }

  @ViewChild(SchemaFormDirective) outer?: SchemaFormDirective<object>;
  // The second directive is obtained by a template reference instead of a private outlet.
  @ViewChild('inner') inner?: SchemaFormDirective<object>;
  private readonly validator = inject(REFERENCE_SCHEMA_VALIDATOR);
  readonly outerEpoch = signal(0);
  readonly innerEpoch = signal(0);
  private nextId = 1;
  readonly document = signal<Document>(initial);
  readonly baseline = signal<Document>(initial);
  readonly selectedId = signal('a');
  readonly pending = signal<Pending | undefined>(undefined);
  readonly status = signal('Ready');
  readonly dirty = computed(
    () => JSON.stringify(this.document()) !== JSON.stringify(this.baseline()),
  );
  readonly documentText = computed(() =>
    JSON.stringify(this.document(), null, 2),
  );
  readonly groupOptions = computed(() => {
    const groups = this.document().groups;
    return groups.map((group, index) => ({
      group,
      key: JSON.stringify([
        group.id,
        groups.slice(0, index).filter((g) => g.id === group.id).length,
      ]),
      duplicate: groups.filter((g) => g.id === group.id).length !== 1,
    }));
  });
  readonly selected = computed(() =>
    unique(this.document().groups, this.selectedId()),
  );
  readonly validationPaths = computed(() =>
    JSON.stringify(
      [
        ...this.validator.validate(outerSchema, this.document()).issues,
        ...this.document().groups.flatMap((group, index) =>
          this.validator.validate(innerSchema, group).issues.map((issue) => ({
            ...issue,
            path: ['groups', index, ...issue.path],
          })),
        ),
      ],
      null,
      2,
    ),
  );
  readonly proposalText = computed(() =>
    JSON.stringify(this.pending(), null, 2),
  );
  readonly draftDocument = computed(() => {
    const document = this.document();
    const pending = this.pending();
    return pending ? applyIntent(document, pending).value : document;
  });
  readonly outerConfig = computed(() =>
    this.config(
      outerDefinition,
      outerSchema,
      this.draftDocument(),
      this.baseline(),
      'trial-groups',
    ),
  );
  readonly innerConfig = computed(() => {
    const group = unique(this.draftDocument().groups, this.selectedId());
    if (!group || !this.selected()) return undefined;
    const baseline = unique(this.baseline().groups, group.id) ?? {
      id: group.id,
      name: group.name,
      entries: [],
    };
    return this.config(
      innerDefinition,
      innerSchema,
      group,
      baseline,
      `trial-entries-${group.id}`,
    );
  });
  private config(
    def: typeof outerDefinition,
    schemaValue: object,
    value: object,
    baselineValue: object,
    formId: string,
  ): AngularControlledFormConfig<object> {
    return {
      formId,
      definition: def,
      schema: schemaValue,
      value,
      baselineValue,
      locale: 'en',
      validator: this.validator,
      validationVisibility: 'all',
    };
  }
  select(id: string): void {
    this.selectedId.set(id);
  }
  captureOuter(operation: FormOperation): void {
    this.capture({ operation });
  }
  captureInner(operation: FormOperation): void {
    const prefix = 'trial-entries-';
    if (!operation.metadata.formId.startsWith(prefix)) {
      this.status.set('Rejected: unknown form');
      return;
    }
    this.capture({
      parentId: operation.metadata.formId.slice(prefix.length),
      operation,
    });
  }
  private capture(intention: Pending): void {
    const previous = this.pending();
    if (previous) {
      const first = previous.operation;
      const next = intention.operation;
      if (
        previous.parentId === intention.parentId &&
        (first.type === 'set-item-value' ||
          first.type === 'remove-item-value') &&
        (next.type === 'set-item-value' || next.type === 'remove-item-value') &&
        first.metadata.formId === next.metadata.formId &&
        JSON.stringify(first.target) === JSON.stringify(next.target)
      ) {
        if (next.type === 'set-item-value') {
          this.pending.set({
            ...previous,
            operation: { ...next, expected: first.expected },
          });
        } else if (first.expected.kind === 'missing') {
          this.pending.set(undefined);
          this.status.set('Cancelled');
        } else {
          this.pending.set({
            ...previous,
            operation: { ...next, expected: first.expected },
          });
        }
        if (this.pending()) this.status.set('Pending');
        return;
      }
      this.status.set('Resolve the pending intention first');
      const epoch =
        intention.parentId === undefined ? this.outerEpoch : this.innerEpoch;
      epoch.update((value) => value + 1);
      return;
    }
    this.pending.set(intention);
    this.status.set('Pending');
  }
  confirm(): void {
    const pending = this.pending();
    if (!pending) return;
    const result = applyIntent(this.document(), pending);
    this.document.set(result.value);
    this.status.set(result.status);
    this.pending.set(undefined);
  }
  cancel(): void {
    this.pending.set(undefined);
    this.status.set('Cancelled');
  }
  commitBaseline(): void {
    this.baseline.set(this.document());
  }
  reset(): void {
    this.document.set(initial);
    this.baseline.set(initial);
    this.selectedId.set('a');
    this.pending.set(undefined);
    this.status.set('Ready');
  }
  insertGroup(): void {
    const id = `group-${this.nextId++}`;
    this.outer?.requestInsertItem(
      ['groups'],
      id,
      { id, name: 'New group', entries: [] },
      { kind: 'end' },
    );
  }
  moveGroup(): void {
    const [a, b] = this.document().groups;
    if (a && b)
      this.outer?.requestMoveItem(
        { collectionPath: ['groups'], itemId: a.id },
        { kind: 'after', itemId: b.id },
      );
  }
  removeGroup(): void {
    this.outer?.requestRemoveItem({
      collectionPath: ['groups'],
      itemId: this.selectedId(),
    });
  }
  insertEntry(): void {
    const id = `entry-${this.nextId++}`;
    this.inner?.requestInsertItem(
      ['entries'],
      id,
      { id, name: 'New entry' },
      { kind: 'end' },
    );
  }
  moveEntry(): void {
    const [a, b] = this.selected()?.entries ?? [];
    if (a && b)
      this.inner?.requestMoveItem(
        { collectionPath: ['entries'], itemId: a.id },
        { kind: 'after', itemId: b.id },
      );
  }
  removeEntry(): void {
    const entry = this.selected()?.entries.at(-1);
    if (entry)
      this.inner?.requestRemoveItem({
        collectionPath: ['entries'],
        itemId: entry.id,
      });
  }
}
function unique(groups: readonly Group[], id: string): Group | undefined {
  const matches = groups.filter((group) => group.id === id);
  return matches.length === 1 ? matches[0] : undefined;
}

function applyIntent(
  document: Document,
  pending: Pending,
): { value: Document; status: string } {
  const group =
    pending.parentId === undefined
      ? undefined
      : unique(document.groups, pending.parentId);
  if (pending.parentId !== undefined && !group)
    return { value: document, status: 'Rejected: parent missing or duplicate' };
  const result = group
    ? applyFormOperation(innerDefinition, group, pending.operation)
    : applyFormOperation(outerDefinition, document, pending.operation);
  if (!result.success)
    return {
      value: document,
      status: `Rejected: ${result.diagnostics.map((d) => d.code).join(', ')}`,
    };
  if (!result.changed) return { value: document, status: 'Applied' };
  return {
    value: group
      ? {
          ...document,
          groups: document.groups.map((g) =>
            g === group ? (result.value as Group) : g,
          ),
        }
      : (result.value as Document),
    status: 'Applied',
  };
}
