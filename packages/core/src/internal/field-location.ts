// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type {
  DataPath,
  FieldRuntimeSnapshot,
  FormNodeDefinition,
  FormNodeTemplate,
  FormRuntimeSnapshot,
  PresentationEntryDefinition,
  WizardDefinition,
} from '../contracts.js';
import { safePath } from '../selection-runtime.js';
import { readOwnArrayLength, isOrdinaryObject } from './path.js';
import { fieldIndex, snapshotContexts } from './field-inspection.js';
import { sourceDocuments } from './editor-rules.js';
import type { FormChangePath } from './form-changes.js';
import { deepFreeze } from './immutable.js';

type Node = FormNodeDefinition | FormNodeTemplate;
type Entry = PresentationEntryDefinition<Node> | WizardDefinition;
type Snapshot = FormRuntimeSnapshot<object>;

export type FieldContainer =
  | { readonly kind: 'section'; readonly id: string }
  | { readonly kind: 'grid'; readonly id: string; readonly index: number }
  | { readonly kind: 'wizard'; readonly id: string; readonly stepId: string }
  | {
      readonly kind: 'tabs' | 'accordion';
      readonly id: string;
      readonly panelId: string;
    };

export interface FieldLocation {
  readonly path: DataPath;
  readonly stablePath: FormChangePath;
  readonly presented: boolean;
  readonly visible: boolean;
  readonly enabled: boolean;
  readonly containers: readonly FieldContainer[];
}

type Route = FieldLocation['containers'];
const routes = new WeakMap<object, Map<Node, Route>>();
const origins = new WeakMap<object, readonly Entry[]>();

// Only presentation metadata enters this cache. All rows use the same template.
function placement(entries: readonly Entry[]) {
  const cached = routes.get(entries);
  if (cached) return cached;
  const result = new Map<Node, Route>();
  const pending: [Entry, Route][] = [];
  function push(children: readonly Entry[], route: Route) {
    for (const child of children) pending.push([child, route]);
  }
  push(entries, []);
  while (pending.length) {
    const [entry, route] = pending.pop()!;
    const { kind } = entry;
    if (kind === 'form-node') {
      const node = entry.node;
      if (result.has(node)) continue;
      result.set(node, route);
      if (node.kind === 'object') push(node.presentation, route);
      if (node.kind === 'array') push(node.item.presentation, route);
      if (node.kind === 'discriminated-object')
        for (const child of node.children)
          pending.push([{ kind: 'form-node', node: child }, route]);
    } else {
      const { id } = entry;
      if (kind === 'section') push(entry.children, [...route, { kind, id }]);
      else if (kind === 'grid')
        entry.items.forEach((cell, index) =>
          pending.push([cell.child, [...route, { kind, id, index }]]),
        );
      else if (kind === 'wizard')
        for (const step of entry.steps)
          push(step.children, [...route, { kind, id, stepId: step.id }]);
      else
        for (const panel of entry.panels)
          push(panel.children, [...route, { kind, id, panelId: panel.id }]);
    }
  }
  routes.set(entries, result);
  return result;
}

function presentation(snapshot: Snapshot, path: DataPath) {
  const form = snapshotContexts.get(snapshot)!.definition;
  if (!sourceDocuments.has(snapshot.value)) return form.presentation;
  let nodes = form.nodes;
  for (const name of path) {
    const node = nodes.find((n) => n.name === name);
    if (node?.kind === 'array') return node.item.presentation;
    if (node?.kind !== 'object') return;
    nodes = node.children;
  }
  return undefined;
}

// Re-read both list identities in the current snapshot before using numeric positions.
function resolve(snapshot: Snapshot, path: FormChangePath) {
  const length = readOwnArrayLength(path);
  if (!length) return;
  const at = (index: number): unknown =>
    Object.getOwnPropertyDescriptor(path, index)?.value;
  let nodes = snapshot.nodes;
  for (let i = 0; i < length; i++) {
    const name = at(i);
    if (typeof name !== 'string') return;
    const node = nodes.find((n) => n.path.at(-1) === name);
    if (!node) return;
    if (node.nodeKind === 'field') return i === length - 1 ? node : undefined;
    if ('items' in node) {
      const segment = at(++i);
      if (!isOrdinaryObject(segment) || Reflect.ownKeys(segment).length !== 1)
        return;
      const id: unknown = Object.getOwnPropertyDescriptor(
        segment,
        'itemId',
      )?.value;
      const row = node.items.find((item) => item.address.itemId === id);
      if (!row) return;
      nodes = row.children;
    } else nodes = node.children;
  }
  return undefined;
}

/** Resolve positional paths immediately. Keep the returned location across reorders. */
export function locateField(
  snapshot: Snapshot,
  target:
    | FieldRuntimeSnapshot
    | DataPath
    | FormChangePath
    | FieldLocation
    | undefined,
): FieldLocation | undefined {
  if (!target || typeof target !== 'object' || !snapshotContexts.has(snapshot))
    return;
  const fields = fieldIndex(snapshot);
  const origin = origins.get(target);
  const concrete = Array.isArray(target) ? safePath(target) : undefined;
  const key = origin
    ? resolve(snapshot, (target as FieldLocation).stablePath)
    : Array.isArray(target)
      ? concrete
        ? JSON.stringify(concrete)
        : resolve(snapshot, target)
      : (target as FieldRuntimeSnapshot);
  const found = key && fields.get(key);
  if (!found || found.node.nodeKind !== 'field') return;
  const { path, visible, enabled } = found.node;
  const root = presentation(snapshot, path);
  if (!root || (origin && origin !== root)) return;
  const containers = placement(root).get(found.definition);
  const location = deepFreeze({
    path,
    stablePath: found.path,
    visible,
    enabled,
    presented: found.presented,
    containers: containers ?? [],
  });
  origins.set(location, root);
  return location;
}
