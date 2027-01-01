// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { selectedIssueSummary } from './selected-issues.js';
import {
  DestroyRef,
  Directive,
  LOCALE_ID,
  computed,
  untracked,
  effect,
  inject,
  input,
  output,
  signal,
  type Signal,
} from '@angular/core';
import {
  getChangedFields,
  getUnrepresentedIssues,
} from '@rabassoft/schema-engine/selection';
import type {
  CreateSelectionRuntimeResult,
  SelectionRuntime,
} from '@rabassoft/schema-engine/selection';
import type {
  CollectionNodeAddress,
  ChildNodeAddress,
  ControlledFormRuntimeOptions,
  DataPath,
  FieldRuntimeSnapshot,
  Diagnostic,
  FormOperation,
  ArrayNodeDefinition,
  PresentationEntryDefinition,
  FormRuntime,
  FormDefinition,
  FormRuntimeSnapshot,
  RuntimeTreeSnapshot,
  RuntimeActionResult,
} from '@rabassoft/schema-engine';
import { AngularPresentationContainerResolver } from './presentation-container.js';
import { AngularTextProjector, type SchemaText } from './text.js';
import type {
  AngularPresentationNode,
  PresentationOwnerDefinition,
  PresentationOwnerSnapshot,
  PresentationProjectionOwner,
} from './presentation-context.js';

export type FieldAction =
  'setValue' | 'removeValue' | 'fieldFocus' | 'fieldBlur';
export type FieldTarget = DataPath | CollectionNodeAddress | ChildNodeAddress;
export const SELECTED_ITEM = Symbol('selected item');
export interface SelectedPresentation {
  readonly node: ArrayNodeDefinition;
  readonly applicationSummary: boolean;
}

export type AngularControlledFormConfig<TData extends object> = Omit<
  ControlledFormRuntimeOptions<TData>,
  'locale'
> & { readonly locale?: string; readonly text?: SchemaText };

type RuntimeContext = Readonly<{ formId: string }>;
export interface ProjectedPresentation {
  readonly entry: PresentationEntryDefinition<AngularPresentationNode>;
  readonly definition: PresentationOwnerDefinition;
  readonly snapshot: PresentationOwnerSnapshot;
  readonly owner: PresentationProjectionOwner;
  readonly locale: string;
}
type InputReader = Signal<readonly InputError[]> & { discard(): void };
type InputError = Readonly<{ path: DataPath; code: string; message: string }>;
const runtimeContexts = new WeakMap<
  object,
  Signal<RuntimeContext | undefined>
>();

/** @internal */
export function readRuntimeContext(form: object): RuntimeContext | undefined {
  return runtimeContexts.get(form)?.();
}

export const ITEM_CONTENT = `    @if (selectedIssues().length) {
      <ul aria-live="polite">
        @for (message of selectedIssues(); track $index) {
          <li>{{ message }}</li>
        }
      </ul>
    }
      @for (
        projected of projectedPresentation();
        track projected.entry.kind === 'form-node'
          ? projected.entry.node.key
          : projected.entry.key
      ) {
        <schema-presentation-outlet
          [entry]="projected.entry"
          [owner]="projected.owner"
          [definition]="projected.definition"
          [snapshot]="projected.snapshot"
          [locale]="projected.locale"
        />
      }
`;

@Directive()
export abstract class FormBinding<TData extends object> {
  readonly schemaForm = input.required<AngularControlledFormConfig<TData>>();
  readonly schemaOperation = output<FormOperation>();
  readonly #projector = inject(AngularTextProjector);
  readonly #selection = signal<SelectedPresentation | undefined>(undefined);
  readonly #selectedNode = computed(() => this.#selection()?.node);
  /** @internal */
  readonly selectedItemMode = computed(() => !!this.#selectedNode());
  /** @internal Restore native inputs only after an explicit local failure. */
  dispatchRefused?(send: () => void, refuseText?: () => boolean): boolean;
  /** @internal Register a live native text draft in a full form. */
  bindRefusal?(
    field: () => FieldRuntimeSnapshot | undefined,
    reset: () => void,
  ): { retain(): boolean; clear(): void; active(): boolean };
  /** @internal Observe a coalesced mapped control until its output is delivered. */
  bindBuffer?(
    field: () => FieldRuntimeSnapshot | undefined,
    deliver: () => void,
    reset: () => void,
  ): (pending: boolean) => void;
  /** @internal Full forms serialize writes. Selected sessions decide immediately. */
  numericDraft?(
    field: () => FieldRuntimeSnapshot | undefined,
    read: () => unknown,
    send: (value: unknown) => void,
    errors: () => readonly unknown[],
    reset: (lateRejection?: boolean) => void,
  ): NumericDraft;
  #pendingOperation: FormOperation | undefined;

  protected consumeOperation(operation: FormOperation): boolean {
    if (!this.#pendingOperation || operation !== this.#pendingOperation)
      return false;
    this.#pendingOperation = undefined;
    return true;
  }

  protected emitOperation(operation: FormOperation): void {
    this.schemaOperation.emit(operation);
  }

  /** Acknowledge the exact output from the synchronous owner, before the next binding pass. */
  confirmOperation(
    operation: FormOperation,
    value: Readonly<TData>,
  ): RuntimeActionResult {
    const runtime = this.runtime;
    if (!runtime || !this.consumeOperation(operation)) {
      const result = unavailableResult(
        'confirmOperation',
        'STALE_CONFIRMATION',
      );
      this.reportDiagnostics(result.diagnostics);
      return result;
    }
    const result = runtime.updateExternalState({ value });
    this.reportDiagnostics(result.diagnostics);
    return result;
  }
  #replacementGeneration = 0;
  protected onSnapshotInstalled?(
    snapshot: FormRuntimeSnapshot<TData>,
    reportCorrection?: boolean,
  ): void;
  protected subscribeNavigation?(
    runtime: FormRuntime<TData>,
  ): ReturnType<FormRuntime<TData>['subscribeWizardIntentions']>;
  readonly schemaDiagnostics = output<readonly Diagnostic[]>();

  readonly #snapshotState = signal<FormRuntimeSnapshot<TData> | undefined>(
    undefined,
  );
  readonly #runtimeContextState = signal<RuntimeContext | undefined>(undefined);
  protected readonly acceptedDefinitionState = signal<
    AngularControlledFormConfig<TData>['definition'] | undefined
  >(undefined);
  /** @internal Leaf bindings read the document without depending on their own parser. */
  readonly documentSnapshot = this.#snapshotState.asReadonly();
  /** Discard editor drafts without changing the owner document. */
  discardPendingInput(): void {
    untracked(() => {
      for (const reader of this.#readers()) reader.discard();
    });
  }
  readonly #readers = signal<readonly InputReader[]>([]);
  /** @internal */
  registerInput(reader: InputReader, lifetime: DestroyRef) {
    this.#readers.update((all) => [...all, reader]);
    lifetime.onDestroy(() =>
      this.#readers.update((all) => all.filter((x) => x !== reader)),
    );
  }
  readonly parseErrors = computed(() =>
    Object.freeze(this.#readers().flatMap((read) => read())),
  );
  protected projectInput(snapshot: FormRuntimeSnapshot<TData>) {
    return this.parseErrors().length
      ? this.runtime?.getSnapshot({ invalidInput: true })
      : snapshot;
  }
  readonly snapshot: Signal<FormRuntimeSnapshot<TData> | undefined> = computed(
    () => {
      const snapshot = this.#snapshotState();
      return snapshot && this.projectInput(snapshot);
    },
  );
  readonly ready = computed(() => this.#snapshotState() !== undefined);
  protected readonly selectedSnapshot = computed(() => {
    const selected = this.#selectedNode();
    const snapshot = this.#snapshotState();
    if (!selected || !snapshot) return;
    let nodes = snapshot.nodes;
    for (const segment of selected.path) {
      const node = nodes.find((entry) => entry.path.at(-1) === segment);
      if (node?.nodeKind === 'array') return node.items[0];
      if (node?.nodeKind !== 'object') return;
      nodes = node.children;
    }
    return;
  });
  readonly changedFields = computed(() => {
    const snapshot = this.selectedItemMode()
      ? this.selectedSnapshot()
      : this.snapshot();
    return snapshot ? getChangedFields(snapshot) : Object.freeze([]);
  });
  readonly unrepresentedIssues = computed(() => {
    const snapshot = this.snapshot();
    return snapshot ? getUnrepresentedIssues(snapshot) : Object.freeze([]);
  });
  protected readonly selectedIssues = computed(() => {
    const item = this.selectedSnapshot();
    if (!item || item.valid || this.#selection()?.applicationSummary) return [];
    return selectedIssueSummary(item, this.unrepresentedIssues());
  });
  protected readonly projectedPresentation = computed<
    readonly ProjectedPresentation[]
  >(() => {
    const definition = this.acceptedDefinitionState();
    const snapshot = this.#snapshotState();
    if (
      definition === undefined ||
      snapshot === undefined ||
      this.#presentationContainerResolver?.ready === false
    )
      return [];
    const selected = this.#selectedNode();
    if (selected) {
      const path = selected.path as readonly string[];
      const item = this.selectedSnapshot();
      if (!item) return [];
      const itemId = item.address.itemId;
      const owner: PresentationProjectionOwner = {
        kind: 'item',
        ownerPath: path,
        templatePath: [],
        itemId,
        address: item.address,
        staticOwner: ['item-template', path],
        ownerInstance: ['item', path, itemId],
      };
      return selected.item.presentation.map((entry) => ({
        entry,
        definition: selected.item,
        snapshot: item,
        owner,
        locale: snapshot.locale,
      }));
    }
    return this.projectRoot?.(definition, snapshot) ?? [];
  });
  protected projectRoot?(
    definition: FormDefinition,
    snapshot: FormRuntimeSnapshot<TData>,
  ): readonly ProjectedPresentation[];

  protected abstract createRuntime(
    options: ControlledFormRuntimeOptions<TData>,
  ): CreateSelectionRuntimeResult<TData>;
  protected runtime: SelectionRuntime<TData> | undefined;
  #lastConfig: AngularControlledFormConfig<TData> | undefined;
  #unsubscribeSnapshot: (() => void) | undefined;
  #unsubscribeOperations: (() => void) | undefined;
  #unsubscribeNavigation: (() => void) | undefined;
  readonly #destroyRef = inject(DestroyRef);
  readonly #defaultLocale = inject(LOCALE_ID);
  readonly #presentationContainerResolver = inject(
    AngularPresentationContainerResolver,
    { optional: true },
  );

  constructor() {
    runtimeContexts.set(this, this.#runtimeContextState.asReadonly());
    if (this.#presentationContainerResolver?.ready === false)
      queueMicrotask(() =>
        this.reportDiagnostics(
          this.#presentationContainerResolver?.configurationDiagnostics ?? [],
        ),
      );
    effect(() => this.#synchronize(this.schemaForm()));
    this.#destroyRef.onDestroy(() => {
      this.#destroyRuntime();
      runtimeContexts.delete(this);
    });
  }

  getCollectionNodeSnapshot(
    address: CollectionNodeAddress,
  ): RuntimeTreeSnapshot | undefined {
    return this.runtime?.getCollectionNodeSnapshot(address);
  }

  /** @internal Root and child targets exist only on full forms. */
  getChildNodeSnapshot?(
    address: ChildNodeAddress,
  ): RuntimeTreeSnapshot | undefined;
  /** @internal */
  dispatchField(
    action: FieldAction,
    target: FieldTarget,
    value?: unknown,
  ): RuntimeActionResult | undefined {
    if (!('collectionPath' in target)) return;
    if (action === 'setValue') return this.requestSetItemValue(target, value);
    else if (action === 'removeValue')
      return this.requestRemoveItemValue(target);
    else if (action === 'fieldFocus') return this.focus(target);
    else return this.blur(target);
  }

  protected finishAction(
    action: string,
    outcome: RuntimeActionResult | undefined,
  ): RuntimeActionResult {
    const result = outcome ?? unavailableResult(action);
    this.reportDiagnostics(result.diagnostics);
    return result;
  }

  requestSetItemValue(
    target: CollectionNodeAddress,
    value: unknown,
  ): RuntimeActionResult {
    return this.finishAction(
      'requestSetItemValue',
      this.runtime?.requestSetItemValue(target, value),
    );
  }

  requestRemoveItemValue(target: CollectionNodeAddress): RuntimeActionResult {
    return this.finishAction(
      'requestRemoveItemValue',
      this.runtime?.requestRemoveItemValue(target),
    );
  }

  focus(target: DataPath | CollectionNodeAddress): RuntimeActionResult {
    return this.finishAction('focus', this.runtime?.focus(target));
  }

  blur(target: DataPath | CollectionNodeAddress): RuntimeActionResult {
    return this.finishAction('blur', this.runtime?.blur(target));
  }

  reportDiagnostics(diagnostics: readonly Diagnostic[]): void {
    if (diagnostics.length > 0) this.schemaDiagnostics.emit(diagnostics);
  }

  #synchronize(config: AngularControlledFormConfig<TData>): void {
    this.#projector.configure(config.text);
    const selected = (config as { [SELECTED_ITEM]?: SelectedPresentation })[
      SELECTED_ITEM
    ];
    this.#selection.set(selected);
    const locale = config.locale ?? this.#defaultLocale;
    const previous = this.#lastConfig;
    if (
      this.runtime === undefined ||
      previous === undefined ||
      previous.formId !== config.formId ||
      previous.definition !== config.definition ||
      previous.schema !== config.schema ||
      previous.validator !== config.validator ||
      previous.asyncValidator !== config.asyncValidator
    ) {
      this.#replaceRuntime(config, locale);
      return;
    }

    if (this.runtime.getSnapshot().value !== config.value)
      this.#pendingOperation = undefined;
    const update = this.runtime.updateExternalState({
      value: config.value,
      baselineValue: config.baselineValue,
      locale,
    });
    this.reportDiagnostics(update.diagnostics);
    if (!update.success) return;
    const visibility = this.runtime.setValidationVisibility(
      config.validationVisibility ?? 'touched',
    );
    this.reportDiagnostics(visibility.diagnostics);
    if (visibility.success) {
      this.#lastConfig = config;
    }
  }

  #replaceRuntime(
    config: AngularControlledFormConfig<TData>,
    locale: string,
  ): void {
    // A failed replacement retains the last valid view, but its outstanding
    // initial feedback no longer belongs to the requested draft.
    const generation = ++this.#replacementGeneration;
    const creation = this.createRuntime({ ...config, locale });
    this.reportDiagnostics(creation.diagnostics);
    if (!creation.success) return;

    const snapshotSubscription = creation.runtime.subscribe((snapshot) => {
      this.#snapshotState.set(snapshot);
      this.onSnapshotInstalled?.(
        snapshot,
        generation === this.#replacementGeneration,
      );
    });
    const operationSubscription = creation.runtime.subscribeOperations(
      (operation) => {
        if (this.runtime !== creation.runtime) return;
        this.#pendingOperation = operation;
        try {
          this.emitOperation(operation);
        } finally {
          this.#pendingOperation = undefined;
        }
      },
    );
    const navigation = isFullRuntime(creation.runtime)
      ? this.subscribeNavigation?.(creation.runtime)
      : undefined;
    if (
      !snapshotSubscription.success ||
      !operationSubscription.success ||
      navigation?.success === false
    ) {
      this.reportDiagnostics([
        ...snapshotSubscription.diagnostics,
        ...operationSubscription.diagnostics,
        ...(navigation?.diagnostics ?? []),
      ]);
      if (snapshotSubscription.success) snapshotSubscription.unsubscribe();
      if (operationSubscription.success) operationSubscription.unsubscribe();
      if (navigation?.success) navigation.unsubscribe();
      creation.runtime.dispose();
      return;
    }

    this.#destroyRuntime();
    this.runtime = creation.runtime;
    this.#unsubscribeSnapshot = snapshotSubscription.unsubscribe;
    this.#unsubscribeOperations = operationSubscription.unsubscribe;
    this.#unsubscribeNavigation = navigation?.unsubscribe;
    this.#lastConfig = config;
    this.acceptedDefinitionState.set(config.definition);
    this.#snapshotState.set(creation.runtime.getSnapshot());
    this.#runtimeContextState.set(Object.freeze({ formId: config.formId }));
    this.discardPendingInput();
    this.onSnapshotInstalled?.(creation.runtime.getSnapshot());
  }

  #destroyRuntime(): void {
    this.#unsubscribeSnapshot?.();
    this.#unsubscribeOperations?.();
    this.#unsubscribeNavigation?.();
    this.runtime?.dispose();
    this.#unsubscribeSnapshot = undefined;
    this.#unsubscribeOperations = undefined;
    this.#unsubscribeNavigation = undefined;
    this.#pendingOperation = undefined;
    this.runtime = undefined;
    this.#lastConfig = undefined;
    this.acceptedDefinitionState.set(undefined);
    this.#snapshotState.set(undefined);
    this.#runtimeContextState.set(undefined);
  }
}

export function unavailableResult(
  action: string,
  code = 'RUNTIME_UNAVAILABLE',
): RuntimeActionResult {
  const diagnostic: Diagnostic = Object.freeze({
    code,
    severity: 'error',
    source: 'runtime',
    parameters: Object.freeze({ action }),
    fallbackMessage:
      code === 'STALE_CONFIRMATION'
        ? 'Operation is not awaiting synchronous confirmation.'
        : 'Angular form runtime is not available.',
  });
  return Object.freeze({
    success: false,
    effects: Object.freeze({
      snapshotChanged: false,
      operationEmitted: false,
    }),
    diagnostics: Object.freeze([diagnostic]),
  });
}

function isFullRuntime<TData extends object>(
  runtime: SelectionRuntime<TData>,
): runtime is FormRuntime<TData> {
  return 'subscribeWizardIntentions' in runtime;
}

/** @internal */
export interface NumericDraft {
  propose(value: unknown, editable?: boolean): boolean;
  advance(value: unknown, changed: boolean): boolean;
  resume?(
    target: EventTarget | null,
    sync: (value: unknown, pending: boolean) => void,
  ): void;
  blur(): void;
  clear(this: void): void;
}
