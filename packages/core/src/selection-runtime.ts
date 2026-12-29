// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import { captureStructured } from './internal/structured-fields.js';

import { projectRules, knownRules } from './internal/editor-rules.js';
import type {
  AsyncValidationState,
  CollectionItemAddress,
  CollectionNodeAddress,
  ControlledFormRuntimeOptions,
  DataPath,
  Diagnostic,
  DiscriminatedObjectFieldDefinition,
  DiscriminatedObjectRuntimeSnapshot,
  ExternalStateUpdate,
  FieldDefinition,
  FieldTemplate,
  FieldPresence,
  FieldRuntimeSnapshot,
  FormNodeDefinition,
  FormDefinition,
  FormOperation,
  FormRuntime,
  FormRuntimeSnapshot,
  ItemRuntimeSnapshot,
  OperationListener,
  NodeRuntimeSnapshot,
  ObjectAlternativeSelection,
  ObjectNodeDefinition,
  ObjectPresence,
  ObjectRuntimeSnapshot,
  RuntimeTreeSnapshot,
  RuntimeActionResult,
  SnapshotListener,
  SubscribeResult,
  ValidationIssue,
  ValidationVisibility,
  WizardIntentionListener,
  WizardRuntimeSnapshot,
} from './contracts.js';
import type { AsyncCancellationController } from './internal/async-validation.js';
import { diagnostic } from './internal/diagnostics.js';
import { createDefinitionView } from './internal/definition-view.js';
import {
  executionDefinition,
  DefinitionCaptureError,
} from './internal/capture-definition.js';
import {
  type NestedDefinitionDefect,
  inspectCollectionDefinition,
} from './internal/nested-definition.js';
import {
  canonicalInstanceNodeKey,
  canonicalItemKey,
  copyCollectionItemAddress,
  copyCollectionNodeAddress,
} from './internal/collection-address.js';
import {
  buildCollectionSnapshotShell,
  type ItemInputsBySnapshot,
  collectionIdentityDiagnostics,
  firstManagedDataAccessor,
  inspectCollectionValue,
  inspectDefinedCollections,
} from './internal/collection-runtime.js';
import {
  canonicalDataPathKey,
  copyStringDataPath,
  isOrdinaryObject,
  readOwnDataMember,
  readOwnArrayLength,
  copyOwnArray,
} from './internal/path.js';
import { actualType, describeActualValue } from './internal/value.js';
import {
  inspectPrimitiveArray,
  orderedPrimitiveArraysEqual,
  inspectDenseStringArray,
  orderedDenseStringArraysEqual,
} from './internal/string-enum-array.js';

export const EMPTY: readonly [] = Object.freeze([]);

export interface AsyncGenerationRecord {
  readonly generation: number;
  readonly cancellation: AsyncCancellationController;
  completed: boolean;
}

interface RuntimeFieldConditionState {
  readonly visible: boolean;
  readonly enabled: boolean;
}

interface ObjectAlternativeOwner {
  readonly owner: DiscriminatedObjectFieldDefinition;
  readonly alternativeIndex: number;
}

interface DetachedRuntimeFieldConditionPredicate {
  readonly kind: 'predicate';
  readonly sourcePath: readonly string[];
  readonly equals: string | number | boolean | null;
}

interface DetachedRuntimeFieldConditionGroup {
  readonly kind: 'group';
  readonly operator: 'all' | 'any';
  readonly conditions: readonly DetachedRuntimeFieldConditionPredicate[];
}

type DetachedRuntimeFieldCondition =
  DetachedRuntimeFieldConditionPredicate | DetachedRuntimeFieldConditionGroup;

export interface DetachedRuntimeFieldConditions {
  readonly visibleWhen?: DetachedRuntimeFieldCondition;
  readonly enabledWhen?: DetachedRuntimeFieldCondition;
}

interface FullOptionChecks {
  initialStep(
    definition: FormDefinition,
    value: object,
  ): number | InvalidResult;
  validateAsync(value: object): InvalidResult | undefined;
}

export function constructRuntime<TData extends object, R>(
  options: ControlledFormRuntimeOptions<TData>,
  Runtime: new (
    options: ControlledFormRuntimeOptions<TData>,
    conditions: ReadonlyMap<string, DetachedRuntimeFieldConditions>,
    validation: ValidValidation,
    initialStep: number,
  ) => R,
  full?: FullOptionChecks,
):
  | InvalidResult
  | {
      readonly success: true;
      readonly runtime: R;
      readonly diagnostics: readonly Diagnostic[];
    } {
  const checked = validateOptions<TData>(options, full);
  if (!checked.success) return checked;
  const validation = runValidator(
    checked.options.validator,
    checked.options.schema,
    checked.options.value,
    'creation',
    checked.options.definition.nodes,
  );
  if (!validation.success) return failedCreation(validation.diagnostics);
  const runtime = new Runtime(
    checked.options,
    checked.conditions,
    validation,
    checked.initialStep,
  );
  return Object.freeze({
    success: true,
    runtime,
    diagnostics: freezeDiagnostics([
      ...collectionStateDiagnostics(
        checked.options.value,
        checked.options.baselineValue,
        checked.options.definition.nodes,
      ),
      ...validation.diagnostics,
    ]),
  });
}

// Only the full runtime supplies navigation and async lifecycle hooks.
export abstract class SelectionRuntimeBase<TData extends object> {
  protected value: Readonly<TData>;
  private baseline: Readonly<TData>;
  private locale: string;
  private visibility: ValidationVisibility;
  protected validationValid: boolean;
  protected syncIssues: readonly ValidationIssue[];
  protected asyncIssues: readonly ValidationIssue[] = EMPTY;
  protected issues: readonly ValidationIssue[];
  protected snapshot!: FormRuntimeSnapshot<TData>;
  protected readonly touched = new Set<string>();
  protected focused: string | undefined;
  protected readonly forcedScopes = new Map<string, ReadonlySet<string>>();
  protected readonly wizardForcedKeys = new Set<string>();
  private readonly snapshotListeners = new Set<SnapshotListener<TData>>();
  private readonly operationListeners = new Set<OperationListener>();
  protected readonly wizardIntentionListeners =
    new Set<WizardIntentionListener>();
  protected readonly nodeByKey: ReadonlyMap<string, FormNodeDefinition>;
  protected readonly fieldByKey: ReadonlyMap<string, FieldDefinition>;
  protected readonly descendantNodeKeys: ReadonlyMap<
    string,
    ReadonlySet<string>
  >;
  protected readonly descendantFieldKeys: ReadonlyMap<
    string,
    ReadonlySet<string>
  >;
  protected readonly alternativeOwners: ReadonlyMap<
    string,
    ObjectAlternativeOwner
  >;
  private readonly conditions: ReadonlyMap<
    string,
    DetachedRuntimeFieldConditions
  >;
  private conditionState: ReadonlyMap<string, RuntimeFieldConditionState>;
  private itemInputs: ItemInputsBySnapshot = new WeakMap();
  private unprojectedByKey = new Map<string, RuntimeTreeSnapshot>();
  protected snapshotByKey = new Map<string, RuntimeTreeSnapshot>();
  protected snapshotByPath = new Map<string, RuntimeTreeSnapshot>();
  protected asyncValidation: AsyncValidationState | undefined;
  protected nextOperationId = 1;
  protected disposed = false;

  protected resolveWizardSelection?(
    value: unknown,
  ): number | RuntimeActionResult;
  protected updateWizard?(
    index: number | undefined,
    valueChanged: boolean,
  ): void;
  protected refreshAsync?(
    valueChanged: boolean,
    wizardChanged: boolean,
  ): AsyncGenerationRecord | undefined;
  protected invokeAsync?(record: AsyncGenerationRecord): void;
  protected buildWizardSnapshot?(
    previous?: WizardRuntimeSnapshot,
  ): WizardRuntimeSnapshot | undefined;
  protected disposeFullState?(): void;

  constructor(
    protected readonly options: ControlledFormRuntimeOptions<TData>,
    conditions: ReadonlyMap<string, DetachedRuntimeFieldConditions>,
    validation: ValidValidation,
  ) {
    const indexes = definitionIndexes(options.definition);
    this.nodeByKey = indexes.nodes;
    this.fieldByKey = indexes.fields;
    this.descendantNodeKeys = indexes.descendantNodes;
    this.descendantFieldKeys = indexes.descendantFields;
    this.alternativeOwners = indexes.alternativeOwners;
    this.conditions = conditions;
    this.value = options.value;
    this.baseline = options.baselineValue;
    this.locale = options.locale;
    this.visibility = options.validationVisibility ?? 'touched';
    this.validationValid = validation.valid;
    this.syncIssues = validation.issues;
    this.issues = validation.issues;
    this.conditionState = evaluateRuntimeFieldConditions(
      this.conditions,
      this.value,
    );
  }
  getSnapshot(): FormRuntimeSnapshot<TData> {
    return this.snapshot;
  }

  getFieldSnapshot(path: DataPath): FieldRuntimeSnapshot | undefined {
    const key = positionalPathKey(path);
    const snapshot =
      key === undefined ? undefined : this.snapshotByPath.get(key);
    return snapshot?.nodeKind === 'field' ? snapshot : undefined;
  }

  getNodeSnapshot(path: DataPath): RuntimeTreeSnapshot | undefined {
    const key = positionalPathKey(path);
    return key === undefined ? undefined : this.snapshotByPath.get(key);
  }

  getItemSnapshot(
    address: CollectionItemAddress,
  ): ItemRuntimeSnapshot | undefined {
    const copied = copyCollectionItemAddress(address);
    if (copied === undefined) return undefined;
    const snapshot = this.snapshotByKey.get(
      canonicalItemKey(copied.collectionPath, copied.itemId),
    );
    return snapshot?.nodeKind === 'item' ? snapshot : undefined;
  }

  getCollectionNodeSnapshot(
    address: CollectionNodeAddress,
  ): RuntimeTreeSnapshot | undefined {
    const copied = copyCollectionNodeAddress(address);
    if (copied === undefined) return undefined;
    if (copied.relativePath.length === 0) return this.getItemSnapshot(copied);
    return this.snapshotByKey.get(
      canonicalInstanceNodeKey(
        copied.collectionPath,
        copied.itemId,
        copied.relativePath,
      ),
    );
  }

  subscribe(listener: SnapshotListener<TData>): SubscribeResult {
    return this.addListener(listener, 'snapshot');
  }

  subscribeOperations(listener: OperationListener): SubscribeResult {
    return this.addListener(listener, 'operation');
  }

  updateExternalState(update: ExternalStateUpdate<TData>): RuntimeActionResult {
    const disposed = this.disposedResult('updateExternalState');
    if (disposed) return disposed;
    if (!isRecord(update))
      return actionFailure([
        invalidExternal('update', 'non-null object', update),
      ]);
    const keys = ['value', 'baselineValue', 'locale', 'wizardSelection'].filter(
      (key) => Object.hasOwn(update, key),
    );
    if (keys.length === 0)
      return actionFailure([
        invalidExternal('update', 'non-empty update', update),
      ]);
    const valueEntry = read(update, 'value');
    const baselineEntry = read(update, 'baselineValue');
    const localeEntry = read(update, 'locale');
    const wizardSelectionEntry = read(update, 'wizardSelection');
    if (valueEntry.kind === 'accessor')
      return actionFailure([
        invalidExternal(
          'value',
          'own data property',
          undefined,
          'accessor-member',
        ),
      ]);
    if (baselineEntry.kind === 'accessor')
      return actionFailure([
        invalidExternal(
          'baselineValue',
          'own data property',
          undefined,
          'accessor-member',
        ),
      ]);
    if (localeEntry.kind === 'accessor')
      return actionFailure([
        invalidExternal(
          'locale',
          'own data property',
          undefined,
          'accessor-member',
        ),
      ]);
    if (wizardSelectionEntry.kind === 'accessor')
      return actionFailure(
        invalidWizardState('wizardSelection', 'accessor-member').diagnostics,
      );
    let confirmedTargetIndex: number | undefined;
    if (wizardSelectionEntry.kind === 'value') {
      if (!this.resolveWizardSelection)
        return actionFailure(
          invalidWizardState('wizardSelection', 'not-applicable').diagnostics,
        );
      const target = this.resolveWizardSelection(wizardSelectionEntry.value);
      if (typeof target !== 'number') return target;
      confirmedTargetIndex = target;
    }
    const nextValue =
      valueEntry.kind === 'value' ? valueEntry.value : this.value;
    const nextBaseline =
      baselineEntry.kind === 'value' ? baselineEntry.value : this.baseline;
    const nextLocale =
      localeEntry.kind === 'value' ? localeEntry.value : this.locale;
    const valueDiagnostic = validateManagedExternalData(
      nextValue,
      this.options.definition.nodes,
      'value',
      'update',
    );
    if (valueDiagnostic !== undefined) return actionFailure([valueDiagnostic]);
    const baselineDiagnostic = validateManagedExternalData(
      nextBaseline,
      this.options.definition.nodes,
      'baselineValue',
      'update',
    );
    if (baselineDiagnostic !== undefined)
      return actionFailure([baselineDiagnostic]);
    if (typeof nextLocale !== 'string' || nextLocale.length === 0)
      return actionFailure([
        invalidExternal('locale', 'non-empty string', nextLocale),
      ]);
    const valueChanged = nextValue !== this.value;
    const wizardChanged = confirmedTargetIndex !== undefined;
    const changed =
      valueChanged ||
      nextBaseline !== this.baseline ||
      nextLocale !== this.locale ||
      wizardChanged;
    if (!changed) return actionSuccess(false, false);
    let validation: ValidValidation = {
      success: true,
      valid: this.validationValid,
      issues: this.syncIssues,
      diagnostics: EMPTY,
    };
    if (valueChanged) {
      const result = runValidator(
        this.options.validator,
        this.options.schema,
        nextValue,
        'update',
        this.options.definition.nodes,
      );
      if (!result.success) return actionFailure(result.diagnostics);
      validation = result;
    }

    this.value = nextValue as Readonly<TData>;
    this.baseline = nextBaseline as Readonly<TData>;
    this.locale = nextLocale;
    this.validationValid = validation.valid;
    this.updateWizard?.(confirmedTargetIndex, valueChanged);
    if (valueChanged) {
      this.conditionState = evaluateRuntimeFieldConditions(
        this.conditions,
        this.value,
      );
      this.syncIssues = reconcileIssues(this.syncIssues, validation.issues);
      this.asyncIssues = EMPTY;
      this.issues = this.syncIssues;
    }
    const asyncStart = this.refreshAsync?.(valueChanged, wizardChanged);
    if (valueChanged && this.focused !== undefined) {
      const focusedField = this.fieldByKey.get(this.focused);
      const presence =
        focusedField === undefined
          ? undefined
          : resolveFieldPresence(this.value, focusedField.path);
      if (
        (presence?.kind === 'blocked' &&
          presence.reason === 'incompatible-ancestor') ||
        !runtimeFieldIsActive(this.conditionState.get(focusedField?.key ?? ''))
      ) {
        this.focused = undefined;
      }
    }
    const previousSnapshot = this.snapshot;
    const previousDynamicKeys = new Set<string>();
    if (valueChanged) {
      const ignoredFields = new Set<string>();
      for (const snapshot of this.snapshotByKey.values()) {
        if (snapshot.nodeKind === 'item')
          collectScopeTree(snapshot, previousDynamicKeys, ignoredFields);
      }
    }
    this.snapshot = this.buildSnapshot(previousSnapshot);
    let interactionChanged = false;
    if (valueChanged) {
      for (const [id, keys] of this.forcedScopes) {
        const retained = new Set(
          [...keys].filter(
            (key) =>
              !previousDynamicKeys.has(key) || this.snapshotByKey.has(key),
          ),
        );
        if (retained.size !== keys.size) {
          this.forcedScopes.set(id, retained);
          interactionChanged = true;
        }
      }
      for (const key of [...this.wizardForcedKeys]) {
        if (previousDynamicKeys.has(key) && !this.snapshotByKey.has(key)) {
          this.wizardForcedKeys.delete(key);
          interactionChanged = true;
        }
      }
      for (const key of [...this.touched]) {
        if (!this.snapshotByKey.has(key) && !this.alternativeOwners.has(key)) {
          this.touched.delete(key);
          interactionChanged = true;
        }
      }
      const active =
        this.focused === undefined
          ? undefined
          : this.snapshotByKey.get(this.focused);
      if (
        this.focused !== undefined &&
        (!active ||
          (active.nodeKind === 'field' && (!active.visible || !active.enabled)))
      ) {
        this.focused = undefined;
        interactionChanged = true;
      }
    }
    if (interactionChanged) {
      this.snapshot = this.buildSnapshot(previousSnapshot);
    }
    if (asyncStart !== undefined) this.invokeAsync?.(asyncStart);
    return actionSuccess(true, false, [
      ...collectionStateDiagnostics(
        nextValue as object,
        nextBaseline as object,
        this.options.definition.nodes,
      ),
      ...validation.diagnostics,
      ...this.notifySnapshots(),
    ]);
  }

  requestSetItemValue(
    target: CollectionNodeAddress,
    value: unknown,
  ): RuntimeActionResult {
    return this.requestCollectionLeaf('set-item-value', target, value);
  }

  requestRemoveItemValue(target: CollectionNodeAddress): RuntimeActionResult {
    return this.requestCollectionLeaf('remove-item-value', target);
  }

  focus(target: DataPath | CollectionNodeAddress): RuntimeActionResult {
    return this.interact('focus', target);
  }

  blur(target: DataPath | CollectionNodeAddress): RuntimeActionResult {
    return this.interact('blur', target);
  }

  setValidationVisibility(
    visibility: ValidationVisibility,
  ): RuntimeActionResult {
    const disposed = this.disposedResult('setValidationVisibility');
    if (disposed) return disposed;
    if (visibility !== 'touched' && visibility !== 'all') {
      return actionFailure([
        runtimeDiagnostic(
          'INVALID_VALIDATION_VISIBILITY',
          describeActualValue(visibility),
          'Validation visibility must be touched or all.',
        ),
      ]);
    }
    if (visibility === this.visibility) return actionSuccess(false, false);
    this.visibility = visibility;
    return this.commitInteraction(true);
  }

  dispose(): RuntimeActionResult {
    if (this.disposed) return actionSuccess(false, false);
    this.disposeFullState?.();
    this.disposed = true;
    this.snapshotListeners.clear();
    this.operationListeners.clear();
    this.wizardIntentionListeners.clear();
    this.forcedScopes.clear();
    this.wizardForcedKeys.clear();
    return actionSuccess(false, false);
  }

  protected addListener(
    listener: unknown,
    channel: 'snapshot' | 'operation' | 'wizard-intention',
  ): SubscribeResult {
    if (this.disposed)
      return Object.freeze({
        success: false,
        diagnostics: freezeDiagnostics([
          runtimeDiagnostic(
            'RUNTIME_DISPOSED',
            {
              action:
                channel === 'snapshot'
                  ? 'subscribe'
                  : channel === 'operation'
                    ? 'subscribeOperations'
                    : 'subscribeWizardIntentions',
            },
            'Runtime is disposed.',
          ),
        ]),
      });
    if (typeof listener !== 'function')
      return Object.freeze({
        success: false,
        diagnostics: freezeDiagnostics([
          runtimeDiagnostic(
            'INVALID_LISTENER',
            { channel, ...describeActualValue(listener) },
            'Listener must be callable.',
          ),
        ]),
      });
    const listeners =
      channel === 'snapshot'
        ? (this.snapshotListeners as Set<unknown>)
        : channel === 'operation'
          ? (this.operationListeners as Set<unknown>)
          : (this.wizardIntentionListeners as Set<unknown>);
    listeners.add(listener);
    let active = true;
    const unsubscribe = Object.freeze(() => {
      if (active) {
        active = false;
        listeners.delete(listener);
      }
    });
    return Object.freeze({ success: true, unsubscribe, diagnostics: EMPTY });
  }

  private requestCollectionLeaf(
    type: 'set-item-value' | 'remove-item-value',
    target: CollectionNodeAddress,
    nextValue?: unknown,
  ): RuntimeActionResult {
    const action =
      type === 'set-item-value'
        ? 'requestSetItemValue'
        : 'requestRemoveItemValue';
    const disposed = this.disposedResult(action);
    if (disposed) return disposed;
    const parsedTarget = parseRuntimeNodeAddress(target, action, 'target');
    if (parsedTarget.address === undefined)
      return actionFailure(parsedTarget.diagnostics);
    const copied = parsedTarget.address;
    const collection = this.collectionDefinition(copied.collectionPath);
    if (collection === undefined) {
      return actionFailure([
        invalidCollectionManaged(action, copied.collectionPath),
      ]);
    }
    const field = collection.item.fields.find(
      (candidate) =>
        canonicalDataPathKey(candidate.relativePath) ===
        canonicalDataPathKey(copied.relativePath),
    );
    if (field === undefined) {
      return actionFailure([
        invalidRuntimeTarget(
          action,
          'relativePath',
          'managed primitive leaf',
          hasTemplateObject(collection, copied.relativePath)
            ? 'non-leaf-target'
            : 'node-not-managed',
          copied.collectionPath,
        ),
      ]);
    }
    const item = this.getItemSnapshot(copied);
    if (item === undefined)
      return actionFailure([this.unaddressable(action, collection)]);
    const snapshot = this.getCollectionNodeSnapshot(copied);
    if (snapshot?.nodeKind !== 'field') {
      return actionFailure([
        invalidCollectionManaged(action, copied.collectionPath),
      ]);
    }
    if (
      snapshot.presence.kind === 'blocked' &&
      snapshot.presence.reason === 'incompatible-ancestor'
    ) {
      return actionFailure([
        incompatibleRuntimeAncestor(
          action,
          snapshot.path,
          snapshot.presence.at,
          this.value,
        ),
      ]);
    }
    const inactive = inactiveRuntimeField(action, snapshot);
    if (inactive) return actionFailure([inactive]);
    const captured =
      type === 'set-item-value' && field.kind === 'structured-value'
        ? captureStructured(field.shape, nextValue)
        : undefined;
    if (
      type === 'set-item-value' &&
      !captured &&
      !compatible(field, nextValue)
    ) {
      return actionFailure([
        runtimeDiagnostic(
          'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
          {
            operationType: type,
            reason: 'leaf-type',
            actualType: actualType(nextValue),
            field: field.name,
            fieldType: fieldType(field),
          },
          'Collection operation value is incompatible.',
          snapshot.path,
        ),
      ]);
    }
    if (
      type === 'remove-item-value' &&
      (snapshot.presence.kind === 'missing' ||
        snapshot.presence.kind === 'blocked')
    ) {
      return actionSuccess(false, false);
    }
    const present = snapshot.presence.kind === 'value';
    const actual = present ? snapshot.presence.value : undefined;
    if (type === 'set-item-value' && present && Object.is(actual, nextValue)) {
      return actionSuccess(false, false);
    }
    const operation = Object.freeze({
      type,
      metadata: Object.freeze({
        id: this.nextOperationId,
        formId: this.options.formId,
      }),
      target: copied,
      identityProperty: collection.identity.property,
      expected: present
        ? Object.freeze({ kind: 'value' as const, value: actual })
        : Object.freeze({ kind: 'missing' as const }),
      ...(type === 'set-item-value'
        ? { value: captured ? captured.value : nextValue }
        : {}),
      source: 'user' as const,
    }) as FormOperation;
    this.nextOperationId += 1;
    return actionSuccess(false, true, this.notifyOperations(operation));
  }

  protected collectionDefinition(
    path: readonly string[],
  ): Extract<FormNodeDefinition, { kind: 'array' }> | undefined {
    const node = this.nodeByKey.get(canonicalDataPathKey(path));
    return node?.kind === 'array' ? node : undefined;
  }

  protected unaddressable(
    action: string,
    collection: Extract<FormNodeDefinition, { kind: 'array' }>,
  ): Diagnostic {
    const snapshot = this.snapshotByKey.get(collection.key);
    const reason =
      snapshot?.nodeKind !== 'array'
        ? 'collection-not-managed'
        : snapshot.identityState.kind === 'invalid'
          ? 'invalid-identity'
          : snapshot.presence.kind === 'missing'
            ? 'collection-missing'
            : snapshot.presence.kind === 'incompatible'
              ? 'incompatible-array'
              : snapshot.presence.kind === 'blocked'
                ? snapshot.presence.reason === 'incompatible-ancestor'
                  ? 'incompatible-ancestor'
                  : 'collection-missing'
                : 'item-not-found';
    const blockingPath =
      snapshot?.nodeKind === 'array' &&
      snapshot.presence.kind === 'blocked' &&
      snapshot.presence.reason === 'incompatible-ancestor'
        ? snapshot.presence.at
        : undefined;
    return unaddressableDiagnostic(
      action,
      reason,
      collection.path,
      blockingPath,
    );
  }

  private interact(
    action: 'focus' | 'blur',
    target: DataPath | CollectionNodeAddress,
  ): RuntimeActionResult {
    const disposed = this.disposedResult(action);
    if (disposed) return disposed;
    if (!Array.isArray(target)) {
      const parsedTarget = parseRuntimeNodeAddress(target, action, 'target');
      if (parsedTarget.address === undefined)
        return actionFailure(parsedTarget.diagnostics);
      const copied = parsedTarget.address;
      const collection = this.collectionDefinition(copied.collectionPath);
      if (collection === undefined)
        return actionFailure([
          invalidCollectionManaged(action, copied.collectionPath),
        ]);
      const field = collection.item.fields.find(
        (candidate) =>
          canonicalDataPathKey(candidate.relativePath) ===
          canonicalDataPathKey(copied.relativePath),
      );
      if (field === undefined)
        return actionFailure([
          invalidRuntimeTarget(
            action,
            'relativePath',
            'managed primitive leaf',
            hasTemplateObject(collection, copied.relativePath)
              ? 'non-leaf-target'
              : 'node-not-managed',
            copied.collectionPath,
          ),
        ]);
      const snapshot = this.getCollectionNodeSnapshot(copied);
      if (snapshot?.nodeKind !== 'field') {
        return actionFailure([this.unaddressable(action, collection)]);
      }
      const inactive = inactiveRuntimeField(action, snapshot);
      if (inactive) return actionFailure([inactive]);
      return this.interactWithKey(action, snapshot.key, snapshot);
    }
    const path = target;
    const key = managedPathKey(path);
    const field = key === undefined ? undefined : this.fieldByKey.get(key);
    if (key === undefined || field === undefined)
      return actionFailure([
        runtimeDiagnostic(
          'UNKNOWN_RUNTIME_PATH',
          { path: copyPath(path) },
          'Runtime path is not managed.',
        ),
      ]);
    const inactiveAlternative = this.inactiveAlternativeDiagnostic(
      action,
      field.path,
      key,
    );
    if (inactiveAlternative !== undefined) {
      return actionFailure([inactiveAlternative]);
    }
    const snapshot = this.snapshotByKey.get(key) as
      FieldRuntimeSnapshot | undefined;
    if (
      snapshot?.presence.kind === 'blocked' &&
      snapshot.presence.reason === 'incompatible-ancestor'
    ) {
      return actionFailure([
        incompatibleRuntimeAncestor(
          action,
          field.path,
          snapshot.presence.at,
          this.value,
        ),
      ]);
    }
    if (snapshot !== undefined) {
      const inactive = inactiveRuntimeField(action, snapshot);
      if (inactive !== undefined) return actionFailure([inactive]);
    }
    return this.interactWithKey(action, key, snapshot);
  }

  protected inactiveAlternativeDiagnostic(
    action: 'requestSetValue' | 'requestRemoveValue' | 'focus' | 'blur',
    targetPath: DataPath,
    targetKey: string,
  ): Diagnostic | undefined {
    const ownership = this.alternativeOwners.get(targetKey);
    if (ownership === undefined) return undefined;
    const activeAlternativeIndex = selectedAlternativeIndex(
      this.value,
      ownership.owner,
    );
    if (activeAlternativeIndex === ownership.alternativeIndex) return undefined;
    return inactiveObjectAlternativeDiagnostic(
      action,
      targetPath,
      ownership,
      activeAlternativeIndex,
    );
  }

  protected interactWithKey(
    action: 'focus' | 'blur',
    key: string,
    snapshot: FieldRuntimeSnapshot | undefined,
  ): RuntimeActionResult {
    if (
      snapshot?.presence.kind === 'blocked' &&
      snapshot.presence.reason === 'incompatible-ancestor'
    ) {
      return actionFailure([
        incompatibleRuntimeAncestor(
          action,
          snapshot.path,
          snapshot.presence.at,
          this.value,
        ),
      ]);
    }
    let changed = false;
    if (action === 'focus') {
      if (this.focused !== key) {
        this.focused = key;
        changed = true;
      }
    } else if (this.focused === key) {
      this.focused = undefined;
      changed = true;
      this.touched.add(key);
    }
    return this.commitInteraction(changed);
  }

  protected commitInteraction(
    changed: boolean,
    diagnostics: readonly Diagnostic[] = EMPTY,
  ): RuntimeActionResult {
    if (!changed) return actionSuccess(false, false, diagnostics);
    this.snapshot = this.buildSnapshot(this.snapshot);
    return actionSuccess(true, false, [
      ...diagnostics,
      ...this.notifySnapshots(),
    ]);
  }

  protected buildSnapshot(
    previous?: FormRuntimeSnapshot<TData>,
  ): FormRuntimeSnapshot<TData> {
    const inputs: ItemInputsBySnapshot = new WeakMap();
    let built = buildNestedSnapshots({
      reuse: { previous: this.itemInputs, next: inputs },
      definitions: this.options.definition.nodes,
      value: this.value,
      baseline: this.baseline,
      issues: this.issues,
      touched: this.touched,
      focused: this.focused,
      conditionState: this.conditionState,
      forcedScopes: this.forcedScopes,
      wizardForcedKeys: this.wizardForcedKeys,
      visibility: this.visibility,
      previousByKey: this.unprojectedByKey,
      nodeByKey: this.nodeByKey,
      alternativeOwners: this.alternativeOwners,
    });
    // Rules must always start from factual snapshots. A prior projection can
    // contain a disabled field whose document condition has just become true.
    const previousInputs = this.unprojectedByKey;
    this.unprojectedByKey = built.byKey;
    const rules = this.options.definition.editorRules;
    if (rules?.length) {
      built = { ...built, byKey: new Map() };
      const projection = projectRules(
        rules,
        this.value,
        built.byKey,
        built.byPath,
        previousInputs,
        this.snapshotByKey,
      );
      const nodes = Object.freeze(
        built.nodes.map((n) => projection.visit(n) as NodeRuntimeSnapshot),
      );
      projection.finish();
      built = {
        ...built,
        nodes,
        fields: Object.freeze(
          built.fields.map(
            (f) => built.byKey.get(f.key) as FieldRuntimeSnapshot,
          ),
        ),
      };
    }
    this.itemInputs = inputs;
    this.snapshotByKey = built.byKey;
    this.snapshotByPath = built.byPath;
    const wizardSnapshot = this.buildWizardSnapshot?.(previous?.wizard);
    const next = Object.freeze({
      value: this.value,
      locale: this.locale,
      valid: this.rootValidationValid(
        built.globalIssues.length === 0 &&
          built.nodes.every((node) => node.valid),
      ),
      dirty: built.nodes.some((node) => node.dirty),
      validationVisibility: this.visibility,
      nodes: built.nodes,
      fields: built.fields,
      globalIssues: built.globalIssues,
      ...(this.asyncValidation === undefined
        ? {}
        : { asyncValidation: this.asyncValidation }),
      ...(wizardSnapshot === undefined ? {} : { wizard: wizardSnapshot }),
    });
    return previous !== undefined && sameFormSnapshot(previous, next)
      ? previous
      : next;
  }

  private rootValidationValid(treeValid = true): boolean {
    const synchronousValid = this.validationValid && treeValid;
    if (this.asyncValidation === undefined) return synchronousValid;
    return (
      this.asyncValidation.status === 'settled' &&
      this.asyncValidation.valid &&
      synchronousValid
    );
  }

  protected notifySnapshots(): readonly Diagnostic[] {
    return notify([...this.snapshotListeners], this.snapshot, 'snapshot');
  }
  protected notifyOperations(operation: FormOperation): readonly Diagnostic[] {
    return notify([...this.operationListeners], operation, 'operation');
  }
  protected disposedResult(action: string): RuntimeActionResult | undefined {
    return this.disposed
      ? actionFailure([
          runtimeDiagnostic(
            'RUNTIME_DISPOSED',
            { action },
            'Runtime is disposed.',
          ),
        ])
      : undefined;
  }
}

class ProjectedRuntime<
  TData extends object,
> extends SelectionRuntimeBase<TData> {
  constructor(
    options: ControlledFormRuntimeOptions<TData>,
    conditions: ReadonlyMap<string, DetachedRuntimeFieldConditions>,
    validation: ValidValidation,
  ) {
    super(options, conditions, validation);
    this.snapshot = this.buildSnapshot();
  }
}

export type SelectionRuntime<TData extends object> = Pick<
  FormRuntime<TData>,
  | 'getSnapshot'
  | 'getItemSnapshot'
  | 'getCollectionNodeSnapshot'
  | 'subscribe'
  | 'subscribeOperations'
  | 'requestSetItemValue'
  | 'requestRemoveItemValue'
  | 'focus'
  | 'blur'
  | 'setValidationVisibility'
  | 'dispose'
> & {
  updateExternalState(
    update: SelectionExternalStateUpdate<TData>,
  ): RuntimeActionResult;
};

export type SelectionExternalStateUpdate<TData extends object> = Omit<
  ExternalStateUpdate<TData>,
  'wizardSelection'
> & {
  readonly wizardSelection?: never;
};

export type SelectionRuntimeOptions<TData extends object> = Omit<
  ControlledFormRuntimeOptions<TData>,
  'asyncValidator' | 'wizardState'
> & {
  readonly asyncValidator?: never;
  readonly wizardState?: never;
};

export type CreateSelectionRuntimeResult<TData extends object> =
  | InvalidResult
  | {
      readonly success: true;
      readonly runtime: SelectionRuntime<TData>;
      readonly diagnostics: readonly Diagnostic[];
    };

export function createSelectionRuntime<TData extends object>(
  options: SelectionRuntimeOptions<TData>,
): CreateSelectionRuntimeResult<TData> {
  if (isRecord(options)) {
    for (const key of ['asyncValidator', 'wizardState'] as const) {
      const member = read(options, key);
      if (
        member.kind === 'accessor' ||
        (member.kind === 'value' && member.value !== undefined)
      )
        return failedCreation([
          invalidOption(
            key,
            'absent for selected item',
            member.kind === 'value' ? member.value : undefined,
            member.kind === 'accessor' ? 'accessor-member' : 'invalid-value',
          ),
        ]);
    }
  }
  return constructRuntime(options, ProjectedRuntime<TData>);
}

function collectionStateDiagnostics(
  value: object,
  baselineValue: object,
  definitions: readonly FormNodeDefinition[],
): readonly Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  for (const root of [value, baselineValue]) {
    for (const entry of inspectDefinedCollections(root, definitions)) {
      if (
        entry.inspection.success &&
        entry.inspection.presence.kind === 'array'
      ) {
        diagnostics.push(
          ...collectionIdentityDiagnostics(
            entry.definition,
            entry.inspection.identity,
          ),
        );
      }
    }
  }
  return freezeDiagnostics(diagnostics);
}

interface ValidOptions<TData extends object> {
  readonly initialStep: number;
  readonly success: true;
  readonly options: ControlledFormRuntimeOptions<TData>;
  readonly conditions: ReadonlyMap<string, DetachedRuntimeFieldConditions>;
}
export interface InvalidResult {
  readonly success: false;
  readonly diagnostics: readonly Diagnostic[];
}
export interface ValidValidation {
  readonly success: true;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly diagnostics: readonly Diagnostic[];
}

function validateOptions<TData extends object>(
  value: unknown,
  full?: FullOptionChecks,
): ValidOptions<TData> | InvalidResult {
  if (!isRecord(value))
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidOption('options', 'non-null object', value),
      ]),
    };
  const required = [
    'formId',
    'definition',
    'schema',
    'value',
    'baselineValue',
    'locale',
    'validator',
  ];
  for (const key of required) {
    const entry = read(value, key);
    if (entry.kind !== 'value')
      return {
        success: false,
        diagnostics: freezeDiagnostics([
          invalidOption(
            key,
            'own data property',
            undefined,
            entry.kind === 'accessor' ? 'accessor-member' : 'missing-member',
          ),
        ]),
      };
  }
  let options = value as unknown as ControlledFormRuntimeOptions<TData>;
  if (typeof options.formId !== 'string' || options.formId.length === 0)
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidOption('formId', 'non-empty string', options.formId),
      ]),
    };
  let view: FormDefinition;
  try {
    const capturedView = createDefinitionView(options.definition);
    view = capturedView.definition;
  } catch {
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidDefinitionOption(undefined, { reason: 'inspection-failed' }),
      ]),
    };
  }
  const defect = inspectCollectionDefinition(view)[0];
  if (defect)
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidDefinitionOption(options.definition, defect),
      ]),
    };
  try {
    const captured = executionDefinition(view);
    const ruleDescriptor = Object.getOwnPropertyDescriptor(
      captured,
      'editorRules',
    );
    if (
      ruleDescriptor &&
      (!('value' in ruleDescriptor) ||
        !captured.editorRules ||
        !knownRules(captured.nodes, captured.editorRules))
    )
      throw Error('Invalid editor rules.');
    const safeOptions = {} as ControlledFormRuntimeOptions<TData>;
    for (const key of [
      'formId',
      'schema',
      'value',
      'baselineValue',
      'locale',
      'validator',
      'asyncValidator',
      'validationVisibility',
      'wizardState',
    ]) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (descriptor !== undefined)
        Object.defineProperty(safeOptions, key, descriptor);
    }
    Object.defineProperty(safeOptions, 'definition', {
      value: captured,
      enumerable: true,
    });
    options = safeOptions;
  } catch (error) {
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidDefinitionOption(undefined, {
          reason: 'inspection-failed',
          ...(error instanceof DefinitionCaptureError &&
          error.presentationIndexPath !== undefined
            ? { presentationIndexPath: error.presentationIndexPath }
            : {}),
        }),
      ]),
    };
  }
  const initialStep = full?.initialStep(options.definition, value) ?? 0;
  if (typeof initialStep !== 'number') return initialStep;
  const conditions = detachRuntimeFieldConditions(
    copyOwnArray(options.definition.fields),
  );
  const valueDiagnostic = validateManagedExternalData(
    options.value,
    options.definition.nodes,
    'value',
    'creation',
  );
  if (valueDiagnostic !== undefined)
    return {
      success: false,
      diagnostics: freezeDiagnostics([valueDiagnostic]),
    };
  const baselineDiagnostic = validateManagedExternalData(
    options.baselineValue,
    options.definition.nodes,
    'baselineValue',
    'creation',
  );
  if (baselineDiagnostic !== undefined)
    return {
      success: false,
      diagnostics: freezeDiagnostics([baselineDiagnostic]),
    };
  if (typeof options.locale !== 'string' || options.locale.length === 0)
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidOption('locale', 'non-empty string', options.locale),
      ]),
    };
  if (
    !isRecord(options.validator) ||
    typeof read(options.validator, 'validate').value !== 'function'
  )
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidOption(
          'validator',
          'object with callable validate',
          options.validator,
        ),
      ]),
    };
  const visibility = read(value, 'validationVisibility');
  if (visibility.kind === 'accessor')
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidOption(
          'validationVisibility',
          'touched or all',
          undefined,
          'accessor-member',
        ),
      ]),
    };
  if (
    visibility.kind === 'value' &&
    visibility.value !== 'touched' &&
    visibility.value !== 'all'
  )
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidOption(
          'validationVisibility',
          'touched or all',
          visibility.value,
        ),
      ]),
    };
  const invalidAsync = full?.validateAsync(value);
  if (invalidAsync) return invalidAsync;
  return { success: true, options, conditions, initialStep };
}

function runValidator(
  validator: ControlledFormRuntimeOptions<object>['validator'],
  schema: unknown,
  value: unknown,
  phase: 'creation' | 'update',
  definitions: readonly FormNodeDefinition[],
): ValidValidation | InvalidResult {
  let raw: unknown;
  try {
    raw = validator.validate(schema, value);
  } catch {
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        runtimeDiagnostic(
          'VALIDATOR_EXCEPTION',
          { phase },
          'Validator threw an exception.',
        ),
      ]),
    };
  }
  if (!isRecord(raw)) return invalidValidation('result-not-object');
  const validEntry = read(raw, 'valid');
  if (validEntry.kind !== 'value' || typeof validEntry.value !== 'boolean')
    return invalidValidation('invalid-valid');
  const issuesEntry = read(raw, 'issues');
  if (issuesEntry.kind !== 'value' || !Array.isArray(issuesEntry.value))
    return invalidValidation('issues-not-array');
  const rawIssues: readonly unknown[] = issuesEntry.value;
  const issues: ValidationIssue[] = [];
  const diagnostics: Diagnostic[] = [];
  const nodes = buildDefinitionIndexes(definitions).nodes;
  const issueLength = readOwnArrayLength(rawIssues) ?? 0;
  for (let index = 0; index < issueLength; index += 1) {
    const entry = readOwnDataMember(rawIssues, String(index));
    const issue: unknown = entry.kind === 'value' ? entry.value : undefined;
    const normalized = normalizeIssue(issue, index);
    if (!normalized.success) return normalized;
    issues.push(normalized.issue);
    const path = normalized.issue.path;
    if (path.length !== 0 && assignedIssueKey(path, nodes) === undefined)
      diagnostics.push(
        runtimeDiagnostic(
          'UNKNOWN_VALIDATION_ISSUE_PATH',
          { issueIndex: index, path: copyPath(path) },
          'Validation issue path is not managed.',
          undefined,
          'warning',
        ),
      );
  }
  return {
    success: true,
    valid: validEntry.value,
    issues: Object.freeze(issues),
    diagnostics: freezeDiagnostics(diagnostics),
  };
}

// Compare only detached metadata. Nested synchronous parameter values are
// opaque, so never traverse or serialize them. Match by path and issue order
// to tolerate new errors on other fields without losing sibling identity.
function reconcileIssues(
  previous: readonly ValidationIssue[],
  next: readonly ValidationIssue[],
) {
  if (!previous.length || !next.length) return next;
  const byPath = new Map<string, ValidationIssue[]>();
  for (let i = previous.length - 1; i >= 0; i--) {
    const issue = previous[i]!;
    const key = canonicalDataPathKey(issue.path);
    const group = byPath.get(key);
    if (group) group.push(issue);
    else byPath.set(key, [issue]);
  }
  return Object.freeze(
    next.map((issue) => {
      const old = byPath.get(canonicalDataPathKey(issue.path))?.pop();
      if (
        !old ||
        issue.code !== old.code ||
        issue.keyword !== old.keyword ||
        issue.fallbackMessage !== old.fallbackMessage ||
        !issue.path.every((part, i) => Object.is(part, old.path[i]))
      )
        return issue;
      const keys = Object.keys(issue.parameters);
      return sameArray(keys, Object.keys(old.parameters)) &&
        keys.every((k) => Object.is(issue.parameters[k], old.parameters[k]))
        ? old
        : issue;
    }),
  );
}

export function normalizeIssue(
  value: unknown,
  issueIndex: number,
): { readonly success: true; readonly issue: ValidationIssue } | InvalidResult {
  if (!isRecord(value))
    return invalidValidation('issue-not-object', issueIndex);
  const code = read(value, 'code');
  const pathEntry = read(value, 'path');
  const keyword = read(value, 'keyword');
  const parametersEntry = read(value, 'parameters');
  const fallback = read(value, 'fallbackMessage');
  if (
    code.kind !== 'value' ||
    typeof code.value !== 'string' ||
    code.value.length === 0
  )
    return invalidValidation('invalid-code', issueIndex);
  const path =
    pathEntry.kind === 'value' ? safePath(pathEntry.value) : undefined;
  if (path === undefined) return invalidValidation('invalid-path', issueIndex);
  if (
    keyword.kind === 'accessor' ||
    (keyword.kind === 'value' && typeof keyword.value !== 'string')
  )
    return invalidValidation('invalid-keyword', issueIndex);
  if (parametersEntry.kind !== 'value' || !isRecord(parametersEntry.value))
    return invalidValidation('invalid-parameters', issueIndex);
  if (
    fallback.kind === 'accessor' ||
    (fallback.kind === 'value' && typeof fallback.value !== 'string')
  )
    return invalidValidation('invalid-fallback-message', issueIndex);
  const parameters = copyParameters(parametersEntry.value);
  if (parameters === undefined)
    return invalidValidation('invalid-parameters', issueIndex);
  const issue: ValidationIssue = Object.freeze({
    code: code.value,
    path,
    parameters,
    ...(keyword.kind === 'value' ? { keyword: keyword.value as string } : {}),
    ...(fallback.kind === 'value'
      ? { fallbackMessage: fallback.value as string }
      : {}),
  });
  return { success: true, issue };
}

interface DefinitionIndexes {
  readonly nodes: ReadonlyMap<string, FormNodeDefinition>;
  readonly fields: ReadonlyMap<string, FieldDefinition>;
  readonly descendantNodes: ReadonlyMap<string, ReadonlySet<string>>;
  readonly descendantFields: ReadonlyMap<string, ReadonlySet<string>>;
  readonly alternativeOwners: ReadonlyMap<string, ObjectAlternativeOwner>;
}

// Execution definitions are private captures. A manual definition is
// captured afresh for each runtime, so it cannot inherit another index.
const runtimeIndexes = new WeakMap<FormDefinition, DefinitionIndexes>();
function definitionIndexes(definition: FormDefinition): DefinitionIndexes {
  let indexes = runtimeIndexes.get(definition);
  if (!indexes) {
    indexes = buildDefinitionIndexes(definition.nodes);
    runtimeIndexes.set(definition, indexes);
  }
  return indexes;
}

function buildDefinitionIndexes(
  definitions: readonly FormNodeDefinition[],
): DefinitionIndexes {
  const nodes = new Map<string, FormNodeDefinition>();
  const fields = new Map<string, FieldDefinition>();
  const descendantNodes = new Map<string, ReadonlySet<string>>();
  const descendantFields = new Map<string, ReadonlySet<string>>();
  const alternativeOwners = new Map<string, ObjectAlternativeOwner>();
  type Frame =
    | { readonly phase: 'enter'; readonly node: FormNodeDefinition }
    | { readonly phase: 'exit'; readonly node: ObjectNodeDefinition };
  const stack: Frame[] = [];
  const rootNodes = copyOwnArray(definitions);
  for (let index = rootNodes.length - 1; index >= 0; index -= 1) {
    stack.push({
      phase: 'enter',
      node: rootNodes[index] as FormNodeDefinition,
    });
  }
  while (stack.length > 0) {
    const frame = stack.pop();
    if (frame === undefined) break;
    if (frame.phase === 'exit') {
      const nodeKeys = new Set<string>([frame.node.key]);
      const fieldKeys = new Set<string>();
      for (const child of copyOwnArray(frame.node.children)) {
        for (const key of descendantNodes.get(child.key) ?? EMPTY) {
          nodeKeys.add(key);
        }
        for (const key of descendantFields.get(child.key) ?? EMPTY) {
          fieldKeys.add(key);
        }
      }
      descendantNodes.set(frame.node.key, nodeKeys);
      descendantFields.set(frame.node.key, fieldKeys);
      continue;
    }
    nodes.set(frame.node.key, frame.node);
    if (frame.node.kind === 'array') {
      descendantNodes.set(frame.node.key, new Set([frame.node.key]));
      descendantFields.set(frame.node.key, new Set());
      continue;
    }
    if (
      frame.node.kind !== 'object' &&
      frame.node.kind !== 'discriminated-object'
    ) {
      fields.set(frame.node.key, frame.node);
      descendantNodes.set(frame.node.key, new Set([frame.node.key]));
      descendantFields.set(frame.node.key, new Set([frame.node.key]));
      continue;
    }
    stack.push({ phase: 'exit', node: frame.node });
    const children = copyOwnArray(frame.node.children);
    for (let index = children.length - 1; index >= 0; index -= 1) {
      stack.push({
        phase: 'enter',
        node: children[index] as FormNodeDefinition,
      });
    }
  }
  for (const node of nodes.values()) {
    if (node.kind !== 'discriminated-object') continue;
    const childByName = new Map(
      node.children.map((child) => [child.name, child] as const),
    );
    for (
      let alternativeIndex = 0;
      alternativeIndex < node.alternatives.length;
      alternativeIndex += 1
    ) {
      const alternative = node.alternatives[alternativeIndex];
      if (alternative === undefined) continue;
      for (const childName of alternative.children) {
        const child = childByName.get(childName);
        if (child === undefined) continue;
        for (const key of descendantNodes.get(child.key) ?? EMPTY) {
          alternativeOwners.set(key, { owner: node, alternativeIndex });
        }
      }
    }
  }
  return {
    nodes,
    fields,
    descendantNodes,
    descendantFields,
    alternativeOwners,
  };
}

export function managedPathKey(path: unknown): string | undefined {
  const copied = copyStringDataPath(path);
  return copied === undefined ? undefined : canonicalDataPathKey(copied);
}

function detachRuntimeFieldConditions(
  fields: readonly FieldDefinition[],
): ReadonlyMap<string, DetachedRuntimeFieldConditions> {
  const result = new Map<string, DetachedRuntimeFieldConditions>();
  const detach = (
    field: FieldDefinition,
    member: 'visibleWhen' | 'enabledWhen',
  ): DetachedRuntimeFieldCondition | undefined => {
    const condition = readOwnDataMember(field, member);
    if (condition.kind !== 'value' || !isOrdinaryObject(condition.value)) {
      return undefined;
    }
    const operator = readOwnEnumerableRuntimeConditionMember(
      condition.value,
      'operator',
    );
    const conditions = readOwnEnumerableRuntimeConditionMember(
      condition.value,
      'conditions',
    );
    if (
      operator.kind === 'value' &&
      (operator.value === 'all' || operator.value === 'any') &&
      conditions.kind === 'value' &&
      Array.isArray(conditions.value)
    ) {
      const detached: DetachedRuntimeFieldConditionPredicate[] = [];
      for (let index = 0; index < conditions.value.length; index += 1) {
        const entry = readOwnDataMember(conditions.value, String(index));
        if (entry.kind !== 'value' || !isOrdinaryObject(entry.value)) {
          return undefined;
        }
        const predicate = detachRuntimeFieldConditionPredicate(entry.value);
        if (predicate === undefined) return undefined;
        detached.push(predicate);
      }
      return Object.freeze({
        kind: 'group',
        operator: operator.value,
        conditions: Object.freeze(detached),
      });
    }
    return detachRuntimeFieldConditionPredicate(condition.value);
  };
  for (const field of fields) {
    const visibleWhen = detach(field, 'visibleWhen');
    const enabledWhen = detach(field, 'enabledWhen');
    if (visibleWhen === undefined && enabledWhen === undefined) continue;
    result.set(
      field.key,
      Object.freeze({
        ...(visibleWhen === undefined ? {} : { visibleWhen }),
        ...(enabledWhen === undefined ? {} : { enabledWhen }),
      }),
    );
  }
  return Object.freeze(result);
}

function detachRuntimeFieldConditionPredicate(
  condition: object,
): DetachedRuntimeFieldConditionPredicate | undefined {
  const sourcePath = readOwnEnumerableRuntimeConditionMember(
    condition,
    'sourcePath',
  );
  const equals = readOwnEnumerableRuntimeConditionMember(condition, 'equals');
  const copied =
    sourcePath.kind === 'value'
      ? copyStringDataPath(sourcePath.value)
      : undefined;
  if (
    copied === undefined ||
    equals.kind !== 'value' ||
    !isRuntimeConditionLiteral(equals.value)
  ) {
    return undefined;
  }
  return Object.freeze({
    kind: 'predicate',
    sourcePath: copied,
    equals: equals.value,
  });
}

function readOwnEnumerableRuntimeConditionMember(
  condition: object,
  member: 'sourcePath' | 'equals' | 'operator' | 'conditions',
): ReturnType<typeof readOwnDataMember> {
  const descriptor = Object.getOwnPropertyDescriptor(condition, member);
  if (descriptor === undefined || !descriptor.enumerable) {
    return { kind: 'missing' };
  }
  return 'value' in descriptor
    ? { kind: 'value', value: descriptor.value as unknown }
    : { kind: 'accessor' };
}

function isRuntimeConditionLiteral(
  value: unknown,
): value is string | number | boolean | null {
  return (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value))
  );
}

function evaluateRuntimeFieldConditions(
  conditions: ReadonlyMap<string, DetachedRuntimeFieldConditions>,
  value: object,
): ReadonlyMap<string, RuntimeFieldConditionState> {
  const result = new Map<string, RuntimeFieldConditionState>();
  const matches = (
    condition: DetachedRuntimeFieldConditionPredicate,
  ): boolean => {
    const presence = resolveFieldPresence(value, condition.sourcePath);
    return (
      presence.kind === 'value' && Object.is(presence.value, condition.equals)
    );
  };
  const evaluate = (condition: DetachedRuntimeFieldCondition): boolean => {
    if (condition.kind === 'predicate') return matches(condition);
    const memberResults = condition.conditions.map(matches);
    return condition.operator === 'all'
      ? memberResults.every(Boolean)
      : memberResults.some(Boolean);
  };
  for (const [key, condition] of conditions) {
    result.set(
      key,
      Object.freeze({
        visible:
          condition.visibleWhen === undefined
            ? true
            : evaluate(condition.visibleWhen),
        enabled:
          condition.enabledWhen === undefined
            ? true
            : evaluate(condition.enabledWhen),
      }),
    );
  }
  return Object.freeze(result);
}

function runtimeFieldIsActive(
  state: RuntimeFieldConditionState | undefined,
): boolean {
  return state === undefined || (state.visible && state.enabled);
}

export function inactiveRuntimeField(
  action:
    | 'requestSetValue'
    | 'requestRemoveValue'
    | 'requestSetItemValue'
    | 'requestRemoveItemValue'
    | 'focusChild'
    | 'blurChild'
    | 'focus'
    | 'blur',
  snapshot: FieldRuntimeSnapshot,
): Diagnostic | undefined {
  const reason = !snapshot.visible
    ? 'hidden'
    : !snapshot.enabled
      ? 'disabled'
      : undefined;
  return reason === undefined
    ? undefined
    : runtimeDiagnostic(
        'INACTIVE_RUNTIME_FIELD',
        { action, reason },
        'Runtime action is blocked by conditional field state.',
        snapshot.path,
      );
}

function positionalPathKey(path: unknown): string | undefined {
  const copied = safePath(path);
  return copied === undefined || copied.length === 0
    ? undefined
    : canonicalDataPathKey(copied);
}

function selectedAlternativeIndex(
  root: object,
  owner: DiscriminatedObjectFieldDefinition,
): number | undefined {
  let current = root;
  for (let index = 0; index < owner.path.length; index += 1) {
    const segment = owner.path[index];
    if (typeof segment !== 'string') return undefined;
    const entry = readOwnDataMember(current, segment);
    if (entry.kind !== 'value' || !isOrdinaryObject(entry.value)) {
      return undefined;
    }
    current = entry.value;
  }
  const discriminator = readOwnDataMember(current, owner.discriminator);
  if (
    discriminator.kind !== 'value' ||
    typeof discriminator.value !== 'string'
  ) {
    return undefined;
  }
  const index = owner.alternatives.findIndex(
    (alternative) => alternative.discriminatorValue === discriminator.value,
  );
  return index < 0 ? undefined : index;
}

function inactiveObjectAlternativeDiagnostic(
  action:
    | 'requestSetValue'
    | 'requestRemoveValue'
    | 'focus'
    | 'blur'
    | 'applyFormOperation',
  targetPath: DataPath,
  ownership: ObjectAlternativeOwner,
  activeAlternativeIndex: number | undefined,
): Diagnostic {
  return runtimeDiagnostic(
    'INACTIVE_OBJECT_ALTERNATIVE_TARGET',
    {
      action,
      ownerPath: Object.freeze([...ownership.owner.path]),
      discriminatorPath: Object.freeze([
        ...ownership.owner.path,
        ownership.owner.discriminator,
      ]),
      requiredAlternativeIndex: ownership.alternativeIndex,
      selection: activeAlternativeIndex === undefined ? 'none' : 'different',
      ...(activeAlternativeIndex === undefined
        ? {}
        : { activeAlternativeIndex }),
    },
    'Runtime target belongs to an inactive object alternative.',
    targetPath,
  );
}

function validateManagedExternalData(
  value: unknown,
  definitions: readonly FormNodeDefinition[],
  member: 'value' | 'baselineValue',
  phase: 'creation' | 'update',
): Diagnostic | undefined {
  if (!isOrdinaryObject(value)) {
    return runtimeDiagnostic(
      phase === 'creation'
        ? 'INVALID_RUNTIME_OPTIONS'
        : 'INVALID_EXTERNAL_STATE_UPDATE',
      {
        member,
        expected: 'ordinary data tree at managed paths',
        reason: 'invalid-value',
        ...describeActualValue(value),
      },
      phase === 'creation'
        ? `Runtime option "${member}" is invalid.`
        : `External state member "${member}" is invalid.`,
    );
  }
  const accessor = firstManagedDataAccessor(value, definitions);
  if (accessor !== undefined) {
    return runtimeDiagnostic(
      phase === 'creation'
        ? 'INVALID_RUNTIME_OPTIONS'
        : 'INVALID_EXTERNAL_STATE_UPDATE',
      {
        member,
        expected: 'ordinary data tree at managed paths',
        reason: 'invalid-value',
        actualType: 'object',
        propertyReason: 'accessor',
      },
      phase === 'creation'
        ? `Runtime option "${member}" is invalid.`
        : `External state member "${member}" is invalid.`,
      accessor,
    );
  }
  return undefined;
}

function invalidDefinitionOption(
  value: unknown,
  defect: NestedDefinitionDefect,
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_RUNTIME_OPTIONS',
    {
      member: 'definition',
      expected:
        defect.reason === 'invalid-primitive-array-field'
          ? 'valid FormDefinition with primitive-array fields'
          : defect.reason === 'invalid-string-enum-array-field'
            ? 'valid FormDefinition with string-enum-array fields'
            : 'valid collection FormDefinition',
      reason: 'invalid-value',
      ...(defect.reason === 'inspection-failed'
        ? {}
        : describeActualValue(value)),
      definitionReason: defect.reason,
      ...(defect.member === undefined
        ? {}
        : { definitionMember: defect.member }),
      ...(defect.expected === undefined
        ? {}
        : { definitionExpected: defect.expected }),
      ...(defect.actualType === undefined
        ? {}
        : { definitionActualType: defect.actualType }),
      ...(Object.hasOwn(defect, 'actualValue')
        ? { definitionActualValue: defect.actualValue }
        : {}),
      ...(defect.members === undefined
        ? {}
        : { definitionMembers: Object.freeze([...defect.members]) }),
      ...(defect.conditionMember === undefined
        ? {}
        : { definitionConditionMember: defect.conditionMember }),
      ...(defect.conditionReason === undefined
        ? {}
        : { definitionConditionReason: defect.conditionReason }),
      ...(defect.conditionGroupReason === undefined
        ? {}
        : { definitionConditionGroupReason: defect.conditionGroupReason }),
      ...(defect.conditionDetailMember === undefined
        ? {}
        : { definitionConditionDetailMember: defect.conditionDetailMember }),
      ...(defect.conditionExpected === undefined ||
      defect.reason === 'field-condition-literal-incompatible'
        ? {}
        : { definitionConditionExpected: defect.conditionExpected }),
      ...(defect.conditionActualType === undefined ||
      defect.reason === 'field-condition-literal-incompatible'
        ? {}
        : { definitionConditionActualType: defect.conditionActualType }),
      ...(defect.conditionActualLength === undefined
        ? {}
        : { definitionConditionActualLength: defect.conditionActualLength }),
      ...(defect.conditionActualOperator === undefined
        ? {}
        : {
            definitionConditionActualOperator: defect.conditionActualOperator,
          }),
      ...(defect.conditionIndex === undefined
        ? {}
        : { definitionConditionIndex: defect.conditionIndex }),
      ...(defect.conditionPathKey === undefined
        ? {}
        : { definitionConditionPathKey: defect.conditionPathKey }),
      ...(defect.conditionGroupIndex === undefined
        ? {}
        : { definitionConditionGroupIndex: defect.conditionGroupIndex }),
      ...(defect.conditionGroupKey === undefined
        ? {}
        : { definitionConditionGroupKey: defect.conditionGroupKey }),
      ...(defect.sourcePath === undefined
        ? {}
        : { definitionSourcePath: Object.freeze([...defect.sourcePath]) }),
      ...(defect.sourceReason === undefined
        ? {}
        : { definitionSourceReason: defect.sourceReason }),
      ...(defect.sourceKind === undefined
        ? {}
        : { definitionSourceKind: defect.sourceKind }),
      ...(defect.sourceNullable === undefined
        ? {}
        : { definitionSourceNullable: defect.sourceNullable }),
      ...(defect.conditionExpected === undefined ||
      defect.reason !== 'field-condition-literal-incompatible'
        ? {}
        : { definitionExpected: defect.conditionExpected }),
      ...(defect.conditionActualType === undefined ||
      defect.reason !== 'field-condition-literal-incompatible'
        ? {}
        : { definitionActualType: defect.conditionActualType }),
      ...(defect.conditionTargetCapability === undefined
        ? {}
        : {
            definitionTargetCapability: defect.conditionTargetCapability,
          }),
      ...(defect.conditionLocation === undefined
        ? {}
        : { definitionLocation: defect.conditionLocation }),
      ...(defect.nodeIndexPath === undefined
        ? {}
        : { nodeIndexPath: Object.freeze([...defect.nodeIndexPath]) }),
      ...(defect.alternativeIndex === undefined
        ? {}
        : { alternativeIndex: defect.alternativeIndex }),
      ...(defect.childIndex === undefined
        ? {}
        : { childIndex: defect.childIndex }),
      ...(defect.firstNodeIndexPath === undefined
        ? {}
        : {
            firstNodeIndexPath: Object.freeze([...defect.firstNodeIndexPath]),
          }),
      ...(defect.templateIndexPath === undefined
        ? {}
        : { templateIndexPath: Object.freeze([...defect.templateIndexPath]) }),
      ...(defect.firstTemplateIndexPath === undefined
        ? {}
        : {
            firstTemplateIndexPath: Object.freeze([
              ...defect.firstTemplateIndexPath,
            ]),
          }),
      ...(defect.childTemplateIndexPath === undefined
        ? {}
        : {
            childTemplateIndexPath: Object.freeze([
              ...defect.childTemplateIndexPath,
            ]),
          }),
      ...(defect.childRelativePath === undefined
        ? {}
        : { childRelativePath: Object.freeze([...defect.childRelativePath]) }),
      ...(defect.fieldIndex === undefined
        ? {}
        : { fieldIndex: defect.fieldIndex }),
      ...(defect.path === undefined
        ? {}
        : { path: Object.freeze([...defect.path]) }),
      ...(defect.relativePath === undefined
        ? {}
        : { relativePath: Object.freeze([...defect.relativePath]) }),
      ...(defect.presentationIndexPath === undefined
        ? {}
        : {
            presentationIndexPath: Object.freeze([
              ...defect.presentationIndexPath,
            ]),
          }),
      ...(defect.presentationOwnerKind === undefined
        ? {}
        : { presentationOwnerKind: defect.presentationOwnerKind }),
      ...(defect.presentationOwnerPath === undefined
        ? {}
        : {
            presentationOwnerPath: Object.freeze([
              ...defect.presentationOwnerPath,
            ]),
          }),
      ...(defect.presentationTemplatePath === undefined
        ? {}
        : {
            presentationTemplatePath: Object.freeze([
              ...defect.presentationTemplatePath,
            ]),
          }),
    },
    'Runtime option "definition" is invalid.',
  );
}

function resolveFieldPresence(root: object, path: DataPath): FieldPresence {
  let current: object = root;
  for (let index = 0; index < path.length; index += 1) {
    const name = path[index] as string;
    const entry = readOwnDataMember(current, name);
    if (index === path.length - 1) {
      return entry.kind === 'value'
        ? Object.freeze({ kind: 'value', value: entry.value })
        : Object.freeze({ kind: 'missing' });
    }
    const at = Object.freeze(path.slice(0, index + 1) as string[]);
    if (entry.kind === 'missing') {
      return Object.freeze({
        kind: 'blocked',
        reason: 'missing-ancestor',
        at,
      });
    }
    if (entry.kind !== 'value' || !isOrdinaryObject(entry.value)) {
      return Object.freeze({
        kind: 'blocked',
        reason: 'incompatible-ancestor',
        at,
      });
    }
    current = entry.value;
  }
  return Object.freeze({ kind: 'missing' });
}

export function incompatibleRuntimeAncestor(
  action: string,
  path: DataPath,
  blockingPath: DataPath,
  root: object,
): Diagnostic {
  let current: unknown = root;
  for (const name of blockingPath) {
    if (
      (typeof name === 'number' && !Array.isArray(current)) ||
      (typeof name === 'string' && !isOrdinaryObject(current))
    )
      break;
    const entry = readOwnDataMember(current as object, name);
    current = entry.kind === 'value' ? entry.value : undefined;
  }
  return runtimeDiagnostic(
    'INCOMPATIBLE_RUNTIME_ANCESTOR',
    {
      action,
      reason: 'incompatible-ancestor',
      blockingPath: Object.freeze([...blockingPath]),
      actualType: actualType(current),
    },
    'Runtime action is blocked by an incompatible ancestor.',
    path,
  );
}

export function invalidRuntimeTarget(
  action: string,
  member: string,
  expected: string,
  reason: string,
  path?: readonly string[],
  actual?: unknown,
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_COLLECTION_RUNTIME_TARGET',
    {
      action,
      member,
      expected,
      reason,
      ...(reason === 'invalid-value' ? { actualType: actualType(actual) } : {}),
    },
    'Collection runtime target is invalid.',
    path,
  );
}

export interface RuntimeItemAddressParse {
  readonly address?: CollectionItemAddress;
  readonly diagnostics: readonly Diagnostic[];
}

interface RuntimeNodeAddressParse {
  readonly address?: CollectionNodeAddress;
  readonly diagnostics: readonly Diagnostic[];
}

function parseRuntimeNodeAddress(
  value: unknown,
  action: string,
  exteriorMember: string,
): RuntimeNodeAddressParse {
  if (!isOrdinaryObject(value)) {
    return {
      diagnostics: Object.freeze([
        invalidRuntimeTarget(
          action,
          exteriorMember,
          'collection node address',
          'invalid-value',
          undefined,
          value,
        ),
      ]),
    };
  }
  const diagnostics: Diagnostic[] = [];
  const collectionPath = parseRuntimeStringPath(
    value,
    'collectionPath',
    'non-empty string-only path',
    action,
    diagnostics,
  );
  const itemId = parseRuntimeItemId(value, action, diagnostics, collectionPath);
  const relativePath = parseRuntimeStringPath(
    value,
    'relativePath',
    'non-empty string-only relative path',
    action,
    diagnostics,
    collectionPath,
  );
  if (
    collectionPath === undefined ||
    itemId === undefined ||
    relativePath === undefined
  ) {
    return { diagnostics: Object.freeze(diagnostics) };
  }
  return {
    address: Object.freeze({ collectionPath, itemId, relativePath }),
    diagnostics: Object.freeze(diagnostics),
  };
}

export function parseRuntimeStringPath(
  object: object,
  member: string,
  expected: string,
  action: string,
  diagnostics: Diagnostic[],
  dataPath?: readonly string[],
): readonly string[] | undefined {
  const entry = readOwnDataMember(object, member);
  if (entry.kind !== 'value') {
    diagnostics.push(
      invalidRuntimeTarget(
        action,
        member,
        expected,
        entry.kind === 'accessor' ? 'accessor-member' : 'missing-member',
        dataPath,
      ),
    );
    return undefined;
  }
  const length = Array.isArray(entry.value)
    ? readOwnDataMember(entry.value, 'length')
    : undefined;
  if (
    !Array.isArray(entry.value) ||
    length?.kind !== 'value' ||
    typeof length.value !== 'number' ||
    !Number.isSafeInteger(length.value) ||
    length.value <= 0
  ) {
    diagnostics.push(
      invalidRuntimeTarget(
        action,
        member,
        expected,
        'invalid-value',
        dataPath,
        entry.value,
      ),
    );
    return undefined;
  }
  const result: string[] = [];
  let valid = true;
  for (let index = 0; index < length.value; index += 1) {
    const segment = readOwnDataMember(entry.value, String(index));
    const indexedMember = `${member}[${index}]`;
    if (segment.kind !== 'value') {
      diagnostics.push(
        invalidRuntimeTarget(
          action,
          indexedMember,
          'string',
          segment.kind === 'accessor' ? 'accessor-member' : 'missing-member',
          dataPath,
        ),
      );
      valid = false;
    } else if (typeof segment.value !== 'string') {
      diagnostics.push(
        invalidRuntimeTarget(
          action,
          indexedMember,
          'string',
          'invalid-value',
          dataPath,
          segment.value,
        ),
      );
      valid = false;
    } else {
      result.push(segment.value);
    }
  }
  return valid ? Object.freeze(result) : undefined;
}

export function parseRuntimeItemId(
  object: object,
  action: string,
  diagnostics: Diagnostic[],
  dataPath?: readonly string[],
): string | undefined {
  const entry = readOwnDataMember(object, 'itemId');
  if (entry.kind !== 'value') {
    diagnostics.push(
      invalidRuntimeTarget(
        action,
        'itemId',
        'non-blank string',
        entry.kind === 'accessor' ? 'accessor-member' : 'missing-member',
        dataPath,
      ),
    );
    return undefined;
  }
  if (typeof entry.value !== 'string' || entry.value.trim().length === 0) {
    diagnostics.push(
      invalidRuntimeTarget(
        action,
        'itemId',
        'non-blank string',
        'invalid-value',
        dataPath,
        entry.value,
      ),
    );
    return undefined;
  }
  return entry.value;
}

export function invalidCollectionManaged(
  action: string,
  path: readonly string[],
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_COLLECTION_RUNTIME_TARGET',
    {
      action,
      member: 'collectionPath',
      expected: 'managed primitive leaf',
      reason: 'node-not-managed',
    },
    'Collection runtime target is invalid.',
    path,
  );
}

function hasTemplateObject(
  collection: Extract<FormNodeDefinition, { kind: 'array' }>,
  relativePath: readonly string[],
): boolean {
  const key = canonicalDataPathKey(relativePath);
  const stack = copyOwnArray(collection.item.children).reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    if (node === undefined) break;
    if (
      node.kind === 'object' &&
      canonicalDataPathKey(node.relativePath) === key
    )
      return true;
    if (node.kind === 'object') {
      stack.push(...copyOwnArray(node.children).reverse());
    }
  }
  return false;
}

export function unaddressableDiagnostic(
  action: string,
  reason: string,
  path: DataPath,
  blockingPath?: DataPath,
): Diagnostic {
  return runtimeDiagnostic(
    'UNADDRESSABLE_COLLECTION',
    {
      action,
      reason,
      ...(blockingPath === undefined
        ? {}
        : { blockingPath: Object.freeze([...blockingPath]) }),
    },
    'Collection is not addressable.',
    path,
  );
}

type Entry =
  | { readonly kind: 'missing' | 'accessor'; readonly value?: undefined }
  | { readonly kind: 'value'; readonly value: unknown };
export function read(object: object, key: PropertyKey): Entry {
  const descriptor = Object.getOwnPropertyDescriptor(object, key);
  return descriptor === undefined
    ? { kind: 'missing' }
    : 'value' in descriptor
      ? { kind: 'value', value: descriptor.value }
      : { kind: 'accessor' };
}
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function hasExactOwnMembers(
  value: object,
  expected: readonly string[],
): boolean {
  let keys: readonly PropertyKey[];
  try {
    keys = Reflect.ownKeys(value);
  } catch {
    return false;
  }
  return (
    keys.length === expected.length &&
    expected.every((member) => keys.includes(member))
  );
}
export function copyPath(path: unknown): readonly unknown[] {
  if (!Array.isArray(path)) return EMPTY;
  const values: unknown[] = [];
  for (let index = 0; index < path.length; index += 1) {
    const entry = read(path, String(index));
    values.push(
      entry.kind === 'value' ? scalar(entry.value) : { type: entry.kind },
    );
  }
  return Object.freeze(values);
}
function safePath(value: unknown): readonly (string | number)[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const length = readOwnDataMember(value, 'length');
  if (
    length.kind !== 'value' ||
    typeof length.value !== 'number' ||
    !Number.isSafeInteger(length.value) ||
    length.value < 0
  )
    return undefined;
  const path: (string | number)[] = [];
  for (let index = 0; index < length.value; index += 1) {
    const entry = read(value, String(index));
    if (
      entry.kind !== 'value' ||
      (typeof entry.value !== 'string' && typeof entry.value !== 'number')
    )
      return undefined;
    path.push(entry.value);
  }
  return Object.freeze(path);
}
function copyParameters(
  value: Record<string, unknown>,
): Readonly<Record<string, unknown>> | undefined {
  const result: Record<string, unknown> = {};
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string') continue;
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (descriptor === undefined || !descriptor.enumerable) continue;
    if (!('value' in descriptor)) return undefined;
    Object.defineProperty(result, key, {
      value: descriptor.value as unknown,
      enumerable: true,
      writable: false,
      configurable: false,
    });
  }
  return Object.freeze(result);
}

function scalar(value: unknown): unknown {
  return value === null ||
    ['string', 'number', 'boolean'].includes(typeof value)
    ? value
    : { type: actualType(value) };
}
type BranchContext =
  | { readonly kind: 'object'; readonly value: object }
  | {
      readonly kind: 'blocked';
      readonly reason: 'missing-ancestor' | 'incompatible-ancestor';
      readonly at: readonly string[];
    };

interface SnapshotBuildInput<TData extends object> {
  readonly reuse: {
    previous: ItemInputsBySnapshot;
    next: ItemInputsBySnapshot;
  };
  readonly definitions: readonly FormNodeDefinition[];
  readonly value: Readonly<TData>;
  readonly baseline: Readonly<TData>;
  readonly issues: readonly ValidationIssue[];
  readonly touched: ReadonlySet<string>;
  readonly focused: string | undefined;
  readonly conditionState: ReadonlyMap<string, RuntimeFieldConditionState>;
  readonly forcedScopes: ReadonlyMap<string, ReadonlySet<string>>;
  readonly wizardForcedKeys: ReadonlySet<string>;
  readonly visibility: ValidationVisibility;
  readonly previousByKey: ReadonlyMap<string, RuntimeTreeSnapshot>;
  readonly nodeByKey: ReadonlyMap<string, FormNodeDefinition>;
  readonly alternativeOwners: ReadonlyMap<string, ObjectAlternativeOwner>;
}

interface SnapshotBuildResult {
  readonly nodes: readonly NodeRuntimeSnapshot[];
  readonly fields: readonly FieldRuntimeSnapshot[];
  readonly globalIssues: readonly ValidationIssue[];
  readonly byKey: Map<string, RuntimeTreeSnapshot>;
  readonly byPath: Map<string, RuntimeTreeSnapshot>;
}

function buildNestedSnapshots<TData extends object>(
  input: SnapshotBuildInput<TData>,
): SnapshotBuildResult {
  const assigned = assignIssues(
    input.issues,
    input.nodeByKey,
    input.alternativeOwners,
    input.value,
  );
  const { previousByKey } = input;
  const nodes = new Array<NodeRuntimeSnapshot>(
    readOwnArrayLength(input.definitions) ?? 0,
  );
  const fields: FieldRuntimeSnapshot[] = [];
  const byKey = new Map<string, RuntimeTreeSnapshot>();
  const byPath = new Map<string, RuntimeTreeSnapshot>();
  type Frame =
    | {
        readonly phase: 'enter';
        readonly definition: FormNodeDefinition;
        readonly current: BranchContext;
        readonly baseline: BranchContext;
        readonly output: NodeRuntimeSnapshot[];
        readonly index: number;
      }
    | {
        readonly phase: 'exit';
        readonly definition: ObjectNodeDefinition;
        readonly currentPresence: ObjectPresence;
        readonly baselinePresence: ObjectPresence;
        readonly selection?: ObjectAlternativeSelection;
        readonly children: NodeRuntimeSnapshot[];
        readonly output: NodeRuntimeSnapshot[];
        readonly index: number;
      };
  const stack: Frame[] = [];
  const currentRoot: BranchContext = { kind: 'object', value: input.value };
  const baselineRoot: BranchContext = {
    kind: 'object',
    value: input.baseline,
  };
  const rootNodes = copyOwnArray(input.definitions);
  for (let index = rootNodes.length - 1; index >= 0; index -= 1) {
    stack.push({
      phase: 'enter',
      definition: rootNodes[index] as FormNodeDefinition,
      current: currentRoot,
      baseline: baselineRoot,
      output: nodes,
      index,
    });
  }

  while (stack.length > 0) {
    const frame = stack.pop();
    if (frame === undefined) break;
    if (frame.phase === 'exit') {
      const ownIssues = assigned.byKey.get(frame.definition.key) ?? EMPTY;
      const touched = frame.children.some((child) => child.touched);
      const focused = frame.children.some((child) => child.focused);
      const forced = isForced(
        frame.definition.key,
        input.forcedScopes,
        input.wizardForcedKeys,
      );
      const base = {
        key: frame.definition.key,
        path: copyOwnArray(frame.definition.path),
        presence: frame.currentPresence,
        dirty: objectDirty(
          frame.currentPresence,
          frame.baselinePresence,
          frame.children,
        ),
        touched,
        focused,
        valid:
          ownIssues.length === 0 &&
          frame.children.every((child) => child.valid),
        issues: ownIssues,
        showIssues:
          ownIssues.length > 0 &&
          (input.visibility === 'all' || touched || forced),
        children: frame.children,
      };
      const previous = previousByKey.get(frame.definition.key);
      const snapshot =
        frame.definition.kind === 'discriminated-object'
          ? (() => {
              const candidate = freezeDiscriminatedObjectSnapshot({
                nodeKind: 'discriminated-object',
                ...base,
                selection:
                  frame.selection ?? Object.freeze({ kind: 'none' as const }),
              });
              return previous?.nodeKind === 'discriminated-object' &&
                sameDiscriminatedObject(previous, candidate)
                ? previous
                : candidate;
            })()
          : (() => {
              const candidate = freezeObjectSnapshot({
                nodeKind: 'object',
                ...base,
              });
              return previous?.nodeKind === 'object' &&
                sameObject(previous, candidate)
                ? previous
                : candidate;
            })();
      frame.output[frame.index] = snapshot;
      byKey.set(snapshot.key, snapshot);
      byPath.set(canonicalDataPathKey(snapshot.path), snapshot);
      continue;
    }

    const current = inspectNodeState(frame.current, frame.definition);
    const baseline = inspectNodeState(frame.baseline, frame.definition);
    if (frame.definition.kind === 'array') {
      const collectionIssues =
        assigned.byKey.get(frame.definition.key) ?? EMPTY;
      const currentCollection = inspectCollectionValue(
        input.value,
        frame.definition.path as readonly string[],
        frame.definition.identity.property,
      );
      const baselineCollection = inspectCollectionValue(
        input.baseline,
        frame.definition.path as readonly string[],
        frame.definition.identity.property,
      );
      const previous = previousByKey.get(frame.definition.key);
      const snapshot = buildCollectionSnapshotShell(
        frame.definition,
        currentCollection,
        baselineCollection,
        collectionIssues,
        previous?.nodeKind === 'array' ? previous : undefined,
        input.touched,
        input.focused,
        input.visibility === 'all',
        collectForcedKeys(input.forcedScopes, input.wizardForcedKeys),
        input.reuse,
      );
      if (snapshot !== undefined) {
        frame.output[frame.index] = snapshot;
        indexRuntimeTree(snapshot, byKey, byPath);
        for (const item of snapshot.items) fields.push(...item.fields);
      }
      continue;
    }
    if (
      frame.definition.kind === 'object' ||
      frame.definition.kind === 'discriminated-object'
    ) {
      const selection =
        frame.definition.kind === 'discriminated-object'
          ? inspectObjectAlternativeSelection(
              current.children,
              frame.definition,
            )
          : undefined;
      const activeChildren =
        frame.definition.kind === 'discriminated-object'
          ? filterActiveObjectChildren(
              frame.definition,
              selection?.alternativeIndex,
            )
          : copyOwnArray(frame.definition.children);
      const children = new Array<NodeRuntimeSnapshot>(activeChildren.length);
      stack.push({
        phase: 'exit',
        definition: frame.definition,
        currentPresence: current.presence as ObjectPresence,
        baselinePresence: baseline.presence as ObjectPresence,
        ...(selection === undefined ? {} : { selection: selection.selection }),
        children,
        output: frame.output,
        index: frame.index,
      });
      for (let index = activeChildren.length - 1; index >= 0; index -= 1) {
        stack.push({
          phase: 'enter',
          definition: activeChildren[index] as FormNodeDefinition,
          current: current.children,
          baseline: baseline.children,
          output: children,
          index,
        });
      }
      continue;
    }

    const ownIssues = assigned.byKey.get(frame.definition.key) ?? EMPTY;
    const touched = input.touched.has(frame.definition.key);
    const focused = input.focused === frame.definition.key;
    const forced = isForced(
      frame.definition.key,
      input.forcedScopes,
      input.wizardForcedKeys,
    );
    const condition = input.conditionState.get(frame.definition.key) ?? {
      visible: true,
      enabled: true,
    };
    const candidate = freezeField({
      nodeKind: 'field',
      key: frame.definition.key,
      path: copyOwnArray(frame.definition.path),
      presence: current.presence as FieldPresence,
      dirty: fieldDirty(
        frame.definition,
        current.presence as FieldPresence,
        baseline.presence as FieldPresence,
      ),
      touched,
      focused,
      visible: condition.visible,
      enabled: condition.enabled,
      valid: ownIssues.length === 0,
      issues: ownIssues,
      showIssues:
        ownIssues.length > 0 &&
        (input.visibility === 'all' || touched || forced),
    });
    const previous = previousByKey.get(frame.definition.key);
    const snapshot =
      previous?.nodeKind === 'field' && sameField(previous, candidate)
        ? previous
        : candidate;
    frame.output[frame.index] = snapshot;
    fields.push(snapshot);
    byKey.set(snapshot.key, snapshot);
    byPath.set(canonicalDataPathKey(snapshot.path), snapshot);
  }

  return {
    nodes: Object.freeze(nodes),
    fields: Object.freeze(fields),
    globalIssues: assigned.global,
    byKey,
    byPath,
  };
}

function inspectNodeState(
  parent: BranchContext,
  definition: FormNodeDefinition,
): {
  readonly presence: ObjectPresence | FieldPresence;
  readonly children: BranchContext;
} {
  if (parent.kind === 'blocked') {
    const presence = Object.freeze({
      kind: 'blocked' as const,
      reason: parent.reason,
      at: Object.freeze([...parent.at]),
    });
    return { presence, children: parent };
  }
  const member = readOwnDataMember(parent.value, definition.name);
  if (
    definition.kind !== 'object' &&
    definition.kind !== 'discriminated-object'
  ) {
    const presence: FieldPresence =
      member.kind === 'value'
        ? Object.freeze({ kind: 'value', value: member.value })
        : Object.freeze({ kind: 'missing' });
    return { presence, children: parent };
  }
  const path = definition.path as readonly string[];
  if (member.kind === 'missing') {
    return {
      presence: Object.freeze({ kind: 'missing' }),
      children: {
        kind: 'blocked',
        reason: 'missing-ancestor',
        at: path,
      },
    };
  }
  if (member.kind === 'value' && isOrdinaryObject(member.value)) {
    return {
      presence: Object.freeze({ kind: 'object' }),
      children: { kind: 'object', value: member.value },
    };
  }
  const incompatible = member.kind === 'value' ? member.value : undefined;
  return {
    presence: Object.freeze({ kind: 'incompatible', value: incompatible }),
    children: {
      kind: 'blocked',
      reason: 'incompatible-ancestor',
      at: path,
    },
  };
}

function inspectObjectAlternativeSelection(
  context: BranchContext,
  definition: DiscriminatedObjectFieldDefinition,
): {
  readonly selection: ObjectAlternativeSelection;
  readonly alternativeIndex?: number;
} {
  if (context.kind !== 'object') {
    return { selection: Object.freeze({ kind: 'none' }) };
  }
  const discriminator = readOwnDataMember(
    context.value,
    definition.discriminator,
  );
  if (
    discriminator.kind !== 'value' ||
    typeof discriminator.value !== 'string'
  ) {
    return { selection: Object.freeze({ kind: 'none' }) };
  }
  const alternativeIndex = definition.alternatives.findIndex(
    (alternative) => alternative.discriminatorValue === discriminator.value,
  );
  if (alternativeIndex < 0) {
    return { selection: Object.freeze({ kind: 'none' }) };
  }
  return {
    selection: Object.freeze({
      kind: 'active',
      discriminatorValue: discriminator.value,
    }),
    alternativeIndex,
  };
}

function filterActiveObjectChildren(
  definition: DiscriminatedObjectFieldDefinition,
  activeAlternativeIndex: number | undefined,
): readonly FormNodeDefinition[] {
  const ownedNames = new Set<string>();
  for (const alternative of definition.alternatives) {
    for (const name of alternative.children) ownedNames.add(name);
  }
  const activeNames =
    activeAlternativeIndex === undefined
      ? undefined
      : new Set(
          definition.alternatives[activeAlternativeIndex]?.children ?? EMPTY,
        );
  return definition.children.filter(
    (child) => !ownedNames.has(child.name) || activeNames?.has(child.name),
  );
}

function fieldDirty(
  definition: FieldDefinition,
  current: FieldPresence,
  baseline: FieldPresence,
): boolean {
  if (current.kind === 'blocked' || baseline.kind === 'blocked') return false;
  if (current.kind !== baseline.kind) return true;
  return (
    current.kind === 'value' &&
    baseline.kind === 'value' &&
    (definition.kind === 'primitive-array' &&
    inspectPrimitiveArray(current.value, definition.itemType).success &&
    inspectPrimitiveArray(baseline.value, definition.itemType).success
      ? !orderedPrimitiveArraysEqual(
          current.value,
          baseline.value,
          definition.itemType,
        )
      : definition.kind === 'string-enum-array' &&
          inspectDenseStringArray(current.value).success &&
          inspectDenseStringArray(baseline.value).success
        ? !orderedDenseStringArraysEqual(current.value, baseline.value)
        : !Object.is(current.value, baseline.value))
  );
}

function objectDirty(
  current: ObjectPresence,
  baseline: ObjectPresence,
  children: readonly NodeRuntimeSnapshot[],
): boolean {
  if (current.kind === 'blocked' || baseline.kind === 'blocked') return false;
  if (current.kind !== baseline.kind) return true;
  if (current.kind === 'incompatible' && baseline.kind === 'incompatible') {
    return !Object.is(current.value, baseline.value);
  }
  return current.kind === 'object' && children.some((child) => child.dirty);
}

function isForced(
  key: string,
  scopes: ReadonlyMap<string, ReadonlySet<string>>,
  wizardKeys: ReadonlySet<string>,
): boolean {
  return (
    wizardKeys.has(key) || [...scopes.values()].some((scope) => scope.has(key))
  );
}

function collectForcedKeys(
  scopes: ReadonlyMap<string, ReadonlySet<string>>,
  wizardKeys: ReadonlySet<string>,
): ReadonlySet<string> {
  const result = new Set<string>(wizardKeys);
  for (const keys of scopes.values()) {
    for (const key of keys) result.add(key);
  }
  return result;
}

function indexRuntimeTree(
  root: RuntimeTreeSnapshot,
  byKey: Map<string, RuntimeTreeSnapshot>,
  byPath: Map<string, RuntimeTreeSnapshot>,
): void {
  const stack: RuntimeTreeSnapshot[] = [root];
  while (stack.length > 0) {
    const node = stack.pop();
    if (node === undefined) break;
    byKey.set(node.key, node);
    const path =
      node.nodeKind === 'item' || node.nodeKind === 'child-item'
        ? node.dataPath
        : node.path;
    byPath.set(canonicalDataPathKey(path), node);
    if (node.nodeKind === 'array' || node.nodeKind === 'child-array') {
      for (let index = node.items.length - 1; index >= 0; index -= 1) {
        stack.push(node.items[index] as RuntimeTreeSnapshot);
      }
    } else if (
      node.nodeKind === 'object' ||
      node.nodeKind === 'discriminated-object' ||
      node.nodeKind === 'item' ||
      node.nodeKind === 'child-item'
    ) {
      for (let index = node.children.length - 1; index >= 0; index -= 1) {
        stack.push(node.children[index] as NodeRuntimeSnapshot);
      }
    }
  }
}

function assignIssues(
  issues: readonly ValidationIssue[],
  nodes: ReadonlyMap<string, FormNodeDefinition>,
  alternativeOwners: ReadonlyMap<string, ObjectAlternativeOwner>,
  value: object,
): {
  readonly byKey: ReadonlyMap<string, readonly ValidationIssue[]>;
  readonly global: readonly ValidationIssue[];
} {
  const mutable = new Map<string, ValidationIssue[]>();
  const global: ValidationIssue[] = [];
  for (const issue of issues) {
    const key = effectiveAssignedIssueKey(
      issue.path,
      nodes,
      alternativeOwners,
      value,
    );
    if (key === undefined) {
      global.push(issue);
    } else {
      const entries = mutable.get(key) ?? [];
      entries.push(issue);
      mutable.set(key, entries);
    }
  }
  const byKey = new Map<string, readonly ValidationIssue[]>();
  for (const [key, entries] of mutable) byKey.set(key, Object.freeze(entries));
  return { byKey, global: Object.freeze(global) };
}

export function effectiveAssignedIssueKey(
  path: DataPath,
  nodes: ReadonlyMap<string, FormNodeDefinition>,
  alternativeOwners: ReadonlyMap<string, ObjectAlternativeOwner>,
  value: object,
): string | undefined {
  const key = assignedIssueKey(path, nodes);
  if (key === undefined) return undefined;
  const ownership = alternativeOwners.get(key);
  return ownership === undefined ||
    selectedAlternativeIndex(value, ownership.owner) ===
      ownership.alternativeIndex
    ? key
    : ownership.owner.key;
}

export function assignedIssueKey(
  path: DataPath,
  nodes: ReadonlyMap<string, FormNodeDefinition>,
): string | undefined {
  if (path.length === 0) return undefined;
  const firstNumeric = path.findIndex((segment) => typeof segment === 'number');
  if (firstNumeric >= 0) {
    const collectionPath = path.slice(0, firstNumeric);
    const key = canonicalDataPathKey(collectionPath);
    const node = nodes.get(key);
    if (!node) {
      for (let length = collectionPath.length - 1; length > 0; length--) {
        const owner = canonicalDataPathKey(collectionPath.slice(0, length));
        if (nodes.get(owner)?.kind === 'structured-value') return owner;
      }
    }
    return node?.kind === 'structured-value' ||
      node?.kind === 'array' ||
      node?.kind === 'string-enum-array' ||
      node?.kind === 'primitive-array'
      ? key
      : undefined;
  }
  const copied = copyStringDataPath(path, true);
  if (copied === undefined) return undefined;
  const exact = canonicalDataPathKey(copied);
  if (nodes.has(exact)) return exact;
  for (let length = copied.length - 1; length > 0; length -= 1) {
    const key = canonicalDataPathKey(copied.slice(0, length));
    const node = nodes.get(key);
    if (
      node?.kind === 'object' ||
      node?.kind === 'structured-value' ||
      node?.kind === 'discriminated-object' ||
      node?.kind === 'array'
    )
      return key;
  }
  return undefined;
}

export function collectScopeTree(
  root: RuntimeTreeSnapshot,
  nodeKeys: Set<string>,
  fieldKeys: Set<string>,
): void {
  const stack: RuntimeTreeSnapshot[] = [root];
  while (stack.length > 0) {
    const node = stack.pop();
    if (node === undefined) break;
    nodeKeys.add(node.key);
    if (node.nodeKind === 'field') {
      fieldKeys.add(node.key);
    } else if (node.nodeKind === 'array' || node.nodeKind === 'child-array') {
      for (let index = node.items.length - 1; index >= 0; index -= 1) {
        stack.push(node.items[index] as RuntimeTreeSnapshot);
      }
    } else {
      for (let index = node.children.length - 1; index >= 0; index -= 1) {
        stack.push(node.children[index] as NodeRuntimeSnapshot);
      }
    }
  }
}
export function fieldType(
  field: FieldDefinition | FieldTemplate,
):
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'string-enum-array'
  | 'primitive-array'
  | 'structured-value' {
  return field.kind === 'number' ? field.numericType : field.kind;
}
export function compatible(
  field: FieldDefinition | FieldTemplate,
  value: unknown,
): boolean {
  const type = fieldType(field);
  return (
    (field.nullable && value === null) ||
    (type === 'string' && typeof value === 'string') ||
    (type === 'boolean' && typeof value === 'boolean') ||
    (type === 'number' &&
      typeof value === 'number' &&
      Number.isFinite(value)) ||
    (type === 'integer' &&
      typeof value === 'number' &&
      Number.isFinite(value) &&
      Number.isInteger(value)) ||
    (type === 'string-enum-array' && inspectDenseStringArray(value).success)
  );
}

function freezeField(field: FieldRuntimeSnapshot): FieldRuntimeSnapshot {
  Object.freeze(field.path);
  Object.freeze(field.presence);
  return Object.freeze(field);
}
function freezeObjectSnapshot(
  node: ObjectRuntimeSnapshot,
): ObjectRuntimeSnapshot {
  Object.freeze(node.path);
  Object.freeze(node.presence);
  Object.freeze(node.children);
  return Object.freeze(node);
}
function freezeDiscriminatedObjectSnapshot(
  node: DiscriminatedObjectRuntimeSnapshot,
): DiscriminatedObjectRuntimeSnapshot {
  Object.freeze(node.path);
  Object.freeze(node.presence);
  Object.freeze(node.selection);
  Object.freeze(node.children);
  return Object.freeze(node);
}
function sameObject(
  a: ObjectRuntimeSnapshot,
  b: ObjectRuntimeSnapshot,
): boolean {
  return (
    a.key === b.key &&
    sameObjectPresence(a.presence, b.presence) &&
    a.dirty === b.dirty &&
    a.touched === b.touched &&
    a.focused === b.focused &&
    a.valid === b.valid &&
    a.showIssues === b.showIssues &&
    sameArray(a.issues, b.issues) &&
    sameArray(a.children, b.children)
  );
}
function sameDiscriminatedObject(
  a: DiscriminatedObjectRuntimeSnapshot,
  b: DiscriminatedObjectRuntimeSnapshot,
): boolean {
  return (
    a.key === b.key &&
    sameObjectPresence(a.presence, b.presence) &&
    sameObjectAlternativeSelection(a.selection, b.selection) &&
    a.dirty === b.dirty &&
    a.touched === b.touched &&
    a.focused === b.focused &&
    a.valid === b.valid &&
    a.showIssues === b.showIssues &&
    sameArray(a.issues, b.issues) &&
    sameArray(a.children, b.children)
  );
}
function sameObjectAlternativeSelection(
  a: ObjectAlternativeSelection,
  b: ObjectAlternativeSelection,
): boolean {
  return (
    a.kind === b.kind &&
    (a.kind === 'none' ||
      (b.kind === 'active' && a.discriminatorValue === b.discriminatorValue))
  );
}
function sameObjectPresence(a: ObjectPresence, b: ObjectPresence): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'missing' || a.kind === 'object') return true;
  if (a.kind === 'incompatible') {
    return b.kind === 'incompatible' && Object.is(a.value, b.value);
  }
  return b.kind === 'blocked' && a.reason === b.reason && sameArray(a.at, b.at);
}
function sameField(a: FieldRuntimeSnapshot, b: FieldRuntimeSnapshot): boolean {
  return (
    a.key === b.key &&
    sameFieldPresence(a.presence, b.presence) &&
    a.dirty === b.dirty &&
    a.touched === b.touched &&
    a.focused === b.focused &&
    a.visible === b.visible &&
    a.enabled === b.enabled &&
    a.valid === b.valid &&
    a.showIssues === b.showIssues &&
    sameArray(a.issues, b.issues)
  );
}
function sameFieldPresence(
  a: FieldRuntimeSnapshot['presence'],
  b: FieldRuntimeSnapshot['presence'],
): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'missing') return true;
  if (a.kind === 'value')
    return b.kind === 'value' && Object.is(a.value, b.value);
  return b.kind === 'blocked' && a.reason === b.reason && sameArray(a.at, b.at);
}
function sameFormSnapshot<TData extends object>(
  a: FormRuntimeSnapshot<TData>,
  b: FormRuntimeSnapshot<TData>,
): boolean {
  return (
    a.value === b.value &&
    a.locale === b.locale &&
    a.valid === b.valid &&
    a.dirty === b.dirty &&
    a.validationVisibility === b.validationVisibility &&
    sameArray(a.nodes, b.nodes) &&
    sameArray(a.fields, b.fields) &&
    sameArray(a.globalIssues, b.globalIssues) &&
    a.asyncValidation === b.asyncValidation &&
    a.wizard === b.wizard
  );
}

export function sameArray(
  a: readonly unknown[],
  b: readonly unknown[],
): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

export type ParsedScope =
  | {
      readonly success: true;
      readonly id: string;
      readonly nodeKeys: ReadonlySet<string>;
      readonly fieldKeys: ReadonlySet<string>;
      readonly includeGlobal: boolean;
      readonly diagnostics: readonly Diagnostic[];
    }
  | InvalidResult;

function notify(
  listeners: readonly ((value: never) => void)[],
  value: unknown,
  channel: 'snapshot' | 'operation',
): readonly Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  listeners.forEach((listener, index) => {
    try {
      listener(value as never);
    } catch {
      diagnostics.push(
        runtimeDiagnostic(
          'LISTENER_EXCEPTION',
          { channel, listenerIndex: index },
          'Listener threw an exception.',
          undefined,
          'warning',
        ),
      );
    }
  });
  return freezeDiagnostics(diagnostics);
}
export function actionSuccess(
  snapshotChanged: boolean,
  operationEmitted: boolean,
  diagnostics: readonly Diagnostic[] = EMPTY,
): RuntimeActionResult {
  return Object.freeze({
    success: true,
    effects: Object.freeze({ snapshotChanged, operationEmitted }),
    diagnostics: freezeDiagnostics(diagnostics),
  });
}
export function actionFailure(
  diagnostics: readonly Diagnostic[],
): RuntimeActionResult {
  return Object.freeze({
    success: false,
    effects: Object.freeze({ snapshotChanged: false, operationEmitted: false }),
    diagnostics: freezeDiagnostics(diagnostics),
  });
}

function failedCreation(diagnostics: readonly Diagnostic[]): InvalidResult {
  return Object.freeze({
    success: false,
    diagnostics: freezeDiagnostics(diagnostics),
  });
}
export function invalidWizardState(
  member: 'wizardState' | 'selectedStepId' | 'wizardSelection' | 'requestId',
  reason:
    | 'missing-member'
    | 'accessor-member'
    | 'invalid-value'
    | 'not-applicable'
    | 'unexpected-initial-step',
): InvalidResult {
  return {
    success: false,
    diagnostics: freezeDiagnostics([
      runtimeDiagnostic(
        'INVALID_WIZARD_STATE',
        { member, reason },
        'Wizard state is invalid.',
      ),
    ]),
  };
}
export function invalidOption(
  member: string,
  expected: string,
  value: unknown,
  reason = 'invalid-value',
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_RUNTIME_OPTIONS',
    {
      member,
      expected,
      reason,
      ...(reason === 'invalid-value' ? describeActualValue(value) : {}),
    },
    `Runtime option "${member}" is invalid.`,
  );
}
function invalidExternal(
  member: string,
  expected: string,
  value: unknown,
  reason = 'invalid-value',
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_EXTERNAL_STATE_UPDATE',
    {
      member,
      expected,
      reason,
      ...(reason === 'invalid-value' ? describeActualValue(value) : {}),
    },
    `External state member "${member}" is invalid.`,
  );
}
export function invalidValidation(
  reason: string,
  issueIndex?: number,
): InvalidResult {
  return {
    success: false,
    diagnostics: freezeDiagnostics([
      runtimeDiagnostic(
        'INVALID_VALIDATOR_RESULT',
        { reason, ...(issueIndex === undefined ? {} : { issueIndex }) },
        'Validator returned an invalid result.',
      ),
    ]),
  };
}
export function runtimeDiagnostic(
  code: string,
  parameters: Readonly<Record<string, unknown>>,
  fallbackMessage: string,
  dataPath?: DataPath,
  severity: 'warning' | 'error' = 'error',
): Diagnostic {
  const safe = Object.freeze({ ...parameters });
  const result = diagnostic({
    code,
    severity,
    source: 'runtime',
    ...(dataPath === undefined ? {} : { dataPath }),
    parameters: safe,
    fallbackMessage,
  });
  if (result.dataPath) Object.freeze(result.dataPath);
  Object.freeze(result.parameters);
  return Object.freeze(result);
}
export function freezeDiagnostics(
  value: readonly Diagnostic[],
): readonly Diagnostic[] {
  return value.length === 0 ? EMPTY : Object.freeze([...value]);
}
