// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type { Diagnostic, StructuredJsonValue } from '../contracts.js';
import {
  decodeSchemaReference,
  resolveSchemaReference,
} from './schema-reference.js';
import { diagnostic } from './diagnostics.js';
import { inspectStructuredValueJson } from './structured-value-json.js';
import { normalizeStructured } from './structured-fields.js';

type Path = readonly (string | number)[];
type Schema = Record<string, unknown>;
const record = (o: unknown): o is Schema =>
  !!o && typeof o === 'object' && !Array.isArray(o);
const delegated = new Set([
  'exclusiveMinimum',
  'exclusiveMaximum',
  'minItems',
  'maxItems',
  'if',
  'then',
  'else',
  'dependentRequired',
  'multipleOf',
  'minProperties',
  'maxProperties',
  'contains',
  'minContains',
  'maxContains',
  'dependentSchemas',
  'propertyNames',
  'unevaluatedProperties',
  'unevaluatedItems',
  'not',
]);
// Only projected property objects are candidates. Never recover the root,
// a reference, a policy error or an arbitrary path supplied by a caller.
const originals = new WeakMap<object, StructuredJsonValue>();
export const opaqueFragments = new WeakMap<object, StructuredJsonValue>();
export function opaqueSchema(schema: object) {
  return opaqueFragments.get(schema);
}

// Follow only schema-bearing keywords before delegation can hide a reference.
// Do not interpret examples, defaults, property names or unused definitions.
function recursiveReference(root: Schema): Diagnostic | undefined {
  type Frame = { schema: Schema; path: Path; exit?: boolean; reference?: Path };
  const pending: Frame[] = [{ schema: root, path: [] }];
  const active = new Map<Schema, Path>();
  const done = new Set<Schema>();
  while (pending.length) {
    const { schema, path, exit, reference } = pending.pop()!;
    if (exit) {
      active.delete(schema);
      done.add(schema);
      continue;
    }
    if (done.has(schema)) continue;
    const first = active.get(schema);
    if (first) {
      const at = reference ?? path;
      return diagnostic({
        code: 'CYCLIC_SCHEMA_REFERENCE',
        severity: 'error',
        source: 'schema',
        documentPath: at,
        parameters: { firstDocumentPath: first, referenceChain: [at] },
        fallbackMessage: 'Schema reference cycle detected.',
      });
    }
    active.set(schema, path);
    pending.push({ schema, path, exit: true });
    const add = (value: unknown, at: Path) => {
      if (record(value)) pending.push({ schema: value, path: at });
    };
    for (const [key, value] of Object.entries(schema)) {
      const at = [...path, key];
      if (
        ['properties', 'patternProperties', 'dependentSchemas'].includes(key) &&
        record(value)
      ) {
        for (const [name, child] of Object.entries(value))
          add(child, [...at, name]);
      } else if (
        ['anyOf', 'oneOf', 'allOf', 'prefixItems'].includes(key) &&
        Array.isArray(value)
      ) {
        value.forEach((child: unknown, i: number) => add(child, [...at, i]));
      } else if (
        [
          'items',
          'additionalProperties',
          'if',
          'then',
          'else',
          'not',
          'contains',
          'propertyNames',
          'unevaluatedItems',
          'unevaluatedProperties',
          'contentSchema',
        ].includes(key)
      )
        add(value, at);
      else if (key === '$ref' && typeof value === 'string') {
        const decoded = decodeSchemaReference(value, 'document');
        const resolved =
          decoded.kind === 'decoded'
            ? resolveSchemaReference(root, decoded.tokens, [])
            : undefined;
        const target =
          value === '#' || value === ''
            ? { schema: root, documentPath: [] }
            : resolved?.kind === 'resolved'
              ? resolved.cursor
              : undefined;
        if (!target) continue;
        pending.push({
          schema: target.schema,
          path: target.documentPath,
          reference: at,
        });
      }
    }
  }
  return undefined;
}

export function projectExternalSchema(
  schema: unknown,
  diagnostics: Diagnostic[],
) {
  const copy = inspectStructuredValueJson(schema, 96);
  if (!copy.success) {
    diagnostics.push(
      diagnostic({
        code: 'INVALID_COMPILER_INPUT',
        source: 'schema',
        severity: 'error',
        documentPath: copy.defect.path,
        parameters: { reason: copy.defect.reason },
        fallbackMessage: 'Expected JSON schema data.',
      }),
    );
    return;
  }
  if (record(copy.value)) {
    const cycle = recursiveReference(copy.value);
    if (cycle) {
      diagnostics.push(cycle);
      return;
    }
  }
  function warn(path: Path, keyword: string) {
    diagnostics.push(
      diagnostic({
        code: 'EXTERNAL_SCHEMA_VALIDATION',
        severity: 'warning',
        source: 'schema',
        documentPath: path,
        parameters: { keyword },
        fallbackMessage: 'The application must validate this schema fragment.',
      }),
    );
  }
  function visit(
    value: unknown,
    path: Path,
    property = false,
    inItem = false,
  ): unknown {
    if (property && typeof value === 'boolean') {
      const marker = {};
      opaqueFragments.set(marker, value);
      warn(path, 'opaque');
      return marker;
    }
    if (!record(value)) return value;

    const type = value.type;
    const result: Schema = {};
    for (const [key, child] of Object.entries(value)) {
      const at = [...path, key];
      if (
        delegated.has(key) ||
        (key === 'format' &&
          (path.at(-1) === 'items' ||
            typeof child !== 'string' ||
            !['email', 'date', 'date-time'].includes(child)))
      ) {
        warn(at, key);
        continue;
      }
      let output = child;
      if ((key === 'properties' || key === '$defs') && record(child)) {
        output = Object.fromEntries(
          Object.entries(child).map(([name, node]) => [
            name,
            visit(node, [...at, name], true, inItem),
          ]),
        );
      } else if (key === 'items' || key === 'additionalProperties')
        output = visit(child, at, false, true);
      else if ((key === 'oneOf' || key === 'anyOf') && Array.isArray(child))
        output = child.map((node, i) => visit(node, [...at, i], false, inItem));
      Object.defineProperty(result, key, { value: output, enumerable: true });
    }
    const branchWithArray =
      Array.isArray(value.oneOf) &&
      value.oneOf.some(
        (branch: unknown) =>
          record(branch) &&
          record(branch.properties) &&
          Object.values(branch.properties).some(
            (item) => record(item) && item.type === 'array',
          ),
      );
    const atom = type === 'object' && record(result.additionalProperties);
    if (
      property &&
      !('$ref' in value) &&
      (branchWithArray ||
        (atom && 'problem' in normalizeStructured(result)) ||
        (type === 'array' &&
          (!record(value.items) ||
            Array.isArray(value.items.type) ||
            'anyOf' in value.items)) ||
        (typeof type === 'string' &&
          ![
            'string',
            'number',
            'integer',
            'boolean',
            'array',
            'object',
          ].includes(type)) ||
        ('anyOf' in value && 'problem' in normalizeStructured(result)) ||
        (Array.isArray(type) &&
          !(type.length === 2 && type.includes('null'))) ||
        ('enum' in value && type !== 'string' && !Array.isArray(type)) ||
        (type === undefined && !('anyOf' in value) && !('allOf' in value)) ||
        (type === 'array' &&
          inItem &&
          record(value.items) &&
          value.items.type !== 'object' &&
          !('$ref' in value.items)) ||
        (type === 'object' && inItem && 'oneOf' in value) ||
        (type === 'object' &&
          !('properties' in value) &&
          !atom &&
          !('allOf' in value)))
    ) {
      warn(path, 'opaque');
      const marker = {};
      opaqueFragments.set(marker, value as StructuredJsonValue);
      return marker;
    }
    if (property && !('$ref' in value))
      originals.set(result, value as StructuredJsonValue);
    return result;
  }
  return visit(copy.value, []);
}

// A first pass uses the normal dialect. Retry once, preserving the original
// fragment for application controls when a specific property cannot be
// represented. The second pass still enforces identities, UI and structure.
export function recoverExternalProperties(
  schema: unknown,
  issues: readonly Diagnostic[],
) {
  const warnings = issues.filter(
    (d) => d.code === 'EXTERNAL_SCHEMA_VALIDATION',
  );
  const start = warnings.length;
  for (const issue of issues) {
    const path = issue.documentPath;
    if (
      !path ||
      issue.source !== 'schema' ||
      issue.severity !== 'error' ||
      issue.parameters['reason'] === 'nested-array-not-supported' ||
      ![
        'UNSUPPORTED_FIELD_TYPE',
        'UNSUPPORTED_STRUCTURED_SCHEMA',
        'UNSUPPORTED_SCHEMA_KEYWORD',
        'INCOMPATIBLE_SCHEMA_KEYWORD',
        'INVALID_SCHEMA_KEYWORD_VALUE',
        'INCOMPATIBLE_SCHEMA_ALTERNATIVE',
      ].includes(issue.code)
    )
      continue;
    let cursor: unknown = schema;
    let owner:
      | { node: Schema; key: string; path: Path; source: StructuredJsonValue }
      | undefined;
    for (const [index, key] of path.entries()) {
      if (!cursor || typeof cursor !== 'object') break;
      const parent = cursor;
      cursor = Object.getOwnPropertyDescriptor(parent, key)?.value;
      if (typeof key !== 'string' || !record(parent) || !record(cursor))
        continue;
      const source = originals.get(cursor);
      if (source !== undefined && path[index - 1] === 'properties') {
        owner = { node: parent, key, path: path.slice(0, index + 1), source };
        if ('oneOf' in cursor || issue.code === 'UNSUPPORTED_STRUCTURED_SCHEMA')
          break;
      }
    }
    if (!owner) continue;
    const marker = {};
    opaqueFragments.set(marker, owner.source);
    owner.node[owner.key] = marker;
    warnings.push(
      diagnostic({
        code: 'EXTERNAL_SCHEMA_VALIDATION',
        severity: 'warning',
        source: 'schema',
        documentPath: owner.path,
        parameters: { keyword: 'opaque', reason: issue.code },
        fallbackMessage:
          'The application must render and validate this property.',
      }),
    );
  }
  return warnings.length > start ? { schema, warnings } : undefined;
}
