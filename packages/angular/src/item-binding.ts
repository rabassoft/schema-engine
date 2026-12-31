// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import {
  Directive,
  computed,
  ElementRef,
  inject,
  input,
  output,
  untracked,
  viewChild,
  type OnChanges,
} from '@angular/core';
import { items, requests } from './navigation.js';
import { adapterDiagnostic } from './renderer.js';
import { createItemSession } from '@rabassoft/schema-engine/selection';
import type {
  FormRuntimeSnapshot,
  ItemSelection,
  FormOperation,
  SetItemValueOperation,
  RemoveItemValueOperation,
  Diagnostic,
} from '@rabassoft/schema-engine';
import {
  FormBinding,
  SELECTED_ITEM,
  type SelectedPresentation,
  type AngularControlledFormConfig,
} from './form-binding.js';
import type { SchemaText } from './text.js';

type ArrayElement<T> = T extends readonly (infer U)[] ? U : never;
type NamedProperties<T> = {
  [
    K in keyof T as string extends K ? never : number extends K ? never : K
  ]: T[K];
};
// When a config widens collection to string[], include all possible first
// collections. Never descend into a row or follow recursive model types forever.
type CollectionItem<T, Seen = never> = T extends readonly unknown[]
  ? Extract<ArrayElement<T>, object>
  : T extends object
    ? T extends Seen
      ? never
      : CollectionItem<NamedProperties<T>[keyof NamedProperties<T>], Seen | T>
    : never;

type DocumentItem<T, Path extends readonly string[]> = Path extends readonly [
  infer Key extends string,
  ...infer Rest extends string[],
]
  ? T extends object
    ? Key extends keyof T
      ? DocumentItem<T[Key], Rest>
      : never
    : never
  : Path extends readonly []
    ? Extract<ArrayElement<T>, object>
    : CollectionItem<T>;

export interface SchemaItemConfig<
  TData extends object,
  TPath extends readonly string[] = readonly string[],
> extends ItemSelection<TData> {
  readonly collection: TPath;
  /** In application mode the host must present all unrepresentedIssues() accessibly. */
  readonly issueSummary?: 'default' | 'application' | undefined;
  /** Return true synchronously to confirm an edit before itemChange. Omit for automatic acceptance. */
  readonly acceptItemChange?:
    | ((operation: SetItemValueOperation | RemoveItemValueOperation) => boolean)
    | undefined;
  readonly schema: unknown;
  readonly formId?: string;
  readonly locale?: string;
  readonly text?: SchemaText;
}

let nextId = 0;

export const ITEM_TEMPLATE = `
    @if (projection(); as config) {
      <div
        style="display: contents"
        [schemaForm]="config"
        (schemaDiagnostics)="schemaDiagnostics.emit($event)"
        (schemaOperation)="apply($event)"
      ></div>
    }
  `;
@Directive()
export abstract class ItemBinding<
  TData extends object,
  TPath extends readonly string[],
> implements OnChanges {
  readonly schemaItem = input.required<SchemaItemConfig<TData, TPath>>();
  readonly itemChange = output<DocumentItem<TData, TPath>>();
  readonly schemaDiagnostics = output<readonly Diagnostic[]>();
  private readonly editor = viewChild(FormBinding);
  /** Projected document, with the selected item at local index zero. */
  readonly snapshot = computed<FormRuntimeSnapshot<object> | undefined>(() =>
    this.editor()?.snapshot(),
  );
  discardPendingInput(): void {
    this.editor()?.discardPendingInput();
  }
  readonly parseErrors = computed(
    () => this.editor()?.parseErrors() ?? Object.freeze([]),
  );
  readonly unrepresentedIssues = computed(
    () => this.editor()?.unrepresentedIssues() ?? Object.freeze([]),
  );
  readonly changedFields = computed(
    () => this.editor()?.changedFields() ?? Object.freeze([]),
  );
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly session = createItemSession<TData>();
  private readonly id = 'schema-item-' + nextId++;
  private previous: SchemaItemConfig<TData> | undefined;
  private switching = false;

  constructor() {
    items.set(this, this.editor);
  }

  ngOnChanges() {
    const config = this.schemaItem();
    const before = this.previous;
    this.previous = config;
    if (
      before &&
      (before.itemId !== config.itemId ||
        before.definition !== config.definition ||
        JSON.stringify(before.collection) !== JSON.stringify(config.collection))
    ) {
      requests.get(this.editor() ?? this)?.abort();
      const host = this.host.nativeElement;
      const active = host.ownerDocument?.activeElement;
      if (active && host.contains(active)) {
        this.switching = true;
        try {
          (active as HTMLElement).blur?.();
        } finally {
          this.switching = false;
        }
      }
    }
  }

  protected readonly projection = computed(() => {
    const input = this.schemaItem();
    const state = this.session.project(input);
    if (!state) return;
    const config: AngularControlledFormConfig<object> & {
      [SELECTED_ITEM]: SelectedPresentation;
    } = {
      schema: input.schema,
      definition: state.definition,
      formId: input.formId ?? this.id,
      value: state.value,
      baselineValue: state.baselineValue,
      validator: state.validator,
      validationVisibility: 'all',
      ...(input.locale === undefined ? {} : { locale: input.locale }),
      ...(input.text === undefined ? {} : { text: input.text }),
      [SELECTED_ITEM]: {
        node: state.node,
        applicationSummary: input.issueSummary === 'application',
      },
    };
    return config;
  });

  protected apply(operation: FormOperation) {
    const editor = this.editor();
    if (this.switching) {
      if (
        operation.type === 'set-item-value' ||
        operation.type === 'remove-item-value'
      ) {
        const { itemId, collectionPath, relativePath } = operation.target;
        this.schemaDiagnostics.emit(
          Object.freeze([
            adapterDiagnostic(
              'ITEM_EDIT_DISCARDED',
              'warning',
              { itemId, collectionPath: Object.freeze([...collectionPath]) },
              'An edit on blur was discarded while changing the selection.',
              relativePath,
            ),
          ]),
        );
      }
      return;
    }
    if (
      !editor ||
      (operation.type !== 'set-item-value' &&
        operation.type !== 'remove-item-value')
    )
      return;
    const input = this.schemaItem();
    const result = this.session.apply(operation, (projection) => {
      if (!this.accepts(input, operation)) return false;
      return (
        input === this.schemaItem() &&
        editor === this.editor() &&
        editor.confirmOperation(operation, projection).success
      );
    });
    if (result.success)
      this.itemChange.emit(result.item as DocumentItem<TData, TPath>);
    else if (result.diagnostics.length)
      this.schemaDiagnostics.emit(result.diagnostics);
  }

  private accepts(
    input: SchemaItemConfig<TData>,
    operation: SetItemValueOperation | RemoveItemValueOperation,
  ): boolean {
    try {
      const decide = input.acceptItemChange;
      if (decide === undefined) return true;
      const decision: unknown = untracked(() => decide(operation));
      if (typeof decision === 'boolean') return decision;
      if (decision instanceof Promise) void decision.catch(() => undefined);
    } catch {
      // Keep user exceptions and private data out of diagnostics.
    }
    const { itemId, collectionPath, relativePath } = operation.target;
    this.schemaDiagnostics.emit(
      Object.freeze([
        adapterDiagnostic(
          'ITEM_DECISION_FAILED',
          'error',
          { itemId, collectionPath: Object.freeze([...collectionPath]) },
          'The item decision must return a boolean synchronously.',
          relativePath,
        ),
      ]),
    );
    return false;
  }
}
