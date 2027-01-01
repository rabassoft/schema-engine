// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import { rememberBaseline, sameBaseline } from './field-restoration.js';

import type {
  ArrayNodeDefinition,
  ArrayNodeTemplate,
  ChildArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
  ChildCollectionAddress,
  ChildItemAddress,
  CollectionItemAddress,
  ArrayPresence,
  ArrayRuntimeSnapshot,
  CollectionIdentityState,
  DataPath,
  Diagnostic,
  FieldPresence,
  FieldRuntimeSnapshot,
  FieldTemplate,
  FormNodeDefinition,
  ItemRuntimeSnapshot,
  FormNodeTemplate,
  NodeRuntimeSnapshot,
  ObjectPresence,
  ValidationIssue,
} from '../contracts.js';
import {
  canonicalInstanceNodeKey,
  canonicalChildCollectionKey,
  canonicalChildItemKey,
  canonicalChildNodeKey,
  canonicalItemKey,
} from './collection-address.js';
import { diagnostic } from './diagnostics.js';
import {
  isOrdinaryObject,
  readOwnDataMember,
  readOwnArrayLength,
  copyOwnArray,
} from './path.js';

export type CollectionIdentityDefectReason = Exclude<
  Extract<CollectionIdentityState, { readonly kind: 'invalid' }>['reason'],
  never
>;

export interface CollectionIdentityDefect {
  readonly reason: CollectionIdentityDefectReason;
  readonly index: number;
  readonly firstIndex?: number;
}

export interface CollectionIdentityInspection {
  readonly state: CollectionIdentityState;
  readonly defects: readonly CollectionIdentityDefect[];
  readonly ids: readonly string[];
  readonly items: readonly object[];
}

export interface InspectedCollection {
  readonly definition: ArrayNodeDefinition;
  readonly inspection: CollectionValueInspection;
}

export type CollectionValueInspection =
  | {
      readonly success: true;
      readonly presence: ArrayPresence;
      readonly identity: CollectionIdentityInspection;
      readonly value?: readonly unknown[];
      readonly unavailableValue?: unknown;
    }
  | {
      readonly success: false;
      readonly accessorPath: DataPath;
    };

const VALID_IDENTITY: CollectionIdentityInspection = Object.freeze({
  state: Object.freeze({ kind: 'valid' }),
  defects: Object.freeze([]),
  ids: Object.freeze([]),
  items: Object.freeze([]),
});

export function inspectCollectionValue(
  root: object,
  path: readonly string[],
  identityProperty: string,
): CollectionValueInspection {
  const segments = copyOwnArray(path);
  let current = root;
  for (let index = 0; index < segments.length; index += 1) {
    const property = segments[index] as string;
    const prefix = Object.freeze(segments.slice(0, index + 1));
    const entry = readOwnDataMember(current, property);
    if (entry.kind === 'accessor') {
      return Object.freeze({ success: false, accessorPath: prefix });
    }
    const terminal = index === segments.length - 1;
    if (entry.kind === 'missing') {
      return terminal
        ? successful(Object.freeze({ kind: 'missing' }))
        : successful(
            Object.freeze({
              kind: 'blocked',
              reason: 'missing-ancestor',
              at: prefix,
            }),
          );
    }
    if (terminal) {
      if (!Array.isArray(entry.value)) {
        return successful(
          Object.freeze({ kind: 'incompatible', value: entry.value }),
        );
      }
      return Object.freeze({
        success: true,
        presence: Object.freeze({ kind: 'array' }),
        identity: inspectCollectionIdentity(entry.value, identityProperty),
        value: entry.value,
      });
    }
    if (!isOrdinaryObject(entry.value)) {
      return successful(
        Object.freeze({
          kind: 'blocked',
          reason: 'incompatible-ancestor',
          at: prefix,
        }),
        entry.value,
      );
    }
    current = entry.value;
  }
  return successful(Object.freeze({ kind: 'missing' }));
}

export function inspectDefinedCollections(
  root: object,
  definitions: readonly FormNodeDefinition[],
): readonly InspectedCollection[] {
  const result: InspectedCollection[] = [];
  for (const node of collectionDefinitions(definitions)) {
    const inspection = inspectCollectionValue(
      root,
      node.path as readonly string[],
      node.identity.property,
    );
    result.push(Object.freeze({ definition: node, inspection }));
    if (
      !inspection.success ||
      inspection.presence.kind !== 'array' ||
      inspection.identity.state.kind !== 'valid'
    )
      continue;
    for (let index = 0; index < inspection.identity.items.length; index += 1) {
      const item = inspection.identity.items[index] as object;
      const stack = copyOwnArray(node.item.children).reverse();
      while (stack.length > 0) {
        const template = stack.pop();
        if (template === undefined) break;
        if (template.kind === 'object') {
          stack.push(...copyOwnArray(template.children).reverse());
          continue;
        }
        if (template.kind !== 'array') continue;
        const childInspection = inspectCollectionValue(
          item,
          template.relativePath,
          template.identity.property,
        );
        const path = Object.freeze([
          ...copyOwnArray(node.path),
          index,
          ...copyOwnArray(template.relativePath),
        ]);
        const definition = { ...template, path } as ArrayNodeDefinition;
        result.push(Object.freeze({ definition, inspection: childInspection }));
      }
    }
  }
  return Object.freeze(result);
}

export function collectionDefinitions(
  definitions: readonly FormNodeDefinition[],
): readonly ArrayNodeDefinition[] {
  const result: ArrayNodeDefinition[] = [];
  const stack: FormNodeDefinition[] = [];
  const rootNodes = copyOwnArray(definitions);
  for (let index = rootNodes.length - 1; index >= 0; index -= 1) {
    stack.push(rootNodes[index] as FormNodeDefinition);
  }
  while (stack.length > 0) {
    const node = stack.pop();
    if (node === undefined) break;
    if (node.kind === 'array') {
      result.push(node);
      continue;
    }
    if (node.kind === 'object') {
      const children = copyOwnArray(node.children);
      for (let index = children.length - 1; index >= 0; index -= 1) {
        stack.push(children[index] as FormNodeDefinition);
      }
    }
  }
  return Object.freeze(result);
}

export function firstManagedCollectionAccessor(
  root: object,
  definitions: readonly FormNodeDefinition[],
): DataPath | undefined {
  for (const definition of collectionDefinitions(definitions)) {
    const inspection = inspectCollectionValue(
      root,
      definition.path as readonly string[],
      definition.identity.property,
    );
    if (!inspection.success) return inspection.accessorPath;
    if (
      inspection.presence.kind !== 'array' ||
      inspection.identity.state.kind !== 'valid'
    ) {
      continue;
    }
    const items: readonly object[] = inspection.identity.items;
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index] as object;
      const accessor = findAccessor(
        item,
        definition.item.children,
        definition.path,
        index,
      );
      if (accessor !== undefined) return accessor;
    }
  }
  return undefined;
}

export function firstManagedDataAccessor(
  root: object,
  definitions: readonly FormNodeDefinition[],
): DataPath | undefined {
  return findAccessor(root, definitions);
}

// Iterate object depth. Recursion is limited to the two collection levels.
function findAccessor(
  root: object,
  definitions: readonly (FormNodeDefinition | FormNodeTemplate)[],
  collectionPath?: DataPath,
  index?: number,
): DataPath | undefined {
  type Node = FormNodeDefinition | FormNodeTemplate;
  const stack: { parent: object; node: Node }[] = [];
  function push(parent: object, nodes: readonly Node[]) {
    const children = copyOwnArray(nodes);
    for (let i = children.length - 1; i >= 0; i--)
      stack.push({ parent, node: children[i]! });
  }
  function path(node: Node) {
    return collectionPath === undefined
      ? (node as FormNodeDefinition).path
      : Object.freeze([
          ...copyOwnArray(collectionPath),
          index!,
          ...copyOwnArray((node as FormNodeTemplate).relativePath),
        ]);
  }
  push(root, definitions);
  while (stack.length) {
    const { parent, node } = stack.pop()!;
    const entry = readOwnDataMember(parent, node.name);
    if (entry.kind === 'accessor') return path(node);
    if (entry.kind !== 'value') continue;
    if (
      (node.kind === 'object' || node.kind === 'discriminated-object') &&
      isOrdinaryObject(entry.value)
    ) {
      push(entry.value, node.children);
      continue;
    }
    if (node.kind === 'string-enum-array' || node.kind === 'primitive-array') {
      if (!Array.isArray(entry.value)) continue;
      const length = readOwnArrayLength(entry.value) ?? 0;
      for (let i = 0; i < length; i++) {
        if (readOwnDataMember(entry.value, String(i)).kind === 'accessor')
          return Object.freeze([...copyOwnArray(node.path), i]);
      }
    } else if (node.kind === 'array' && Array.isArray(entry.value)) {
      const identity = inspectCollectionIdentity(
        entry.value,
        node.identity.property,
      );
      if (identity.state.kind !== 'valid') continue;
      const parentPath = path(node);
      for (let i = 0; i < identity.items.length; i++) {
        const accessor = findAccessor(
          identity.items[i]!,
          node.item.children,
          parentPath,
          i,
        );
        if (accessor) return accessor;
      }
    }
  }
  return undefined;
}

export function collectionIdentityDiagnostics(
  collection: ArrayNodeDefinition,
  inspection: CollectionIdentityInspection,
): readonly Diagnostic[] {
  return Object.freeze(
    inspection.defects.map((defect) => {
      const parameters = Object.freeze({
        reason: defect.reason,
        index: defect.index,
        identityProperty: collection.identity.property,
        ...(defect.firstIndex === undefined
          ? {}
          : { firstIndex: defect.firstIndex }),
      });
      const result = diagnostic({
        code: 'INVALID_COLLECTION_IDENTITY',
        severity: 'error',
        source: 'runtime',
        dataPath: collection.path,
        parameters,
        fallbackMessage: 'Collection item identity is invalid.',
      });
      Object.freeze(result.dataPath);
      Object.freeze(result.parameters);
      return Object.freeze(result);
    }),
  );
}

// Only the two adjacent builds of one runtime share these inputs. Never
// attach application values to a definition or its shared indexes.
type ItemInputs = {
  readonly item: object;
  readonly baseline: object | undefined;
};
type ChildInputs = WeakMap<ChildItemRuntimeSnapshot, ItemInputs>;
type ChildReuse = { previous: ChildInputs | undefined; next?: ChildInputs };
export type ItemInputsBySnapshot = WeakMap<
  ItemRuntimeSnapshot,
  ItemInputs & { children?: ChildInputs }
>;

function unchangedInteraction(
  row: ItemRuntimeSnapshot | ChildItemRuntimeSnapshot,
  touched: ReadonlySet<string>,
  focused: string | undefined,
) {
  return row.fields.every(
    (field) =>
      field.touched === touched.has(field.key) &&
      field.focused === (field.key === focused),
  );
}

export function buildCollectionSnapshotShell(
  definition: ArrayNodeDefinition,
  current: CollectionValueInspection,
  baseline: CollectionValueInspection,
  issues: readonly ValidationIssue[] = Object.freeze([]),
  previous?: ArrayRuntimeSnapshot,
  touched: ReadonlySet<string> = new Set(),
  focused?: string,
  showAll = false,
  forced: ReadonlySet<string> = new Set(),
  reuse?: { previous: ItemInputsBySnapshot; next: ItemInputsBySnapshot },
): ArrayRuntimeSnapshot | undefined {
  if (!current.success || !baseline.success) return undefined;
  const addressable =
    current.presence.kind === 'array' &&
    current.identity.state.kind === 'valid';
  const previousItems = new Map(
    (previous?.items ?? []).map((item) => [item.address.itemId, item]),
  );
  const items: ItemRuntimeSnapshot[] = [];
  if (addressable) {
    const baselineById = indexBaseline(baseline);
    for (let index = 0; index < current.identity.ids.length; index += 1) {
      const itemId = current.identity.ids[index] as string;
      const prior = previousItems.get(itemId);
      const item = current.identity.items[index] as object;
      const base = baselineById.get(itemId);
      const old = prior && reuse?.previous.get(prior);
      // Visibility rules are item-local. Issues may depend on siblings, so
      // any issues in either build disable this shortcut for the collection.
      if (
        prior &&
        old &&
        reuse &&
        !issues.length &&
        prior.index === index &&
        old.item === item &&
        old.baseline === base &&
        unchangedInteraction(prior, touched, focused)
      ) {
        items.push(prior);
        reuse.next.set(prior, old);
        continue;
      }
      // Carry the child inputs with their parent when the entire parent is reused.
      const children: ChildReuse | undefined =
        reuse && !issues.length ? { previous: old?.children } : undefined;
      const candidate = buildItemSnapshot(
        definition,
        item,
        base,
        itemId,
        index,
        issues,
        touched,
        focused,
        showAll,
        forced,
        prior,
        children,
      );
      if (!issues.length)
        reuse?.next.set(candidate, {
          item,
          baseline: base,
          ...(children?.next && { children: children.next }),
        });
      items.push(candidate);
    }
  }
  const path = Object.freeze(
    copyOwnArray(definition.path as readonly string[]),
  );
  const candidate: ArrayRuntimeSnapshot = Object.freeze({
    nodeKind: 'array',
    key: definition.key,
    path,
    ...collectionState(
      definition.key,
      path,
      current,
      baseline,
      issues,
      items,
      showAll,
      forced,
    ),
  });
  return previous !== undefined && sameCollectionShell(previous, candidate)
    ? previous
    : candidate;
}

type InspectedValue = Extract<CollectionValueInspection, { success: true }>;

function indexBaseline(baseline: InspectedValue | undefined) {
  const result = new Map<string, object>();
  if (
    baseline?.presence.kind === 'array' &&
    baseline.identity.state.kind === 'valid'
  )
    baseline.identity.ids.forEach((id, i) =>
      result.set(id, baseline.identity.items[i]!),
    );
  return result;
}

function collectionState<
  T extends ItemRuntimeSnapshot | ChildItemRuntimeSnapshot,
>(
  key: string,
  path: DataPath,
  current: InspectedValue,
  baseline: InspectedValue | undefined,
  issues: readonly ValidationIssue[],
  items: readonly T[],
  showAll: boolean,
  forced: ReadonlySet<string>,
) {
  const validIdentity = current.identity.state.kind === 'valid';
  const ownIssues = Object.freeze(
    issues.filter(
      (issue) =>
        startsWithPath(issue.path, path) &&
        (!validIdentity ||
          issue.path.length === path.length ||
          !isItemIndex(issue.path[path.length], items.length)),
    ),
  );
  const touched = items.some((item) => item.touched);
  return {
    presence: current.presence,
    identityState: current.identity.state,
    dirty:
      (baseline !== undefined && collectionShellDirty(current, baseline)) ||
      items.some((item) => item.dirty),
    touched,
    focused: items.some((item) => item.focused),
    valid:
      ownIssues.length === 0 &&
      validIdentity &&
      items.every((item) => item.valid),
    issues: ownIssues,
    showIssues: ownIssues.length > 0 && (showAll || touched || forced.has(key)),
    items: Object.freeze(items),
  };
}

export function buildItemSnapshot(
  collection: ArrayNodeDefinition,
  item: object,
  baselineItem: object | undefined,
  itemId: string,
  index: number,
  issues: readonly ValidationIssue[] = Object.freeze([]),
  touched: ReadonlySet<string> = new Set(),
  focused?: string,
  showAll = false,
  forced: ReadonlySet<string> = new Set(),
  previous?: ItemRuntimeSnapshot,
  reuse?: ChildReuse,
): ItemRuntimeSnapshot {
  const address = Object.freeze({
    collectionPath: Object.freeze(
      copyOwnArray(collection.path as readonly string[]),
    ),
    itemId,
  });
  const dataPath = Object.freeze([...address.collectionPath, index]);
  const key = canonicalItemKey(address.collectionPath, itemId);
  const row = projectRow(
    collection,
    address,
    key,
    dataPath,
    item,
    baselineItem,
    index,
    issues,
    touched,
    focused,
    showAll,
    forced,
    previous,
    reuse,
  );
  const candidate: ItemRuntimeSnapshot = Object.freeze({
    nodeKind: 'item',
    key,
    address,
    index,
    dataPath,
    ...row,
  });
  return previous !== undefined && sameItemSnapshot(previous, candidate)
    ? previous
    : candidate;
}

export function inspectCollectionIdentity(
  value: readonly unknown[],
  identityProperty: string,
): CollectionIdentityInspection {
  const defects: CollectionIdentityDefect[] = [];
  const ids: string[] = [];
  const items: object[] = [];
  const firstById = new Map<string, number>();

  const length = readOwnArrayLength(value) ?? 0;
  for (let index = 0; index < length; index += 1) {
    const slot = readOwnDataMember(value, String(index));
    if (slot.kind === 'missing') {
      defects.push(freezeDefect('sparse-item', index));
      continue;
    }
    if (slot.kind !== 'value' || !isOrdinaryObject(slot.value)) {
      defects.push(freezeDefect('non-object-item', index));
      continue;
    }
    const item = slot.value;
    const identity = readOwnDataMember(item, identityProperty);
    if (identity.kind === 'missing') {
      defects.push(freezeDefect('missing-identity', index));
      continue;
    }
    if (identity.kind === 'accessor') {
      defects.push(freezeDefect('identity-accessor', index));
      continue;
    }
    if (typeof identity.value !== 'string') {
      defects.push(freezeDefect('non-string-identity', index));
      continue;
    }
    if (identity.value.trim().length === 0) {
      defects.push(freezeDefect('blank-identity', index));
      continue;
    }
    const firstIndex = firstById.get(identity.value);
    if (firstIndex !== undefined) {
      defects.push(freezeDefect('duplicate-identity', index, firstIndex));
      continue;
    }
    firstById.set(identity.value, index);
    ids.push(identity.value);
    items.push(item);
  }

  const first = defects[0];
  const state: CollectionIdentityState =
    first === undefined
      ? Object.freeze({ kind: 'valid' })
      : Object.freeze({
          kind: 'invalid',
          reason: first.reason,
          index: first.index,
          ...(first.firstIndex === undefined
            ? {}
            : { firstIndex: first.firstIndex }),
        });
  return Object.freeze({
    state,
    defects: Object.freeze(defects),
    ids: Object.freeze(ids),
    items: Object.freeze(items),
  });
}

function freezeDefect(
  reason: CollectionIdentityDefectReason,
  index: number,
  firstIndex?: number,
): CollectionIdentityDefect {
  return Object.freeze({
    reason,
    index,
    ...(firstIndex === undefined ? {} : { firstIndex }),
  });
}

function successful(
  presence: ArrayPresence,
  unavailableValue?: unknown,
): CollectionValueInspection {
  return Object.freeze({
    success: true,
    presence,
    identity: VALID_IDENTITY,
    ...(unavailableValue === undefined ? {} : { unavailableValue }),
  });
}

function isItemIndex(
  index: string | number | undefined,
  length: number,
): boolean {
  return (
    typeof index === 'number' &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < length
  );
}

function collectionShellDirty(
  current: Extract<CollectionValueInspection, { readonly success: true }>,
  baseline: Extract<CollectionValueInspection, { readonly success: true }>,
): boolean {
  if (
    current.presence.kind === 'array' &&
    baseline.presence.kind === 'array' &&
    current.identity.state.kind === 'valid' &&
    baseline.identity.state.kind === 'valid'
  ) {
    return !sameReferences(current.identity.ids, baseline.identity.ids);
  }
  if (!samePresence(current.presence, baseline.presence)) return true;
  // Invalid arrays and blocked ancestors retain the unavailable input too.
  if (current.presence.kind === 'array') {
    return !Object.is(current.value, baseline.value);
  }
  return (
    current.presence.kind === 'blocked' &&
    current.presence.reason === 'incompatible-ancestor' &&
    !Object.is(current.unavailableValue, baseline.unavailableValue)
  );
}

function sameCollectionShell(
  left: ArrayRuntimeSnapshot | ChildArrayRuntimeSnapshot,
  right: ArrayRuntimeSnapshot | ChildArrayRuntimeSnapshot,
): boolean {
  return (
    left.key === right.key &&
    samePresence(left.presence, right.presence) &&
    left.identityState.kind === right.identityState.kind &&
    (left.identityState.kind === 'valid' ||
      (right.identityState.kind === 'invalid' &&
        left.identityState.reason === right.identityState.reason &&
        left.identityState.index === right.identityState.index &&
        left.identityState.firstIndex === right.identityState.firstIndex)) &&
    sameState(left, right) &&
    sameReferences(left.items, right.items)
  );
}

function resolveTemplateFieldPresence(
  item: object,
  field: Pick<FieldTemplate, 'relativePath'>,
  positionalPrefix: DataPath,
): FieldPresence {
  return resolveFieldPresence(
    item,
    copyOwnArray(field.relativePath),
    positionalPrefix,
  );
}

// Root fields and both item levels share descriptor-only traversal. Prefixes
// affect the diagnostic path, never the object being read.
export function resolveFieldPresence(
  item: object,
  relativePath: DataPath,
  positionalPrefix: DataPath = [],
): FieldPresence {
  return resolvePresence(item, relativePath, positionalPrefix, (entry) =>
    entry.kind === 'value'
      ? Object.freeze({ kind: 'value', value: entry.value })
      : Object.freeze({ kind: 'missing' }),
  );
}

function resolvePresence<T extends FieldPresence | ObjectPresence>(
  item: object,
  relativePath: DataPath,
  positionalPrefix: DataPath,
  leaf: (entry: ReturnType<typeof readOwnDataMember>) => T,
): T | Extract<FieldPresence, { kind: 'missing' | 'blocked' }> {
  let current = item;
  for (let index = 0; index < relativePath.length; index += 1) {
    const property = relativePath[index] as string;
    const entry = readOwnDataMember(current, property);
    if (index === relativePath.length - 1) {
      return leaf(entry);
    }
    const at = Object.freeze([
      ...positionalPrefix,
      ...relativePath.slice(0, index + 1),
    ]);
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

function fieldPresenceDirty(
  current: FieldPresence,
  baseline: FieldPresence,
): boolean {
  if (current.kind === 'blocked' || baseline.kind === 'blocked') return false;
  return !samePresence(current, baseline);
}

function issueTemplate(
  collection: ArrayNodeDefinition | ArrayNodeTemplate,
  issuePath: DataPath,
  dataPath: DataPath,
): FormNodeTemplate | undefined | null {
  if (!startsWithPath(issuePath, dataPath)) return null;
  const relativePath = issuePath.slice(dataPath.length);
  if (
    relativePath.length === 0 ||
    (relativePath.length === 1 &&
      relativePath[0] === collection.identity.property)
  ) {
    return undefined;
  }
  let best: FormNodeTemplate | undefined;
  const stack: FormNodeTemplate[] = copyOwnArray(
    collection.item.children,
  ).reverse();
  while (stack.length > 0) {
    const template = stack.pop();
    if (template === undefined) break;
    if (
      startsWithPath(relativePath, template.relativePath) &&
      (best === undefined ||
        (readOwnArrayLength(template.relativePath) ?? 0) >
          (readOwnArrayLength(best.relativePath) ?? 0))
    ) {
      best = template;
    }
    if (template.kind === 'object') {
      const children = copyOwnArray(template.children);
      for (let child = children.length - 1; child >= 0; child -= 1)
        stack.push(children[child] as FormNodeTemplate);
    }
  }
  return best;
}

function startsWithPath(path: DataPath, prefix: DataPath): boolean {
  const pathCopy = copyOwnArray(path);
  const prefixCopy = copyOwnArray(prefix);
  return (
    pathCopy.length >= prefixCopy.length &&
    prefixCopy.every((segment, index) => segment === pathCopy[index])
  );
}

function sameItemSnapshot(
  left: ItemRuntimeSnapshot | ChildItemRuntimeSnapshot,
  right: ItemRuntimeSnapshot | ChildItemRuntimeSnapshot,
): boolean {
  return (
    left.key === right.key &&
    left.index === right.index &&
    sameReferences(left.dataPath, right.dataPath) &&
    sameState(left, right) &&
    sameTreeLists(left.children, right.children)
  );
}

function sameTreeLists(
  left: readonly NodeRuntimeSnapshot[],
  right: readonly NodeRuntimeSnapshot[],
): boolean {
  return (
    left.length === right.length &&
    left.every((node, index) =>
      sameNodeSnapshot(node, right[index] as NodeRuntimeSnapshot),
    )
  );
}

function sameNodeSnapshot(
  left: NodeRuntimeSnapshot,
  right: NodeRuntimeSnapshot,
): boolean {
  if (left.nodeKind !== right.nodeKind) return false;
  if (left.nodeKind === 'child-array' && right.nodeKind === 'child-array') {
    return sameChildCollection(left, right);
  }
  if (left.nodeKind === 'field' && right.nodeKind === 'field') {
    return sameFieldSnapshot(left, right);
  }
  if (left.nodeKind !== 'object' || right.nodeKind !== 'object') return false;
  return (
    left.key === right.key &&
    sameReferences(left.path, right.path) &&
    samePresence(left.presence, right.presence) &&
    sameState(left, right) &&
    sameTreeLists(left.children, right.children)
  );
}

export function sameFieldSnapshot(
  left: FieldRuntimeSnapshot,
  right: FieldRuntimeSnapshot,
): boolean {
  return (
    left.key === right.key &&
    sameReferences(left.path, right.path) &&
    samePresence(left.presence, right.presence) &&
    sameBaseline(left, right) &&
    left.visible === right.visible &&
    left.enabled === right.enabled &&
    sameState(left, right)
  );
}

type Presence = FieldPresence | ObjectPresence | ArrayPresence;

export function samePresence(left: Presence, right: Presence): boolean {
  if (left.kind !== right.kind) return false;
  switch (left.kind) {
    case 'blocked':
      return (
        right.kind === 'blocked' &&
        left.reason === right.reason &&
        sameReferences(left.at, right.at)
      );
    case 'value':
    case 'incompatible':
      return (
        (right.kind === 'value' || right.kind === 'incompatible') &&
        Object.is(left.value, right.value)
      );
    case 'object':
    case 'array':
    case 'missing':
      return true;
  }
}

export function sameReferences(
  left: readonly unknown[],
  right: readonly unknown[],
): boolean {
  return (
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
}

// Parent and child rows share projection, but use different identity keys
// and restore addresses. Group issues once, preserving validator order.
function isParentRow(
  address: CollectionItemAddress | ChildItemAddress,
): address is CollectionItemAddress {
  return Object.hasOwn(address, 'collectionPath');
}

function projectRow(
  collection: ArrayNodeDefinition | ArrayNodeTemplate,
  address: CollectionItemAddress | ChildItemAddress,
  rowKey: string,
  dataPath: DataPath,
  item: object,
  baselineItem: object | undefined,
  index: number,
  issues: readonly ValidationIssue[],
  touched: ReadonlySet<string>,
  focused: string | undefined,
  showAll: boolean,
  forced: ReadonlySet<string>,
  previous: ItemRuntimeSnapshot | ChildItemRuntimeSnapshot | undefined,
  reuse?: ChildReuse,
) {
  const parentRow = isParentRow(address);
  const keyFor = (relativePath: readonly string[]) =>
    parentRow
      ? canonicalInstanceNodeKey(
          address.collectionPath,
          address.itemId,
          relativePath,
        )
      : canonicalChildNodeKey({
          kind: 'child-node',
          item: address,
          relativePath,
        });
  const grouped = new Map<string | undefined, ValidationIssue[]>();
  for (const issue of issues) {
    const target = issueTemplate(collection, issue.path, dataPath);
    if (target === null) continue;
    const key = target && keyFor(target.relativePath);
    const group = grouped.get(key);
    if (group) group.push(issue);
    else grouped.set(key, [issue]);
  }
  const issuesFor = (key?: string) => Object.freeze(grouped.get(key) ?? []);
  const previousFields = new Map(
    (previous?.fields ?? []).map((field) => [field.key, field]),
  );
  const fields = Object.freeze(
    copyOwnArray(collection.item.fields).map((field) => {
      const key = keyFor(field.relativePath);
      const path = Object.freeze([
        ...dataPath,
        ...copyOwnArray(field.relativePath),
      ]);
      const presence = resolveTemplateFieldPresence(item, field, dataPath);
      const baselinePresence =
        baselineItem === undefined
          ? undefined
          : resolveTemplateFieldPresence(baselineItem, field, dataPath);
      const ownIssues = issuesFor(key);
      const rule = parentRow ? field.visibleWhen : undefined;
      const source =
        rule &&
        resolveTemplateFieldPresence(
          item,
          { relativePath: rule.sourcePath },
          dataPath,
        );
      const visible =
        !rule ||
        (source?.kind === 'value' && Object.is(source.value, rule.equals));
      const isTouched = touched.has(key);
      const candidate: FieldRuntimeSnapshot = Object.freeze({
        nodeKind: 'field',
        key,
        path,
        presence,
        dirty:
          baselinePresence === undefined
            ? false
            : fieldPresenceDirty(presence, baselinePresence),
        touched: isTouched,
        focused: focused === key,
        visible,
        enabled: true,
        valid: ownIssues.length === 0,
        issues: ownIssues,
        showIssues:
          ownIssues.length > 0 && (showAll || isTouched || forced.has(key)),
      });
      rememberBaseline(
        candidate,
        field,
        baselinePresence,
        parentRow
          ? {
              collectionPath: address.collectionPath,
              itemId: address.itemId,
              relativePath: field.relativePath,
            }
          : {
              kind: 'child-node',
              item: address,
              relativePath: field.relativePath,
            },
      );
      const prior = previousFields.get(key);
      return prior !== undefined && sameFieldSnapshot(prior, candidate)
        ? prior
        : candidate;
    }),
  );
  const fieldsByKey = new Map(fields.map((field) => [field.key, field]));
  const copiedTemplates = copyOwnArray(collection.item.children);
  const roots = new Array<NodeRuntimeSnapshot>(copiedTemplates.length);
  const previousByKey = indexTemplateSnapshots(previous?.children ?? []);
  type Frame =
    | {
        readonly phase: 'enter';
        readonly template: FormNodeTemplate;
        readonly output: NodeRuntimeSnapshot[];
        readonly index: number;
      }
    | {
        readonly phase: 'exit';
        readonly template: Extract<FormNodeTemplate, { kind: 'object' }>;
        readonly children: NodeRuntimeSnapshot[];
        readonly output: NodeRuntimeSnapshot[];
        readonly index: number;
      };
  // The parent exposes the flattened fields in tree order, including child rows.
  const orderedFields: FieldRuntimeSnapshot[] = [];
  const stack: Frame[] = [];
  for (
    let rootIndex = copiedTemplates.length - 1;
    rootIndex >= 0;
    rootIndex -= 1
  ) {
    stack.push({
      phase: 'enter',
      template: copiedTemplates[rootIndex] as FormNodeTemplate,
      output: roots,
      index: rootIndex,
    });
  }
  while (stack.length > 0) {
    const frame = stack.pop();
    if (frame === undefined) break;
    const key = keyFor(frame.template.relativePath);
    if (frame.phase === 'enter') {
      if (frame.template.kind === 'array' && parentRow) {
        const childAddress: ChildCollectionAddress = Object.freeze({
          kind: 'child-collection',
          parentCollectionPath: address.collectionPath,
          parentItemId: address.itemId,
          relativePath: Object.freeze(
            copyOwnArray(frame.template.relativePath),
          ),
        });
        const prior = previousByKey.get(
          canonicalChildCollectionKey(childAddress),
        );
        const child = buildChildCollectionSnapshot(
          frame.template,
          childAddress,
          item,
          baselineItem,
          index,
          issues,
          touched,
          focused,
          showAll,
          forced,
          prior?.nodeKind === 'child-array' ? prior : undefined,
          reuse,
        );
        frame.output[frame.index] = child;
        for (const row of child.items) {
          for (const field of row.fields) orderedFields.push(field);
        }
        continue;
      }
      if (frame.template.kind !== 'object') {
        const field = fieldsByKey.get(key) as FieldRuntimeSnapshot;
        frame.output[frame.index] = field;
        orderedFields.push(field);
        continue;
      }
      const nestedTemplates = copyOwnArray(frame.template.children);
      const children = new Array<NodeRuntimeSnapshot>(nestedTemplates.length);
      stack.push({
        phase: 'exit',
        template: frame.template,
        children,
        output: frame.output,
        index: frame.index,
      });
      for (
        let childIndex = nestedTemplates.length - 1;
        childIndex >= 0;
        childIndex -= 1
      ) {
        stack.push({
          phase: 'enter',
          template: nestedTemplates[childIndex] as FormNodeTemplate,
          output: children,
          index: childIndex,
        });
      }
      continue;
    }

    const presence = resolveTemplateObjectPresence(
      item,
      frame.template.relativePath,
      dataPath,
    );
    const baselinePresence =
      baselineItem === undefined
        ? undefined
        : resolveTemplateObjectPresence(
            baselineItem,
            frame.template.relativePath,
            dataPath,
          );
    const ownIssues = issuesFor(key);
    const children = Object.freeze(frame.children);
    const objectTouched = children.some((child) => child.touched);
    const candidate: NodeRuntimeSnapshot = Object.freeze({
      nodeKind: 'object',
      key,
      path: Object.freeze([
        ...dataPath,
        ...copyOwnArray(frame.template.relativePath),
      ]),
      presence,
      dirty:
        baselinePresence === undefined
          ? false
          : objectDirty(presence, baselinePresence, children),
      touched: objectTouched,
      focused: children.some((child) => child.focused),
      valid: ownIssues.length === 0 && children.every((child) => child.valid),
      issues: ownIssues,
      showIssues:
        ownIssues.length > 0 && (showAll || objectTouched || forced.has(key)),
      children,
    });
    const prior = previousByKey.get(key);
    frame.output[frame.index] =
      prior !== undefined && sameNodeSnapshot(prior, candidate)
        ? prior
        : candidate;
  }
  const children = Object.freeze(roots);
  const ownIssues = issuesFor();
  const rowTouched = children.some((node) => node.touched);
  return {
    dirty: children.some((node) => node.dirty),
    touched: rowTouched,
    focused: children.some((node) => node.focused),
    valid: ownIssues.length === 0 && children.every((node) => node.valid),
    issues: ownIssues,
    showIssues:
      ownIssues.length > 0 && (showAll || rowTouched || forced.has(rowKey)),
    children,
    fields: Object.freeze(orderedFields),
  };
}

function indexTemplateSnapshots(
  roots: readonly NodeRuntimeSnapshot[],
): ReadonlyMap<string, NodeRuntimeSnapshot> {
  const result = new Map<string, NodeRuntimeSnapshot>();
  const stack = [...roots].reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    if (node === undefined) break;
    result.set(node.key, node);
    if (node.nodeKind === 'object') {
      for (
        let index = (readOwnArrayLength(node.children) ?? 0) - 1;
        index >= 0;
        index -= 1
      ) {
        stack.push(node.children[index] as NodeRuntimeSnapshot);
      }
    }
  }
  return result;
}

function resolveTemplateObjectPresence(
  item: object,
  relativePath: readonly string[],
  positionalPrefix: DataPath,
): ObjectPresence {
  return resolvePresence(
    item,
    copyOwnArray(relativePath),
    positionalPrefix,
    (entry) => {
      if (entry.kind === 'missing') return Object.freeze({ kind: 'missing' });
      if (entry.kind === 'value' && isOrdinaryObject(entry.value)) {
        return Object.freeze({ kind: 'object' });
      }
      return Object.freeze({
        kind: 'incompatible',
        value: entry.kind === 'value' ? entry.value : undefined,
      });
    },
  );
}

export function objectDirty(
  current: ObjectPresence,
  baseline: ObjectPresence,
  children: readonly NodeRuntimeSnapshot[],
): boolean {
  if (current.kind === 'blocked' || baseline.kind === 'blocked') return false;
  if (!samePresence(current, baseline)) return true;
  return current.kind === 'object' && children.some((child) => child.dirty);
}

function buildChildCollectionSnapshot(
  definition: ArrayNodeTemplate,
  address: ChildCollectionAddress,
  parent: object,
  baselineParent: object | undefined,
  parentIndex: number,
  issues: readonly ValidationIssue[],
  touched: ReadonlySet<string>,
  focused: string | undefined,
  showAll: boolean,
  forced: ReadonlySet<string>,
  previous?: ChildArrayRuntimeSnapshot,
  reuse?: ChildReuse,
): ChildArrayRuntimeSnapshot {
  const prefix: DataPath = [
    ...copyOwnArray(address.parentCollectionPath),
    parentIndex,
  ];
  const path: DataPath = Object.freeze([
    ...prefix,
    ...copyOwnArray(address.relativePath),
  ]);
  const inspect = (
    root: object,
  ): Extract<CollectionValueInspection, { success: true }> => {
    const result = inspectCollectionValue(
      root,
      address.relativePath,
      definition.identity.property,
    );
    if (!result.success)
      throw new Error('Managed child accessor was not rejected.');
    if (result.presence.kind !== 'blocked') return result;
    return {
      ...result,
      presence: Object.freeze({
        ...result.presence,
        at: Object.freeze([...prefix, ...result.presence.at]),
      }),
    };
  };
  const current = inspect(parent);
  const baseline =
    baselineParent === undefined ? undefined : inspect(baselineParent);
  const currentValid =
    current.presence.kind === 'array' &&
    current.identity.state.kind === 'valid';
  const baselineById = indexBaseline(baseline);
  if (reuse) reuse.next ??= new WeakMap();
  const priorById = new Map(
    (previous?.items ?? []).map((item) => [item.address.itemId, item]),
  );
  const items = Object.freeze(
    currentValid
      ? current.identity.ids.map((id, index) => {
          const prior = priorById.get(id);
          const old = prior && reuse?.previous?.get(prior);
          const item = current.identity.items[index] as object;
          const base = baselineById.get(id);
          if (
            reuse &&
            prior &&
            old &&
            old.item === item &&
            old.baseline === base &&
            prior.index === index &&
            previous &&
            sameReferences(previous.path, path) &&
            unchangedInteraction(prior, touched, focused)
          ) {
            reuse.next!.set(prior, old);
            return prior;
          }
          const itemAddress: ChildItemAddress = Object.freeze({
            kind: 'child-item',
            collection: address,
            itemId: id,
          });
          const candidate = buildChildItemSnapshot(
            definition,
            itemAddress,
            item,
            base,
            path,
            index,
            issues,
            touched,
            focused,
            showAll,
            forced,
            prior,
          );
          reuse?.next?.set(candidate, { item, baseline: base });
          return candidate;
        })
      : [],
  );
  const key = canonicalChildCollectionKey(address);
  const candidate: ChildArrayRuntimeSnapshot = Object.freeze({
    nodeKind: 'child-array',
    key,
    address,
    path,
    ...collectionState(
      key,
      path,
      current,
      baseline,
      issues,
      items,
      showAll,
      forced,
    ),
  });
  return previous !== undefined && sameChildCollection(previous, candidate)
    ? previous
    : candidate;
}

function buildChildItemSnapshot(
  definition: ArrayNodeTemplate,
  address: ChildItemAddress,
  item: object,
  baseline: object | undefined,
  collectionPath: DataPath,
  index: number,
  issues: readonly ValidationIssue[],
  touched: ReadonlySet<string>,
  focused: string | undefined,
  showAll: boolean,
  forced: ReadonlySet<string>,
  previous?: ChildItemRuntimeSnapshot,
): ChildItemRuntimeSnapshot {
  const dataPath: DataPath = Object.freeze([
    ...copyOwnArray(collectionPath),
    index,
  ]);
  const key = canonicalChildItemKey(address);
  const candidate: ChildItemRuntimeSnapshot = Object.freeze({
    nodeKind: 'child-item',
    key,
    address,
    index,
    dataPath,
    ...projectRow(
      definition,
      address,
      key,
      dataPath,
      item,
      baseline,
      index,
      issues,
      touched,
      focused,
      showAll,
      forced,
      previous,
    ),
  });
  return previous !== undefined && sameItemSnapshot(previous, candidate)
    ? previous
    : candidate;
}

function sameChildCollection(
  left: ChildArrayRuntimeSnapshot,
  right: ChildArrayRuntimeSnapshot,
): boolean {
  return (
    sameReferences(left.path, right.path) && sameCollectionShell(left, right)
  );
}

type SnapshotState =
  NodeRuntimeSnapshot | ItemRuntimeSnapshot | ChildItemRuntimeSnapshot;
export function sameState(left: SnapshotState, right: SnapshotState): boolean {
  return (
    left.dirty === right.dirty &&
    left.touched === right.touched &&
    left.focused === right.focused &&
    left.valid === right.valid &&
    left.showIssues === right.showIssues &&
    sameReferences(left.issues, right.issues)
  );
}
