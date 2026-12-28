// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type { Diagnostic, DocumentPath, FormDefinition } from '../contracts.js';
import { knownRules, readRules, validTest } from './editor-rules.js';
import { diagnostic } from './diagnostics.js';
import { inspectStructuredValueJson } from './structured-value-json.js';
type Path = readonly (string | null)[];
type Obj = Record<string, unknown>;
const record = (v: unknown): v is Obj =>
  !!v && typeof v === 'object' && !Array.isArray(v);

export class InvalidEditorCondition extends Error {
  constructor(readonly documentPath: DocumentPath) {
    super('Invalid editor condition.');
  }
}

export function compileEditorRules<T extends { name: string }>(
  ui: unknown,
  roots: readonly T[],
  unknownUiKey: (
    key: string,
    path: DocumentPath,
    dataPath?: DocumentPath,
  ) => Diagnostic,
  resolve: (nodes: readonly T[], name: string) => readonly string[] | undefined,
) {
  const copy = inspectStructuredValueJson(ui, 96);
  if (!copy.success) throw new InvalidEditorCondition(copy.defect.path);
  type Candidate = {
    node: Obj;
    targets: Path[];
    uiPath: DocumentPath;
    layout?: DocumentPath;
  };
  const declarations = new Map<string, Candidate & { depth: number }>();
  const sections: Candidate[] = [];
  function extract(
    node: Obj,
    targets: Path[],
    uiPath: DocumentPath,
    layout?: DocumentPath,
  ) {
    const rest = { ...node };
    delete rest.visibleWhen;
    delete rest.enabledWhen;
    if (layout) sections.push({ node, targets, layout, uiPath });
    else {
      // A nested declaration wins over shorthand, independent of input order.
      const key = JSON.stringify(targets[0]);
      const depth = uiPath.length;
      if ((declarations.get(key)?.depth ?? 0) <= depth)
        declarations.set(key, { node, targets, depth, uiPath });
    }
    return rest;
  }
  function owner(
    node: Obj,
    path: Path,
    nodes: readonly T[],
    uiPath: string[],
  ): Obj {
    const out = path.length ? extract(node, [path], uiPath) : { ...node };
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
    function layout(
      entry: unknown,
      targets: Path[],
      at: DocumentPath,
    ): unknown {
      if (typeof entry === 'string') {
        targets.push(named(entry));
        return entry;
      }
      if (!record(entry)) return entry;
      const children: Path[] = [];
      const result = { ...entry };
      for (const k of ['panels', 'steps', 'children', 'items'])
        if (Array.isArray(entry[k]))
          result[k] = entry[k].map((e: unknown, i: number) =>
            layout(e, children, [...at, k, i]),
          );
      if ('child' in entry)
        result.child = layout(entry.child, children, [...at, 'child']);
      targets.push(...children);
      return entry.kind === 'section'
        ? extract(result, children, at, [...uiPath, 'presentation'])
        : result;
    }
    if (Array.isArray(node.presentation))
      out.presentation = node.presentation.map((e: unknown, i: number) =>
        layout(e, [], [...uiPath, 'presentation', i]),
      );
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
    finalize(
      this: void,
      diagnostics: Diagnostic[],
      nodes: FormDefinition['nodes'],
    ) {
      const rules: unknown[] = [];
      const origins: { path: DocumentPath; grouped: boolean }[] = [];
      const ignored = diagnostics.filter(
        (d) =>
          d.code === 'UNKNOWN_UI_FIELD' ||
          d.code === 'UNKNOWN_UI_SCHEMA_KEY' ||
          d.parameters['reason'] === 'identity-property' ||
          (d.code === 'INCOMPATIBLE_UI_OPTION' &&
            (d.parameters['option'] === 'fields' ||
              d.parameters['option'] === 'item')),
      );
      const isPrefix = (prefix: DocumentPath, path: DocumentPath) =>
        prefix.every((k, i) => path[i] === k);
      function collect({ node, targets, uiPath }: Candidate) {
        if (
          ignored.some(
            (d) => d.documentPath && isPrefix(d.documentPath, uiPath),
          )
        )
          return;
        const dataPath = targets[0]?.filter((k): k is string => k !== null);
        function clean(value: unknown, at: DocumentPath) {
          if (!record(value)) throw new InvalidEditorCondition(at);
          const clean = { ...value };
          for (const key of Object.keys(value)) {
            if (
              [
                'scope',
                'path',
                'equals',
                'notEquals',
                'oneOf',
                'filled',
                'operator',
                'conditions',
              ].includes(key)
            )
              continue;
            diagnostics.push(unknownUiKey(key, [...at, key], dataPath));
            delete clean[key];
          }
          return clean;
        }
        for (const member of ['visibleWhen', 'enabledWhen']) {
          if (!(member in node)) continue;
          const path = [...uiPath, member];
          const raw = clean(node[member], path);
          const grouped = 'operator' in raw || 'conditions' in raw;
          if (
            grouped &&
            (Object.keys(raw).length !== 2 ||
              (raw.operator !== 'all' && raw.operator !== 'any') ||
              !Array.isArray(raw.conditions) ||
              !raw.conditions.length)
          )
            throw new InvalidEditorCondition(path);
          const group =
            grouped && Array.isArray(raw.conditions)
              ? {
                  operator: raw.operator,
                  conditions: raw.conditions.map((c: unknown, i: number) =>
                    clean(c, [...path, 'conditions', i]),
                  ),
                }
              : { operator: 'all', conditions: [raw] };
          for (const target of targets) {
            for (const [index, test] of group.conditions.entries()) {
              if (!validTest(test, target.includes(null)))
                throw new InvalidEditorCondition(
                  grouped ? [...path, 'conditions', index] : path,
                );
            }
            origins.push({ path, grouped });
            rules.push({ ...group, target, member });
          }
        }
      }
      for (const entry of declarations.values()) collect(entry);
      for (const entry of sections) {
        if (
          !diagnostics.some(
            (d) =>
              d.code === 'INVALID_UI_PRESENTATION' &&
              d.documentPath &&
              isPrefix(entry.layout!, d.documentPath),
          )
        )
          collect(entry);
      }
      const result = readRules(rules);
      knownRules(nodes, result, (index, predicate, reason) => {
        const { path, grouped } = origins[index]!;
        const target = reason === 'unsupported-target-location';
        diagnostics.push(
          diagnostic({
            code: 'INVALID_UI_FIELD_CONDITION',
            source: 'ui-schema',
            severity: 'error',
            documentPath:
              grouped && !target ? [...path, 'conditions', predicate] : path,
            parameters: {
              reason,
              ...(!target && {
                sourcePath: result[index]!.conditions[predicate]!.path,
              }),
            },
            fallbackMessage: target
              ? 'The condition target is not supported.'
              : reason === 'unknown-source'
                ? 'The condition source does not exist.'
                : 'The condition literal is incompatible with its source field.',
          }),
        );
      });
      return result;
    },
  };
}
