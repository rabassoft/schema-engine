// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type {
  FormDefinition,
  EditorRule,
  DataPath,
  RuntimeTreeSnapshot,
  UiFieldValueConditionSchema,
  FormNodeDefinition,
  FormNodeTemplate,
} from '../contracts.js';
import { inspectStructuredValueJson } from './structured-value-json.js';

export const sourceDocuments = new WeakMap<object, object>();
type Path = EditorRule['target'];
const record = (o: unknown): o is Record<string, unknown> =>
  !!o && typeof o === 'object' && !Array.isArray(o);
const literal = (v: unknown) =>
  v === null ||
  typeof v === 'string' ||
  typeof v === 'number' ||
  typeof v === 'boolean';
function validTest(test: unknown, item: boolean) {
  if (
    !record(test) ||
    !Array.isArray(test.path) ||
    !test.path.length ||
    !test.path.every((k) => typeof k === 'string')
  )
    return false;
  if (
    'scope' in test &&
    test.scope !== 'root' &&
    !(item && test.scope === 'item')
  )
    return false;
  return (
    Object.keys(test).length === ('scope' in test ? 3 : 2) &&
    (('equals' in test && literal(test.equals)) ||
      ('notEquals' in test && literal(test.notEquals)) ||
      typeof test.filled === 'boolean' ||
      (Array.isArray(test.oneOf) &&
        test.oneOf.length > 0 &&
        test.oneOf.every(literal)))
  );
}

export function readRules(value: unknown) {
  const copy = inspectStructuredValueJson(value, 12);
  if (!copy.success || !Array.isArray(copy.value))
    throw Error('Invalid editor rules.');
  for (const rule of copy.value as unknown[]) {
    if (
      !record(rule) ||
      Object.keys(rule).length !== 4 ||
      !Array.isArray(rule.target) ||
      !rule.target.length ||
      !rule.target.every((k) => k === null || typeof k === 'string') ||
      (rule.member !== 'visibleWhen' && rule.member !== 'enabledWhen') ||
      (rule.operator !== 'all' && rule.operator !== 'any') ||
      !Array.isArray(rule.conditions) ||
      !rule.conditions.length ||
      !rule.conditions.every((c) =>
        validTest(c, (rule.target as unknown[]).includes(null)),
      )
    )
      throw Error('Invalid condition.');
  }
  return copy.value as unknown as readonly EditorRule[];
}
export function knownRules(
  nodes: FormDefinition['nodes'],
  rules: readonly EditorRule[],
) {
  function exists(path: Path, source = false) {
    let children: readonly (FormNodeDefinition | FormNodeTemplate)[] = nodes;
    for (let i = 0; i < path.length; i++) {
      const node = children.find((n) => n.name === path[i]);
      if (!node) return false;
      if (i === path.length - 1) return true;
      if (node.kind === 'array' && path[++i] === null) {
        if (
          source &&
          i === path.length - 2 &&
          node.identity.property === path[i + 1]
        )
          return true;
        children = node.item.children;
      } else if (node.kind === 'object' || node.kind === 'discriminated-object')
        children = node.children;
      else return false;
    }
    return false;
  }
  return rules.every(
    (r) =>
      exists(r.target) &&
      r.conditions.every((c) =>
        exists(
          c.scope === 'item'
            ? [...r.target.slice(0, r.target.lastIndexOf(null) + 1), ...c.path]
            : c.path,
          true,
        ),
      ),
  );
}

function lookup(value: unknown, path: DataPath) {
  for (const name of path) {
    if (!value || typeof value !== 'object') return;
    value = Object.getOwnPropertyDescriptor(value, name)?.value;
  }
  return value;
}
function matches(
  c: UiFieldValueConditionSchema,
  document: object,
  item: unknown,
) {
  const v = lookup(c.scope === 'item' ? item : document, c.path);
  if ('equals' in c) return v === c.equals;
  if ('notEquals' in c) return v !== c.notEquals;
  if ('oneOf' in c) return c.oneOf.some((x) => x === v);
  return (
    c.filled ===
    (v !== undefined &&
      v !== null &&
      v !== '' &&
      (!Array.isArray(v) || v.length > 0))
  );
}

export function projectRules(
  rules: readonly EditorRule[],
  value: object,
  byKey: Map<string, RuntimeTreeSnapshot>,
  byPath: Map<string, RuntimeTreeSnapshot>,
  previousInputs: ReadonlyMap<string, RuntimeTreeSnapshot>,
  previousOutputs: ReadonlyMap<string, RuntimeTreeSnapshot>,
) {
  const document = sourceDocuments.get(value) ?? value;
  function visit(node: RuntimeTreeSnapshot): RuntimeTreeSnapshot {
    const path = 'path' in node ? node.path : node.dataPath;
    let visible = node.visible !== false,
      enabled = node.enabled !== false;
    for (const r of rules) {
      if (
        !r.target.every((k, i) =>
          k === null ? typeof path[i] === 'number' : path[i] === k,
        )
      )
        continue;
      const test = (c: UiFieldValueConditionSchema) =>
        matches(
          c,
          document,
          c.scope === 'item'
            ? lookup(value, path.slice(0, r.target.lastIndexOf(null) + 1))
            : undefined,
        );
      if (
        r.operator === 'all'
          ? r.conditions.every(test)
          : r.conditions.some(test)
      )
        continue;
      if (r.member === 'visibleWhen') visible = false;
      else enabled = false;
    }
    const children =
      'children' in node ? Object.freeze(node.children.map(visit)) : undefined;
    if (
      node.nodeKind === 'object' &&
      children?.length &&
      !node.showIssues &&
      children.every((child) => child.visible === false)
    )
      visible = false;
    const items = 'items' in node ? node.items.map(visit) : undefined;
    // Equal inputs alone are insufficient when a sibling controls visibility.
    // Descendants are projected first, including their key and path indexes.
    const prior =
      previousInputs.get(node.key) === node
        ? previousOutputs.get(node.key)
        : undefined;
    if (
      prior &&
      prior.visible === visible &&
      prior.enabled === enabled &&
      (!children ||
        ('children' in prior &&
          children.every((child, i) => child === prior.children[i]))) &&
      (!items ||
        ('items' in prior && items.every((item, i) => item === prior.items[i])))
    ) {
      byKey.set(node.key, prior);
      return prior;
    }
    const next: RuntimeTreeSnapshot = Object.freeze({
      ...node,
      visible,
      enabled,
      ...(items ? { items: Object.freeze(items) } : {}),
      ...(children ? { children } : {}),
      ...('fields' in node
        ? { fields: Object.freeze(node.fields.map((f) => byKey.get(f.key)!)) }
        : {}),
      ...(node.nodeKind === 'field' && (!visible || !enabled)
        ? { focused: false }
        : {}),
    }) as RuntimeTreeSnapshot;
    byKey.set(node.key, next);
    return next;
  }
  return {
    visit,
    finish() {
      for (const [key, node] of byPath) byPath.set(key, byKey.get(node.key)!);
    },
  };
}
