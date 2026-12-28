// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type {
  DataPath,
  FieldPresence,
  StructuredJsonValue,
  StructuredShape,
} from '../contracts.js';
import { captureStructured, readStructuredShape } from './structured-fields.js';
import { copyOwnArray } from './path.js';
import { inspectStructuredValueJson } from './structured-value-json.js';

type StructuredJsonObject = Readonly<Record<string, StructuredJsonValue>>;
type MapAction =
  | {
      readonly kind: 'create';
      readonly key: string;
      readonly value: StructuredJsonValue;
    }
  | { readonly kind: 'rename'; readonly from: string; readonly to: string }
  | { readonly kind: 'remove'; readonly key: string };

type MapEditResult =
  | {
      readonly ok: true;
      readonly value: StructuredJsonObject;
      readonly changed: boolean;
    }
  | { readonly ok: false; readonly reason: 'collision' | 'missing' };

/** Operates on an already captured, safe JSON draft; it does not validate values. */
function editStructuredMap(
  object: StructuredJsonObject,
  action: MapAction,
  reserved: readonly string[],
): MapEditResult {
  const has = (key: string): boolean => Object.hasOwn(object, key);
  if (action.kind !== 'create') {
    const source = action.kind === 'rename' ? action.from : action.key;
    if (!has(source)) return { ok: false, reason: 'missing' };
    if (reserved.includes(source)) return { ok: false, reason: 'collision' };
    if (action.kind === 'rename' && action.from === action.to)
      return { ok: true, value: object, changed: false };
  }
  if (action.kind !== 'remove') {
    const destination = action.kind === 'create' ? action.key : action.to;
    if (has(destination) || reserved.includes(destination))
      return { ok: false, reason: 'collision' };
  }

  const result = Object.create(null) as Record<string, StructuredJsonValue>;
  const define = (key: string, value: StructuredJsonValue): void => {
    Object.defineProperty(result, key, {
      value,
      enumerable: true,
      configurable: true,
      writable: true,
    });
  };
  for (const key of Object.keys(object)) {
    const value = Object.getOwnPropertyDescriptor(object, key)!
      .value as StructuredJsonValue;
    if (action.kind === 'remove' && key === action.key) continue;
    if (action.kind === 'rename' && key === action.from) {
      define(action.to, value);
    } else {
      define(key, value);
    }
  }
  if (action.kind === 'create') define(action.key, action.value);
  return { ok: true, value: Object.freeze(result), changed: true };
}

/** Path-copy a captured graph. Earlier versions may still be in flight.
 * Keys are literal own properties, including "__proto__". */
function replaceGraphPath(
  root: StructuredJsonValue,
  path: readonly (string | number)[],
  value: StructuredJsonValue,
): StructuredJsonValue {
  const parents: (StructuredJsonObject | readonly StructuredJsonValue[])[] = [];
  let current: StructuredJsonValue | undefined = root;
  for (const key of path) {
    if (current === null || typeof current !== 'object') return root;
    parents.push(current);
    current = Object.getOwnPropertyDescriptor(current, key)?.value as
      StructuredJsonValue | undefined;
  }
  let next = value;
  for (let i = path.length - 1; i >= 0; i--) {
    const parent = parents[i]!;
    const key = path[i]!;
    if (Array.isArray(parent)) {
      if (typeof key !== 'number') return root;
      const copy: StructuredJsonValue[] = [
        ...(parent as readonly StructuredJsonValue[]),
      ];
      copy[key] = next;
      next = Object.freeze(copy);
    } else {
      const copy = Object.assign(
        Object.create(null) as Record<string, StructuredJsonValue>,
        parent,
      );
      copy[key] = next;
      next = Object.freeze(copy);
    }
  }
  return next;
}

type Selected = StructuredShape | { readonly kind: 'null' };
export interface StructuredDraftNode {
  readonly shape: StructuredShape;
  readonly selected: Selected;
  readonly alternatives: readonly Selected[];
  readonly value: StructuredJsonValue;
}
export type StructuredDraftAction =
  | { readonly kind: 'set'; readonly value: string | number | boolean }
  | { readonly kind: 'select'; readonly index: number }
  | { readonly kind: 'add' | 'remove'; readonly key: string }
  | { readonly kind: 'rename'; readonly from: string; readonly to: string }
  | { readonly kind: 'append' }
  | { readonly kind: 'delete'; readonly index: number }
  | { readonly kind: 'duplicate'; readonly index: number }
  | { readonly kind: 'move'; readonly index: number; readonly to: number };

export interface StructuredDraft {
  readonly value: StructuredJsonValue;
  readonly changed: boolean;
  /** Compare against confirmed presence, before issuing an atomic write. */
  conflictsWith(presence: FieldPresence): boolean;
  node(path: DataPath): StructuredDraftNode | undefined;
  edit(
    path: DataPath,
    action: StructuredDraftAction,
  ): StructuredDraft | undefined;
}
const json = Object.freeze({ kind: 'json' } as const);
const freeTypes: readonly Selected[] = Object.freeze([
  Object.freeze({ kind: 'string' } as const),
  Object.freeze({ kind: 'number' } as const),
  Object.freeze({ kind: 'boolean' } as const),
  Object.freeze({ kind: 'null' } as const),
  Object.freeze({ kind: 'map', value: json } as const),
  Object.freeze({ kind: 'list', item: json } as const),
]);
const empty: readonly never[] = Object.freeze([]);
function initial(shape: Selected): StructuredJsonValue {
  switch (shape.kind) {
    case 'json':
    case 'null':
      return null;
    case 'boolean':
      return false;
    case 'number':
      return 0;
    case 'string':
      return shape.choices?.[0] ?? '';
    case 'list':
      return empty;
    case 'union':
      return initial(shape.branches[0]);
    case 'map':
    case 'record': {
      const value = Object.create(null) as Record<string, StructuredJsonValue>;
      if (shape.kind === 'record')
        for (const c of shape.children)
          if (c.required) value[c.name] = initial(c.shape);
      return Object.freeze(value);
    }
  }
}
function project(
  shape: StructuredShape,
  value: StructuredJsonValue,
): StructuredDraftNode {
  const alternatives =
    shape.kind === 'json'
      ? freeTypes
      : shape.kind === 'union'
        ? shape.branches
        : empty;
  const kind =
    value === null
      ? 'null'
      : Array.isArray(value)
        ? 'list'
        : typeof value === 'object'
          ? 'map'
          : typeof value;
  const selected =
    alternatives.find(
      (s) => s.kind === kind || (kind === 'map' && s.kind === 'record'),
    ) ?? shape;
  return Object.freeze({ value, shape, selected, alternatives });
}
function indexOk(i: number, length: number) {
  return Number.isInteger(i) && i >= 0 && i < length;
}
function locate(root: StructuredDraftNode, path: DataPath) {
  let current = root;
  for (const key of path) {
    const { selected: s, value: v } = current;
    if (
      s.kind === 'list' &&
      typeof key === 'number' &&
      Array.isArray(v) &&
      indexOk(key, v.length)
    ) {
      current = project(s.item, v[key] as StructuredJsonValue);
    } else if (
      (s.kind === 'map' || s.kind === 'record') &&
      typeof key === 'string' &&
      Object.hasOwn(v as object, key)
    ) {
      const child =
        s.kind === 'map'
          ? s.value
          : (s.children.find((c) => c.name === key)?.shape ??
            (s.open ? json : undefined));
      if (!child) return;
      current = project(child, (v as StructuredJsonObject)[key]!);
    } else return;
  }
  return current;
}
function change(
  node: StructuredDraftNode,
  action: StructuredDraftAction,
): StructuredJsonValue | undefined {
  const { value, selected: s, alternatives } = node;
  if (action.kind === 'select') {
    const target = indexOk(action.index, alternatives.length)
      ? alternatives[action.index]
      : undefined;
    return target === s ? value : target && initial(target);
  }
  if (action.kind === 'set') {
    const next = action.value;
    if (
      s.kind === 'number' &&
      typeof next === 'number' &&
      Number.isFinite(next)
    )
      return next;
    if (s.kind === 'boolean' && typeof next === 'boolean') return next;
    if (
      s.kind === 'string' &&
      typeof next === 'string' &&
      (!s.choices || s.choices.includes(next))
    )
      return next;
    return;
  }
  if (s.kind === 'list') {
    const items = [...(value as readonly StructuredJsonValue[])];
    if (action.kind === 'append') items.push(initial(s.item));
    else if (
      action.kind === 'duplicate' ||
      action.kind === 'move' ||
      action.kind === 'delete'
    ) {
      const i = action.index;
      if (!indexOk(i, items.length)) return;
      if (action.kind === 'duplicate') items.splice(i + 1, 0, items[i]!);
      else if (action.kind === 'delete') items.splice(i, 1);
      else {
        if (!indexOk(action.to, items.length)) return;
        items.splice(action.to, 0, items.splice(i, 1)[0]!);
      }
    } else return;
    return Object.freeze(items);
  }
  if (s.kind !== 'record' && s.kind !== 'map') return;
  const open = s.kind === 'map' || s.open;
  const declared = s.kind === 'record' ? s.children : [];
  let op: MapAction;
  if (action.kind === 'rename') {
    if (
      !open ||
      typeof action.from !== 'string' ||
      typeof action.to !== 'string'
    )
      return;
    op = action;
  } else if (action.kind === 'add' || action.kind === 'remove') {
    if (typeof action.key !== 'string') return;
    const child = declared.find((c) => c.name === action.key);
    if (!child && !open) return;
    if (action.kind === 'remove') {
      if (child?.required) return;
      op = { kind: 'remove', key: action.key };
    } else
      op = {
        kind: 'create',
        key: action.key,
        value: initial(s.kind === 'map' ? s.value : (child?.shape ?? json)),
      };
  } else return;
  const result = editStructuredMap(
    value as StructuredJsonObject,
    op,
    action.kind === 'rename' ? declared.map((c) => c.name) : [],
  );
  return result.ok ? result.value : undefined;
}

// Compare captured JSON without recursion, serialization, or numeric coercion.
function same(left: StructuredJsonValue, right: StructuredJsonValue) {
  const work: [StructuredJsonValue, StructuredJsonValue][] = [[left, right]];
  while (work.length) {
    const [a, b] = work.pop()!;
    if (Object.is(a, b)) continue;
    if (
      !a ||
      !b ||
      typeof a !== 'object' ||
      typeof b !== 'object' ||
      Array.isArray(a) !== Array.isArray(b)
    )
      return false;
    const keys = Object.keys(a);
    if (keys.length !== Object.keys(b).length) return false;
    for (const k of keys) {
      if (!Object.hasOwn(b, k)) return false;
      work.push([
        (a as StructuredJsonObject)[k]!,
        (b as StructuredJsonObject)[k]!,
      ]);
    }
  }
  return true;
}

/** Start a local edit from a captured value. Omit the second argument for a missing field. */
export function createStructuredDraft(
  shape: StructuredShape,
  existing?: unknown,
): StructuredDraft | undefined {
  const captured = readStructuredShape({ shape });
  if (!captured) return;
  const original =
    arguments.length > 1 ? captureStructured(captured, existing) : undefined;
  if (arguments.length > 1 && !original) return;
  function build(root: StructuredDraftNode): StructuredDraft {
    const node = (path: DataPath) =>
      Array.isArray(path) ? locate(root, copyOwnArray(path)) : undefined;
    return Object.freeze({
      value: root.value,
      get changed() {
        return !original || !same(root.value, original.value);
      },
      conflictsWith(presence: FieldPresence) {
        if (presence.kind === 'value')
          return !original || !Object.is(existing, presence.value);
        return (
          !!original ||
          (presence.kind === 'blocked' &&
            presence.reason === 'incompatible-ancestor')
        );
      },
      node,
      edit(path: DataPath, action: StructuredDraftAction) {
        if (!Array.isArray(path)) return;
        const segments = copyOwnArray<string | number>(path);
        const target = locate(root, segments);
        if (!target) return;
        const safe = inspectStructuredValueJson(action);
        if (
          !safe.success ||
          !safe.value ||
          typeof safe.value !== 'object' ||
          Array.isArray(safe.value)
        )
          return;
        const next = change(target, safe.value as StructuredDraftAction);
        if (next === undefined) return;
        return build(
          project(root.shape, replaceGraphPath(root.value, segments, next)),
        );
      },
    });
  }
  return build(
    project(captured, original ? original.value : initial(captured)),
  );
}
