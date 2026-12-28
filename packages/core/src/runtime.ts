// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only
import { captureStructured } from './internal/structured-fields.js';

import { projectRules, knownRules } from './internal/editor-rules.js';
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
  CollectionNodeAddress,
  CollectionPlacement,
  ControlledFormRuntimeOptions,
  CreateControlledFormRuntimeResult,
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
  FormScope,
  LineageFormScope,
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
  ValidationSnapshot,
  ValidationVisibility,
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
import { diagnostic } from './internal/diagnostics.js';
import { cleanupSources } from './operations.js';
import { createDefinitionView } from './internal/definition-view.js';
import {
  executionDefinition,
  DefinitionCaptureError,
} from './internal/capture-definition.js';
import {
  applyChildCollectionOperation,
  type ParsedChildAction,
} from './internal/child-collection-operation.js';
import {
  type NestedDefinitionDefect,
  inspectCollectionDefinition,
} from './internal/nested-definition.js';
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
  detachDenseStringArray,
  detachPrimitiveArray,
  inspectPrimitiveArray,
  orderedPrimitiveArraysEqual,
  inspectDenseStringArray,
  orderedDenseStringArraysEqual,
} from './internal/string-enum-array.js';

const EMPTY: readonly [] = Object.freeze([]);

interface AsyncGenerationRecord {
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

interface DetachedRuntimeFieldConditions {
  readonly visibleWhen?: DetachedRuntimeFieldCondition;
  readonly enabledWhen?: DetachedRuntimeFieldCondition;
}

function blockedAsyncValidation(): AsyncValidationState {
  return Object.freeze({ status: 'blocked', reason: 'sync-invalid' });
}

export function createControlledFormRuntime<TData extends object>(
  options: ControlledFormRuntimeOptions<TData>,
): CreateControlledFormRuntimeResult<TData> {
  const checked = validateOptions<TData>(options);
  if (!checked.success) return checked;
  const validation = runValidator(
    checked.options.validator,
    checked.options.schema,
    checked.options.value,
    'creation',
    checked.options.definition.nodes,
  );
  if (!validation.success) return failedCreation(validation.diagnostics);
  const runtime = new ControlledRuntime(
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

class ControlledRuntime<TData extends object> implements FormRuntime<TData> {
  private value: Readonly<TData>;
  private baseline: Readonly<TData>;
  private locale: string;
  private visibility: ValidationVisibility;
  private validationValid: boolean;
  private syncIssues: readonly ValidationIssue[];
  private asyncIssues: readonly ValidationIssue[] = EMPTY;
  private issues: readonly ValidationIssue[];
  private snapshot: FormRuntimeSnapshot<TData>;
  private readonly touched = new Set<string>();
  private focused: string | undefined;
  private readonly forcedScopes = new Map<string, ReadonlySet<string>>();
  private readonly wizardForcedKeys = new Set<string>();
  private readonly snapshotListeners = new Set<SnapshotListener<TData>>();
  private readonly operationListeners = new Set<OperationListener>();
  private readonly wizardIntentionListeners =
    new Set<WizardIntentionListener>();
  private readonly nodeByKey: ReadonlyMap<string, FormNodeDefinition>;
  private readonly fieldByKey: ReadonlyMap<string, FieldDefinition>;
  private readonly descendantNodeKeys: ReadonlyMap<string, ReadonlySet<string>>;
  private readonly descendantFieldKeys: ReadonlyMap<
    string,
    ReadonlySet<string>
  >;
  private readonly alternativeOwners: ReadonlyMap<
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
  private snapshotByKey = new Map<string, RuntimeTreeSnapshot>();
  private snapshotByPath = new Map<string, RuntimeTreeSnapshot>();
  private readonly asyncValidator: AsyncSchemaValidator | undefined;
  private readonly asyncGenerations = new AsyncGenerationCounter();
  private asyncValidation: AsyncValidationState | undefined;
  private activeAsync: AsyncGenerationRecord | undefined;
  private nextOperationId = 1;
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
  private disposed = false;

  constructor(
    private readonly options: ControlledFormRuntimeOptions<TData>,
    conditions: ReadonlyMap<string, DetachedRuntimeFieldConditions>,
    validation: ValidValidation,
    initialStep: number,
  ) {
    const rootPresentation = copyOwnArray(options.definition.presentation)[0];
    this.wizard =
      (readOwnArrayLength(options.definition.presentation) ?? 0) === 1 &&
      rootPresentation?.kind === 'wizard'
        ? { ...rootPresentation, steps: copyOwnArray(rootPresentation.steps) }
        : undefined;
    this.wizardVisited = this.wizard?.steps.map(() => false) ?? [];
    this.wizardAttempted = this.wizard?.steps.map(() => false) ?? [];
    this.wizardPassed = this.wizard?.steps.map(() => false) ?? [];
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

  subscribe(listener: SnapshotListener<TData>): SubscribeResult {
    return this.addListener(listener, 'snapshot');
  }

  subscribeOperations(listener: OperationListener): SubscribeResult {
    return this.addListener(listener, 'operation');
  }

  subscribeWizardIntentions(
    listener: WizardIntentionListener,
  ): SubscribeResult {
    return this.addListener(listener, 'wizard-intention');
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
      if (this.wizard === undefined)
        return actionFailure(
          invalidWizardState('wizardSelection', 'not-applicable').diagnostics,
        );
      if (!isRecord(wizardSelectionEntry.value))
        return actionFailure(
          invalidWizardState('wizardSelection', 'invalid-value').diagnostics,
        );
      const request = read(wizardSelectionEntry.value, 'requestId');
      const selected = read(wizardSelectionEntry.value, 'selectedStepId');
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
      if (
        !hasExactOwnMembers(wizardSelectionEntry.value, [
          'requestId',
          'selectedStepId',
        ])
      )
        return actionFailure(
          invalidWizardState('wizardSelection', 'invalid-value').diagnostics,
        );
      const pending = this.wizardPending;
      if (pending === undefined)
        return runtimeFromWizardFailure(
          staleWizardIntention(
            'confirm',
            'no-pending-intention',
            request.value,
          ),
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
      confirmedTargetIndex = this.wizard?.steps.findIndex(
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
    const wizardChanged =
      confirmedTargetIndex !== undefined ||
      (valueChanged && this.wizardPending?.kind === 'next');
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
    if (valueChanged) this.resumingWizard = false;
    this.value = nextValue as Readonly<TData>;
    this.baseline = nextBaseline as Readonly<TData>;
    this.locale = nextLocale;
    this.validationValid = validation.valid;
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
        validation.valid &&
        this.scopedIssues(selected.scope, this.asyncIssues).length
      )
        this.forceWizardScope(selected.scope);
      this.wizardVisited[confirmedTargetIndex] = true;
      this.wizardPending = undefined;
    } else if (valueChanged && this.wizardPending?.kind === 'next') {
      this.wizardPending = undefined;
    }
    if (valueChanged) {
      this.conditionState = evaluateRuntimeFieldConditions(
        this.conditions,
        this.value,
      );
      this.syncIssues = reconcileIssues(this.syncIssues, validation.issues);
      this.asyncIssues = EMPTY;
      this.issues = this.syncIssues;
    }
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
    if (asyncStart !== undefined) this.invokeAsync(asyncStart);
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

  requestSetValue(path: DataPath, value: unknown): RuntimeActionResult {
    return this.request(path, 'set-value', value);
  }

  requestRemoveValue(path: DataPath): RuntimeActionResult {
    return this.request(path, 'remove-value');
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

  focus(target: DataPath | CollectionNodeAddress): RuntimeActionResult {
    return this.interact('focus', target);
  }

  blur(target: DataPath | CollectionNodeAddress): RuntimeActionResult {
    return this.interact('blur', target);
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

  dispose(): RuntimeActionResult {
    if (this.disposed) return actionSuccess(false, false);
    this.cancelActiveAsync();
    this.disposed = true;
    this.snapshotListeners.clear();
    this.operationListeners.clear();
    this.wizardIntentionListeners.clear();
    this.wizardPending = undefined;
    this.wizardStepIndex = 0;
    this.wizardVisited.fill(false);
    this.wizardAttempted.fill(false);
    this.wizardPassed.fill(false);
    this.wizardCompletionAttempted = false;
    this.wizardShowGlobalIssues = false;
    this.forcedScopes.clear();
    this.wizardForcedKeys.clear();
    return actionSuccess(false, false);
  }

  private addListener(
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

  private collectionDefinition(
    path: readonly string[],
  ): Extract<FormNodeDefinition, { kind: 'array' }> | undefined {
    const node = this.nodeByKey.get(canonicalDataPathKey(path));
    return node?.kind === 'array' ? node : undefined;
  }

  private unaddressable(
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

  private inactiveAlternativeDiagnostic(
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

  private interactWithKey(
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

  private commitInteraction(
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

  private buildSnapshot(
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
    const wizardSnapshot = this.buildWizardSnapshot(previous?.wizard);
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

  private buildWizardSnapshot(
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

  private rootValidationValid(treeValid = true): boolean {
    const synchronousValid = this.validationValid && treeValid;
    if (this.asyncValidation === undefined) return synchronousValid;
    return (
      this.asyncValidation.status === 'settled' &&
      this.asyncValidation.valid &&
      synchronousValid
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

  private invokeAsync(record: AsyncGenerationRecord): void {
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

  private fieldNames(): ReadonlySet<string> {
    const result = new Set(this.fieldByKey.keys());
    for (const snapshot of this.snapshotByKey.values()) {
      if (snapshot.nodeKind === 'field') result.add(snapshot.key);
    }
    return result;
  }

  private parseScope(scope: unknown): ParsedScope {
    return parseScope(
      scope,
      this.nodeByKey,
      this.descendantNodeKeys,
      this.descendantFieldKeys,
      this.snapshotByKey,
    );
  }

  private notifySnapshots(): readonly Diagnostic[] {
    return notify([...this.snapshotListeners], this.snapshot, 'snapshot');
  }
  private notifyOperations(operation: FormOperation): readonly Diagnostic[] {
    return notify([...this.operationListeners], operation, 'operation');
  }
  private disposedResult(action: string): RuntimeActionResult | undefined {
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
interface InvalidResult {
  readonly success: false;
  readonly diagnostics: readonly Diagnostic[];
}
interface ValidValidation {
  readonly success: true;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly diagnostics: readonly Diagnostic[];
}

function validateOptions<TData extends object>(
  value: unknown,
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
  const rootPresentation = copyOwnArray(options.definition.presentation)[0];
  const wizard =
    (readOwnArrayLength(options.definition.presentation) ?? 0) === 1 &&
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

function normalizeIssue(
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

function managedPathKey(path: unknown): string | undefined {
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

function inactiveRuntimeField(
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

function incompatibleRuntimeAncestor(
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

function invalidRuntimeTarget(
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

interface RuntimeItemAddressParse {
  readonly address?: CollectionItemAddress;
  readonly diagnostics: readonly Diagnostic[];
}

interface RuntimeNodeAddressParse {
  readonly address?: CollectionNodeAddress;
  readonly diagnostics: readonly Diagnostic[];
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

function parseRuntimeStringPath(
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

function parseRuntimeItemId(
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

function invalidCollectionManaged(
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

function unaddressableDiagnostic(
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

type Entry =
  | { readonly kind: 'missing' | 'accessor'; readonly value?: undefined }
  | { readonly kind: 'value'; readonly value: unknown };
function read(object: object, key: PropertyKey): Entry {
  const descriptor = Object.getOwnPropertyDescriptor(object, key);
  return descriptor === undefined
    ? { kind: 'missing' }
    : 'value' in descriptor
      ? { kind: 'value', value: descriptor.value }
      : { kind: 'accessor' };
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function hasExactOwnMembers(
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
function copyPath(path: unknown): readonly unknown[] {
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

function effectiveAssignedIssueKey(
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

function assignedIssueKey(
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
        stack.push(node.children[index] as NodeRuntimeSnapshot);
      }
    }
  }
}
function fieldType(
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
function compatible(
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
function sameArray(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}
function sameSet(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  return a.size === b.size && [...a].every((value) => b.has(value));
}

type ParsedScope =
  | {
      readonly success: true;
      readonly id: string;
      readonly nodeKeys: ReadonlySet<string>;
      readonly fieldKeys: ReadonlySet<string>;
      readonly includeGlobal: boolean;
      readonly diagnostics: readonly Diagnostic[];
    }
  | InvalidResult;
function parseScope(
  scope: unknown,
  nodes: ReadonlyMap<string, FormNodeDefinition>,
  descendantNodes: ReadonlyMap<string, ReadonlySet<string>>,
  descendantFields: ReadonlyMap<string, ReadonlySet<string>>,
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
    } else if (
      staticRuntime?.nodeKind === 'array' ||
      staticRuntime?.nodeKind === 'object' ||
      staticRuntime?.nodeKind === 'discriminated-object'
    ) {
      collectScopeTree(staticRuntime, nodeKeys, fieldKeys);
    } else if (staticKey !== undefined) {
      for (const descendant of descendantNodes.get(staticKey) ?? EMPTY) {
        nodeKeys.add(descendant);
      }
      for (const descendant of descendantFields.get(staticKey) ?? EMPTY) {
        fieldKeys.add(descendant);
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
function actionSuccess(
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
function actionFailure(
  diagnostics: readonly Diagnostic[],
): RuntimeActionResult {
  return Object.freeze({
    success: false,
    effects: Object.freeze({ snapshotChanged: false, operationEmitted: false }),
    diagnostics: freezeDiagnostics(diagnostics),
  });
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
function failedCreation(diagnostics: readonly Diagnostic[]): InvalidResult {
  return Object.freeze({
    success: false,
    diagnostics: freezeDiagnostics(diagnostics),
  });
}
function invalidWizardState(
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
function invalidOption(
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
function invalidValidation(reason: string, issueIndex?: number): InvalidResult {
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
function runtimeDiagnostic(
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
function freezeDiagnostics(
  value: readonly Diagnostic[],
): readonly Diagnostic[] {
  return value.length === 0 ? EMPTY : Object.freeze([...value]);
}
