// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type {
  FormDefinition,
  FormNodeDefinition,
  FormNodeTemplate,
  StructuredJsonValue,
} from '../contracts.js';
import {
  inspectCollectionIdentity,
  type CollectionIdentityDefectReason,
} from './collection-runtime.js';
import { equalJson } from './field-restoration.js';
import { deepFreeze } from './immutable.js';
import { isOrdinaryObject } from './path.js';
import {
  inspectStructuredValueJson,
  type StructuredJsonDefect,
} from './structured-value-json.js';

export type FormChangePath = readonly (string | { readonly itemId: string })[];
export interface FormChange<T = StructuredJsonValue | undefined> {
  readonly path: FormChangePath;
  readonly before: T;
  readonly after: T;
}
export interface FormChangeDiagnostic {
  readonly side: 'baselineValue' | 'value';
  readonly path: readonly (FormChangePath[number] | number)[];
  readonly reason:
    | CollectionIdentityDefectReason
    | StructuredJsonDefect['reason']
    | 'incompatible-container';
  readonly index?: number;
  readonly firstIndex?: number;
}
export interface FormChanges {
  readonly complete: boolean;
  readonly hasChanges: boolean;
  readonly changedFields: readonly FormChange[];
  readonly structuralChanges: readonly FormChange[];
  readonly unmanagedChanges: readonly FormChange[];
  readonly addedItems: readonly FormChange[];
  readonly removedItems: readonly FormChange[];
  readonly reorderedCollections: readonly FormChange<readonly string[]>[];
  readonly diagnostics: readonly FormChangeDiagnostic[];
}
type Node = FormNodeDefinition | FormNodeTemplate;
type Row = Readonly<Record<string, StructuredJsonValue>>;
type Side = FormChangeDiagnostic['side'];

function container(node: Node) {
  return (
    node.kind === 'object' ||
    node.kind === 'discriminated-object' ||
    node.kind === 'array'
  );
}

// Inputs here are inspected, null-prototype records. Undefined means absent.
// For identical records only containers can still produce diagnostics.
function keys(a: Row, b: Row, containers: string[]) {
  if (a === b) {
    if (!containers.length) return containers;
    if (containers.length === 1)
      return a[containers[0]!] === undefined ? [] : containers;
    // Keep document order for the first failing container.
    return Object.keys(a);
  }
  const names = Object.keys(a);
  for (const name in b) if (a[name] === undefined) names.push(name);
  return names;
}

function empty() {
  return {
    changedFields: [] as FormChange[],
    structuralChanges: [] as FormChange[],
    unmanagedChanges: [] as FormChange[],
    addedItems: [] as FormChange[],
    removedItems: [] as FormChange[],
    reorderedCollections: [] as FormChange<readonly string[]>[],
  };
}

/** Compare complete owner documents, independently of selection or presentation. */
export function getFormChanges({
  definition,
  baselineValue,
  value,
}: {
  readonly definition: FormDefinition;
  readonly baselineValue: object;
  readonly value: object;
}): FormChanges {
  const changes = empty();
  const diagnostics: FormChangeDiagnostic[] = [];
  function fail(diagnostic: FormChangeDiagnostic): never {
    diagnostics.push(diagnostic);
    throw new Error(diagnostic.reason);
  }
  const copies = new Map<object, StructuredJsonValue | undefined>();
  function document(input: object, side: Side) {
    const copy = inspectStructuredValueJson(input, Infinity, undefined, copies);
    if (!copy.success)
      fail({ side, path: copy.defect.path, reason: copy.defect.reason });
    if (!isOrdinaryObject(copy.value))
      fail({ side, path: [], reason: 'incompatible-container' });
    return copy.value as Row;
  }
  try {
    // Visit containers in document order within each level, without a call
    // stack limit on the depth of a valid compiled definition.
    const queue: {
      nodes: readonly Node[];
      a: Row;
      b: Row;
      parent: FormChangePath;
      side: Side;
    }[] = [
      {
        nodes: definition.nodes,
        a: document(baselineValue, 'baselineValue'),
        b: document(value, 'value'),
        parent: [],
        side: 'baselineValue',
      },
    ];
    const layouts = new Map<
      readonly Node[],
      { nodesByName: Map<string, Node>; containers: string[] }
    >();
    for (const { nodes, a, b, parent, side } of queue) {
      let layout = layouts.get(nodes);
      if (!layout) {
        layout = {
          nodesByName: new Map(nodes.map((n) => [n.name, n])),
          containers: nodes.filter(container).map((n) => n.name),
        };
        layouts.set(nodes, layout);
      }
      for (const name of keys(a, b, layout.containers)) {
        const before = a[name],
          after = b[name];
        const node = layout.nodesByName.get(name);
        if (node && container(node)) {
          const path = [...parent, name];
          const array = node.kind === 'array';
          const compatible = array ? Array.isArray : isOrdinaryObject;
          if (before !== undefined && !compatible(before))
            fail({
              side,
              path,
              reason: 'incompatible-container',
            });
          if (after !== undefined && !compatible(after))
            fail({ side: 'value', path, reason: 'incompatible-container' });
          if (before === undefined || after === undefined)
            changes.structuralChanges.push({ path, before, after });
          if (!array) {
            queue.push({
              nodes: node.children,
              a: (before ?? Object.create(null)) as Row,
              b: (after ?? Object.create(null)) as Row,
              parent: path,
              side,
            });
            continue;
          }
          function index(rows: unknown, side: Side, property: string) {
            const scan = inspectCollectionIdentity(
              (rows ?? []) as readonly unknown[],
              property,
            );
            if (scan.defects.length) fail({ side, path, ...scan.defects[0]! });
            const rowsById = new Map<string, Row>();
            for (let i = 0; i < scan.ids.length; i++)
              rowsById.set(scan.ids[i]!, scan.items[i] as Row);
            return rowsById;
          }
          const left = index(before, side, node.identity.property);
          const right =
            before === after
              ? left
              : index(after, 'value', node.identity.property);
          // Compare only common IDs. A pure insertion or removal preserves order.
          const ids = [...left.keys()];
          if (left !== right) {
            const common = ids.filter((id) => right.has(id));
            let i = 0;
            let reordered = false;
            for (const id of right.keys()) {
              if (!left.has(id)) ids.push(id);
              else if (common[i++] !== id) reordered = true;
            }
            if (reordered)
              changes.reorderedCollections.push({
                path,
                before: [...left.keys()],
                after: [...right.keys()],
              });
          }
          for (const itemId of ids) {
            const old = left.get(itemId),
              current = right.get(itemId);
            const itemPath = [...path, { itemId }];
            if (!old || !current)
              (old ? changes.removedItems : changes.addedItems).push({
                path: itemPath,
                before: old,
                after: current,
              });
            // Unmatched rows own their descendants. Still validate all nested identities.
            queue.push({
              nodes: node.item.children,
              a: old ?? current!,
              b: current ?? old!,
              parent: itemPath,
              side: old ? side : 'value',
            });
          }
        } else if (!Object.is(before, after) && !equalJson(before, after)) {
          (node ? changes.changedFields : changes.unmanagedChanges).push({
            path: [...parent, name],
            before,
            after,
          });
        }
      }
    }
  } catch (error) {
    if (!diagnostics.length) throw error;
    return deepFreeze({
      ...empty(),
      diagnostics,
      complete: false,
      hasChanges: true,
    });
  }
  return deepFreeze({
    ...changes,
    diagnostics,
    complete: true,
    hasChanges: Object.values(changes).some((list) => list.length > 0),
  });
}
