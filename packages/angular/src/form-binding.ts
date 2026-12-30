// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { selectedIssueSummary } from './selected-issues.js';
import {
  afterNextRender,
  Injector,
  DestroyRef,
  Directive,
  LOCALE_ID,
  computed,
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

export const SELECTED_ITEM = Symbol('selected item');
export interface SelectedPresentation {
  readonly node: ArrayNodeDefinition;
  readonly applicationSummary: boolean;
  readonly source: object;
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
  private readonly projector = inject(AngularTextProjector);
  private readonly selection = signal<SelectedPresentation | undefined>(
    undefined,
  );
  private readonly selectedNode = computed(() => this.selection()?.node);
  /** @internal */
  readonly selectedItemMode = computed(() => !!this.selectedNode());
  private pendingOperation: FormOperation | undefined;

  /** Acknowledge the exact output from the synchronous owner, before the next binding pass. */
  confirmOperation(
    operation: FormOperation,
    value: Readonly<TData>,
  ): RuntimeActionResult {
    const runtime = this.runtime;
    if (
      !runtime ||
      !this.pendingOperation ||
      this.pendingOperation !== operation
    ) {
      const result = unavailableResult(
        'confirmOperation',
        'STALE_CONFIRMATION',
      );
      this.reportDiagnostics(result.diagnostics);
      return result;
    }
    this.pendingOperation = undefined;
    const result = runtime.updateExternalState({ value });
    this.reportDiagnostics(result.diagnostics);
    return result;
  }
  private replacementGeneration = 0;
  protected onSnapshotInstalled?(snapshot: FormRuntimeSnapshot<TData>): void;
  protected subscribeNavigation?(
    runtime: FormRuntime<TData>,
  ): ReturnType<FormRuntime<TData>['subscribeWizardIntentions']>;
  readonly schemaDiagnostics = output<readonly Diagnostic[]>();

  private readonly snapshotState = signal<
    FormRuntimeSnapshot<TData> | undefined
  >(undefined);
  private readonly runtimeContextState = signal<RuntimeContext | undefined>(
    undefined,
  );
  protected readonly acceptedDefinitionState = signal<
    AngularControlledFormConfig<TData>['definition'] | undefined
  >(undefined);
  /** @internal Leaf bindings read the document without depending on their own parser. */
  readonly documentSnapshot = this.snapshotState.asReadonly();
  /** @internal */
  readonly inputRevision = signal(0);
  private readonly injector = inject(Injector);
  // Only an immediate owner echo may keep drafts on untouched sibling fields.
  private edited = false;
  private readonly readers = signal<readonly Signal<readonly InputError[]>[]>(
    [],
  );
  /** @internal */
  registerInput(reader: Signal<readonly InputError[]>, lifetime: DestroyRef) {
    this.readers.update((all) => [...all, reader]);
    lifetime.onDestroy(() =>
      this.readers.update((all) => all.filter((x) => x !== reader)),
    );
  }
  readonly parseErrors = computed(() =>
    Object.freeze(this.readers().flatMap((read) => read())),
  );
  readonly snapshot: Signal<FormRuntimeSnapshot<TData> | undefined> = computed(
    () => {
      const snapshot = this.snapshotState();
      return snapshot?.valid && this.parseErrors().length
        ? this.runtime?.getSnapshot({ invalidInput: true })
        : snapshot;
    },
  );
  readonly ready = computed(() => this.snapshotState() !== undefined);
  protected readonly selectedSnapshot = computed(() => {
    const selected = this.selectedNode();
    const snapshot = this.snapshotState();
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
    if (!item || item.valid || this.selection()?.applicationSummary) return [];
    return selectedIssueSummary(item, this.unrepresentedIssues());
  });
  protected readonly projectedPresentation = computed<
    readonly ProjectedPresentation[]
  >(() => {
    const definition = this.acceptedDefinitionState();
    const snapshot = this.snapshotState();
    if (
      definition === undefined ||
      snapshot === undefined ||
      this.presentationContainerResolver?.ready === false
    )
      return [];
    const selected = this.selectedNode();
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
  protected get fullRuntime(): FormRuntime<TData> | undefined {
    return this.runtime && isFullRuntime(this.runtime)
      ? this.runtime
      : undefined;
  }
  private lastConfig: AngularControlledFormConfig<TData> | undefined;
  private unsubscribeSnapshot: (() => void) | undefined;
  private unsubscribeOperations: (() => void) | undefined;
  private unsubscribeNavigation: (() => void) | undefined;
  private readonly destroyRef = inject(DestroyRef);
  private readonly defaultLocale = inject(LOCALE_ID);
  private readonly presentationContainerResolver = inject(
    AngularPresentationContainerResolver,
    { optional: true },
  );

  constructor() {
    runtimeContexts.set(this, this.runtimeContextState.asReadonly());
    if (this.presentationContainerResolver?.ready === false)
      queueMicrotask(() =>
        this.reportDiagnostics(
          this.presentationContainerResolver?.configurationDiagnostics ?? [],
        ),
      );
    effect(() => this.synchronize(this.schemaForm()));
    this.destroyRef.onDestroy(() => {
      this.destroyRuntime();
      runtimeContexts.delete(this);
    });
  }

  requestSetValue(path: DataPath, value: unknown): RuntimeActionResult {
    return this.finishAction(
      'requestSetValue',
      this.fullRuntime?.requestSetValue(path, value),
    );
  }

  requestRemoveValue(path: DataPath): RuntimeActionResult {
    return this.finishAction(
      'requestRemoveValue',
      this.fullRuntime?.requestRemoveValue(path),
    );
  }

  getCollectionNodeSnapshot(
    address: CollectionNodeAddress,
  ): RuntimeTreeSnapshot | undefined {
    return this.runtime?.getCollectionNodeSnapshot(address);
  }

  getChildNodeSnapshot(
    address: ChildNodeAddress,
  ): RuntimeTreeSnapshot | undefined {
    return this.fullRuntime?.getChildNodeSnapshot(address);
  }

  requestSetChildItemValue(
    target: ChildNodeAddress,
    value: unknown,
  ): RuntimeActionResult {
    return this.runBoundAction('requestSetChildItemValue', (runtime) =>
      runtime.requestSetChildItemValue(target, value),
    );
  }

  requestRemoveChildItemValue(target: ChildNodeAddress): RuntimeActionResult {
    return this.runBoundAction('requestRemoveChildItemValue', (runtime) =>
      runtime.requestRemoveChildItemValue(target),
    );
  }

  focusChild(target: ChildNodeAddress): RuntimeActionResult {
    return this.runBoundAction('focusChild', (runtime) =>
      runtime.focusChild(target),
    );
  }

  blurChild(target: ChildNodeAddress): RuntimeActionResult {
    return this.runBoundAction('blurChild', (runtime) =>
      runtime.blurChild(target),
    );
  }

  protected runBoundAction(
    action: string,
    run: (runtime: FormRuntime<TData>) => RuntimeActionResult,
  ): RuntimeActionResult {
    const runtime = this.fullRuntime;
    return this.finishAction(action, runtime && run(runtime));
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

  private selectionSource?: object;
  private synchronize(config: AngularControlledFormConfig<TData>): void {
    this.projector.configure(config.text);
    const selected = (config as { [SELECTED_ITEM]?: SelectedPresentation })[
      SELECTED_ITEM
    ];
    const previousSource = this.selectionSource;
    const source = selected?.source ?? config.value;
    this.selection.set(selected);
    const locale = config.locale ?? this.defaultLocale;
    const previous = this.lastConfig;
    if (
      this.runtime === undefined ||
      previous === undefined ||
      previous.formId !== config.formId ||
      previous.definition !== config.definition ||
      previous.schema !== config.schema ||
      previous.validator !== config.validator ||
      previous.asyncValidator !== config.asyncValidator
    ) {
      this.replaceRuntime(config, locale);
      if (this.lastConfig === config) {
        this.selectionSource = source;
        this.edited = false;
        this.inputRevision.update((n) => n + 1);
      }
      return;
    }

    if (this.runtime.getSnapshot().value !== config.value)
      this.pendingOperation = undefined;
    const update = this.runtime.updateExternalState({
      value: config.value,
      baselineValue: config.baselineValue,
      locale,
    });
    this.reportDiagnostics(update.diagnostics);
    if (!update.success) return;
    if (source !== previousSource && !this.edited)
      this.inputRevision.update((n) => n + 1);
    this.edited = false;
    this.selectionSource = source;

    const visibility = this.runtime.setValidationVisibility(
      config.validationVisibility ?? 'touched',
    );
    this.reportDiagnostics(visibility.diagnostics);
    if (visibility.success) {
      this.lastConfig = config;
    }
  }

  private replaceRuntime(
    config: AngularControlledFormConfig<TData>,
    locale: string,
  ): void {
    // A failed replacement retains the last valid view, but its outstanding
    // initial feedback no longer belongs to the requested draft.
    const generation = ++this.replacementGeneration;
    const creation = this.createRuntime({ ...config, locale });
    this.reportDiagnostics(creation.diagnostics);
    if (!creation.success) return;

    const snapshotSubscription = creation.runtime.subscribe((snapshot) => {
      this.snapshotState.set(snapshot);
      if (generation === this.replacementGeneration)
        this.onSnapshotInstalled?.(snapshot);
    });
    const operationSubscription = creation.runtime.subscribeOperations(
      (operation) => {
        if (this.runtime !== creation.runtime) return;
        if (!this.edited) {
          this.edited = true;
          afterNextRender(() => (this.edited = false), {
            injector: this.injector,
          });
        }
        this.pendingOperation = operation;
        try {
          this.schemaOperation.emit(operation);
        } finally {
          this.pendingOperation = undefined;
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

    this.destroyRuntime();
    this.runtime = creation.runtime;
    this.unsubscribeSnapshot = snapshotSubscription.unsubscribe;
    this.unsubscribeOperations = operationSubscription.unsubscribe;
    this.unsubscribeNavigation = navigation?.unsubscribe;
    this.lastConfig = config;
    this.acceptedDefinitionState.set(config.definition);
    this.snapshotState.set(creation.runtime.getSnapshot());
    this.runtimeContextState.set(Object.freeze({ formId: config.formId }));
    this.onSnapshotInstalled?.(creation.runtime.getSnapshot());
  }

  private destroyRuntime(): void {
    this.unsubscribeSnapshot?.();
    this.unsubscribeOperations?.();
    this.unsubscribeNavigation?.();
    this.runtime?.dispose();
    this.unsubscribeSnapshot = undefined;
    this.unsubscribeOperations = undefined;
    this.unsubscribeNavigation = undefined;
    this.pendingOperation = undefined;
    this.runtime = undefined;
    this.lastConfig = undefined;
    this.acceptedDefinitionState.set(undefined);
    this.snapshotState.set(undefined);
    this.runtimeContextState.set(undefined);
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
