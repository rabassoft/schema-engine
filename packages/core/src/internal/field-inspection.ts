// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type {
  EditorRule,
  FieldRuntimeSnapshot,
  FormDefinition,
  FormNodeDefinition,
  FormNodeTemplate,
  FormRuntimeSnapshot,
  PresentationEntryDefinition,
  RuntimeTreeSnapshot,
  UiFieldValueConditionSchema,
  ValidationIssue,
  WizardDefinition,
} from '../contracts.js';
import type { DetachedRuntimeFieldConditions } from './nested-definition.js';
import type { FormChangePath } from './form-changes.js';
import {
  itemPrefix,
  lookup,
  matches,
  sourceDocuments,
  targets,
} from './editor-rules.js';
import { deepFreeze } from './immutable.js';

type Snapshot = FormRuntimeSnapshot<object>;
type Node = FormNodeDefinition | FormNodeTemplate;
type Entry = PresentationEntryDefinition<Node> | WizardDefinition;

// Captured by the runtime. Never key by a potentially shared field or retain a runtime.
export const snapshotContexts = new WeakMap<
  Snapshot,
  {
    definition: FormDefinition;
    itemOnly: boolean;
    conditions: ReadonlyMap<string, DetachedRuntimeFieldConditions>;
  }
>();

export interface UnrepresentedIssue {
  readonly reason: 'hidden' | 'omitted' | 'item';
  readonly path: FormChangePath;
  readonly field?: FieldRuntimeSnapshot;
  readonly issue: ValidationIssue;
}

export type FailedPredicate = UiFieldValueConditionSchema & {
  readonly scope: 'root' | 'item';
  readonly sourcePath: FormChangePath;
  readonly availability:
    'hidden' | 'omitted' | 'disabled' | 'editable' | 'unavailable';
};
export interface FailedConditionGroup {
  readonly member: EditorRule['member'];
  readonly target: FormChangePath;
  readonly operator: 'all' | 'any';
  readonly conditions: readonly FailedPredicate[];
}
export interface FieldInspection {
  readonly visible: boolean;
  readonly enabled: boolean;
  readonly valid: boolean;
  readonly presented: boolean;
  readonly failures: readonly FailedConditionGroup[];
}

// Resolve layout once per owner, independently of navigation and condition results.
// A compact section can reference a leaf without presenting its object.
const layouts = new WeakMap<object, Set<Node>>();
function coverage(entries: readonly Entry[]) {
  const cached = layouts.get(entries);
  if (cached) return cached;
  const result = new Set<Node>();
  const pending = [...entries];
  function include(node: Node) {
    if (result.has(node)) return;
    result.add(node);
    if (node.kind === 'object') pending.push(...node.presentation);
    if (node.kind === 'array') pending.push(...node.item.presentation);
    if (node.kind === 'discriminated-object') node.children.forEach(include);
  }
  while (pending.length) {
    const entry = pending.pop()!;
    if (entry.kind === 'form-node') include(entry.node);
    else if (entry.kind === 'section') pending.push(...entry.children);
    else if (entry.kind === 'grid')
      for (const cell of entry.items) pending.push(cell.child);
    else
      for (const panel of entry.kind === 'wizard' ? entry.steps : entry.panels)
        pending.push(...panel.children);
  }
  layouts.set(entries, result);
  return result;
}

interface Location {
  node: RuntimeTreeSnapshot;
  definition: Node;
  path: FormChangePath;
  presented: boolean;
}
function walk(
  snapshot: Snapshot,
  invalidOnly: boolean,
  visit: (where: Location) => void,
) {
  const form = snapshotContexts.get(snapshot)?.definition;
  if (!form) return;
  const selected = sourceDocuments.has(snapshot.value);

  function descend(
    nodes: Snapshot['nodes'],
    definitions: readonly Node[],
    parent: FormChangePath,
    layout: Set<Node> | undefined,
  ) {
    for (const [index, node] of nodes.entries()) {
      if (invalidOnly && node.valid) continue;
      const name = node.path.at(-1);
      // Discriminated objects only project the active subset.
      const definition =
        definitions[index]?.name === name
          ? definitions[index]!
          : definitions.find((d) => d.name === name)!;
      const path = [...parent, definition.name];
      const presented = layout?.has(definition) ?? false;
      if (layout) visit({ node, definition, path, presented });
      if ('children' in node && 'children' in definition)
        descend(node.children, definition.children, path, layout);
      if ('items' in node && definition.kind === 'array') {
        const children = layout ?? coverage(definition.item.presentation);
        for (const item of node.items) {
          if (invalidOnly && item.valid) continue;
          const row = [...path, { itemId: item.address.itemId }];
          visit({
            node: item,
            definition,
            path: row,
            presented,
          });
          descend(item.children, definition.item.children, row, children);
        }
      }
    }
  }
  // A projection has just one root row. Its outer form layout is not rendered.
  descend(
    snapshot.nodes,
    form.nodes,
    [],
    selected ? undefined : coverage(form.presentation),
  );
}

export function getUnrepresentedIssues(
  snapshot: Snapshot,
): readonly UnrepresentedIssue[] {
  const issues: UnrepresentedIssue[] = [];
  if (snapshotContexts.has(snapshot) && !snapshot.valid)
    walk(snapshot, true, ({ node, path, presented }) => {
      if (!node.showIssues || (presented && node.visible !== false)) return;
      for (const issue of node.issues)
        issues.push({
          issue,
          path,
          reason: presented
            ? 'hidden'
            : node.nodeKind === 'item' && sourceDocuments.has(snapshot.value)
              ? 'item'
              : 'omitted',
          ...(node.nodeKind === 'field' ? { field: node } : {}),
        });
    });
  return deepFreeze(issues);
}

// Repeated queries in the same frame share an index, never a document-wide search per predicate.
const indexes = new WeakMap<
  Snapshot,
  Map<FieldRuntimeSnapshot | string, Location>
>();
export function fieldIndex(snapshot: Snapshot) {
  const cached = indexes.get(snapshot);
  if (cached) return cached;
  const fields = new Map<FieldRuntimeSnapshot | string, Location>();
  walk(snapshot, false, (where) => {
    if (where.node.nodeKind === 'field') {
      fields.set(where.node, where);
      fields.set(JSON.stringify(where.node.path), where);
    }
  });
  indexes.set(snapshot, fields);
  return fields;
}
function availabilityOf(
  found: Location | undefined,
  itemOnly: boolean,
): FailedPredicate['availability'] {
  if (!found || found.node.nodeKind !== 'field') return 'unavailable';
  if (!found.presented) return 'omitted';
  if (!found.node.visible) return 'hidden';
  if (!found.node.enabled) return 'disabled';
  if (
    (itemOnly &&
      found.path.filter((segment) => typeof segment !== 'string').length !==
        1) ||
    Object.getOwnPropertyDescriptor(found.definition, 'fixedValue')?.value !==
      undefined ||
    (found.node.presence.kind === 'blocked' &&
      found.node.presence.reason === 'incompatible-ancestor')
  )
    return 'unavailable';
  return 'editable';
}

export function inspectFieldState(
  snapshot: Snapshot,
  field: FieldRuntimeSnapshot | undefined,
): FieldInspection | undefined {
  const context = snapshotContexts.get(snapshot);
  if (!context || !field) return;
  const fields = fieldIndex(snapshot);
  const location = fields.get(field);
  if (!location || location.node !== field) return;
  const { path, definition, presented } = location;
  const { visible, enabled, valid } = field;
  const failures: FailedConditionGroup[] = [];
  const explain = (rule: EditorRule, legacy = false) => {
    const base = itemPrefix(rule, field.path);
    const conditions: FailedPredicate[] = [];
    for (const test of rule.conditions) {
      const scope = test.scope ?? 'root';
      const local = scope === 'item';
      const source = [...(local ? base : []), ...test.path];
      const found = fields.get(JSON.stringify(source));
      const pass =
        legacy && 'equals' in test
          ? found?.node.nodeKind === 'field'
            ? found.node.presence.kind === 'value' &&
              Object.is(found.node.presence.value, test.equals)
            : Object.is(lookup(snapshot.value, source), test.equals)
          : matches(
              test,
              sourceDocuments.get(snapshot.value) ?? snapshot.value,
              local ? lookup(snapshot.value, base) : undefined,
            );
      if (pass) {
        if (rule.operator === 'any') return;
        continue;
      }
      const sourcePath = [
        ...(local ? path.slice(0, base.length) : []),
        ...test.path,
      ];
      conditions.push({
        ...test,
        scope,
        availability: availabilityOf(found, context.itemOnly),
        sourcePath,
      });
    }
    if (conditions.length)
      failures.push({
        member: rule.member,
        operator: rule.operator,
        target: path.slice(0, rule.target.length),
        conditions,
      });
  };
  if (!visible || !enabled) {
    for (const rule of context.definition.editorRules ?? [])
      if (targets(rule, field.path)) explain(rule);
    // Use the same validated predicates as the evaluator. A manual definition
    // can reuse a field object as a predicate or customize its key enumeration.
    const local = 'relativePath' in definition;
    const rules = local ? undefined : context.conditions.get(definition.key);
    for (const member of ['visibleWhen', 'enabledWhen'] as const) {
      const data = local
        ? member === 'visibleWhen' &&
          'visibleWhen' in definition &&
          definition.visibleWhen
        : rules?.[member];
      if (!data) continue;
      const group =
        'conditions' in data
          ? data
          : { operator: 'all' as const, conditions: [data] };
      explain(
        {
          member,
          target: path.map((part) => (typeof part === 'string' ? part : null)),
          operator: group.operator,
          conditions: group.conditions.map((c) => ({
            scope: local ? 'item' : 'root',
            path: c.sourcePath,
            equals: c.equals,
          })),
        },
        true,
      );
    }
  }
  return deepFreeze({ visible, enabled, valid, presented, failures });
}
