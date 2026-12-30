import type {
  FormChanges,
  FormRuntimeSnapshot as SelectedSnapshot,
} from '@rabassoft/schema-engine/selection';
import type {
  FormChange,
  FormRuntimeSnapshot as RuntimeSnapshot,
} from '@rabassoft/schema-engine/runtime';
import {
  getFormChanges,
  applyFormOperation,
  applyOperation,
  commitLineageScopeToBaseline,
} from '@rabassoft/schema-engine';
import type {
  ArrayNodeTemplate,
  ChildCollectionPolicy,
  ChildCollectionAddress,
  ChildItemAddress,
  ChildNodeAddress,
  SetChildItemValueOperation,
  RemoveChildItemValueOperation,
  InsertChildItemOperation,
  RemoveChildItemOperation,
  MoveChildItemOperation,
  ChildArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
  ChildCollectionNodeTextResolutionContext,
  ChildCollectionTextResolutionContext,
  LineageScopeTarget,
  LineageFormScope,
  FormOperation,
  FormRuntime,
  FormRuntimeSnapshot,
  OperationListener,
  CollectionItemAddress,
  CollectionNodeAddress,
  CollectionPlacement,
  RuntimeActionResult,
  RuntimeTreeSnapshot,
  ValidationSnapshot,
  FormDefinition,
  ApplyOperationResult,
} from '@rabassoft/schema-engine';

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
type Assert<T extends true> = T;
export type Inventory = [
  Assert<Equal<SelectedSnapshot<object>, FormRuntimeSnapshot<object>>>,
  Assert<Equal<RuntimeSnapshot<object>, FormRuntimeSnapshot<object>>>,
  Assert<Equal<ChildCollectionPolicy['kind'], 'child'>>,
  Assert<Equal<ChildCollectionAddress['kind'], 'child-collection'>>,
  Assert<Equal<ChildItemAddress['kind'], 'child-item'>>,
  Assert<Equal<ChildNodeAddress['kind'], 'child-node'>>,
  Assert<Equal<ArrayNodeTemplate['kind'], 'array'>>,
  Assert<Equal<SetChildItemValueOperation['type'], 'set-child-item-value'>>,
  Assert<
    Equal<RemoveChildItemValueOperation['type'], 'remove-child-item-value'>
  >,
  Assert<Equal<InsertChildItemOperation['type'], 'insert-child-item'>>,
  Assert<Equal<RemoveChildItemOperation['type'], 'remove-child-item'>>,
  Assert<Equal<MoveChildItemOperation['type'], 'move-child-item'>>,
  Assert<Equal<ChildArrayRuntimeSnapshot['nodeKind'], 'child-array'>>,
  Assert<Equal<ChildItemRuntimeSnapshot['nodeKind'], 'child-item'>>,
  Assert<
    Equal<
      ChildCollectionNodeTextResolutionContext['contextKind'],
      'child-collection-node'
    >
  >,
  Assert<
    Equal<
      ChildCollectionTextResolutionContext['contextKind'],
      'child-collection'
    >
  >,
  Assert<
    Equal<
      LineageScopeTarget['kind'],
      | 'static'
      | 'parent-item'
      | 'parent-node'
      | 'child-collection'
      | 'child-item'
      | 'child-node'
    >
  >,
  Assert<Equal<LineageFormScope['targets'][number], LineageScopeTarget>>,
];
export const collection: ChildCollectionAddress = {
  kind: 'child-collection',
  parentCollectionPath: ['sections'],
  parentItemId: 'p',
  relativePath: ['fields'],
};
export const item: ChildItemAddress = {
  kind: 'child-item',
  collection,
  itemId: 'f',
};
export const node: ChildNodeAddress = {
  kind: 'child-node',
  item,
  relativePath: ['label'],
};
export const scope: LineageFormScope = {
  id: 's',
  targets: [collection, item, node, { kind: 'static', path: ['title'] }],
};
const extraItem = {
  collectionPath: ['sections'],
  itemId: 'p',
  kind: 'child-item',
  collection,
};
const extraNode = { ...extraItem, relativePath: ['name'] };
export const oldItem: CollectionItemAddress = extraItem;
export const oldNode: CollectionNodeAddress = extraNode;
export const oldListener: OperationListener = (operation: FormOperation) => {
  void operation.type;
};
export function exhaustive(operation: FormOperation): string {
  switch (operation.type) {
    case 'set-value':
    case 'remove-value':
    case 'set-item-value':
    case 'remove-item-value':
    case 'insert-item':
    case 'remove-item':
    case 'move-item':
    case 'set-child-item-value':
    case 'remove-child-item-value':
    case 'insert-child-item':
    case 'remove-child-item':
    case 'move-child-item':
      return operation.type;
    default: {
      const never: never = operation;
      return never;
    }
  }
}
export function consumer(
  runtime: FormRuntime<object>,
  definition: FormDefinition,
  value: object,
  op: FormOperation,
  placement: CollectionPlacement,
): void {
  const a: ChildArrayRuntimeSnapshot | undefined =
    runtime.getChildCollectionSnapshot(collection);
  const b: ChildItemRuntimeSnapshot | undefined =
    runtime.getChildItemSnapshot(item);
  const c: RuntimeTreeSnapshot | undefined = runtime.getChildNodeSnapshot(node);
  const d: ValidationSnapshot = runtime.getLineageValidationSnapshot(scope);
  const actions: RuntimeActionResult[] = [
    runtime.requestSetChildItemValue(node, 'x'),
    runtime.requestRemoveChildItemValue(node),
    runtime.requestInsertChildItem(collection, 'n', {}, placement),
    runtime.requestRemoveChildItem(item),
    runtime.requestMoveChildItem(item, placement),
    runtime.focusChild(node),
    runtime.blurChild(node),
    runtime.showLineageValidationErrors(scope),
    runtime.resetLineageTouched(scope),
  ];
  const outcomes: ApplyOperationResult<object>[] = [
    applyOperation(value, op),
    applyFormOperation(definition, value, op),
    commitLineageScopeToBaseline(definition, value, value, scope),
  ];
  void [a, b, c, d, actions, outcomes];
}
interface ExpectedMethods {
  getChildCollectionSnapshot(
    address: ChildCollectionAddress,
  ): ChildArrayRuntimeSnapshot | undefined;
  getChildItemSnapshot(
    address: ChildItemAddress,
  ): ChildItemRuntimeSnapshot | undefined;
  getChildNodeSnapshot(
    address: ChildNodeAddress,
  ): RuntimeTreeSnapshot | undefined;
  requestSetChildItemValue(
    target: ChildNodeAddress,
    value: unknown,
  ): RuntimeActionResult;
  requestRemoveChildItemValue(target: ChildNodeAddress): RuntimeActionResult;
  requestInsertChildItem(
    collection: ChildCollectionAddress,
    itemId: string,
    item: unknown,
    placement: CollectionPlacement,
  ): RuntimeActionResult;
  requestRemoveChildItem(target: ChildItemAddress): RuntimeActionResult;
  requestMoveChildItem(
    target: ChildItemAddress,
    placement: CollectionPlacement,
  ): RuntimeActionResult;
  focusChild(target: ChildNodeAddress): RuntimeActionResult;
  blurChild(target: ChildNodeAddress): RuntimeActionResult;
  getLineageValidationSnapshot(scope: LineageFormScope): ValidationSnapshot;
  showLineageValidationErrors(scope: LineageFormScope): RuntimeActionResult;
  resetLineageTouched(scope: LineageFormScope): RuntimeActionResult;
}
type Checks = {
  [K in keyof ExpectedMethods]: Equal<
    FormRuntime<object>[K],
    ExpectedMethods[K]
  >;
};
export type ExactMethods = Assert<Equal<Checks[keyof Checks], true>>;

export type AddressAndContextShapes = [
  Assert<
    Equal<ChildCollectionPolicy['parentCollectionPath'], readonly string[]>
  >,
  Assert<Equal<ChildCollectionPolicy['relativePath'], readonly string[]>>,
  Assert<
    Equal<ChildCollectionAddress['parentCollectionPath'], readonly string[]>
  >,
  Assert<Equal<ChildCollectionAddress['parentItemId'], string>>,
  Assert<Equal<ChildCollectionAddress['relativePath'], readonly string[]>>,
  Assert<Equal<ChildItemAddress['collection'], ChildCollectionAddress>>,
  Assert<Equal<ChildItemAddress['itemId'], string>>,
  Assert<Equal<ChildNodeAddress['item'], ChildItemAddress>>,
  Assert<Equal<ChildNodeAddress['relativePath'], readonly string[]>>,
  Assert<Equal<SetChildItemValueOperation['target'], ChildNodeAddress>>,
  Assert<Equal<RemoveChildItemValueOperation['target'], ChildNodeAddress>>,
  Assert<Equal<InsertChildItemOperation['collection'], ChildCollectionAddress>>,
  Assert<Equal<RemoveChildItemOperation['target'], ChildItemAddress>>,
  Assert<Equal<MoveChildItemOperation['target'], ChildItemAddress>>,
  Assert<Equal<ChildArrayRuntimeSnapshot['address'], ChildCollectionAddress>>,
  Assert<Equal<ChildItemRuntimeSnapshot['address'], ChildItemAddress>>,
  Assert<
    Equal<
      ChildCollectionNodeTextResolutionContext['instance'],
      ChildArrayRuntimeSnapshot
    >
  >,
  Assert<
    Equal<
      ChildCollectionTextResolutionContext['instance'],
      ChildArrayRuntimeSnapshot
    >
  >,
];
export const invalidNumericAddress: ChildCollectionAddress = {
  kind: 'child-collection',
  // @ts-expect-error Stable parent paths are string-only, never positional.
  parentCollectionPath: ['sections', 0],
  parentItemId: 'p',
  relativePath: ['fields'],
};

export type BaselineHelperParameters = Assert<
  Equal<
    Parameters<typeof commitLineageScopeToBaseline>,
    [
      definition: FormDefinition,
      baselineValue: Readonly<object>,
      currentValue: Readonly<object>,
      scope: LineageFormScope,
    ]
  >
>;

import {
  createStructuredDraft,
  type StructuredDraft,
  type StructuredDraftNode,
  type StructuredDraftAction,
} from '@rabassoft/schema-engine';
const draft: StructuredDraft | undefined = createStructuredDraft({
  kind: 'map',
  value: { kind: 'string' },
});
const add: StructuredDraftAction = { kind: 'add', key: 'label' };
const label: StructuredDraftNode | undefined = draft
  ?.edit([], add)
  ?.node(['label']);
void label;

export function compareDocuments(
  definition: FormDefinition,
  baselineValue: object,
  value: object,
) {
  const changes: FormChanges = getFormChanges({
    definition,
    baselineValue,
    value,
  });
  const field: FormChange | undefined = changes.changedFields[0];
  // @ts-expect-error reports are immutable
  changes.changedFields[0] = changes.changedFields[0]!;
  // @ts-expect-error a comparison always needs an explicit baseline
  getFormChanges({ definition, value });
  return field?.path;
}
