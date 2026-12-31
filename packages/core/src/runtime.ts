// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import { snapshotContexts } from './internal/field-inspection.js';
import { compatible, fieldType } from './internal/field-compatibility.js';
import { captureStructured } from './internal/structured-fields.js';

import type {
  AsyncSchemaValidator,
  AsyncValidationState,
  ChildArrayRuntimeSnapshot,
  ArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
  ChildCollectionAddress,
  ChildItemAddress,
  ChildNodeAddress,
  ArrayNodeTemplate,
  FormNodeTemplate,
  CollectionItemAddress,
  CollectionPlacement,
  ControlledFormRuntimeOptions,
  CreateControlledFormRuntimeResult,
  DataPath,
  Diagnostic,
  FieldRuntimeSnapshot,
  FormNodeDefinition,
  FormOperation,
  FormRuntime,
  FormDefinition,
  FormScope,
  LineageFormScope,
  RuntimeTreeSnapshot,
  RuntimeActionResult,
  SubscribeResult,
  ValidationIssue,
  ValidationSnapshot,
  WizardActionResult,
  WizardDefinition,
  WizardIntention,
  WizardIntentionListener,
  WizardRuntimeSnapshot,
  WizardStepSnapshot,
  WizardStepProgress,
  WizardStepValidationSnapshot,
  WizardStepValidationState,
} from './contracts.js';
import {
  AsyncCancellationController,
  AsyncGenerationCounter,
} from './internal/async-validation.js';
import { cleanupSources } from './operations.js';
import {
  applyChildCollectionOperation,
  type ParsedChildAction,
} from './internal/child-collection-operation.js';
import {
  canonicalChildCollectionKey,
  canonicalChildItemKey,
  canonicalChildNodeKey,
  copyChildCollectionAddress,
  copyChildItemAddress,
  copyChildNodeAddress,
  canonicalInstanceNodeKey,
  canonicalItemKey,
  copyCollectionItemAddress,
  copyCollectionNodeAddress,
} from './internal/collection-address.js';
import {
  canonicalDataPathKey,
  isOrdinaryObject,
  readOwnDataMember,
  readOwnArrayLength,
  copyOwnArray,
} from './internal/path.js';
import { actualType, describeActualValue } from './internal/value.js';
import {
  detachDenseStringArray,
  detachPrimitiveArray,
  orderedPrimitiveArraysEqual,
  orderedDenseStringArraysEqual,
} from './internal/string-enum-array.js';

import {
  EMPTY,
  type AsyncGenerationRecord,
  constructRuntime,
  invalidOption,
  SelectionRuntimeBase,
  type InvalidResult,
  type ValidValidation,
  normalizeIssue,
  managedPathKey,
  positionalPathKey,
  inactiveRuntimeField,
  incompatibleRuntimeAncestor,
  invalidRuntimeTarget,
  type RuntimeItemAddressParse,
  parseRuntimeStringPath,
  parseRuntimeItemId,
  invalidCollectionManaged,
  unaddressableDiagnostic,
  read,
  isRecord,
  hasExactOwnMembers,
  copyPath,
  effectiveAssignedIssueKey,
  assignedIssueKey,
  staticNodes,
  sameArray,
  type ParsedScope,
  actionSuccess,
  actionFailure,
  invalidWizardState,
  invalidValidation,
  runtimeDiagnostic,
  freezeDiagnostics,
} from './selection-runtime.js';
import type { DetachedRuntimeFieldConditions } from './internal/nested-definition.js';
export function createControlledFormRuntime<TData extends object>(
  options: ControlledFormRuntimeOptions<TData>,
): CreateControlledFormRuntimeResult<TData> {
  return constructRuntime(options, ControlledRuntime<TData>, {
    initialStep,
    validateAsync,
  });
}
class ControlledRuntime<TData extends object>
  extends SelectionRuntimeBase<TData>
  implements FormRuntime<TData>
{
  override getSnapshot(options?: {
    readonly invalidInput?: boolean;
    readonly invalidStepInput?: boolean;
    /** Project unavailable wizard actions while an adapter awaits confirmation. */
    readonly pendingConfirmation?: 'step' | 'other';
  }) {
    const current = super.getSnapshot(options);
    if (
      !current.wizard ||
      (!options?.invalidInput && !options?.pendingConfirmation)
    )
      return current;
    const wizard = current.wizard;
    const controls = Object.freeze({
      ...wizard.controls,
      complete: false,
      next:
        wizard.controls.next &&
        (!options.invalidInput || options.invalidStepInput === false) &&
        options.pendingConfirmation !== 'step',
    });
    const result = Object.freeze({
      ...current,
      wizard: Object.freeze({ ...wizard, controls }),
    });
    snapshotContexts.set(result, snapshotContexts.get(current)!);
    return result;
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

  private readonly forcedScopes = new Map<string, ReadonlySet<string>>();
  private readonly wizardForcedKeys = new Set<string>();
  private readonly wizardIntentionListeners =
    new Set<WizardIntentionListener>();

  protected override forcedKeys(): ReadonlySet<string> {
    if (!this.forcedScopes.size) return this.wizardForcedKeys;
    const result = new Set(this.wizardForcedKeys);
    for (const keys of this.forcedScopes.values()) {
      for (const key of keys) result.add(key);
    }
    return result;
  }

  private readonly asyncValidator: AsyncSchemaValidator | undefined;
  private readonly asyncGenerations = new AsyncGenerationCounter();
  private activeAsync: AsyncGenerationRecord | undefined;
  private readonly wizard: WizardDefinition | undefined;
  private wizardStepIndex = 0;
  private initialSelectionCorrection: WizardRuntimeSnapshot['initialSelectionCorrection'];
  private resumingWizard = false;
  private readonly wizardVisited: boolean[];
  private readonly wizardAttempted: boolean[];
  private readonly wizardPassed: boolean[];
  private wizardPending:
    | Extract<WizardIntention, { readonly kind: 'previous' | 'next' }>
    | undefined;
  private nextWizardRequestId = 1;
  private wizardCompletionAttempted = false;
  private wizardShowGlobalIssues = false;
  constructor(
    options: ControlledFormRuntimeOptions<TData>,
    conditions: ReadonlyMap<string, DetachedRuntimeFieldConditions>,
    validation: ValidValidation,
    initialStep: number,
  ) {
    super(options, conditions, validation);
    const rootPresentation = copyOwnArray(options.definition.presentation)[0];
    this.wizard =
      (readOwnArrayLength(options.definition.presentation) ?? 0) === 1 &&
      rootPresentation?.kind === 'wizard'
        ? { ...rootPresentation, steps: copyOwnArray(rootPresentation.steps) }
        : undefined;
    this.wizardVisited = this.wizard?.steps.map(() => false) ?? [];
    this.wizardAttempted = this.wizard?.steps.map(() => false) ?? [];
    this.wizardPassed = this.wizard?.steps.map(() => false) ?? [];
    const asyncValidator = read(options, 'asyncValidator');
    this.asyncValidator =
      asyncValidator.kind === 'value'
        ? (asyncValidator.value as AsyncSchemaValidator | undefined)
        : undefined;
    if (this.wizard) {
      this.selectInitialStep(initialStep, this.syncIssues);
      this.wizardVisited[this.wizardStepIndex] = true;
      this.resumingWizard =
        !!this.asyncValidator &&
        this.wizardStepIndex > 0 &&
        !this.syncIssues.some((i) => !i.path.length);
    }
    const initialAsync =
      this.asyncValidator === undefined
        ? undefined
        : this.asyncEligible()
          ? this.prepareAsyncStart()
          : undefined;
    if (this.asyncValidator !== undefined && !this.asyncValidation) {
      this.asyncValidation = blockedAsyncValidation();
    }
    this.snapshot = this.buildSnapshot();
    // Collection instances are available only after the initial tree is built.
    if (this.wizard && this.wizardStepIndex < initialStep) {
      this.forceWizardScope(this.wizard.steps[this.wizardStepIndex]!.scope);
      this.snapshot = this.buildSnapshot(this.snapshot);
    }
    if (initialAsync !== undefined) this.invokeAsync(initialAsync);
  }

  protected override resolveWizardSelection(
    value: unknown,
  ): number | RuntimeActionResult {
    if (this.wizard === undefined)
      return actionFailure(
        invalidWizardState('wizardSelection', 'not-applicable').diagnostics,
      );
    if (!isRecord(value))
      return actionFailure(
        invalidWizardState('wizardSelection', 'invalid-value').diagnostics,
      );
    const request = read(value, 'requestId');
    const selected = read(value, 'selectedStepId');
    if (request.kind === 'missing')
      return actionFailure(
        invalidWizardState('requestId', 'missing-member').diagnostics,
      );
    if (request.kind === 'accessor')
      return actionFailure(
        invalidWizardState('requestId', 'accessor-member').diagnostics,
      );
    if (
      !Number.isSafeInteger(request.value) ||
      typeof request.value !== 'number' ||
      request.value <= 0
    )
      return actionFailure(
        invalidWizardState('requestId', 'invalid-value').diagnostics,
      );
    if (selected.kind === 'missing')
      return actionFailure(
        invalidWizardState('selectedStepId', 'missing-member').diagnostics,
      );
    if (selected.kind === 'accessor')
      return actionFailure(
        invalidWizardState('selectedStepId', 'accessor-member').diagnostics,
      );
    if (typeof selected.value !== 'string')
      return actionFailure(
        invalidWizardState('selectedStepId', 'invalid-value').diagnostics,
      );
    if (!hasExactOwnMembers(value, ['requestId', 'selectedStepId']))
      return actionFailure(
        invalidWizardState('wizardSelection', 'invalid-value').diagnostics,
      );
    const pending = this.wizardPending;
    if (pending === undefined)
      return runtimeFromWizardFailure(
        staleWizardIntention('confirm', 'no-pending-intention', request.value),
      );
    if (pending.requestId !== request.value)
      return runtimeFromWizardFailure(
        staleWizardIntention('confirm', 'request-mismatch', request.value),
      );
    if (pending.toStepId !== selected.value)
      return runtimeFromWizardFailure(
        staleWizardIntention(
          'confirm',
          'target-mismatch',
          request.value,
          selected.value,
        ),
      );
    const confirmedTargetIndex = this.wizard?.steps.findIndex(
      ({ id }) => id === selected.value,
    );
    if (confirmedTargetIndex === undefined || confirmedTargetIndex < 0)
      return runtimeFromWizardFailure(
        staleWizardIntention(
          'confirm',
          'target-mismatch',
          request.value,
          selected.value,
        ),
      );
    return confirmedTargetIndex;
  }
  protected override updateWizard(
    confirmedTargetIndex: number | undefined,
    valueChanged: boolean,
  ): void {
    if (valueChanged) this.resumingWizard = false;
    if (confirmedTargetIndex !== undefined) {
      const pending = this.wizardPending;
      if (pending?.kind === 'next')
        this.wizardPassed[this.wizardStepIndex] = true;
      this.clearWizardStepFocus(this.wizardStepIndex);
      this.initialSelectionCorrection = undefined;
      this.wizardStepIndex = confirmedTargetIndex;
      const selected = this.wizard?.steps[confirmedTargetIndex];
      if (
        selected &&
        !valueChanged &&
        this.validationValid &&
        this.scopedIssues(selected.scope, this.asyncIssues).length
      )
        this.forceWizardScope(selected.scope);
      this.wizardVisited[confirmedTargetIndex] = true;
      this.wizardPending = undefined;
    } else if (valueChanged && this.wizardPending?.kind === 'next') {
      this.wizardPending = undefined;
    }
  }
  protected override refreshAsync(
    valueChanged: boolean,
    wizardChanged: boolean,
  ) {
    let asyncStart: AsyncGenerationRecord | undefined;
    if (
      (valueChanged || (wizardChanged && !this.validationValid)) &&
      this.asyncValidator !== undefined
    ) {
      if (this.asyncEligible()) {
        asyncStart = this.prepareAsyncStart();
      } else {
        this.cancelActiveAsync();
        this.clearAsyncResult();
        this.asyncValidation = blockedAsyncValidation();
      }
    }
    return asyncStart;
  }
  protected override disposeFullState(): void {
    this.cancelActiveAsync();
    this.wizardPending = undefined;
    this.wizardStepIndex = 0;
    this.wizardVisited.fill(false);
    this.wizardAttempted.fill(false);
    this.wizardPassed.fill(false);
    this.wizardIntentionListeners.clear();
    this.forcedScopes.clear();
    this.wizardForcedKeys.clear();
    this.wizardCompletionAttempted = false;
    this.wizardShowGlobalIssues = false;
  }

  getChildCollectionSnapshot(
    address: ChildCollectionAddress,
  ): ChildArrayRuntimeSnapshot | undefined {
    let copied: ReturnType<typeof copyChildCollectionAddress>;
    try {
      copied = copyChildCollectionAddress(address);
    } catch {
      return undefined;
    }
    if (copied === undefined) return undefined;
    const snapshot = this.snapshotByKey.get(
      canonicalChildCollectionKey(copied),
    );
    return snapshot?.nodeKind === 'child-array' ? snapshot : undefined;
  }

  getChildItemSnapshot(
    address: ChildItemAddress,
  ): ChildItemRuntimeSnapshot | undefined {
    let copied: ReturnType<typeof copyChildItemAddress>;
    try {
      copied = copyChildItemAddress(address);
    } catch {
      return undefined;
    }
    if (copied === undefined) return undefined;
    const snapshot = this.snapshotByKey.get(canonicalChildItemKey(copied));
    return snapshot?.nodeKind === 'child-item' ? snapshot : undefined;
  }

  getChildNodeSnapshot(
    address: ChildNodeAddress,
  ): RuntimeTreeSnapshot | undefined {
    let copied: ReturnType<typeof copyChildNodeAddress>;
    try {
      copied = copyChildNodeAddress(address);
    } catch {
      return undefined;
    }
    if (copied === undefined) return undefined;
    return copied.relativePath.length === 0
      ? this.getChildItemSnapshot(copied.item)
      : this.snapshotByKey.get(canonicalChildNodeKey(copied));
  }

  requestSetChildItemValue(
    target: ChildNodeAddress,
    value: unknown,
  ): RuntimeActionResult {
    return this.requestChildLeaf('set-child-item-value', target, value);
  }

  requestRemoveChildItemValue(target: ChildNodeAddress): RuntimeActionResult {
    return this.requestChildLeaf('remove-child-item-value', target);
  }

  private childDefinition(address: ChildCollectionAddress):
    | {
        parent: Extract<FormNodeDefinition, { kind: 'array' }>;
        child: ArrayNodeTemplate;
      }
    | undefined {
    const parent = this.collectionDefinition(address.parentCollectionPath);
    if (parent === undefined) return undefined;
    const stack: FormNodeTemplate[] = copyOwnArray(parent.item.children);
    while (stack.length > 0) {
      const node = stack.pop();
      if (node === undefined) break;
      if (
        node.kind === 'array' &&
        canonicalDataPathKey(node.relativePath) ===
          canonicalDataPathKey(address.relativePath)
      )
        return { parent, child: node };
      if (node.kind === 'object') stack.push(...copyOwnArray(node.children));
    }
    return undefined;
  }

  private requestChildLeaf(
    type: 'set-child-item-value' | 'remove-child-item-value',
    target: ChildNodeAddress,
    value?: unknown,
  ): RuntimeActionResult {
    const action =
      type === 'set-child-item-value'
        ? 'requestSetChildItemValue'
        : 'requestRemoveChildItemValue';
    const disposed = this.disposedResult(action);
    if (disposed) return disposed;
    const checked = this.validateChildAction(action, type, target);
    if (checked.diagnostics.length) return actionFailure(checked.diagnostics);
    const copied = checked.parsed?.node;
    if (copied === undefined) return actionFailure([]);
    const definition = this.childDefinition(copied.item.collection);
    if (definition === undefined) {
      const unavailable = this.childUnavailable(
        action,
        copied.item.collection,
        false,
      );
      return actionFailure(unavailable ? [unavailable] : []);
    }
    const field = copyOwnArray(definition.child.item.fields).find(
      (candidate) =>
        canonicalDataPathKey(candidate.relativePath) ===
        canonicalDataPathKey(copied.relativePath),
    );
    if (field === undefined)
      return actionFailure([
        runtimeDiagnostic(
          'INVALID_CHILD_COLLECTION_RUNTIME_TARGET',
          {
            action,
            member: 'target.relativePath',
            expected: 'managed primitive leaf',
            reason: hasChildTemplateObject(
              definition.child,
              copied.relativePath,
            )
              ? 'non-leaf-target'
              : 'node-not-managed',
          },
          'Child collection runtime target is invalid.',
          copied.item.collection.parentCollectionPath,
        ),
      ]);
    const unavailable = this.childUnavailable(
      action,
      copied.item.collection,
      false,
    );
    if (unavailable) return actionFailure([unavailable]);
    const snapshot = this.getChildNodeSnapshot(copied);
    if (snapshot?.nodeKind !== 'field')
      return actionFailure([
        runtimeDiagnostic(
          'UNADDRESSABLE_CHILD_COLLECTION',
          { action, level: 'child', reason: 'item-not-found' },
          'Child collection is not addressable.',
          this.getChildCollectionSnapshot(copied.item.collection)?.path ??
            copied.item.collection.parentCollectionPath,
        ),
      ]);
    if (!snapshot.visible || !snapshot.enabled)
      return actionFailure([
        runtimeDiagnostic(
          'INACTIVE_RUNTIME_FIELD',
          { action },
          'Field is inactive.',
          snapshot.path,
        ),
      ]);
    if (
      snapshot.presence.kind === 'blocked' &&
      snapshot.presence.reason === 'incompatible-ancestor'
    )
      return actionFailure([
        incompatibleRuntimeAncestor(
          action,
          snapshot.path,
          snapshot.presence.at,
          this.value,
        ),
      ]);
    if (type === 'set-child-item-value' && !compatible(field, value))
      return actionFailure([
        runtimeDiagnostic(
          'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
          {
            operationType: type,
            reason: 'leaf-type',
            actualType: actualType(value),
            field: field.name,
            fieldType: fieldType(field),
          },
          'Collection operation value is incompatible.',
          snapshot.path,
        ),
      ]);
    if (
      type === 'remove-child-item-value' &&
      snapshot.presence.kind !== 'value'
    )
      return actionSuccess(false, false);
    const present = snapshot.presence.kind === 'value';
    const actual = present ? snapshot.presence.value : undefined;
    if (type === 'set-child-item-value' && present && Object.is(actual, value))
      return actionSuccess(false, false);
    const operation = Object.freeze({
      type,
      metadata: Object.freeze({
        id: this.nextOperationId,
        formId: this.options.formId,
      }),
      target: copied,
      parentIdentityProperty: definition.parent.identity.property,
      identityProperty: definition.child.identity.property,
      expected: present
        ? Object.freeze({ kind: 'value' as const, value: actual })
        : Object.freeze({ kind: 'missing' as const }),
      ...(type === 'set-child-item-value' ? { value } : {}),
      source: 'user' as const,
    }) as FormOperation;
    this.nextOperationId += 1;
    return actionSuccess(false, true, this.notifyOperations(operation));
  }

  requestInsertChildItem(
    collection: ChildCollectionAddress,
    itemId: string,
    item: unknown,
    placement: CollectionPlacement,
  ): RuntimeActionResult {
    return this.requestChildStructural(
      'insert-child-item',
      collection,
      itemId,
      item,
      placement,
    );
  }

  requestRemoveChildItem(target: ChildItemAddress): RuntimeActionResult {
    return this.requestChildStructural('remove-child-item', target);
  }

  requestMoveChildItem(
    target: ChildItemAddress,
    placement: CollectionPlacement,
  ): RuntimeActionResult {
    return this.requestChildStructural(
      'move-child-item',
      target,
      undefined,
      undefined,
      placement,
    );
  }

  focusChild(target: ChildNodeAddress): RuntimeActionResult {
    return this.interactChild('focusChild', target);
  }

  blurChild(target: ChildNodeAddress): RuntimeActionResult {
    return this.interactChild('blurChild', target);
  }

  private validateChildAction(
    action: string,
    type:
      | 'set-child-item-value'
      | 'remove-child-item-value'
      | 'insert-child-item'
      | 'remove-child-item'
      | 'move-child-item',
    target: unknown,
    itemId?: unknown,
    item?: unknown,
    placement?: unknown,
  ): {
    readonly diagnostics: readonly Diagnostic[];
    readonly parsed?: ParsedChildAction;
  } {
    const operation = {
      type,
      metadata: { id: 1, formId: 'probe' },
      source: 'user',
      parentIdentityProperty: '',
      identityProperty: '\u0000',
      ...(type === 'insert-child-item'
        ? { collection: target, itemId, item, placement }
        : { target }),
      ...(type === 'move-child-item' ? { placement } : {}),
      ...(type === 'set-child-item-value' || type === 'remove-child-item-value'
        ? {
            expected: { kind: 'value', value: 0 },
            ...(type === 'set-child-item-value' ? { value: 0 } : {}),
          }
        : {}),
    } as unknown as FormOperation;
    let parsed: ParsedChildAction | undefined;
    const diagnostics = freezeDiagnostics(
      applyChildCollectionOperation(undefined, {}, operation, type, (value) => {
        parsed = value;
      })
        .diagnostics.filter(
          (entry) =>
            entry.code === 'INVALID_CHILD_COLLECTION_OPERATION' &&
            entry.parameters['reason'] !== 'identity-target-not-editable',
        )
        .map((entry) => {
          const parameters = { ...entry.parameters };
          delete parameters['operationType'];
          return runtimeDiagnostic(
            'INVALID_CHILD_COLLECTION_RUNTIME_TARGET',
            { action, ...parameters },
            'Child collection runtime target is invalid.',
            entry.dataPath,
          );
        }),
    );
    return { diagnostics, ...(parsed === undefined ? {} : { parsed }) };
  }

  private childUnavailable(
    action: string,
    address: ChildCollectionAddress,
    allowMissing: boolean,
  ): Diagnostic | undefined {
    const parent = this.collectionDefinition(address.parentCollectionPath);
    const issue = (
      level: 'parent' | 'child',
      reason: string,
      path: DataPath,
      blockingPath?: DataPath,
    ) =>
      runtimeDiagnostic(
        'UNADDRESSABLE_CHILD_COLLECTION',
        {
          action,
          level,
          reason,
          ...(blockingPath === undefined ? {} : { blockingPath }),
        },
        'Child collection is not addressable.',
        path,
      );
    if (!parent)
      return issue(
        'parent',
        'collection-not-managed',
        address.parentCollectionPath,
      );
    const parentSnapshot = this.snapshotByKey.get(parent.key);
    if (!parentSnapshot || parentSnapshot.nodeKind !== 'array')
      return issue(
        'parent',
        'collection-not-managed',
        address.parentCollectionPath,
      );
    const reason = (
      snapshot: ArrayRuntimeSnapshot | ChildArrayRuntimeSnapshot,
    ): string | undefined =>
      snapshot.identityState.kind === 'invalid'
        ? 'invalid-identity'
        : snapshot.presence.kind === 'incompatible'
          ? 'incompatible-array'
          : snapshot.presence.kind === 'missing'
            ? 'collection-missing'
            : snapshot.presence.kind === 'blocked'
              ? snapshot.presence.reason === 'incompatible-ancestor'
                ? 'incompatible-ancestor'
                : 'collection-missing'
              : undefined;
    const parentReason = reason(parentSnapshot);
    if (parentReason)
      return issue(
        'parent',
        parentReason,
        address.parentCollectionPath,
        parentReason === 'incompatible-ancestor' &&
          parentSnapshot.presence.kind === 'blocked'
          ? parentSnapshot.presence.at
          : undefined,
      );
    const parentItem = this.getItemSnapshot({
      collectionPath: address.parentCollectionPath,
      itemId: address.parentItemId,
    });
    if (!parentItem)
      return issue('parent', 'item-not-found', address.parentCollectionPath);
    const path: DataPath = [...parentItem.dataPath, ...address.relativePath];
    const childSnapshot = this.getChildCollectionSnapshot(address);
    if (!childSnapshot) return issue('child', 'collection-not-managed', path);
    const childReason = reason(childSnapshot);
    if (childReason && !(allowMissing && childReason === 'collection-missing'))
      return issue(
        'child',
        childReason,
        path,
        childReason === 'incompatible-ancestor' &&
          childSnapshot.presence.kind === 'blocked'
          ? childSnapshot.presence.at
          : undefined,
      );
    return undefined;
  }

  private requestChildStructural(
    type: 'insert-child-item' | 'remove-child-item' | 'move-child-item',
    target: ChildCollectionAddress | ChildItemAddress,
    itemId?: string,
    item?: unknown,
    placement?: CollectionPlacement,
  ): RuntimeActionResult {
    const action =
      type === 'insert-child-item'
        ? 'requestInsertChildItem'
        : type === 'remove-child-item'
          ? 'requestRemoveChildItem'
          : 'requestMoveChildItem';
    const disposed = this.disposedResult(action);
    if (disposed) return disposed;
    const checked = this.validateChildAction(
      action,
      type,
      target,
      itemId,
      item,
      placement,
    );
    if (checked.diagnostics.length) return actionFailure(checked.diagnostics);
    const copiedItem = checked.parsed?.item;
    const collection = checked.parsed?.collection;
    if (!collection) return actionFailure([]);
    const id = type === 'insert-child-item' ? itemId! : copiedItem!.itemId;
    const copiedPlacement = checked.parsed?.placement;
    const def = this.childDefinition(collection);
    const unavailable = this.childUnavailable(
      action,
      collection,
      type === 'insert-child-item' &&
        (copiedPlacement?.kind === 'start' || copiedPlacement?.kind === 'end'),
    );
    if (unavailable) return actionFailure([unavailable]);
    if (!def) return actionFailure([]);
    const array = this.getChildCollectionSnapshot(collection)!;
    if (array.visible === false || array.enabled === false)
      return actionFailure([
        runtimeDiagnostic(
          'INACTIVE_RUNTIME_FIELD',
          { action },
          'Collection is inactive.',
          array.path,
        ),
      ]);
    const existing = this.getChildItemSnapshot({
      kind: 'child-item',
      collection,
      itemId: id,
    });
    const path = array.path;
    const childFailure = (reason: string) =>
      actionFailure([
        runtimeDiagnostic(
          'UNADDRESSABLE_CHILD_COLLECTION',
          { action, level: 'child', reason },
          'Child collection is not addressable.',
          path,
        ),
      ]);
    if (type !== 'insert-child-item' && !existing)
      return childFailure('item-not-found');
    if (type === 'insert-child-item' && existing)
      return childFailure('item-id-already-exists');
    if (
      copiedPlacement &&
      (copiedPlacement.kind === 'before' || copiedPlacement.kind === 'after') &&
      !this.getChildItemSnapshot({
        kind: 'child-item',
        collection,
        itemId: copiedPlacement.itemId,
      })
    )
      return childFailure('anchor-not-found');
    if (type === 'insert-child-item') {
      if (!isOrdinaryObject(item))
        return actionFailure([
          runtimeDiagnostic(
            'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
            {
              operationType: type,
              reason: 'item-not-object',
              actualType: actualType(item),
            },
            'Collection operation value is incompatible.',
            path,
          ),
        ]);
      const identity = readOwnDataMember(item, def.child.identity.property);
      if (identity.kind !== 'value' || identity.value !== id)
        return actionFailure([
          runtimeDiagnostic(
            'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
            {
              operationType: type,
              reason: 'item-identity-mismatch',
              actualType: actualType(
                identity.kind === 'value' ? identity.value : undefined,
              ),
              identityProperty: def.child.identity.property,
            },
            'Collection operation value is incompatible.',
            path,
          ),
        ]);
    }
    const operation = Object.freeze({
      type,
      metadata: Object.freeze({
        id: this.nextOperationId++,
        formId: this.options.formId,
      }),
      source: 'user' as const,
      parentIdentityProperty: def.parent.identity.property,
      identityProperty: def.child.identity.property,
      ...(type === 'insert-child-item'
        ? { collection, itemId: id, item, placement: copiedPlacement }
        : {
            target: copiedItem,
            ...(type === 'move-child-item'
              ? { placement: copiedPlacement }
              : {}),
          }),
    }) as FormOperation;
    return actionSuccess(false, true, this.notifyOperations(operation));
  }

  private interactChild(
    action: 'focusChild' | 'blurChild',
    target: ChildNodeAddress,
  ): RuntimeActionResult {
    const disposed = this.disposedResult(action);
    if (disposed) return disposed;
    const checked = this.validateChildAction(
      action,
      'set-child-item-value',
      target,
    );
    if (checked.diagnostics.length) return actionFailure(checked.diagnostics);
    const copied = checked.parsed?.node;
    if (!copied) return actionFailure([]);
    const def = this.childDefinition(copied.item.collection);
    if (!def) {
      const unavailable = this.childUnavailable(
        action,
        copied.item.collection,
        false,
      );
      return actionFailure(unavailable ? [unavailable] : []);
    }
    const field = copyOwnArray(def.child.item.fields).find(
      (candidate) =>
        canonicalDataPathKey(candidate.relativePath) ===
        canonicalDataPathKey(copied.relativePath),
    );
    if (!field)
      return actionFailure([
        runtimeDiagnostic(
          'INVALID_CHILD_COLLECTION_RUNTIME_TARGET',
          {
            action,
            member: 'target.relativePath',
            expected: 'managed primitive leaf',
            reason: hasChildTemplateObject(def.child, copied.relativePath)
              ? 'non-leaf-target'
              : 'node-not-managed',
          },
          'Child collection runtime target is invalid.',
          copied.item.collection.parentCollectionPath,
        ),
      ]);
    const unavailable = this.childUnavailable(
      action,
      copied.item.collection,
      false,
    );
    if (unavailable) return actionFailure([unavailable]);
    const snapshot = this.getChildNodeSnapshot(copied);
    if (snapshot?.nodeKind !== 'field') {
      const array = this.getChildCollectionSnapshot(copied.item.collection);
      return actionFailure([
        runtimeDiagnostic(
          'UNADDRESSABLE_CHILD_COLLECTION',
          { action, level: 'child', reason: 'item-not-found' },
          'Child collection is not addressable.',
          array?.path ?? copied.item.collection.parentCollectionPath,
        ),
      ]);
    }
    if (
      snapshot.presence.kind === 'blocked' &&
      snapshot.presence.reason === 'incompatible-ancestor'
    )
      return actionFailure([
        incompatibleRuntimeAncestor(
          action,
          snapshot.path,
          snapshot.presence.at,
          this.value,
        ),
      ]);
    const inactive = inactiveRuntimeField(action, snapshot);
    if (inactive) return actionFailure([inactive]);
    return this.interactWithKey(
      action === 'focusChild' ? 'focus' : 'blur',
      snapshot.key,
      snapshot,
    );
  }

  subscribeWizardIntentions(
    listener: WizardIntentionListener,
  ): SubscribeResult {
    return this.addListener(
      listener,
      this.wizardIntentionListeners,
      'wizard-intention',
      'subscribeWizardIntentions',
    );
  }

  requestSetValue(path: DataPath, value: unknown): RuntimeActionResult {
    return this.request(path, 'set-value', value);
  }

  requestRemoveValue(path: DataPath): RuntimeActionResult {
    return this.request(path, 'remove-value');
  }

  requestInsertItem(
    collectionPath: readonly string[],
    itemId: string,
    item: unknown,
    placement: CollectionPlacement,
  ): RuntimeActionResult {
    return this.requestCollectionStructural(
      'insert-item',
      { collectionPath, itemId },
      placement,
      item,
    );
  }

  requestRemoveItem(address: CollectionItemAddress): RuntimeActionResult {
    return this.requestCollectionStructural('remove-item', address);
  }

  requestMoveItem(
    address: CollectionItemAddress,
    placement: CollectionPlacement,
  ): RuntimeActionResult {
    return this.requestCollectionStructural('move-item', address, placement);
  }

  resetTouched(scope?: FormScope): RuntimeActionResult {
    const disposed = this.disposedResult('resetTouched');
    if (disposed) return disposed;
    const parsed = scope === undefined ? undefined : this.parseScope(scope);
    if (parsed && !parsed.success) return actionFailure(parsed.diagnostics);
    const names = parsed?.fieldKeys ?? this.fieldNames();
    let changed = false;
    for (const name of names) changed = this.touched.delete(name) || changed;
    return this.commitInteraction(changed, parsed?.diagnostics ?? EMPTY);
  }

  resetLineageTouched(scope: LineageFormScope): RuntimeActionResult {
    const disposed = this.disposedResult('resetLineageTouched');
    if (disposed) return disposed;
    const parsed = this.parseLineageScope(scope);
    if (!parsed.success) return actionFailure(parsed.diagnostics);
    let changed = false;
    for (const key of parsed.fieldKeys)
      changed = this.touched.delete(key) || changed;
    return this.commitInteraction(changed, parsed.diagnostics);
  }

  getLineageValidationSnapshot(scope: LineageFormScope): ValidationSnapshot {
    const parsed = this.parseLineageScope(scope);
    if (!parsed.success)
      return Object.freeze({
        valid: false,
        issues: EMPTY,
        diagnostics: parsed.diagnostics,
        ...(this.asyncValidation === undefined
          ? {}
          : { asyncValidation: this.asyncValidation }),
      });
    const issues = this.issues.filter(
      (issue) =>
        (issue.path.length === 0 && parsed.includeGlobal) ||
        (() => {
          const runtimeKey = assignedRuntimeIssueKey(
            issue.path,
            this.snapshotByPath,
          );
          const staticKey = effectiveAssignedIssueKey(
            issue.path,
            this.nodeByKey,
            this.alternativeOwners,
            this.value,
          );
          return (
            (runtimeKey !== undefined && parsed.nodeKeys.has(runtimeKey)) ||
            (staticKey !== undefined && parsed.nodeKeys.has(staticKey))
          );
        })(),
    );
    return Object.freeze({
      valid:
        (this.asyncValidation === undefined ||
          this.asyncValidation.status === 'settled') &&
        issues.length === 0,
      issues: Object.freeze(issues),
      diagnostics: parsed.diagnostics,
      ...(this.asyncValidation === undefined
        ? {}
        : { asyncValidation: this.asyncValidation }),
    });
  }

  showLineageValidationErrors(scope: LineageFormScope): RuntimeActionResult {
    const disposed = this.disposedResult('showLineageValidationErrors');
    if (disposed) return disposed;
    const parsed = this.parseLineageScope(scope);
    if (!parsed.success) return actionFailure(parsed.diagnostics);
    const previous = this.forcedScopes.get(parsed.id);
    const changed =
      previous === undefined || !sameSet(previous, parsed.nodeKeys);
    if (changed) this.forcedScopes.set(parsed.id, parsed.nodeKeys);
    return this.commitInteraction(changed, parsed.diagnostics);
  }

  private parseLineageScope(scope: unknown): ParsedScope {
    try {
      return this.parseLineageScopeUnchecked(scope);
    } catch {
      return {
        success: false,
        diagnostics: freezeDiagnostics([
          runtimeDiagnostic(
            'INVALID_SCOPE',
            {
              member: 'scope',
              expected: 'valid FormScope',
              reason: 'inspection-failed',
            },
            'Scope is invalid.',
          ),
        ]),
      };
    }
  }

  private parseLineageScopeUnchecked(scope: unknown): ParsedScope {
    const invalid = (): ParsedScope => ({
      success: false,
      diagnostics: freezeDiagnostics([
        runtimeDiagnostic(
          'INVALID_SCOPE',
          {
            member: 'scope',
            expected: 'valid FormScope',
            reason: 'invalid-value',
          },
          'Scope is invalid.',
        ),
      ]),
    });
    if (!isOrdinaryObject(scope)) return invalid();
    const id = read(scope, 'id');
    if (
      id.kind !== 'value' ||
      typeof id.value !== 'string' ||
      id.value.length === 0
    )
      return invalid();
    const targets = read(scope, 'targets');
    if (targets.kind !== 'value' || !Array.isArray(targets.value))
      return invalid();
    const nodeKeys = new Set<string>();
    const fieldKeys = new Set<string>();
    const diagnostics: Diagnostic[] = [];
    const targetLength = readOwnDataMember(targets.value, 'length');
    if (
      targetLength.kind !== 'value' ||
      typeof targetLength.value !== 'number' ||
      !Number.isSafeInteger(targetLength.value) ||
      targetLength.value < 0
    )
      return invalid();
    const global = read(scope, 'includeGlobalIssues');
    if (
      global.kind === 'accessor' ||
      (global.kind === 'value' && typeof global.value !== 'boolean')
    )
      return invalid();
    for (let index = 0; index < targetLength.value; index++) {
      const entry = readOwnDataMember(targets.value, String(index));
      const target = entry.kind === 'value' ? entry.value : undefined;
      const kind = isRecord(target)
        ? read(target, 'kind')
        : { kind: 'missing' as const };
      let snapshot: RuntimeTreeSnapshot | undefined;
      let handled = false;
      if (kind.kind === 'value' && kind.value === 'static') {
        const member = read(target as object, 'path');
        const path =
          member.kind === 'value' && Array.isArray(member.value)
            ? member.value
            : undefined;
        if (path) {
          const parsed = this.parseScope({ id: id.value, paths: [path] });
          if (parsed.success) {
            for (const key of parsed.nodeKeys) nodeKeys.add(key);
            for (const key of parsed.fieldKeys) fieldKeys.add(key);
            diagnostics.push(...parsed.diagnostics);
            handled = true;
          }
        }
      } else if (kind.kind === 'value' && kind.value === 'parent-item') {
        const member = read(target as object, 'address');
        const address =
          member.kind === 'value'
            ? copyCollectionItemAddress(member.value)
            : undefined;
        if (address) snapshot = this.getItemSnapshot(address);
      } else if (kind.kind === 'value' && kind.value === 'parent-node') {
        const member = read(target as object, 'address');
        const address =
          member.kind === 'value'
            ? copyCollectionNodeAddress(member.value)
            : undefined;
        if (address) snapshot = this.getCollectionNodeSnapshot(address);
      } else if (kind.kind === 'value' && kind.value === 'child-collection') {
        const copied = copyChildCollectionAddress(target, true);
        if (copied) snapshot = this.getChildCollectionSnapshot(copied);
      } else if (kind.kind === 'value' && kind.value === 'child-item') {
        const copied = copyChildItemAddress(target, true);
        if (copied) snapshot = this.getChildItemSnapshot(copied);
      } else if (kind.kind === 'value' && kind.value === 'child-node') {
        const copied = copyChildNodeAddress(target, true);
        if (copied) snapshot = this.getChildNodeSnapshot(copied);
      }
      if (snapshot) {
        collectScopeTree(snapshot, nodeKeys, fieldKeys);
        handled = true;
      }
      if (!handled)
        diagnostics.push(
          runtimeDiagnostic(
            'UNKNOWN_SCOPE_PATH',
            { scopeId: id.value, path: [] },
            'Scope path is not managed.',
            undefined,
            'warning',
          ),
        );
    }
    return {
      success: true,
      id: id.value,
      nodeKeys,
      fieldKeys,
      includeGlobal: global.kind === 'value' && global.value === true,
      diagnostics: freezeDiagnostics(diagnostics),
    };
  }

  getValidationSnapshot(scope?: FormScope): ValidationSnapshot {
    if (scope === undefined) {
      return Object.freeze({
        valid:
          this.asyncValidation === undefined
            ? this.validationValid
            : this.snapshot.valid,
        issues: this.issues,
        diagnostics: EMPTY,
        ...(this.asyncValidation === undefined
          ? {}
          : { asyncValidation: this.asyncValidation }),
      });
    }
    const parsed = this.parseScope(scope);
    if (!parsed.success)
      return Object.freeze({
        valid: false,
        issues: EMPTY,
        diagnostics: parsed.diagnostics,
        ...(this.asyncValidation === undefined
          ? {}
          : { asyncValidation: this.asyncValidation }),
      });
    const issues = this.issues.filter(
      (issue) =>
        (issue.path.length === 0 && parsed.includeGlobal) ||
        (() => {
          const key = effectiveAssignedIssueKey(
            issue.path,
            this.nodeByKey,
            this.alternativeOwners,
            this.value,
          );
          const runtimeKey = assignedRuntimeIssueKey(
            issue.path,
            this.snapshotByPath,
          );
          return (
            (runtimeKey !== undefined && parsed.nodeKeys.has(runtimeKey)) ||
            (key !== undefined && parsed.nodeKeys.has(key))
          );
        })(),
    );
    return Object.freeze({
      valid:
        this.asyncValidation === undefined
          ? issues.length === 0
          : this.asyncValidation.status === 'settled' && issues.length === 0,
      issues: Object.freeze(issues),
      diagnostics: parsed.diagnostics,
      ...(this.asyncValidation === undefined
        ? {}
        : { asyncValidation: this.asyncValidation }),
    });
  }

  showValidationErrors(scope: FormScope): RuntimeActionResult {
    const disposed = this.disposedResult('showValidationErrors');
    if (disposed) return disposed;
    const parsed = this.parseScope(scope);
    if (!parsed.success) return actionFailure(parsed.diagnostics);
    const previous = this.forcedScopes.get(parsed.id);
    const changed =
      previous === undefined || !sameSet(previous, parsed.nodeKeys);
    if (changed) this.forcedScopes.set(parsed.id, parsed.nodeKeys);
    return this.commitInteraction(changed, parsed.diagnostics);
  }

  hideValidationErrors(scopeId: string): RuntimeActionResult {
    const disposed = this.disposedResult('hideValidationErrors');
    if (disposed) return disposed;
    if (typeof scopeId !== 'string' || scopeId.length === 0)
      return actionFailure([
        runtimeDiagnostic(
          'INVALID_SCOPE',
          {
            member: 'id',
            expected: 'non-empty string',
            reason: 'invalid-value',
          },
          'Scope id is invalid.',
        ),
      ]);
    return this.commitInteraction(this.forcedScopes.delete(scopeId));
  }

  retryAsyncValidation(): RuntimeActionResult {
    const disposed = this.disposedResult('retryAsyncValidation');
    if (disposed) return disposed;
    if (this.asyncValidator === undefined)
      return asyncRetryUnavailable('not-configured');
    if (!this.asyncEligible()) return asyncRetryUnavailable('sync-invalid');
    if (this.asyncGenerations.exhausted())
      return asyncRetryUnavailable('generation-exhausted');
    if (this.wizardPending?.kind === 'next') this.wizardPending = undefined;
    const record = this.prepareAsyncStart();
    if (record === undefined)
      return asyncRetryUnavailable('generation-exhausted');
    this.snapshot = this.buildSnapshot(this.snapshot);
    this.invokeAsync(record);
    this.notifySnapshots();
    return actionSuccess(true, false);
  }

  requestWizardPrevious(): WizardActionResult {
    return this.requestWizardNavigation('previous');
  }

  requestWizardNext(): WizardActionResult {
    return this.requestWizardNavigation('next');
  }

  requestWizardComplete(): WizardActionResult {
    const wizard = this.wizard;
    if (this.disposed) return wizardDisposed('requestWizardComplete');
    if (wizard === undefined) return wizardActionUnavailable('complete');
    if (this.wizardPending !== undefined)
      return wizardActionUnavailable('complete', 'intention-pending');
    if (this.wizardStepIndex !== wizard.steps.length - 1)
      return wizardActionUnavailable('complete', 'not-last-step');
    const step = wizard.steps[this.wizardStepIndex];
    if (step === undefined)
      return wizardActionUnavailable('complete', 'step-unresolved');
    const validation = this.getValidationSnapshot(wizard.completionScope);
    const blocked =
      !validation.valid ||
      (this.asyncValidation?.status === 'settled' &&
        !this.asyncValidation.valid);
    if (!blocked && !Number.isSafeInteger(this.nextWizardRequestId))
      return wizardRequestExhausted('complete');
    this.wizardCompletionAttempted = true;
    this.wizardAttempted[this.wizardStepIndex] = true;
    if (blocked) {
      this.wizardAttempted.fill(true);
      this.wizardShowGlobalIssues = true;
      this.forceWizardScope(wizard.completionScope);
      const previous = this.snapshot;
      this.snapshot = this.buildSnapshot(previous);
      const changed = this.snapshot !== previous;
      return wizardActionSuccess(
        changed,
        false,
        changed ? this.notifySnapshots() : EMPTY,
      );
    }
    this.wizardPassed[this.wizardStepIndex] = true;
    const intention: WizardIntention = Object.freeze({
      kind: 'complete',
      requestId: this.nextWizardRequestId,
      wizardKey: wizard.key,
      stepId: step.id,
    });
    this.nextWizardRequestId += 1;
    const previous = this.snapshot;
    this.snapshot = this.buildSnapshot(previous);
    const snapshotChanged = this.snapshot !== previous;
    const diagnostics = [
      ...(snapshotChanged ? this.notifySnapshots() : EMPTY),
      ...this.notifyWizardIntentions(intention),
    ];
    return wizardActionSuccess(snapshotChanged, true, diagnostics);
  }

  rejectWizardIntention(requestId: number): WizardActionResult {
    if (this.disposed) return wizardDisposed('rejectWizardIntention');
    const pending = this.wizardPending;
    if (pending === undefined)
      return staleWizardIntention('reject', 'no-pending-intention', requestId);
    if (!Number.isSafeInteger(requestId) || requestId !== pending.requestId)
      return staleWizardIntention('reject', 'request-mismatch', requestId);
    this.wizardPending = undefined;
    this.snapshot = this.buildSnapshot(this.snapshot);
    return wizardActionSuccess(true, false, this.notifySnapshots());
  }

  private requestWizardNavigation(
    action: 'previous' | 'next',
  ): WizardActionResult {
    if (this.disposed)
      return wizardDisposed(
        action === 'previous' ? 'requestWizardPrevious' : 'requestWizardNext',
      );
    const wizard = this.wizard;
    if (wizard === undefined) return wizardActionUnavailable(action);
    if (this.wizardPending !== undefined)
      return wizardActionUnavailable(action, 'intention-pending');
    if (action === 'previous' && this.wizardStepIndex === 0)
      return wizardActionUnavailable(action, 'at-first-step');
    if (action === 'next' && this.wizardStepIndex === wizard.steps.length - 1)
      return wizardActionUnavailable(action, 'at-last-step');
    const from = wizard.steps[this.wizardStepIndex];
    const targetIndex = this.wizardStepIndex + (action === 'previous' ? -1 : 1);
    const to = wizard.steps[targetIndex];
    if (from === undefined || to === undefined)
      return wizardActionUnavailable(action, 'step-unresolved');
    if (action === 'next') {
      const synchronousValid =
        this.scopedIssues(from.scope, this.syncIssues).length === 0;
      const composed = this.getValidationSnapshot(from.scope);
      const gateValid =
        synchronousValid &&
        (this.asyncValidation === undefined ||
          this.asyncValidation.status === 'blocked' ||
          (this.asyncValidation.status === 'settled' && composed.valid));
      if (!gateValid) {
        this.wizardAttempted[this.wizardStepIndex] = true;
        this.forceWizardScope(from.scope);
        const previous = this.snapshot;
        this.snapshot = this.buildSnapshot(previous);
        const changed = this.snapshot !== previous;
        return wizardActionSuccess(
          changed,
          false,
          changed ? this.notifySnapshots() : EMPTY,
        );
      }
    }
    if (!Number.isSafeInteger(this.nextWizardRequestId))
      return wizardRequestExhausted(action);
    if (action === 'next') this.wizardAttempted[this.wizardStepIndex] = true;
    const intention = Object.freeze({
      kind: action,
      requestId: this.nextWizardRequestId,
      wizardKey: wizard.key,
      fromStepId: from.id,
      toStepId: to.id,
    });
    this.nextWizardRequestId += 1;
    this.resumingWizard = false;
    this.wizardPending = intention;
    this.snapshot = this.buildSnapshot(this.snapshot);
    return wizardActionSuccess(true, true, [
      ...this.notifySnapshots(),
      ...this.notifyWizardIntentions(intention),
    ]);
  }

  private forceWizardScope(scope: FormScope): void {
    const parsed = this.parseScope(scope);
    if (parsed.success)
      for (const key of parsed.nodeKeys) this.wizardForcedKeys.add(key);
  }

  private clearWizardStepFocus(stepIndex: number): void {
    const focused = this.focused;
    const step = this.wizard?.steps[stepIndex];
    if (focused === undefined || step === undefined) return;
    const parsed = this.parseScope(step.scope);
    if (parsed.success && parsed.fieldKeys.has(focused))
      this.focused = undefined;
  }

  private notifyWizardIntentions(
    intention: WizardIntention,
  ): readonly Diagnostic[] {
    const diagnostics: Diagnostic[] = [];
    [...this.wizardIntentionListeners].forEach((listener, listenerIndex) => {
      try {
        listener(intention);
      } catch {
        diagnostics.push(
          runtimeDiagnostic(
            'LISTENER_EXCEPTION',
            { channel: 'wizard-intention', listenerIndex },
            'Listener threw an exception.',
            undefined,
            'warning',
          ),
        );
      }
    });
    return freezeDiagnostics(diagnostics);
  }

  private request(
    path: DataPath,
    type: 'set-value' | 'remove-value',
    nextValue?: unknown,
  ): RuntimeActionResult {
    const disposed = this.disposedResult(
      type === 'set-value' ? 'requestSetValue' : 'requestRemoveValue',
    );
    if (disposed) return disposed;
    const key = managedPathKey(path);
    if (key === undefined)
      return actionFailure([
        runtimeDiagnostic(
          'UNKNOWN_RUNTIME_PATH',
          { path: copyPath(path) },
          'Runtime path is not managed.',
        ),
      ]);
    const field = this.fieldByKey.get(key);
    if (field === undefined)
      return actionFailure([
        runtimeDiagnostic(
          'UNKNOWN_RUNTIME_PATH',
          { path: copyPath(path) },
          'Runtime path is not managed.',
        ),
      ]);
    const inactiveAlternative = this.inactiveAlternativeDiagnostic(
      type === 'set-value' ? 'requestSetValue' : 'requestRemoveValue',
      field.path,
      key,
    );
    if (inactiveAlternative !== undefined) {
      return actionFailure([inactiveAlternative]);
    }
    let operationValue = nextValue;
    if (type === 'set-value') {
      if (
        field.kind === 'string-enum-array' ||
        field.kind === 'primitive-array'
      ) {
        const detached =
          field.kind === 'primitive-array'
            ? detachPrimitiveArray(nextValue, field.itemType)
            : detachDenseStringArray(nextValue);
        if (!detached.success) {
          return actionFailure([
            runtimeDiagnostic(
              'INCOMPATIBLE_OPERATION_VALUE',
              {
                field: field.name,
                fieldType: fieldType(field),
                ...describeActualValue(nextValue),
                ...(detached.defect ?? {}),
              },
              'Operation value is incompatible with the field.',
              field.path,
            ),
          ]);
        }
        operationValue = detached.value;
      } else if (field.kind === 'structured-value') {
        const captured = captureStructured(field.shape, nextValue);
        if (!captured)
          return actionFailure([
            runtimeDiagnostic(
              'INCOMPATIBLE_OPERATION_VALUE',
              { field: field.name, fieldType: field.kind },
              'Invalid structured value.',
              field.path,
            ),
          ]);
        operationValue = captured.value;
      } else if (!compatible(field, nextValue)) {
        return actionFailure([
          runtimeDiagnostic(
            'INCOMPATIBLE_OPERATION_VALUE',
            {
              field: field.name,
              fieldType: fieldType(field),
              ...describeActualValue(nextValue),
            },
            'Operation value is incompatible with the field.',
            field.path,
          ),
        ]);
      }
    }
    const snapshot = this.snapshotByKey.get(key) as
      FieldRuntimeSnapshot | undefined;
    if (snapshot === undefined) {
      return actionFailure([
        runtimeDiagnostic(
          'UNKNOWN_RUNTIME_PATH',
          { path: copyPath(path) },
          'Runtime path is not managed.',
        ),
      ]);
    }
    if (
      snapshot.presence.kind === 'blocked' &&
      snapshot.presence.reason === 'incompatible-ancestor'
    ) {
      return actionFailure([
        incompatibleRuntimeAncestor(
          type === 'set-value' ? 'requestSetValue' : 'requestRemoveValue',
          field.path,
          snapshot.presence.at,
          this.value,
        ),
      ]);
    }
    const inactive = inactiveRuntimeField(
      type === 'set-value' ? 'requestSetValue' : 'requestRemoveValue',
      snapshot,
    );
    if (inactive !== undefined) return actionFailure([inactive]);
    if (
      type === 'remove-value' &&
      (snapshot.presence.kind === 'missing' ||
        snapshot.presence.kind === 'blocked')
    ) {
      return actionSuccess(false, false);
    }
    const present = snapshot.presence.kind === 'value';
    const actual: unknown =
      snapshot.presence.kind === 'value' ? snapshot.presence.value : undefined;
    if (
      (type === 'set-value' &&
        present &&
        ((field.kind === 'structured-value' && Object.is(actual, nextValue)) ||
          Object.is(actual, operationValue) ||
          (field.kind === 'string-enum-array' &&
            orderedDenseStringArraysEqual(actual, operationValue)) ||
          (field.kind === 'primitive-array' &&
            orderedPrimitiveArraysEqual(
              actual,
              operationValue,
              field.itemType,
            )))) ||
      (type === 'remove-value' && !present)
    )
      return actionSuccess(false, false);
    const expectation = present
      ? Object.freeze({ kind: 'value' as const, value: actual })
      : Object.freeze({ kind: 'missing' as const });
    const operation = Object.freeze({
      type,
      metadata: Object.freeze({
        id: this.nextOperationId,
        formId: this.options.formId,
      }),
      path: Object.freeze([...field.path]),
      expected: expectation,
      ...(type === 'set-value' ? { value: operationValue } : {}),
      source: 'user' as const,
    }) as FormOperation;
    if (
      type === 'set-value' &&
      this.alternativeOwners.size &&
      typeof actual === 'string' &&
      typeof operationValue === 'string'
    ) {
      const owner = this.nodeByKey.get(
        canonicalDataPathKey(field.path.slice(0, -1)),
      );
      if (
        owner?.kind === 'discriminated-object' &&
        owner.discriminator === field.name
      )
        cleanupSources.set(operation, this.value);
    }
    this.nextOperationId += 1;
    return actionSuccess(false, true, this.notifyOperations(operation));
  }

  private requestCollectionStructural(
    type: 'insert-item' | 'remove-item' | 'move-item',
    address: CollectionItemAddress,
    placement?: CollectionPlacement,
    item?: unknown,
  ): RuntimeActionResult {
    const action =
      type === 'insert-item'
        ? 'requestInsertItem'
        : type === 'remove-item'
          ? 'requestRemoveItem'
          : 'requestMoveItem';
    const disposed = this.disposedResult(action);
    if (disposed) return disposed;
    const parsedAddress = parseRuntimeItemAddress(address, action, 'address');
    if (parsedAddress.address === undefined)
      return actionFailure(parsedAddress.diagnostics);
    const copied = parsedAddress.address;
    const normalizedPlacement =
      type === 'remove-item'
        ? undefined
        : parseRuntimePlacement(
            placement,
            copied.itemId,
            action,
            copied.collectionPath,
          );
    if (
      normalizedPlacement !== undefined &&
      'diagnostics' in normalizedPlacement
    )
      return actionFailure(normalizedPlacement.diagnostics);
    const copiedPlacement = normalizedPlacement;
    const collection = this.collectionDefinition(copied.collectionPath);
    if (collection === undefined) {
      return actionFailure([
        invalidCollectionManaged(action, copied.collectionPath),
      ]);
    }
    const array = this.snapshotByKey.get(collection.key);
    if (
      array?.nodeKind === 'array' &&
      (array.visible === false || array.enabled === false)
    )
      return actionFailure([
        runtimeDiagnostic(
          'INACTIVE_RUNTIME_FIELD',
          { action },
          'Collection is inactive.',
          array.path,
        ),
      ]);
    if (array?.nodeKind !== 'array') {
      return actionFailure([
        invalidCollectionManaged(action, copied.collectionPath),
      ]);
    }
    const missingMaterialization =
      type === 'insert-item' &&
      (copiedPlacement?.kind === 'start' || copiedPlacement?.kind === 'end');
    if (
      array.identityState.kind === 'invalid' ||
      array.presence.kind === 'incompatible' ||
      (array.presence.kind === 'blocked' &&
        (array.presence.reason === 'incompatible-ancestor' ||
          !missingMaterialization)) ||
      (array.presence.kind === 'missing' && !missingMaterialization)
    ) {
      return actionFailure([this.unaddressable(action, collection)]);
    }
    const existing = this.getItemSnapshot(copied);
    if (type !== 'insert-item' && existing === undefined) {
      return actionFailure([this.unaddressable(action, collection)]);
    }
    if (type === 'insert-item' && existing !== undefined) {
      return actionFailure([
        unaddressableDiagnostic(
          action,
          'item-id-already-exists',
          collection.path,
        ),
      ]);
    }
    if (
      copiedPlacement !== undefined &&
      (copiedPlacement.kind === 'before' || copiedPlacement.kind === 'after') &&
      this.getItemSnapshot({
        collectionPath: copied.collectionPath,
        itemId: copiedPlacement.itemId,
      }) === undefined
    ) {
      return actionFailure([
        unaddressableDiagnostic(action, 'anchor-not-found', collection.path),
      ]);
    }
    if (type === 'insert-item') {
      if (!isOrdinaryObject(item)) {
        return actionFailure([
          runtimeDiagnostic(
            'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
            {
              operationType: type,
              reason: 'item-not-object',
              actualType: actualType(item),
            },
            'Collection operation value is incompatible.',
            copied.collectionPath,
          ),
        ]);
      }
      const identity = readOwnDataMember(item, collection.identity.property);
      if (identity.kind !== 'value' || identity.value !== copied.itemId) {
        return actionFailure([
          runtimeDiagnostic(
            'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
            {
              operationType: type,
              reason: 'item-identity-mismatch',
              actualType: actualType(
                identity.kind === 'value' ? identity.value : undefined,
              ),
              identityProperty: collection.identity.property,
            },
            'Collection operation value is incompatible.',
            copied.collectionPath,
          ),
        ]);
      }
    }
    const operation = Object.freeze({
      type,
      metadata: Object.freeze({
        id: this.nextOperationId,
        formId: this.options.formId,
      }),
      collectionPath: copied.collectionPath,
      identityProperty: collection.identity.property,
      itemId: copied.itemId,
      ...(type === 'insert-item' ? { item, placement: copiedPlacement } : {}),
      ...(type === 'move-item' ? { placement: copiedPlacement } : {}),
      source: 'user' as const,
    }) as FormOperation;
    this.nextOperationId += 1;
    return actionSuccess(false, true, this.notifyOperations(operation));
  }

  protected override buildWizardSnapshot(
    previous?: WizardRuntimeSnapshot,
  ): WizardRuntimeSnapshot | undefined {
    const wizard = this.wizard;
    if (wizard === undefined) return undefined;
    const steps = wizard.steps.map((step, index) => {
      const synchronousIssues = this.scopedIssues(step.scope, this.syncIssues);
      const synchronousValid = synchronousIssues.length === 0;
      const composed = this.getValidationSnapshot(step.scope);
      let state: WizardStepValidationState;
      if (this.asyncValidation === undefined)
        state = synchronousValid ? 'valid' : 'invalid';
      else if (this.asyncValidation.status === 'blocked')
        state = synchronousValid ? 'provisional' : 'invalid';
      else if (this.asyncValidation.status === 'pending') state = 'pending';
      else if (this.asyncValidation.status === 'failed') state = 'failed';
      else state = composed.valid ? 'valid' : 'invalid';
      const attempted = this.wizardAttempted[index] ?? false;
      const passed = this.wizardPassed[index] ?? false;
      const visited = this.wizardVisited[index] ?? false;
      const progress: WizardStepProgress =
        attempted && state === 'invalid'
          ? 'error'
          : passed && (state === 'valid' || state === 'provisional')
            ? 'completed'
            : visited
              ? 'visited'
              : 'unvisited';
      const previousStep = previous?.steps[index];
      const candidateIssues = Object.freeze([...composed.issues]);
      const issues =
        previousStep !== undefined &&
        sameArray(previousStep.validation.issues, candidateIssues)
          ? previousStep.validation.issues
          : candidateIssues;
      const candidateValidation: WizardStepValidationSnapshot = Object.freeze({
        state,
        synchronousValid,
        issues,
        ...(this.asyncValidation === undefined
          ? {}
          : { asyncValidation: this.asyncValidation }),
      });
      const validation =
        previousStep !== undefined &&
        sameWizardStepValidation(previousStep.validation, candidateValidation)
          ? previousStep.validation
          : candidateValidation;
      const candidate: WizardStepSnapshot = Object.freeze({
        key: step.key,
        id: step.id,
        position: index + 1,
        current: index === this.wizardStepIndex,
        visited,
        attempted,
        passed,
        progress,
        validation,
      });
      return previousStep !== undefined &&
        sameWizardStep(previousStep, candidate)
        ? previousStep
        : candidate;
    });
    const sharedSteps =
      previous !== undefined && sameArray(previous.steps, steps)
        ? previous.steps
        : Object.freeze(steps);
    const waiting =
      this.asyncValidation?.status === 'pending' ||
      this.asyncValidation?.status === 'failed';
    const rejected =
      this.asyncValidation?.status === 'settled' &&
      this.asyncIssues.length > 0 &&
      this.scopedIssues(
        wizard.steps[this.wizardStepIndex]!.scope,
        this.asyncIssues,
      ).length > 0;
    const candidateControls = Object.freeze({
      previous: this.wizardPending === undefined && this.wizardStepIndex > 0,
      next:
        !waiting &&
        !rejected &&
        this.wizardPending === undefined &&
        this.wizardStepIndex < wizard.steps.length - 1,
      complete:
        !waiting &&
        !rejected &&
        this.wizardPending === undefined &&
        this.wizardStepIndex === wizard.steps.length - 1,
    });
    const controls =
      previous !== undefined &&
      sameWizardControls(previous.controls, candidateControls)
        ? previous.controls
        : candidateControls;
    const candidate: WizardRuntimeSnapshot = Object.freeze({
      key: wizard.key,
      selectedStepId: wizard.steps[this.wizardStepIndex]?.id ?? '',
      ...(this.initialSelectionCorrection && {
        initialSelectionCorrection: this.initialSelectionCorrection,
      }),
      steps: sharedSteps,
      ...(this.wizardPending === undefined
        ? {}
        : { pendingIntention: this.wizardPending }),
      controls,
      completionAttempted: this.wizardCompletionAttempted,
      showGlobalIssues: this.wizardShowGlobalIssues,
    });
    return previous !== undefined && sameWizardSnapshot(previous, candidate)
      ? previous
      : candidate;
  }

  private scopedIssues(
    scope: FormScope,
    source: readonly ValidationIssue[],
  ): readonly ValidationIssue[] {
    const parsed = this.parseScope(scope);
    if (!parsed.success) return EMPTY;
    return Object.freeze(
      source.filter((issue) => {
        if (issue.path.length === 0) return parsed.includeGlobal;
        const definitionKey = effectiveAssignedIssueKey(
          issue.path,
          this.nodeByKey,
          this.alternativeOwners,
          this.value,
        );
        const runtimeKey = assignedRuntimeIssueKey(
          issue.path,
          this.snapshotByPath,
        );
        return (
          (runtimeKey !== undefined && parsed.nodeKeys.has(runtimeKey)) ||
          (definitionKey !== undefined && parsed.nodeKeys.has(definitionKey))
        );
      }),
    );
  }

  private selectInitialStep(
    requested: number,
    issues: readonly ValidationIssue[],
  ): void {
    const index = this.resumeIndex(requested, issues);
    if (this.wizard && index !== requested) {
      this.initialSelectionCorrection = Object.freeze({
        requestedStepId:
          this.initialSelectionCorrection?.requestedStepId ??
          this.wizard.steps[requested]!.id,
        effectiveStepId: this.wizard.steps[index]!.id,
      });
    }
    this.wizardStepIndex = index;
  }

  private resumeIndex(requested: number, issues: readonly ValidationIssue[]) {
    if (this.wizard && issues.length) {
      for (let i = 0; i < requested; i++) {
        if (this.scopedIssues(this.wizard.steps[i]!.scope, issues).length)
          return i;
      }
    }
    return requested;
  }

  private asyncEligible() {
    if (this.resumingWizard) return true;
    if (this.validationValid) return true;
    const step = this.wizard?.steps[this.wizardStepIndex];
    return (
      !!step &&
      this.syncIssues.length > 0 &&
      !this.syncIssues.some((i) => !i.path.length) &&
      !this.scopedIssues(step.scope, this.syncIssues).length
    );
  }

  private prepareAsyncStart(): AsyncGenerationRecord | undefined {
    this.cancelActiveAsync();
    this.clearAsyncResult();
    const generation = this.asyncGenerations.next();
    if (generation === undefined) {
      this.asyncValidation = Object.freeze({
        status: 'failed',
        generation: this.asyncGenerations.last(),
        reason: 'generation-exhausted',
      });
      return undefined;
    }
    const record: AsyncGenerationRecord = {
      generation,
      cancellation: new AsyncCancellationController(),
      completed: false,
    };
    this.activeAsync = record;
    this.asyncValidation = Object.freeze({ status: 'pending', generation });
    return record;
  }

  private cancelActiveAsync(): void {
    const record = this.activeAsync;
    if (record === undefined) return;
    this.activeAsync = undefined;
    record.cancellation.cancel();
  }

  protected override invokeAsync(record: AsyncGenerationRecord): void {
    const validator = this.asyncValidator;
    if (validator === undefined) return;
    const context = Object.freeze({
      generation: record.generation,
      cancellation: record.cancellation.capability,
    });
    let raw: unknown;
    try {
      raw = validator.validate(this.options.schema, this.value, context);
    } catch {
      this.queueAsyncFailure(record, 'exception');
      return;
    }
    let then: unknown;
    try {
      then =
        (typeof raw === 'object' && raw !== null) || typeof raw === 'function'
          ? Reflect.get(raw, 'then')
          : undefined;
    } catch {
      this.queueAsyncFailure(record, 'exception');
      return;
    }
    if (typeof then !== 'function') {
      this.queueAsyncFailure(record, 'invalid-result');
      return;
    }
    const observation = new Promise<unknown>((resolve, reject) => {
      try {
        Reflect.apply(then, raw, [resolve, reject]);
      } catch (error) {
        reject(
          error instanceof Error
            ? error
            : new Error('Asynchronous validator thenable threw.'),
        );
      }
    });
    void observation.then(
      (result) => this.completeAsync(record, result),
      () => this.failAsync(record, 'exception'),
    );
  }

  private queueAsyncFailure(
    record: AsyncGenerationRecord,
    reason: 'exception' | 'invalid-result',
  ): void {
    void Promise.resolve().then(() => this.failAsync(record, reason));
  }

  private completeAsync(record: AsyncGenerationRecord, raw: unknown): void {
    if (!this.isCurrentAsync(record)) return;
    let normalized:
      | { readonly valid: boolean; readonly issues: readonly ValidationIssue[] }
      | undefined;
    try {
      normalized = normalizeAsyncValidationResult(
        raw,
        this.nodeByKey,
        this.snapshotByPath,
      );
    } catch {
      normalized = undefined;
    }
    if (normalized === undefined) {
      this.failAsync(record, 'invalid-result');
      return;
    }
    if (!this.finishAsync(record)) return;
    this.asyncIssues = normalized.issues;
    if (this.resumingWizard) {
      this.resumingWizard = false;
      const provisional = this.wizardStepIndex;
      this.selectInitialStep(provisional, this.asyncIssues);
      if (provisional !== this.wizardStepIndex) {
        this.clearWizardStepFocus(provisional);
        // Before the first navigation, only the provisional selection or
        // an explicit attempt can have forced wizard visibility. Application
        // scopes and touched fields have separate owners.
        if (!this.wizardAttempted[provisional]) this.wizardForcedKeys.clear();
        this.wizardVisited[provisional] = false;
        this.wizardVisited[this.wizardStepIndex] = true;
      }
    }
    const step = this.wizard?.steps[this.wizardStepIndex];
    if (step && this.scopedIssues(step.scope, this.asyncIssues).length) {
      this.forceWizardScope(step.scope);
    }
    this.issues =
      this.asyncIssues.length === 0
        ? this.syncIssues
        : Object.freeze([...this.syncIssues, ...this.asyncIssues]);
    this.asyncValidation = Object.freeze({
      status: 'settled',
      generation: record.generation,
      valid: normalized.valid,
    });
    this.commitAsyncTransition();
  }

  private failAsync(
    record: AsyncGenerationRecord,
    reason: 'exception' | 'invalid-result',
  ): void {
    if (!this.finishAsync(record)) return;
    this.clearAsyncResult();
    this.asyncValidation = Object.freeze({
      status: 'failed',
      generation: record.generation,
      reason,
    });
    this.commitAsyncTransition();
  }

  private finishAsync(record: AsyncGenerationRecord): boolean {
    if (!this.isCurrentAsync(record)) return false;
    record.completed = true;
    this.activeAsync = undefined;
    record.cancellation.release();
    return true;
  }

  private isCurrentAsync(record: AsyncGenerationRecord): boolean {
    return (
      !this.disposed &&
      !record.completed &&
      !record.cancellation.isCancelled() &&
      this.activeAsync === record
    );
  }

  private clearAsyncResult(): void {
    this.asyncIssues = EMPTY;
    this.issues = this.syncIssues;
  }

  private commitAsyncTransition(): void {
    this.snapshot = this.buildSnapshot(this.snapshot);
    this.notifySnapshots();
  }

  protected override pruneScopes(
    previous: ReadonlyMap<string, RuntimeTreeSnapshot>,
  ): boolean {
    if (!this.forcedScopes.size && !this.wizardForcedKeys.size) return false;
    let interactionChanged = false;
    const previousDynamicKeys = new Set<string>();
    const ignoredFields = new Set<string>();
    for (const snapshot of previous.values()) {
      if (snapshot.nodeKind === 'item')
        collectScopeTree(snapshot, previousDynamicKeys, ignoredFields);
    }
    for (const [id, keys] of this.forcedScopes) {
      const retained = new Set(
        [...keys].filter(
          (key) => !previousDynamicKeys.has(key) || this.snapshotByKey.has(key),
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
    return interactionChanged;
  }
  private fieldNames(): ReadonlySet<string> {
    const result = new Set(this.fieldByKey.keys());
    for (const snapshot of this.snapshotByKey.values()) {
      if (snapshot.nodeKind === 'field') result.add(snapshot.key);
    }
    return result;
  }

  private parseScope(scope: unknown): ParsedScope {
    return parseScope(scope, this.nodeByKey, this.snapshotByKey);
  }
}

function blockedAsyncValidation(): AsyncValidationState {
  return Object.freeze({ status: 'blocked', reason: 'sync-invalid' });
}

function normalizeAsyncValidationResult(
  raw: unknown,
  nodes: ReadonlyMap<string, FormNodeDefinition>,
  snapshots: ReadonlyMap<string, RuntimeTreeSnapshot>,
):
  | { readonly valid: boolean; readonly issues: readonly ValidationIssue[] }
  | undefined {
  if (!isRecord(raw)) return undefined;
  const valid = read(raw, 'valid');
  const issuesEntry = read(raw, 'issues');
  if (
    valid.kind !== 'value' ||
    typeof valid.value !== 'boolean' ||
    issuesEntry.kind !== 'value' ||
    !Array.isArray(issuesEntry.value)
  ) {
    return undefined;
  }
  const issues: ValidationIssue[] = [];
  const issueLength = readOwnArrayLength(issuesEntry.value) ?? 0;
  for (let index = 0; index < issueLength; index += 1) {
    const entry = read(issuesEntry.value, String(index));
    if (entry.kind !== 'value') return undefined;
    const normalized = normalizeAsyncIssue(entry.value, index);
    if (!normalized.success) return undefined;
    const path = normalized.issue.path;
    if (
      path.length !== 0 &&
      assignedRuntimeIssueKey(path, snapshots) === undefined &&
      assignedIssueKey(path, nodes) === undefined
    ) {
      return undefined;
    }
    issues.push(normalized.issue);
  }
  return Object.freeze({
    valid: valid.value,
    issues: issues.length === 0 ? EMPTY : Object.freeze(issues),
  });
}

function normalizeAsyncIssue(
  value: unknown,
  issueIndex: number,
): { readonly success: true; readonly issue: ValidationIssue } | InvalidResult {
  const normalized = normalizeIssue(value, issueIndex);
  if (!normalized.success) return normalized;
  const parameters = copyAsyncParameters(normalized.issue.parameters);
  if (parameters === undefined)
    return invalidValidation('invalid-parameters', issueIndex);
  return {
    success: true,
    issue: Object.freeze({
      code: normalized.issue.code,
      path: normalized.issue.path,
      parameters,
      ...(normalized.issue.keyword === undefined
        ? {}
        : { keyword: normalized.issue.keyword }),
      ...(normalized.issue.fallbackMessage === undefined
        ? {}
        : { fallbackMessage: normalized.issue.fallbackMessage }),
    }),
  };
}

function parseRuntimeItemAddress(
  value: unknown,
  action: string,
  exteriorMember: string,
): RuntimeItemAddressParse {
  if (!isOrdinaryObject(value)) {
    return {
      diagnostics: Object.freeze([
        invalidRuntimeTarget(
          action,
          exteriorMember,
          'collection item address',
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
  if (collectionPath === undefined || itemId === undefined) {
    return { diagnostics: Object.freeze(diagnostics) };
  }
  return {
    address: Object.freeze({ collectionPath, itemId }),
    diagnostics: Object.freeze(diagnostics),
  };
}

function hasChildTemplateObject(
  collection: ArrayNodeTemplate,
  path: readonly string[],
): boolean {
  const key = canonicalDataPathKey(path);
  const stack = copyOwnArray(collection.item.children);
  while (stack.length) {
    const node = stack.pop();
    if (!node) break;
    if (node.kind === 'object') {
      if (canonicalDataPathKey(node.relativePath) === key) return true;
      stack.push(...copyOwnArray(node.children));
    }
  }
  return false;
}

function parseRuntimePlacement(
  value: unknown,
  itemId: string,
  action: string,
  dataPath: readonly string[],
): CollectionPlacement | { readonly diagnostics: readonly Diagnostic[] } {
  if (!isOrdinaryObject(value)) {
    return {
      diagnostics: Object.freeze([
        invalidRuntimeTarget(
          action,
          'placement',
          'collection placement',
          'invalid-value',
          dataPath,
          value,
        ),
      ]),
    };
  }
  const kind = readOwnDataMember(value, 'kind');
  if (kind.kind !== 'value') {
    return {
      diagnostics: Object.freeze([
        invalidRuntimeTarget(
          action,
          'placement.kind',
          'collection placement',
          kind.kind === 'accessor' ? 'accessor-member' : 'missing-member',
          dataPath,
        ),
      ]),
    };
  }
  if (kind.value === 'start' || kind.value === 'end') {
    return Object.freeze({ kind: kind.value });
  }
  if (kind.value !== 'before' && kind.value !== 'after') {
    return {
      diagnostics: Object.freeze([
        invalidRuntimeTarget(
          action,
          'placement.kind',
          'collection placement',
          'invalid-value',
          dataPath,
          kind.value,
        ),
      ]),
    };
  }
  const anchor = readOwnDataMember(value, 'itemId');
  if (
    anchor.kind !== 'value' ||
    typeof anchor.value !== 'string' ||
    anchor.value.trim().length === 0
  ) {
    return {
      diagnostics: Object.freeze([
        invalidRuntimeTarget(
          action,
          'placement.itemId',
          'non-blank string',
          anchor.kind === 'accessor'
            ? 'accessor-member'
            : anchor.kind === 'missing'
              ? 'missing-member'
              : 'invalid-value',
          dataPath,
          anchor.kind === 'value' ? anchor.value : undefined,
        ),
      ]),
    };
  }
  if (anchor.value === itemId) {
    return {
      diagnostics: Object.freeze([
        invalidRuntimeTarget(
          action,
          'placement.itemId',
          'different anchor item',
          'self-anchor',
          dataPath,
        ),
      ]),
    };
  }
  return Object.freeze({ kind: kind.value, itemId: anchor.value });
}

function copyAsyncParameters(
  value: Readonly<Record<string, unknown>>,
): Readonly<Record<string, unknown>> | undefined {
  const copied = copyAsyncParameterValue(value, new Set());
  return copied !== undefined && isRecord(copied)
    ? Object.freeze(copied)
    : undefined;
}

function copyAsyncParameterValue(
  value: unknown,
  ancestors: Set<object>,
): unknown {
  if (typeof value !== 'object' || value === null) return value;
  if (ancestors.has(value)) return undefined;
  ancestors.add(value);
  if (Array.isArray(value)) {
    const result: unknown[] = [];
    for (let index = 0; index < value.length; index += 1) {
      const entry = read(value, String(index));
      if (entry.kind !== 'value') {
        ancestors.delete(value);
        return undefined;
      }
      const copied = copyAsyncParameterValue(entry.value, ancestors);
      if (copied === undefined && entry.value !== undefined) {
        ancestors.delete(value);
        return undefined;
      }
      result.push(copied);
    }
    ancestors.delete(value);
    return Object.freeze(result);
  }
  const result: Record<string, unknown> = {};
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string') continue;
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (descriptor === undefined || !descriptor.enumerable) continue;
    if (!('value' in descriptor)) {
      ancestors.delete(value);
      return undefined;
    }
    const copied = copyAsyncParameterValue(descriptor.value, ancestors);
    if (copied === undefined && descriptor.value !== undefined) {
      ancestors.delete(value);
      return undefined;
    }
    Object.defineProperty(result, key, {
      value: copied,
      enumerable: true,
      writable: false,
      configurable: false,
    });
  }
  ancestors.delete(value);
  return Object.freeze(result);
}

function assignedRuntimeIssueKey(
  path: DataPath,
  snapshots: ReadonlyMap<string, RuntimeTreeSnapshot>,
): string | undefined {
  for (let length = path.length; length > 0; length -= 1) {
    const snapshot = snapshots.get(canonicalDataPathKey(path.slice(0, length)));
    if (snapshot !== undefined) return snapshot.key;
  }
  return undefined;
}

function sameWizardStepValidation(
  a: WizardStepValidationSnapshot,
  b: WizardStepValidationSnapshot,
): boolean {
  return (
    a.state === b.state &&
    a.synchronousValid === b.synchronousValid &&
    sameArray(a.issues, b.issues) &&
    a.asyncValidation === b.asyncValidation
  );
}

function sameWizardStep(a: WizardStepSnapshot, b: WizardStepSnapshot): boolean {
  return (
    a.key === b.key &&
    a.id === b.id &&
    a.position === b.position &&
    a.current === b.current &&
    a.visited === b.visited &&
    a.attempted === b.attempted &&
    a.passed === b.passed &&
    a.progress === b.progress &&
    a.validation === b.validation
  );
}

function sameWizardControls(
  a: WizardRuntimeSnapshot['controls'],
  b: WizardRuntimeSnapshot['controls'],
): boolean {
  return (
    a.previous === b.previous && a.next === b.next && a.complete === b.complete
  );
}

function sameWizardSnapshot(
  a: WizardRuntimeSnapshot,
  b: WizardRuntimeSnapshot,
): boolean {
  return (
    a.key === b.key &&
    a.selectedStepId === b.selectedStepId &&
    a.initialSelectionCorrection === b.initialSelectionCorrection &&
    a.steps === b.steps &&
    a.pendingIntention === b.pendingIntention &&
    a.controls === b.controls &&
    a.completionAttempted === b.completionAttempted &&
    a.showGlobalIssues === b.showGlobalIssues
  );
}

function sameSet(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  return a.size === b.size && [...a].every((value) => b.has(value));
}

function collectScopeTree(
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
        stack.push(node.children[index] as RuntimeTreeSnapshot);
      }
    }
  }
}

function parseScope(
  scope: unknown,
  nodes: ReadonlyMap<string, FormNodeDefinition>,
  runtimeSnapshots: ReadonlyMap<string, RuntimeTreeSnapshot>,
): ParsedScope {
  if (!isRecord(scope))
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        runtimeDiagnostic(
          'INVALID_SCOPE',
          {
            member: 'scope',
            expected: 'valid FormScope',
            reason: 'invalid-value',
          },
          'Scope is invalid.',
        ),
      ]),
    };
  const id = read(scope, 'id');
  const pathsEntry = read(scope, 'paths');
  const includeGlobal = read(scope, 'includeGlobalIssues');
  if (
    id.kind !== 'value' ||
    typeof id.value !== 'string' ||
    id.value.length === 0 ||
    pathsEntry.kind !== 'value' ||
    !Array.isArray(pathsEntry.value) ||
    includeGlobal.kind === 'accessor' ||
    (includeGlobal.kind === 'value' && typeof includeGlobal.value !== 'boolean')
  )
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        runtimeDiagnostic(
          'INVALID_SCOPE',
          {
            member: 'scope',
            expected: 'valid FormScope',
            reason: 'invalid-value',
          },
          'Scope is invalid.',
        ),
      ]),
    };
  const nodeKeys = new Set<string>();
  const fieldKeys = new Set<string>();
  const diagnostics: Diagnostic[] = [];
  const paths: readonly unknown[] = pathsEntry.value;
  const pathsLength = readOwnArrayLength(paths) ?? 0;
  for (let index = 0; index < pathsLength; index += 1) {
    const pathEntry = read(paths, String(index));
    const path = pathEntry.kind === 'value' ? pathEntry.value : undefined;
    const staticKey = Array.isArray(path) ? managedPathKey(path) : undefined;
    const staticRuntime =
      staticKey === undefined ? undefined : runtimeSnapshots.get(staticKey);
    const stableNode =
      !Array.isArray(path) && isRecord(path)
        ? (() => {
            const relativePath = readOwnDataMember(path, 'relativePath');
            if (relativePath.kind !== 'missing') {
              const nodeAddress = copyCollectionNodeAddress(path);
              if (nodeAddress === undefined) return undefined;
              return nodeAddress.relativePath.length === 0
                ? runtimeSnapshots.get(
                    canonicalItemKey(
                      nodeAddress.collectionPath,
                      nodeAddress.itemId,
                    ),
                  )
                : runtimeSnapshots.get(
                    canonicalInstanceNodeKey(
                      nodeAddress.collectionPath,
                      nodeAddress.itemId,
                      nodeAddress.relativePath,
                    ),
                  );
            }
            const itemAddress = copyCollectionItemAddress(path);
            return itemAddress === undefined
              ? undefined
              : runtimeSnapshots.get(
                  canonicalItemKey(
                    itemAddress.collectionPath,
                    itemAddress.itemId,
                  ),
                );
          })()
        : undefined;
    if (
      (staticKey === undefined || !nodes.has(staticKey)) &&
      stableNode === undefined
    )
      diagnostics.push(
        runtimeDiagnostic(
          'UNKNOWN_SCOPE_PATH',
          { scopeId: id.value, path: copyPath(path) },
          'Scope path is not managed.',
          undefined,
          'warning',
        ),
      );
    else if (stableNode !== undefined) {
      collectScopeTree(stableNode, nodeKeys, fieldKeys);
    } else if (staticRuntime) {
      collectScopeTree(staticRuntime, nodeKeys, fieldKeys);
    } else if (staticKey !== undefined) {
      // Preserve scope membership for inactive alternatives with no live snapshot.
      for (const node of staticNodes([nodes.get(staticKey)!])) {
        nodeKeys.add(node.key);
        if (
          node.kind !== 'object' &&
          node.kind !== 'discriminated-object' &&
          node.kind !== 'array'
        )
          fieldKeys.add(node.key);
      }
    }
  }
  return {
    success: true,
    id: id.value,
    nodeKeys,
    fieldKeys,
    includeGlobal:
      includeGlobal.kind === 'value' && includeGlobal.value === true,
    diagnostics: freezeDiagnostics(diagnostics),
  };
}

function wizardActionSuccess(
  snapshotChanged: boolean,
  intentionEmitted: boolean,
  diagnostics: readonly Diagnostic[] = EMPTY,
): WizardActionResult {
  return Object.freeze({
    success: true,
    effects: Object.freeze({ snapshotChanged, intentionEmitted }),
    diagnostics: freezeDiagnostics(diagnostics),
  });
}

function wizardActionUnavailable(
  action: 'previous' | 'next' | 'complete',
  reason:
    | 'not-configured'
    | 'at-first-step'
    | 'at-last-step'
    | 'not-last-step'
    | 'intention-pending'
    | 'step-unresolved' = 'not-configured',
): WizardActionResult {
  return Object.freeze({
    success: false,
    effects: Object.freeze({
      snapshotChanged: false,
      intentionEmitted: false,
    }),
    diagnostics: freezeDiagnostics([
      runtimeDiagnostic(
        'WIZARD_ACTION_UNAVAILABLE',
        { action, reason },
        'Wizard action is unavailable.',
      ),
    ]),
  });
}

function staleWizardIntention(
  action: 'confirm' | 'reject',
  reason: 'no-pending-intention' | 'request-mismatch' | 'target-mismatch',
  requestId?: number,
  selectedStepId?: string,
): WizardActionResult {
  return Object.freeze({
    success: false,
    effects: Object.freeze({
      snapshotChanged: false,
      intentionEmitted: false,
    }),
    diagnostics: freezeDiagnostics([
      runtimeDiagnostic(
        'STALE_WIZARD_INTENTION',
        {
          action,
          reason,
          ...(requestId !== undefined && Number.isSafeInteger(requestId)
            ? { requestId }
            : {}),
          ...(selectedStepId !== undefined ? { selectedStepId } : {}),
        },
        'Wizard intention is stale.',
      ),
    ]),
  });
}

function wizardRequestExhausted(
  action: 'previous' | 'next' | 'complete',
): WizardActionResult {
  return Object.freeze({
    success: false,
    effects: Object.freeze({
      snapshotChanged: false,
      intentionEmitted: false,
    }),
    diagnostics: freezeDiagnostics([
      runtimeDiagnostic(
        'WIZARD_REQUEST_EXHAUSTED',
        { action },
        'Wizard request identity is exhausted.',
      ),
    ]),
  });
}

function wizardDisposed(action: string): WizardActionResult {
  return Object.freeze({
    success: false,
    effects: Object.freeze({
      snapshotChanged: false,
      intentionEmitted: false,
    }),
    diagnostics: freezeDiagnostics([
      runtimeDiagnostic('RUNTIME_DISPOSED', { action }, 'Runtime is disposed.'),
    ]),
  });
}

function runtimeFromWizardFailure(
  result: WizardActionResult,
): RuntimeActionResult {
  return Object.freeze({
    success: false,
    effects: Object.freeze({
      snapshotChanged: false,
      operationEmitted: false,
    }),
    diagnostics: result.diagnostics,
  });
}

function asyncRetryUnavailable(
  reason: 'not-configured' | 'sync-invalid' | 'generation-exhausted',
): RuntimeActionResult {
  return actionFailure([
    runtimeDiagnostic(
      'ASYNC_VALIDATION_RETRY_UNAVAILABLE',
      { action: 'retryAsyncValidation', reason },
      'Asynchronous validation cannot be retried.',
    ),
  ]);
}

function initialStep(
  definition: FormDefinition,
  value: object,
): number | InvalidResult {
  const rootPresentation = copyOwnArray(definition.presentation)[0];
  const wizard =
    (readOwnArrayLength(definition.presentation) ?? 0) === 1 &&
    rootPresentation?.kind === 'wizard'
      ? rootPresentation
      : undefined;
  let initialStep = 0;
  const wizardState = read(value, 'wizardState');
  if (wizard === undefined && wizardState.kind !== 'missing')
    return invalidWizardState('wizardState', 'not-applicable');
  if (wizard !== undefined) {
    if (wizardState.kind === 'missing')
      return invalidWizardState('wizardState', 'missing-member');
    if (wizardState.kind === 'accessor')
      return invalidWizardState('wizardState', 'accessor-member');
    if (!isRecord(wizardState.value))
      return invalidWizardState('wizardState', 'invalid-value');
    const selected = read(wizardState.value, 'selectedStepId');
    if (selected.kind === 'missing')
      return invalidWizardState('selectedStepId', 'missing-member');
    if (selected.kind === 'accessor')
      return invalidWizardState('selectedStepId', 'accessor-member');
    if (typeof selected.value !== 'string')
      return invalidWizardState('selectedStepId', 'invalid-value');
    if (!hasExactOwnMembers(wizardState.value, ['selectedStepId']))
      return invalidWizardState('wizardState', 'invalid-value');
    initialStep = copyOwnArray(wizard.steps).findIndex(
      (step) => step.id === selected.value,
    );
    if (initialStep < 0)
      return invalidWizardState('selectedStepId', 'unexpected-initial-step');
  }
  return initialStep;
}
function validateAsync(value: object): InvalidResult | undefined {
  const asyncValidator = read(value, 'asyncValidator');
  if (asyncValidator.kind === 'accessor')
    return {
      success: false,
      diagnostics: freezeDiagnostics([
        invalidOption(
          'asyncValidator',
          'object with callable validate or undefined',
          undefined,
          'accessor-member',
        ),
      ]),
    };
  if (asyncValidator.kind === 'value' && asyncValidator.value !== undefined) {
    const validate = isRecord(asyncValidator.value)
      ? read(asyncValidator.value, 'validate')
      : undefined;
    if (validate?.kind !== 'value' || typeof validate.value !== 'function')
      return {
        success: false,
        diagnostics: freezeDiagnostics([
          invalidOption(
            'asyncValidator',
            'object with callable validate or undefined',
            asyncValidator.value,
          ),
        ]),
      };
  }
  return undefined;
}
