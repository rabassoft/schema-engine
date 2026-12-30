// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { selectedIssueSummary } from './selected-issues.js';
import {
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
  CollectionItemAddress,
  CollectionNodeAddress,
  ChildCollectionAddress,
  ChildItemAddress,
  ChildNodeAddress,
  ChildArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
  LineageFormScope,
  ControlledFormRuntimeOptions,
  DataPath,
  Diagnostic,
  FormOperation,
  ArrayNodeDefinition,
  PresentationEntryDefinition,
  FormRuntime,
  FormRuntimeSnapshot,
  FormScope,
  ItemRuntimeSnapshot,
  RuntimeTreeSnapshot,
  RuntimeActionResult,
  ValidationSnapshot,
  ValidationVisibility,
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

export type AngularControlledFormConfig<TData extends object> = Omit<
  ControlledFormRuntimeOptions<TData>,
  'locale'
> & { readonly locale?: string; readonly text?: SchemaText };

type RuntimeContext = Readonly<{ formId: string }>;
interface ProjectedPresentation {
  readonly entry: PresentationEntryDefinition<AngularPresentationNode>;
  readonly definition: PresentationOwnerDefinition;
  readonly snapshot: PresentationOwnerSnapshot;
  readonly owner: PresentationProjectionOwner;
  readonly locale: string;
}
const ROOT_PRESENTATION_OWNER: PresentationProjectionOwner = Object.freeze({
  kind: 'root',
});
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
  private readonly selectedNode = signal<ArrayNodeDefinition | undefined>(
    undefined,
  );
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
  readonly snapshot: Signal<FormRuntimeSnapshot<TData> | undefined> =
    this.snapshotState.asReadonly();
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
    if (!item || item.valid) return [];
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
    return Object.freeze(
      definition.presentation.flatMap((entry) =>
        entry.kind === 'wizard'
          ? []
          : [
              Object.freeze({
                entry,
                definition,
                snapshot,
                owner: ROOT_PRESENTATION_OWNER,
                locale: snapshot.locale,
              }),
            ],
      ),
    );
  });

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
    return this.runAction('requestSetValue', path, value);
  }

  requestRemoveValue(path: DataPath): RuntimeActionResult {
    return this.runAction('requestRemoveValue', path);
  }

  getItemSnapshot(
    address: CollectionItemAddress,
  ): ItemRuntimeSnapshot | undefined {
    return this.runtime?.getItemSnapshot(address);
  }

  getCollectionNodeSnapshot(
    address: CollectionNodeAddress,
  ): RuntimeTreeSnapshot | undefined {
    return this.runtime?.getCollectionNodeSnapshot(address);
  }

  getChildCollectionSnapshot(
    address: ChildCollectionAddress,
  ): ChildArrayRuntimeSnapshot | undefined {
    return this.fullRuntime?.getChildCollectionSnapshot(address);
  }

  getChildItemSnapshot(
    address: ChildItemAddress,
  ): ChildItemRuntimeSnapshot | undefined {
    return this.fullRuntime?.getChildItemSnapshot(address);
  }

  getChildNodeSnapshot(
    address: ChildNodeAddress,
  ): RuntimeTreeSnapshot | undefined {
    return this.fullRuntime?.getChildNodeSnapshot(address);
  }

  getLineageValidationSnapshot(
    scope: LineageFormScope,
  ): ValidationSnapshot | undefined {
    const result = this.fullRuntime?.getLineageValidationSnapshot(scope);
    if (result !== undefined) this.reportDiagnostics(result.diagnostics);
    return result;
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

  showLineageValidationErrors(scope: LineageFormScope): RuntimeActionResult {
    return this.runBoundAction('showLineageValidationErrors', (runtime) =>
      runtime.showLineageValidationErrors(scope),
    );
  }

  resetLineageTouched(scope: LineageFormScope): RuntimeActionResult {
    return this.runBoundAction('resetLineageTouched', (runtime) =>
      runtime.resetLineageTouched(scope),
    );
  }

  protected runBoundAction(
    action: string,
    run: (runtime: FormRuntime<TData>) => RuntimeActionResult,
  ): RuntimeActionResult {
    const result =
      this.fullRuntime === undefined
        ? unavailableResult(action)
        : run(this.fullRuntime);
    this.reportDiagnostics(result.diagnostics);
    return result;
  }

  requestSetItemValue(
    target: CollectionNodeAddress,
    value: unknown,
  ): RuntimeActionResult {
    return this.runAction('requestSetItemValue', target, value);
  }

  requestRemoveItemValue(target: CollectionNodeAddress): RuntimeActionResult {
    return this.runAction('requestRemoveItemValue', target);
  }

  focus(target: DataPath | CollectionNodeAddress): RuntimeActionResult {
    return this.runAction('focus', target);
  }

  blur(target: DataPath | CollectionNodeAddress): RuntimeActionResult {
    return this.runAction('blur', target);
  }

  resetTouched(scope?: FormScope): RuntimeActionResult {
    return this.runAction('resetTouched', scope);
  }

  setValidationVisibility(
    visibility: ValidationVisibility,
  ): RuntimeActionResult {
    return this.runAction('setValidationVisibility', visibility);
  }

  showValidationErrors(scope: FormScope): RuntimeActionResult {
    return this.runAction('showValidationErrors', scope);
  }

  hideValidationErrors(scopeId: string): RuntimeActionResult {
    return this.runAction('hideValidationErrors', scopeId);
  }

  retryAsyncValidation(): RuntimeActionResult {
    return this.runAction('retryAsyncValidation');
  }

  getValidationSnapshot(scope?: FormScope): ValidationSnapshot | undefined {
    const result = this.fullRuntime?.getValidationSnapshot(scope);
    if (result !== undefined) this.reportDiagnostics(result.diagnostics);
    return result;
  }

  reportDiagnostics(diagnostics: readonly Diagnostic[]): void {
    if (diagnostics.length > 0) this.schemaDiagnostics.emit(diagnostics);
  }

  private synchronize(config: AngularControlledFormConfig<TData>): void {
    this.projector.configure(config.text);
    this.selectedNode.set(
      (config as { [SELECTED_ITEM]?: ArrayNodeDefinition })[SELECTED_ITEM],
    );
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

  private runAction(
    action:
      | 'requestSetValue'
      | 'requestRemoveValue'
      | 'requestSetItemValue'
      | 'requestRemoveItemValue'
      | 'focus'
      | 'blur'
      | 'resetTouched'
      | 'setValidationVisibility'
      | 'showValidationErrors'
      | 'hideValidationErrors'
      | 'retryAsyncValidation',
    first?: unknown,
    second?: unknown,
  ): RuntimeActionResult {
    if (this.runtime === undefined) {
      const result = unavailableResult(action);
      this.reportDiagnostics(result.diagnostics);
      return result;
    }
    let result: RuntimeActionResult;
    switch (action) {
      case 'requestSetValue':
        result =
          this.fullRuntime?.requestSetValue(first as DataPath, second) ??
          unavailableResult(action);
        break;
      case 'requestRemoveValue':
        result =
          this.fullRuntime?.requestRemoveValue(first as DataPath) ??
          unavailableResult(action);
        break;
      case 'requestSetItemValue':
        result = this.runtime.requestSetItemValue(
          first as CollectionNodeAddress,
          second,
        );
        break;
      case 'requestRemoveItemValue':
        result = this.runtime.requestRemoveItemValue(
          first as CollectionNodeAddress,
        );
        break;
      case 'focus':
        result = this.runtime.focus(first as DataPath | CollectionNodeAddress);
        break;
      case 'blur':
        result = this.runtime.blur(first as DataPath | CollectionNodeAddress);
        break;
      case 'resetTouched':
        result =
          this.fullRuntime?.resetTouched(first as FormScope | undefined) ??
          unavailableResult(action);
        break;
      case 'setValidationVisibility':
        result = this.runtime.setValidationVisibility(
          first as ValidationVisibility,
        );
        break;
      case 'showValidationErrors':
        result =
          this.fullRuntime?.showValidationErrors(first as FormScope) ??
          unavailableResult(action);
        break;
      case 'hideValidationErrors':
        result =
          this.fullRuntime?.hideValidationErrors(first as string) ??
          unavailableResult(action);
        break;
      case 'retryAsyncValidation':
        result =
          this.fullRuntime?.retryAsyncValidation() ?? unavailableResult(action);
        break;
    }
    this.reportDiagnostics(result.diagnostics);
    return result;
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
