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
      const accessor = firstTemplateAccessor(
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
  const stack: Array<{
    readonly parent: object;
    readonly node: FormNodeDefinition;
  }> = [];
  const rootNodes = copyOwnArray(definitions);
  for (let index = rootNodes.length - 1; index >= 0; index -= 1) {
    stack.push({
      parent: root,
      node: rootNodes[index] as FormNodeDefinition,
    });
  }
  while (stack.length > 0) {
    const frame = stack.pop();
    if (frame === undefined) break;
    const entry = readOwnDataMember(frame.parent, frame.node.name);
    if (entry.kind === 'accessor') return frame.node.path;
    if (
      (frame.node.kind === 'object' ||
        frame.node.kind === 'discriminated-object') &&
      entry.kind === 'value' &&
      isOrdinaryObject(entry.value)
    ) {
      const children = copyOwnArray(frame.node.children);
      for (let child = children.length - 1; child >= 0; child -= 1) {
        stack.push({
          parent: entry.value,
          node: children[child] as FormNodeDefinition,
        });
      }
      continue;
    }
    if (
      (frame.node.kind === 'string-enum-array' ||
        frame.node.kind === 'primitive-array') &&
      entry.kind === 'value' &&
      Array.isArray(entry.value)
    ) {
      const length = readOwnArrayLength(entry.value) ?? 0;
      for (let index = 0; index < length; index += 1) {
        if (readOwnDataMember(entry.value, String(index)).kind === 'accessor') {
          return Object.freeze([...copyOwnArray(frame.node.path), index]);
        }
      }
      continue;
    }
    if (
      frame.node.kind !== 'array' ||
      entry.kind !== 'value' ||
      !Array.isArray(entry.value)
    ) {
      continue;
    }
    const identity = inspectCollectionIdentity(
      entry.value,
      frame.node.identity.property,
    );
    if (identity.state.kind !== 'valid') continue;
    for (let index = 0; index < identity.items.length; index += 1) {
      const accessor = firstTemplateAccessor(
        identity.items[index] as object,
        frame.node.item.children,
        frame.node.path,
        index,
      );
      if (accessor !== undefined) return accessor;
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
    const baselineById = new Map<string, object>();
    if (
      baseline.presence.kind === 'array' &&
      baseline.identity.state.kind === 'valid'
    ) {
      for (let index = 0; index < baseline.identity.ids.length; index += 1) {
        baselineById.set(
          baseline.identity.ids[index] as string,
          baseline.identity.items[index] as object,
        );
      }
    }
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
  const structuralDirty = collectionShellDirty(current, baseline);
  const frozenItems = Object.freeze(items);
  const ownIssues = collectionOwnIssues(definition, current, issues);
  const collectionTouched = items.some((item) => item.touched);
  const candidate: ArrayRuntimeSnapshot = Object.freeze({
    nodeKind: 'array',
    key: definition.key,
    path: Object.freeze(copyOwnArray(definition.path as readonly string[])),
    presence: current.presence,
    identityState: current.identity.state,
    dirty: structuralDirty || items.some((item) => item.dirty),
    touched: collectionTouched,
    focused: items.some((item) => item.focused),
    valid:
      ownIssues.length === 0 &&
      current.identity.state.kind === 'valid' &&
      items.every((item) => item.valid),
    issues: ownIssues,
    showIssues:
      ownIssues.length > 0 &&
      (showAll || collectionTouched || forced.has(definition.key)),
    items: frozenItems,
  });
  return previous !== undefined && sameCollectionShell(previous, candidate)
    ? previous
    : candidate;
}

function collectionOwnIssues(
  definition: ArrayNodeDefinition,
  current: Extract<CollectionValueInspection, { readonly success: true }>,
  issues: readonly ValidationIssue[],
): readonly ValidationIssue[] {
  const path = copyOwnArray(definition.path);
  const length = current.identity.ids.length;
  return Object.freeze(
    issues.filter((issue) => {
      if (sameReferences(issue.path, path)) return true;
      if (!startsWithPath(issue.path, path)) return false;
      if (current.identity.state.kind === 'invalid') return true;
      const index = issue.path[path.length];
      return !isItemIndex(index, length);
    }),
  );
}

export function buildItemFieldSnapshots(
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
): readonly FieldRuntimeSnapshot[] {
  const previousByKey = new Map(
    (previous?.fields ?? []).map((field) => [field.key, field]),
  );
  return Object.freeze(
    copyOwnArray(collection.item.fields).map((field) => {
      const key = canonicalInstanceNodeKey(
        collection.path as readonly string[],
        itemId,
        field.relativePath,
      );
      const path = Object.freeze([
        ...copyOwnArray(collection.path),
        index,
        ...copyOwnArray(field.relativePath),
      ]);
      const positionalPrefix = [...copyOwnArray(collection.path), index];
      const presence = resolveTemplateFieldPresence(
        item,
        field,
        positionalPrefix,
      );
      const baselinePresence =
        baselineItem === undefined
          ? undefined
          : resolveTemplateFieldPresence(baselineItem, field, positionalPrefix);
      const ownIssues = Object.freeze(
        issues.filter(
          (issue) =>
            assignedItemTemplateKey(collection, issue.path, index, itemId) ===
            key,
        ),
      );
      const rule = field.visibleWhen;
      const source =
        rule &&
        resolveTemplateFieldPresence(
          item,
          { relativePath: rule.sourcePath },
          positionalPrefix,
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
      rememberBaseline(candidate, field, baselinePresence, {
        collectionPath: collection.path as readonly string[],
        itemId,
        relativePath: field.relativePath,
      });
      const prior = previousByKey.get(key);
      return prior !== undefined && sameFieldSnapshot(prior, candidate)
        ? prior
        : candidate;
    }),
  );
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
  const ownFields = buildItemFieldSnapshots(
    collection,
    item,
    baselineItem,
    itemId,
    index,
    issues,
    touched,
    focused,
    showAll,
    forced,
    previous,
  );
  const fieldsByKey = new Map(ownFields.map((field) => [field.key, field]));
  const children = buildTemplateSnapshots(
    collection,
    collection.item.children,
    item,
    baselineItem,
    itemId,
    index,
    issues,
    fieldsByKey,
    showAll,
    forced,
    touched,
    focused,
    previous,
    reuse,
  );
  const dynamicFields: FieldRuntimeSnapshot[] = [];
  const pending = [...children].reverse();
  while (pending.length > 0) {
    const node = pending.pop();
    if (node === undefined) break;
    if (node.nodeKind === 'field') dynamicFields.push(node);
    else if (
      node.nodeKind === 'object' ||
      node.nodeKind === 'discriminated-object'
    )
      pending.push(...copyOwnArray(node.children).reverse());
    else if (node.nodeKind === 'child-array') {
      for (
        let itemIndex = node.items.length - 1;
        itemIndex >= 0;
        itemIndex -= 1
      ) {
        pending.push(...[...(node.items[itemIndex]?.children ?? [])].reverse());
      }
    }
  }
  const fields = Object.freeze(dynamicFields);
  const dataPath = Object.freeze([...copyOwnArray(collection.path), index]);
  const ownIssues = Object.freeze(
    issues.filter(
      (issue) =>
        assignedItemTemplateKey(collection, issue.path, index, itemId) ===
        undefined,
    ),
  );
  const address = Object.freeze({
    collectionPath: Object.freeze(
      copyOwnArray(collection.path as readonly string[]),
    ),
    itemId,
  });
  const itemTouched = children.some((child) => child.touched);
  const candidate: ItemRuntimeSnapshot = Object.freeze({
    nodeKind: 'item',
    key: canonicalItemKey(address.collectionPath, itemId),
    address,
    index,
    dataPath,
    dirty: children.some((child) => child.dirty),
    touched: itemTouched,
    focused: children.some((child) => child.focused),
    valid: ownIssues.length === 0 && children.every((child) => child.valid),
    issues: ownIssues,
    showIssues:
      ownIssues.length > 0 &&
      (showAll ||
        itemTouched ||
        forced.has(canonicalItemKey(address.collectionPath, itemId))),
    children,
    fields,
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

function firstTemplateAccessor(
  item: object,
  templates: readonly FormNodeTemplate[],
  collectionPath: DataPath,
  index: number,
): DataPath | undefined {
  const stack: Array<{
    readonly parent: object;
    readonly template: FormNodeTemplate;
  }> = [];
  const initialTemplates = copyOwnArray(templates);
  for (let child = initialTemplates.length - 1; child >= 0; child -= 1) {
    stack.push({
      parent: item,
      template: initialTemplates[child] as FormNodeTemplate,
    });
  }
  while (stack.length > 0) {
    const frame = stack.pop();
    if (frame === undefined) break;
    const entry = readOwnDataMember(frame.parent, frame.template.name);
    if (entry.kind === 'accessor') {
      return Object.freeze([
        ...copyOwnArray(collectionPath),
        index,
        ...copyOwnArray(frame.template.relativePath),
      ]);
    }
    if (
      frame.template.kind === 'array' &&
      entry.kind === 'value' &&
      Array.isArray(entry.value)
    ) {
      const identity = inspectCollectionIdentity(
        entry.value,
        frame.template.identity.property,
      );
      if (identity.state.kind === 'valid') {
        const childCollectionPath = [
          ...copyOwnArray(collectionPath),
          index,
          ...copyOwnArray(frame.template.relativePath),
        ];
        for (
          let childIndex = 0;
          childIndex < identity.items.length;
          childIndex += 1
        ) {
          const childAccessor = firstTemplateAccessor(
            identity.items[childIndex] as object,
            frame.template.item.children,
            childCollectionPath,
            childIndex,
          );
          if (childAccessor !== undefined) return childAccessor;
        }
      }
    }
    if (
      frame.template.kind === 'object' &&
      entry.kind === 'value' &&
      isOrdinaryObject(entry.value)
    ) {
      const nestedTemplates = copyOwnArray(frame.template.children);
      for (let child = nestedTemplates.length - 1; child >= 0; child -= 1) {
        stack.push({
          parent: entry.value,
          template: nestedTemplates[child] as FormNodeTemplate,
        });
      }
    }
  }
  return undefined;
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
    return (
      current.identity.ids.length !== baseline.identity.ids.length ||
      current.identity.ids.some(
        (identity, index) => identity !== baseline.identity.ids[index],
      )
    );
  }
  if (current.presence.kind !== baseline.presence.kind) return true;
  if (
    current.presence.kind === 'incompatible' &&
    baseline.presence.kind === 'incompatible'
  ) {
    return !Object.is(current.presence.value, baseline.presence.value);
  }
  if (current.presence.kind === 'array' && baseline.presence.kind === 'array') {
    return !Object.is(current.value, baseline.value);
  }
  if (
    current.presence.kind === 'blocked' &&
    baseline.presence.kind === 'blocked'
  ) {
    if (
      current.presence.reason !== baseline.presence.reason ||
      !sameReferences(current.presence.at, baseline.presence.at)
    )
      return true;
    return (
      current.presence.reason === 'incompatible-ancestor' &&
      !Object.is(current.unavailableValue, baseline.unavailableValue)
    );
  }
  return false;
}

function sameCollectionShell(
  left: ArrayRuntimeSnapshot,
  right: ArrayRuntimeSnapshot,
): boolean {
  return (
    left.key === right.key &&
    sameArrayPresence(left.presence, right.presence) &&
    left.identityState.kind === right.identityState.kind &&
    (left.identityState.kind === 'valid' ||
      (right.identityState.kind === 'invalid' &&
        left.identityState.reason === right.identityState.reason &&
        left.identityState.index === right.identityState.index &&
        left.identityState.firstIndex === right.identityState.firstIndex)) &&
    left.dirty === right.dirty &&
    left.touched === right.touched &&
    left.focused === right.focused &&
    left.valid === right.valid &&
    left.showIssues === right.showIssues &&
    left.issues.length === right.issues.length &&
    left.issues.every((issue, index) => issue === right.issues[index]) &&
    left.items.length === right.items.length &&
    left.items.every((item, index) => item === right.items[index])
  );
}

function sameArrayPresence(left: ArrayPresence, right: ArrayPresence): boolean {
  if (left.kind !== right.kind) return false;
  if (left.kind === 'missing' || left.kind === 'array') return true;
  if (left.kind === 'incompatible') {
    return right.kind === 'incompatible' && Object.is(left.value, right.value);
  }
  return (
    right.kind === 'blocked' &&
    left.reason === right.reason &&
    left.at.length === right.at.length &&
    left.at.every((segment, index) => segment === right.at[index])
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
  let current = item;
  for (let index = 0; index < relativePath.length; index += 1) {
    const property = relativePath[index] as string;
    const entry = readOwnDataMember(current, property);
    if (index === relativePath.length - 1) {
      return entry.kind === 'value'
        ? Object.freeze({ kind: 'value', value: entry.value })
        : Object.freeze({ kind: 'missing' });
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
  if (current.kind !== baseline.kind) return true;
  return (
    current.kind === 'value' &&
    baseline.kind === 'value' &&
    !Object.is(current.value, baseline.value)
  );
}

function assignedItemTemplateKey(
  collection: ArrayNodeDefinition,
  issuePath: DataPath,
  index: number,
  itemId: string,
): string | undefined | null {
  const collectionPath = copyOwnArray(collection.path);
  if (
    !startsWithPath(issuePath, collectionPath) ||
    issuePath[collectionPath.length] !== index
  ) {
    return null;
  }
  const relativePath = issuePath.slice(collectionPath.length + 1);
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
  return best === undefined
    ? undefined
    : canonicalInstanceNodeKey(
        collection.path as readonly string[],
        itemId,
        best.relativePath,
      );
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
  left: ItemRuntimeSnapshot,
  right: ItemRuntimeSnapshot,
): boolean {
  return (
    left.key === right.key &&
    left.index === right.index &&
    sameReferences(left.dataPath, right.dataPath) &&
    left.dirty === right.dirty &&
    left.touched === right.touched &&
    left.focused === right.focused &&
    left.valid === right.valid &&
    left.showIssues === right.showIssues &&
    sameReferences(left.issues, right.issues) &&
    sameTreeLists(left.children, right.children) &&
    left.fields.length === right.fields.length &&
    left.fields.every((field, index) =>
      sameFieldSnapshot(field, right.fields[index] as FieldRuntimeSnapshot),
    )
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
    sameObjectPresence(left.presence, right.presence) &&
    left.dirty === right.dirty &&
    left.touched === right.touched &&
    left.focused === right.focused &&
    left.valid === right.valid &&
    left.showIssues === right.showIssues &&
    sameReferences(left.issues, right.issues) &&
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
    sameFieldPresence(left.presence, right.presence) &&
    sameBaseline(left, right) &&
    left.dirty === right.dirty &&
    left.touched === right.touched &&
    left.focused === right.focused &&
    left.visible === right.visible &&
    left.enabled === right.enabled &&
    left.valid === right.valid &&
    left.showIssues === right.showIssues &&
    sameReferences(left.issues, right.issues)
  );
}

function sameFieldPresence(left: FieldPresence, right: FieldPresence): boolean {
  if (left.kind !== right.kind) return false;
  if (left.kind === 'missing') return true;
  if (left.kind === 'value') {
    return right.kind === 'value' && Object.is(left.value, right.value);
  }
  return (
    right.kind === 'blocked' &&
    left.reason === right.reason &&
    sameReferences(left.at, right.at)
  );
}

export function sameObjectPresence(
  left: ObjectPresence,
  right: ObjectPresence,
): boolean {
  if (left.kind !== right.kind) return false;
  if (left.kind === 'missing' || left.kind === 'object') return true;
  if (left.kind === 'incompatible') {
    return right.kind === 'incompatible' && Object.is(left.value, right.value);
  }
  return (
    right.kind === 'blocked' &&
    left.reason === right.reason &&
    sameReferences(left.at, right.at)
  );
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

function buildTemplateSnapshots(
  collection: ArrayNodeDefinition,
  templates: readonly FormNodeTemplate[],
  item: object,
  baselineItem: object | undefined,
  itemId: string,
  index: number,
  issues: readonly ValidationIssue[],
  fieldsByKey: ReadonlyMap<string, FieldRuntimeSnapshot>,
  showAll: boolean,
  forced: ReadonlySet<string>,
  touched: ReadonlySet<string>,
  focused?: string,
  previous?: ItemRuntimeSnapshot,
  reuse?: ChildReuse,
): readonly NodeRuntimeSnapshot[] {
  const copiedTemplates = copyOwnArray(templates);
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
    const key = canonicalInstanceNodeKey(
      collection.path as readonly string[],
      itemId,
      frame.template.relativePath,
    );
    if (frame.phase === 'enter') {
      if (frame.template.kind === 'array') {
        const address: ChildCollectionAddress = Object.freeze({
          kind: 'child-collection',
          parentCollectionPath: collection.path as readonly string[],
          parentItemId: itemId,
          relativePath: Object.freeze(
            copyOwnArray(frame.template.relativePath),
          ),
        });
        const prior = previousByKey.get(canonicalChildCollectionKey(address));
        frame.output[frame.index] = buildChildCollectionSnapshot(
          frame.template,
          address,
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
        continue;
      }
      if (frame.template.kind !== 'object') {
        frame.output[frame.index] = fieldsByKey.get(
          key,
        ) as FieldRuntimeSnapshot;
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
    const prefix = [...copyOwnArray(collection.path), index];
    const presence = resolveTemplateObjectPresence(
      item,
      frame.template.relativePath,
      prefix,
    );
    const baselinePresence =
      baselineItem === undefined
        ? undefined
        : resolveTemplateObjectPresence(
            baselineItem,
            frame.template.relativePath,
            prefix,
          );
    const ownIssues = Object.freeze(
      issues.filter(
        (issue) =>
          assignedItemTemplateKey(collection, issue.path, index, itemId) ===
          key,
      ),
    );
    const children = Object.freeze(frame.children);
    const objectTouched = children.some((child) => child.touched);
    const candidate: NodeRuntimeSnapshot = Object.freeze({
      nodeKind: 'object',
      key,
      path: Object.freeze([
        ...copyOwnArray(collection.path),
        index,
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
  return Object.freeze(roots);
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
  const segments = copyOwnArray(relativePath);
  let current = item;
  for (let index = 0; index < segments.length; index += 1) {
    const property = segments[index] as string;
    const entry = readOwnDataMember(current, property);
    const path = Object.freeze([
      ...positionalPrefix,
      ...segments.slice(0, index + 1),
    ]);
    if (index === segments.length - 1) {
      if (entry.kind === 'missing') return Object.freeze({ kind: 'missing' });
      if (entry.kind === 'value' && isOrdinaryObject(entry.value)) {
        return Object.freeze({ kind: 'object' });
      }
      return Object.freeze({
        kind: 'incompatible',
        value: entry.kind === 'value' ? entry.value : undefined,
      });
    }
    if (entry.kind === 'missing') {
      return Object.freeze({
        kind: 'blocked',
        reason: 'missing-ancestor',
        at: path,
      });
    }
    if (entry.kind !== 'value' || !isOrdinaryObject(entry.value)) {
      return Object.freeze({
        kind: 'blocked',
        reason: 'incompatible-ancestor',
        at: path,
      });
    }
    current = entry.value;
  }
  return Object.freeze({ kind: 'missing' });
}

export function objectDirty(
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
  const baselineById = new Map<string, object>();
  if (
    baseline?.presence.kind === 'array' &&
    baseline.identity.state.kind === 'valid'
  ) {
    baseline.identity.ids.forEach((id, i) =>
      baselineById.set(id, baseline.identity.items[i] as object),
    );
  }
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
  const ownIssues = Object.freeze(
    issues.filter((issue) => {
      if (sameReferences(issue.path, path)) return true;
      if (!startsWithPath(issue.path, path)) return false;
      if (!currentValid) return true;
      const index = issue.path[path.length];
      return !isItemIndex(index, items.length);
    }),
  );
  const key = canonicalChildCollectionKey(address);
  const isTouched = items.some((item) => item.touched);
  const candidate: ChildArrayRuntimeSnapshot = Object.freeze({
    nodeKind: 'child-array',
    key,
    address,
    path,
    presence: current.presence,
    identityState: current.identity.state,
    dirty:
      (baseline === undefined
        ? false
        : collectionShellDirty(current, baseline)) ||
      items.some((item) => item.dirty),
    touched: isTouched,
    focused: items.some((item) => item.focused),
    valid:
      ownIssues.length === 0 &&
      current.identity.state.kind === 'valid' &&
      items.every((item) => item.valid),
    issues: ownIssues,
    showIssues:
      ownIssues.length > 0 && (showAll || isTouched || forced.has(key)),
    items,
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
  const keyFor = (relativePath: readonly string[]): string =>
    canonicalChildNodeKey({ kind: 'child-node', item: address, relativePath });
  const assignedKey = (issue: ValidationIssue): string | undefined | null => {
    if (!startsWithPath(issue.path, dataPath)) return null;
    const relative = issue.path.slice(dataPath.length);
    if (
      relative.length === 0 ||
      (relative.length === 1 && relative[0] === definition.identity.property)
    )
      return undefined;
    let best: FormNodeTemplate | undefined;
    const stack = copyOwnArray(definition.item.children).reverse();
    while (stack.length > 0) {
      const node = stack.pop();
      if (node === undefined) break;
      if (
        startsWithPath(relative, node.relativePath) &&
        (best === undefined ||
          (readOwnArrayLength(node.relativePath) ?? 0) >
            (readOwnArrayLength(best.relativePath) ?? 0))
      )
        best = node;
      if (node.kind === 'object')
        stack.push(...copyOwnArray(node.children).reverse());
    }
    return best === undefined ? undefined : keyFor(best.relativePath);
  };
  const previousFields = new Map(
    (previous?.fields ?? []).map((field) => [field.key, field]),
  );
  const fields = Object.freeze(
    copyOwnArray(definition.item.fields).map((field) => {
      const key = keyFor(field.relativePath);
      const presence = resolveTemplateFieldPresence(item, field, dataPath);
      const baselinePresence =
        baseline === undefined
          ? undefined
          : resolveTemplateFieldPresence(baseline, field, dataPath);
      const ownIssues = Object.freeze(
        issues.filter((issue) => assignedKey(issue) === key),
      );
      const isTouched = touched.has(key);
      const candidate: FieldRuntimeSnapshot = Object.freeze({
        nodeKind: 'field',
        key,
        path: Object.freeze([...dataPath, ...copyOwnArray(field.relativePath)]),
        presence,
        dirty:
          baselinePresence === undefined
            ? false
            : fieldPresenceDirty(presence, baselinePresence),
        touched: isTouched,
        focused: focused === key,
        visible: true,
        enabled: true,
        valid: ownIssues.length === 0,
        issues: ownIssues,
        showIssues:
          ownIssues.length > 0 && (showAll || isTouched || forced.has(key)),
      });
      rememberBaseline(candidate, field, baselinePresence, {
        kind: 'child-node',
        item: address,
        relativePath: field.relativePath,
      });
      const prior = previousFields.get(key);
      return prior !== undefined && sameFieldSnapshot(prior, candidate)
        ? prior
        : candidate;
    }),
  );
  const fieldMap = new Map(fields.map((field) => [field.key, field]));
  const previousNodes = indexTemplateSnapshots(previous?.children ?? []);
  type ChildFrame =
    | {
        readonly phase: 'enter';
        readonly template: FormNodeTemplate;
        readonly output: NodeRuntimeSnapshot[];
        readonly index: number;
      }
    | {
        readonly phase: 'exit';
        readonly template: Extract<FormNodeTemplate, { kind: 'object' }>;
        readonly output: NodeRuntimeSnapshot[];
        readonly index: number;
        readonly children: NodeRuntimeSnapshot[];
      };
  const childTemplates = copyOwnArray(definition.item.children);
  const roots = new Array<NodeRuntimeSnapshot>(childTemplates.length);
  const stack: ChildFrame[] = [];
  for (let i = childTemplates.length - 1; i >= 0; i -= 1) {
    stack.push({
      phase: 'enter',
      template: childTemplates[i] as FormNodeTemplate,
      output: roots,
      index: i,
    });
  }
  while (stack.length > 0) {
    const frame = stack.pop();
    if (frame === undefined) break;
    const key = keyFor(frame.template.relativePath);
    if (frame.phase === 'enter') {
      if (frame.template.kind !== 'object') {
        frame.output[frame.index] = fieldMap.get(key) as FieldRuntimeSnapshot;
        continue;
      }
      const nestedTemplates = copyOwnArray(frame.template.children);
      const nested = new Array<NodeRuntimeSnapshot>(nestedTemplates.length);
      stack.push({
        phase: 'exit',
        template: frame.template,
        output: frame.output,
        index: frame.index,
        children: nested,
      });
      for (let i = nestedTemplates.length - 1; i >= 0; i -= 1) {
        stack.push({
          phase: 'enter',
          template: nestedTemplates[i] as FormNodeTemplate,
          output: nested,
          index: i,
        });
      }
      continue;
    }
    const nested = Object.freeze(frame.children);
    const presence = resolveTemplateObjectPresence(
      item,
      frame.template.relativePath,
      dataPath,
    );
    const baselinePresence =
      baseline === undefined
        ? undefined
        : resolveTemplateObjectPresence(
            baseline,
            frame.template.relativePath,
            dataPath,
          );
    const nodeIssues = Object.freeze(
      issues.filter((issue) => assignedKey(issue) === key),
    );
    const nodeTouched = nested.some((node) => node.touched);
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
          : objectDirty(presence, baselinePresence, nested),
      touched: nodeTouched,
      focused: nested.some((node) => node.focused),
      valid: nodeIssues.length === 0 && nested.every((node) => node.valid),
      issues: nodeIssues,
      showIssues:
        nodeIssues.length > 0 && (showAll || nodeTouched || forced.has(key)),
      children: nested,
    });
    const prior = previousNodes.get(key);
    frame.output[frame.index] =
      prior !== undefined && sameNodeSnapshot(prior, candidate)
        ? prior
        : candidate;
  }
  const children = Object.freeze(roots);
  const ownIssues = Object.freeze(
    issues.filter((issue) => assignedKey(issue) === undefined),
  );
  const key = canonicalChildItemKey(address);
  const isTouched = children.some((node) => node.touched);
  const candidate: ChildItemRuntimeSnapshot = Object.freeze({
    nodeKind: 'child-item',
    key,
    address,
    index,
    dataPath,
    dirty: children.some((node) => node.dirty),
    touched: isTouched,
    focused: children.some((node) => node.focused),
    valid: ownIssues.length === 0 && children.every((node) => node.valid),
    issues: ownIssues,
    showIssues:
      ownIssues.length > 0 && (showAll || isTouched || forced.has(key)),
    children,
    fields,
  });
  return previous !== undefined &&
    previous.key === candidate.key &&
    previous.index === index &&
    sameReferences(previous.dataPath, dataPath) &&
    previous.dirty === candidate.dirty &&
    previous.touched === candidate.touched &&
    previous.focused === candidate.focused &&
    previous.valid === candidate.valid &&
    previous.showIssues === candidate.showIssues &&
    sameReferences(previous.issues, candidate.issues) &&
    sameTreeLists(previous.children, candidate.children)
    ? previous
    : candidate;
}

function sameChildCollection(
  left: ChildArrayRuntimeSnapshot,
  right: ChildArrayRuntimeSnapshot,
): boolean {
  return (
    left.key === right.key &&
    sameReferences(left.path, right.path) &&
    sameArrayPresence(left.presence, right.presence) &&
    left.identityState.kind === right.identityState.kind &&
    (left.identityState.kind === 'valid' ||
      (right.identityState.kind === 'invalid' &&
        left.identityState.reason === right.identityState.reason &&
        left.identityState.index === right.identityState.index &&
        left.identityState.firstIndex === right.identityState.firstIndex)) &&
    left.dirty === right.dirty &&
    left.touched === right.touched &&
    left.focused === right.focused &&
    left.valid === right.valid &&
    left.showIssues === right.showIssues &&
    sameReferences(left.issues, right.issues) &&
    sameReferences(left.items, right.items)
  );
}
