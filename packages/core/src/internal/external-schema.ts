// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type { Diagnostic, StructuredJsonValue } from '../contracts.js';
import {
  decodeSchemaReference,
  resolveSchemaReference,
} from './schema-reference.js';
import { KNOWN_DRAFT_2020_12_KEYWORDS } from './keywords.js';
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

function visitChildren(
  key: string,
  value: unknown,
  at: Path,
  add: (child: unknown, path: Path) => void,
) {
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
}

function localTarget(root: Schema, value: unknown) {
  if (typeof value !== 'string') return;
  const decoded = decodeSchemaReference(value, 'document');
  const resolved =
    decoded.kind === 'decoded'
      ? resolveSchemaReference(root, decoded.tokens, [])
      : undefined;
  return value === '#' || value === ''
    ? { schema: root, documentPath: [] }
    : resolved?.kind === 'resolved'
      ? resolved.cursor
      : undefined;
}

const isSchema = (value: unknown) =>
  record(value) || typeof value === 'boolean';
function requiredNames(fields: unknown, value: unknown) {
  return (
    record(fields) &&
    Array.isArray(value) &&
    value.every(
      (name: unknown) =>
        typeof name === 'string' && Object.hasOwn(fields, name),
    ) &&
    new Set(value).size === value.length
  );
}

// A restriction on an existing field can itself introduce children. Check
// pairs, since one referenced rule may be reused against different catalogs.
function restrictsExisting(root: Schema, owner: Schema, consequence: unknown) {
  if (typeof consequence === 'boolean') return true;
  if (
    !record(consequence) ||
    Object.keys(consequence).some((k) => k !== 'properties' && k !== 'required')
  )
    return false;
  const pending: [unknown, unknown][] = [[owner, consequence]];
  const checked = new Map<Schema, Set<Schema>>();
  while (pending.length) {
    const [declared, rule] = pending.pop()!;
    let base = declared;
    if (typeof rule === 'boolean') continue;
    if (!record(rule)) return false;
    const chain = new Set<Schema>();
    while (record(base) && '$ref' in base) {
      if (chain.has(base)) return false;
      chain.add(base);
      base = localTarget(root, base.$ref)?.schema;
    }
    if (!record(base)) return false;
    const seen = checked.get(base) ?? new Set<Schema>();
    if (seen.has(rule)) continue;
    seen.add(rule);
    checked.set(base, seen);
    const fields = base.properties;
    for (const [key, value] of Object.entries(rule)) {
      switch (key) {
        case 'required':
          if (!requiredNames(fields, value)) return false;
          break;
        case 'properties':
        case 'dependentRequired':
        case 'dependentSchemas':
          if (!record(fields) || !record(value)) return false;
          for (const [name, child] of Object.entries(value)) {
            if (!Object.hasOwn(fields, name)) return false;
            if (key === 'dependentRequired') {
              if (!requiredNames(fields, child)) return false;
            } else
              pending.push([key === 'properties' ? fields[name] : base, child]);
          }
          break;
        case 'items':
        case 'contains':
          if (!('items' in base)) return false;
          pending.push([base.items, value]);
          break;
        case 'allOf':
        case 'anyOf':
        case 'oneOf':
          if (!Array.isArray(value) || !value.length) return false;
          for (const branch of value) pending.push([base, branch]);
          break;
        case 'then':
        case 'else':
          pending.push([base, value]);
          break;
        case '$ref':
          pending.push([base, localTarget(root, value)?.schema]);
          break;
        case 'additionalProperties':
        case 'unevaluatedProperties':
        case 'unevaluatedItems':
          if (typeof value !== 'boolean') return false;
          break;
        case '$dynamicRef':
        case 'prefixItems':
        case 'patternProperties':
          return false;
      }
    }
  }
  return true;
}

// Only a complete, validation-only conjunction can be removed from the
// projection. A structural branch belongs to the static composition dialect.
function validationConjunction(
  root: Schema,
  owner: Schema,
  branches: unknown,
): branches is Schema[] {
  const fields = owner.properties;
  if (
    owner.type !== 'object' ||
    !record(fields) ||
    !Array.isArray(branches) ||
    !branches.length
  )
    return false;
  return branches.every((branch: unknown) => {
    if (!record(branch)) return false;
    if ('required' in branch && !requiredNames(fields, branch.required))
      return false;
    if (!('if' in branch))
      return 'required' in branch && Object.keys(branch).length === 1;
    return (
      isSchema(branch.if) &&
      ('then' in branch || 'else' in branch) &&
      Object.keys(branch).every(
        (key) =>
          key === 'if' ||
          key === 'required' ||
          ((key === 'then' || key === 'else') &&
            restrictsExisting(root, owner, branch[key])),
      )
    );
  });
}

// Walk schema positions only. Defaults and examples are application data.
function delegatedInspector(root: Schema, reachable: Set<Schema>) {
  const seen = new WeakSet<Schema>();
  return function inspectDelegated(
    value: unknown,
    path: Path,
    warnings: Diagnostic[],
  ) {
    const pending: [unknown, Path][] = [[value, path]];
    while (pending.length) {
      const [node, location] = pending.pop()!;
      if (!record(node) || !reachable.has(node) || seen.has(node)) continue;
      seen.add(node);
      const children: [unknown, Path][] = [];
      for (const [key, child] of Object.entries(node)) {
        const at = [...location, key];
        if (!KNOWN_DRAFT_2020_12_KEYWORDS.has(key)) {
          warnings.push(
            diagnostic({
              code: 'UNKNOWN_SCHEMA_KEYWORD',
              source: 'schema',
              severity: 'warning',
              documentPath: at,
              parameters: { keyword: key },
              fallbackMessage:
                'Unknown schema keyword "' +
                key +
                '" is treated as an annotation.',
            }),
          );
        }
        visitChildren(key, child, at, (v, p) => children.push([v, p]));
        if (key === '$ref') {
          const target = localTarget(root, child);
          if (target) children.push([target.schema, target.documentPath]);
        }
      }
      for (const child of children.reverse()) pending.push(child);
    }
  };
}

// Retain the same detached source and visited set across the opaque retry.
const inspectors = new WeakMap<object, ReturnType<typeof delegatedInspector>>();

// Follow only schema-bearing keywords before delegation can hide a reference.
// Do not interpret examples, defaults, property names or unused definitions.
function recursiveReference(
  root: Schema,
  done: Set<Schema>,
): Diagnostic | undefined {
  type Frame = { schema: Schema; path: Path; exit?: boolean; reference?: Path };
  const pending: Frame[] = [{ schema: root, path: [] }];
  const active = new Map<Schema, Path>();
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
      visitChildren(key, value, at, add);
      if (key === '$ref' && typeof value === 'string') {
        const target = localTarget(root, value);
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
  if (!record(copy.value)) return copy.value;
  const root = copy.value;
  const reachable = new Set<Schema>();
  const cycle = recursiveReference(root, reachable);
  if (cycle) {
    diagnostics.push(cycle);
    return;
  }
  const inspectDelegated = delegatedInspector(root, reachable);
  function warn(source: Schema, path: Path, keyword: string) {
    if (!reachable.has(source)) return;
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
    parent?: Schema,
    inItem = false,
  ): unknown {
    const property = parent !== undefined;
    if (property && typeof value === 'boolean') {
      const marker = {};
      opaqueFragments.set(marker, value);
      warn(parent, path, 'opaque');
      return marker;
    }
    if (!record(value)) return value;

    const type = value.type;
    const result: Schema = {};
    for (const [key, child] of Object.entries(value)) {
      const at = [...path, key];
      if (key === 'allOf' && validationConjunction(root, value, child)) {
        child.forEach((branch, index) => {
          const location = [...at, index];
          for (const keyword of Object.keys(branch))
            warn(value, [...location, keyword], keyword);
          inspectDelegated(branch, location, diagnostics);
        });
        continue;
      }
      if (
        delegated.has(key) ||
        (key === 'format' &&
          ((!property && path.at(-1) === 'items') ||
            typeof child !== 'string' ||
            !['email', 'date', 'date-time'].includes(child)))
      ) {
        warn(value, at, key);
        visitChildren(key, child, at, (node, location) =>
          inspectDelegated(node, location, diagnostics),
        );
        continue;
      }
      let output = child;
      if ((key === 'properties' || key === '$defs') && record(child)) {
        output = Object.fromEntries(
          Object.entries(child).map(([name, node]) => [
            name,
            visit(node, [...at, name], value, inItem),
          ]),
        );
      } else if (key === 'items' || key === 'additionalProperties')
        output = visit(child, at, undefined, true);
      else if (
        (key === 'oneOf' || key === 'anyOf' || key === 'allOf') &&
        Array.isArray(child)
      )
        output = child.map((node, i) =>
          visit(node, [...at, i], undefined, inItem),
        );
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
      warn(value, path, 'opaque');
      inspectDelegated(value, path, diagnostics);
      const marker = {};
      opaqueFragments.set(marker, value as StructuredJsonValue);
      return marker;
    }
    if (property && !('$ref' in value))
      originals.set(result, value as StructuredJsonValue);
    return result;
  }
  const projected = visit(root, []);
  if (record(projected)) inspectors.set(projected, inspectDelegated);
  return projected;
}

// A first pass uses the normal dialect. Retry once, preserving the original
// fragment for application controls when a specific property cannot be
// represented. The second pass still enforces identities, UI and structure.
export function recoverExternalProperties(
  schema: unknown,
  issues: readonly Diagnostic[],
  projectionCount: number,
) {
  // Retain projection warnings only. The retry recreates dialect diagnostics.
  const inspectDelegated = record(schema) ? inspectors.get(schema) : undefined;
  if (!inspectDelegated) return;
  const warnings = issues.slice(0, projectionCount);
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
    inspectDelegated(owner.source, owner.path, warnings);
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
