// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type {
  FieldPresence,
  FieldRuntimeSnapshot,
  FieldDefinition,
  FieldTemplate,
  FormRuntime,
  CollectionNodeAddress,
  ChildNodeAddress,
  RuntimeActionResult,
} from '../contracts.js';
import type { SelectionRuntime } from '../selection-runtime.js';
import { compatible } from './field-compatibility.js';
import { inspectPrimitiveArray } from './string-enum-array.js';
import { captureStructured } from './structured-fields.js';

export interface FieldChange {
  readonly dirty: boolean;
  readonly baselinePresence: FieldPresence | undefined;
  readonly canRestore: boolean;
}

type Target = CollectionNodeAddress | ChildNodeAddress;
type Definition = FieldDefinition | FieldTemplate;
interface Saved {
  readonly definition: Definition;
  readonly presence: FieldPresence;
  readonly target: Target | undefined;
  outsideSelection?: true;
  change?: FieldChange;
}

// Keep data on the lifetime of a leaf, never the shared template or its owner.
const saved = new WeakMap<FieldRuntimeSnapshot, Saved>();
const unavailable: FieldChange = Object.freeze({
  dirty: false,
  baselinePresence: undefined,
  canRestore: false,
});

export function rememberBaseline(
  field: FieldRuntimeSnapshot,
  definition: Definition,
  presence: FieldPresence | undefined,
  target?: Target,
) {
  if (!presence) return;
  saved.set(field, { definition, presence, target });
}

// Apply the reduced runtime boundary before exposing the final projection.
export function restrictToItemEdits(fields: readonly FieldRuntimeSnapshot[]) {
  for (const field of fields) {
    const entry = saved.get(field);
    if (entry && (!entry.target || 'kind' in entry.target))
      entry.outsideSelection = true;
  }
}

export function projectBaseline(
  source: FieldRuntimeSnapshot,
  field: FieldRuntimeSnapshot,
) {
  const entry = saved.get(source);
  if (entry)
    rememberBaseline(field, entry.definition, entry.presence, entry.target);
}

export function sameBaseline(
  left: FieldRuntimeSnapshot,
  right: FieldRuntimeSnapshot,
) {
  const a = saved.get(left)?.presence,
    b = saved.get(right)?.presence;
  if (a === b) return true;
  if (!a || !b || a.kind !== b.kind) return false;
  if (a.kind === 'missing') return true;
  if (a.kind === 'value')
    return b.kind === 'value' && Object.is(a.value, b.value);
  return (
    b.kind === 'blocked' &&
    a.reason === b.reason &&
    a.at.length === b.at.length &&
    a.at.every((key, i) => key === b.at[i])
  );
}

// Both inputs have passed structured capture. Compare own JSON members only,
// without sorting, serialization or recursive descent on deep JSON drafts.
export function equalJson(a: unknown, b: unknown): boolean {
  const seen = new Map<object, Set<object>>();
  const stack: [unknown, unknown][] = [[a, b]];
  while (stack.length) {
    const [left, right] = stack.pop()!;
    if (Object.is(left, right)) continue;
    if (
      !left ||
      !right ||
      typeof left !== 'object' ||
      typeof right !== 'object' ||
      Array.isArray(left) !== Array.isArray(right)
    )
      return false;
    const matches = seen.get(left) ?? new Set<object>();
    if (matches.has(right)) continue;
    seen.set(left, matches.add(right));
    const keys = Object.keys(left);
    if (keys.length !== Object.keys(right).length) return false;
    for (const key of keys) {
      if (!Object.hasOwn(right, key)) return false;
      stack.push([
        (left as Record<string, unknown>)[key],
        (right as Record<string, unknown>)[key],
      ]);
    }
  }
  return true;
}

function incompatibleParent(p: FieldPresence) {
  return p.kind === 'blocked' && p.reason === 'incompatible-ancestor';
}

/** Inspect an actual runtime leaf, including its identity-matched saved state. */
export function getFieldChange(field: FieldRuntimeSnapshot): FieldChange {
  const entry = saved.get(field);
  if (!entry) return unavailable;
  if (entry.change) return entry.change;
  const { definition, presence: baseline } = entry;
  const current = field.presence;
  let dirty = field.dirty;
  let writable = !incompatibleParent(current) && !incompatibleParent(baseline);
  if (current.kind === 'blocked' || baseline.kind === 'blocked') {
    dirty = writable && (current.kind === 'value' || baseline.kind === 'value');
  }
  if (dirty && baseline.kind === 'value') {
    if (definition.kind === 'structured-value') {
      const copy = captureStructured(definition.shape, baseline.value);
      writable = !!copy;
      if (copy && current.kind === 'value') {
        const other = captureStructured(definition.shape, current.value);
        if (other) dirty = !equalJson(copy.value, other.value);
      }
    } else {
      writable =
        definition.kind === 'primitive-array'
          ? inspectPrimitiveArray(baseline.value, definition.itemType).success
          : compatible(definition, baseline.value);
    }
  }
  return (entry.change = Object.freeze({
    dirty,
    baselinePresence: baseline,
    canRestore:
      dirty &&
      writable &&
      !entry.outsideSelection &&
      field.visible &&
      field.enabled,
  }));
}

export function getChangedFields(snapshot: {
  readonly fields: readonly FieldRuntimeSnapshot[];
}): readonly FieldRuntimeSnapshot[] {
  return Object.freeze(
    snapshot.fields.filter((field) => getFieldChange(field).dirty),
  );
}

/** Emit a normal controlled intent. Never redirect a stale field to another row. */
export function requestFieldRestore<T extends object>(
  runtime: FormRuntime<T> | SelectionRuntime<T>,
  field: FieldRuntimeSnapshot,
): RuntimeActionResult | undefined {
  const entry = saved.get(field);
  if (
    !entry ||
    !getFieldChange(field).canRestore ||
    !runtime.getSnapshot().fields.includes(field)
  )
    return;
  const { target, presence } = entry;
  if (!target) {
    if ('requestSetValue' in runtime)
      return presence.kind === 'value'
        ? runtime.requestSetValue(field.path, presence.value)
        : runtime.requestRemoveValue(field.path);
    return;
  }
  if ('kind' in target) {
    if ('requestSetChildItemValue' in runtime)
      return presence.kind === 'value'
        ? runtime.requestSetChildItemValue(target, presence.value)
        : runtime.requestRemoveChildItemValue(target);
    return;
  }
  return presence.kind === 'value'
    ? runtime.requestSetItemValue(target, presence.value)
    : runtime.requestRemoveItemValue(target);
}
