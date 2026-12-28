// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type { Diagnostic } from '../contracts.js';
import { readRules } from './editor-rules.js';
import { inspectStructuredValueJson } from './structured-value-json.js';
type Path = readonly (string | null)[];
type Obj = Record<string, unknown>;
const record = (v: unknown): v is Obj =>
  !!v && typeof v === 'object' && !Array.isArray(v);

export function compileEditorRules<T extends { name: string }>(
  ui: unknown,
  roots: readonly T[],
  resolve: (nodes: readonly T[], name: string) => readonly string[] | undefined,
) {
  const copy = inspectStructuredValueJson(ui, 96);
  if (!copy.success) throw Error('Expected JSON UI.');
  type Candidate = { node: Obj; targets: Path[]; layout?: readonly string[] };
  const declarations = new Map<string, Candidate & { depth: number }>();
  const sections: Candidate[] = [];
  function extract(
    node: Obj,
    targets: Path[],
    layout?: readonly string[],
    depth = 0,
  ) {
    const rest = { ...node };
    delete rest.visibleWhen;
    delete rest.enabledWhen;
    if (layout) sections.push({ node, targets, layout });
    else {
      // A nested declaration wins over shorthand, independent of input order.
      const key = JSON.stringify(targets[0]);
      if ((declarations.get(key)?.depth ?? 0) <= depth)
        declarations.set(key, { node, targets, depth });
    }
    return rest;
  }
  function collect({ node, targets }: Candidate, rules: unknown[]) {
    for (const member of ['visibleWhen', 'enabledWhen']) {
      if (!(member in node)) continue;

      const c = node[member];
      if (!record(c)) throw Error('Invalid condition.');
      if ('operator' in c && Object.keys(c).length !== 2)
        throw Error('Invalid condition group.');
      const group = 'operator' in c ? c : { operator: 'all', conditions: [c] };
      for (const target of targets) rules.push({ ...group, target, member });
    }
  }
  function owner(
    node: Obj,
    path: Path,
    nodes: readonly T[],
    uiPath: string[],
  ): Obj {
    const out = path.length
      ? extract(node, [path], undefined, uiPath.length)
      : { ...node };
    const named = (name: string) => [
      ...path,
      ...(resolve(nodes, name) ?? [name]),
    ];
    const childrenOf = (name: string) => {
      const child = nodes.find((n) => n.name === name);
      return child && 'children' in child
        ? (child.children as readonly T[])
        : [];
    };
    function layout(entry: unknown, targets: Path[]): unknown {
      if (typeof entry === 'string') {
        targets.push(named(entry));
        return entry;
      }
      if (!record(entry)) return entry;
      const children: Path[] = [];
      const result = { ...entry };
      for (const k of ['panels', 'steps', 'children', 'items'])
        if (Array.isArray(entry[k]))
          result[k] = entry[k].map((e: unknown) => layout(e, children));
      if ('child' in entry) result.child = layout(entry.child, children);
      targets.push(...children);
      return entry.kind === 'section'
        ? extract(result, children, [...uiPath, 'presentation'])
        : result;
    }
    if (Array.isArray(node.presentation))
      out.presentation = node.presentation.map((e: unknown) => layout(e, []));
    if (record(node.fields))
      out.fields = Object.fromEntries(
        Object.entries(node.fields).map(([k, v]) => [
          k,
          record(v)
            ? owner(v, named(k), childrenOf(k), [...uiPath, 'fields', k])
            : v,
        ]),
      );
    if (record(node.item))
      out.item = owner(node.item, [...path, null], nodes, [...uiPath, 'item']);
    return out;
  }
  const schema = record(copy.value)
    ? owner(copy.value, [], roots, [])
    : copy.value;
  return {
    schema,
    finalize(this: void, diagnostics: readonly Diagnostic[]) {
      const rules: unknown[] = [];
      for (const entry of declarations.values()) collect(entry, rules);
      // Fallback discards all layout metadata for that owner, including its conditions.
      for (const entry of sections) {
        if (
          !diagnostics.some(
            (d) =>
              d.code === 'INVALID_UI_PRESENTATION' &&
              entry.layout!.every((k, i) => d.documentPath?.[i] === k),
          )
        )
          collect(entry, rules);
      }
      return readRules(rules);
    },
  };
}
