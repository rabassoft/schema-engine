// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type { Diagnostic, StructuredJsonValue } from '../contracts.js';
import {
  decodeSchemaReference,
  referenceDiagnosticParameters,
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

// A boolean schema has no declared children. Keep a resolved boolean
// distinct from an unresolved pointer during structural checks.
const noChildren: Schema = Object.freeze({});

function localTarget(
  root: Schema,
  value: unknown,
  report?: (issue: Diagnostic) => void,
  at: Path = [],
) {
  if (value === '#' || value === '') return { schema: root, documentPath: [] };
  // Only local pointers belong to this resolver. Never retrieve a resource.
  if (typeof value === 'string' && !value.startsWith('#')) return;
  const decoded =
    typeof value === 'string'
      ? decodeSchemaReference(value, 'document')
      : undefined;
  const result =
    decoded?.kind === 'decoded'
      ? resolveSchemaReference(root, decoded.tokens, [])
      : decoded;
  if (result?.kind === 'resolved') return result.cursor;
  const unresolved = result?.kind === 'unresolved';
  // The editable dialect requires an object, but a delegated pointer may
  // terminate at a boolean schema. Do not accept a missing suffix after it.
  if (
    unresolved &&
    result.reason === 'non-schema-target' &&
    decoded?.kind === 'decoded' &&
    result.targetDocumentPath.length === decoded.tokens.length
  ) {
    let target: unknown = root;
    for (const key of result.targetDocumentPath)
      target = Object.getOwnPropertyDescriptor(target, key)?.value;
    if (typeof target === 'boolean')
      return { schema: noChildren, documentPath: result.targetDocumentPath };
  }
  report?.(
    diagnostic({
      code: unresolved
        ? 'UNRESOLVED_SCHEMA_REFERENCE'
        : 'INVALID_SCHEMA_REFERENCE',
      severity: 'error',
      source: 'schema',
      documentPath: at,
      parameters: referenceDiagnosticParameters(
        {
          reason: result?.reason ?? 'non-string-reference',
          ...(typeof value === 'string' && { reference: value }),
        },
        {
          referenceChain: [at],
          ...(unresolved && { targetDocumentPath: result.targetDocumentPath }),
        },
      ),
      fallbackMessage: unresolved
        ? 'Schema reference target could not be resolved.'
        : 'Invalid local schema reference.',
    }),
  );
  return;
}

const isSchema = (value: unknown) =>
  record(value) || typeof value === 'boolean';
const annotation = (key: string) => key === '$comment' || key === 'description';

function consequenceMember(key: string, value: unknown) {
  if (key === 'required' || key === 'properties') return true;
  if (key === 'examples') return Array.isArray(value);
  return (key === 'title' || annotation(key)) && typeof value === 'string';
}

function hasObjectCatalog(value: Schema) {
  return (
    Array.isArray(value.allOf) ||
    (value.type === 'object' &&
      (record(value.properties) || record(value.additionalProperties)))
  );
}

type Mismatch = { path: Path; property?: string };
function requiredIssue(
  fields: unknown,
  names: unknown,
  at: Path,
  dynamic = false,
): Mismatch | undefined {
  if (!Array.isArray(names) || new Set(names).size !== names.length)
    return { path: at };
  for (const [index, name] of names.entries()) {
    if (typeof name !== 'string') return { path: [...at, index] };
    if (!dynamic && (!record(fields) || !Object.hasOwn(fields, name)))
      return { path: [...at, index], property: name };
  }
  return;
}

// A restriction on an existing field can itself introduce children. Check
// pairs, since one referenced rule may be reused against different catalogs.
function catalogIssue(
  catalogs: EditorCatalogs,
  owner: Schema,
  rule: unknown,
  path: Path,
): Mismatch | undefined {
  const { root, fieldsByOwner } = catalogs;
  type Task = { base: unknown; rule: unknown; path: Path; literal?: boolean };
  const pending: Task[] = [{ base: owner, rule, path }];
  const checked = new Map<Schema, Set<Schema>>();
  while (pending.length) {
    const task = pending.pop()!;
    const { rule, path, literal } = task;
    if (
      literal
        ? !record(rule) && !Array.isArray(rule)
        : typeof rule === 'boolean'
    )
      continue;
    let base = task.base;
    const chain = new Set<Schema>();
    while (record(base) && '$ref' in base) {
      if (chain.has(base)) return { path };
      chain.add(base);
      base = localTarget(root, base.$ref)?.schema;
    }
    if (typeof base === 'boolean') base = noChildren;
    if (!record(base)) return { path };
    // Match the inline check. A reference does not turn a scalar or
    // list editor into an object with a fixed set of editable names.
    if (task.base === owner && '$ref' in owner && !hasObjectCatalog(base))
      continue;
    // Only the structural walk stops here. The independent delegated
    // inspector still checks local references and unknown keywords.
    if (
      base === noChildren ||
      catalogs.whole.has(base) ||
      !Object.keys(base).length
    )
      continue;
    const fields = fieldsByOwner.get(base) ?? base.properties;
    // A map accepts arbitrary keys, but each key has the same typed editor.
    const mapValue =
      base.type === 'object' &&
      !('properties' in base) &&
      record(base.additionalProperties)
        ? base.additionalProperties
        : undefined;
    const declaration = (name: string) =>
      mapValue ??
      (record(fields) && Object.hasOwn(fields, name)
        ? fields[name]
        : undefined);
    // Literal keys, even "$ref" and "properties", are application data.
    if (literal) {
      if (Array.isArray(rule)) {
        if (!('items' in base)) return { path };
        rule.forEach((item: unknown, index: number) =>
          pending.push({
            base: base.items,
            rule: item,
            path: [...path, index],
            literal: true,
          }),
        );
      } else if (record(rule)) {
        for (const [name, value] of Object.entries(rule)) {
          const at = [...path, name];
          const declared = declaration(name);
          if (declared === undefined) return { path: at, property: name };
          pending.push({
            base: declared,
            rule: value,
            path: at,
            literal: true,
          });
        }
      }
      continue;
    }
    if (!record(rule)) return { path };
    const seen = checked.get(base) ?? new Set<Schema>();
    if (seen.has(rule)) continue;
    seen.add(rule);
    checked.set(base, seen);
    for (const [key, value] of Object.entries(rule)) {
      const at = [...path, key];
      switch (key) {
        case 'const':
          pending.push({ base, rule: value, path: at, literal: true });
          break;
        case 'enum':
          if (!Array.isArray(value)) return { path: at };
          value.forEach((item: unknown, index: number) =>
            pending.push({
              base,
              rule: item,
              path: [...at, index],
              literal: true,
            }),
          );
          break;
        case 'properties':
        case 'dependentRequired':
        case 'dependentSchemas':
          if (!record(value)) return { path: at };
          for (const [name, child] of Object.entries(value)) {
            // A prohibition needs no control. 'required' remains independent.
            if (key === 'properties' && child === false) continue;
            const location = [...at, name];
            const declared = declaration(name);
            if (declared === undefined)
              return { path: location, property: name };
            if (key === 'dependentRequired') {
              const issue = requiredIssue(fields, child, location, !!mapValue);
              if (issue) return issue;
            } else
              pending.push({
                base: key === 'properties' ? declared : base,
                rule: child,
                path: location,
              });
          }
          break;
        case 'items':
        case 'contains':
          if (!('items' in base)) return { path: at };
          pending.push({ base: base.items, rule: value, path: at });
          break;
        case 'allOf':
        case 'anyOf':
        case 'oneOf':
          if (!Array.isArray(value) || !value.length) return { path: at };
          value.forEach((child: unknown, index: number) =>
            pending.push({ base, rule: child, path: [...at, index] }),
          );
          break;
        case 'then':
        case 'else':
          if ('if' in rule) pending.push({ base, rule: value, path: at });
          break;
        case '$ref': {
          // The delegated inspector diagnoses a broken reference at its use.
          const target = localTarget(root, value);
          if (target)
            pending.push({
              base,
              rule: target.schema,
              path: target.documentPath,
            });
          else if (typeof value === 'string' && !value.startsWith('#'))
            return { path: at };
          break;
        }
        case 'patternProperties':
          if (!mapValue || !record(value)) return { path: at };
          for (const [pattern, child] of Object.entries(value))
            pending.push({
              base: mapValue,
              rule: child,
              path: [...at, pattern],
            });
          break;
        case 'additionalProperties':
        case 'unevaluatedProperties':
          if (mapValue) pending.push({ base: mapValue, rule: value, path: at });
          else if (typeof value !== 'boolean') return { path: at };
          break;
        case 'unevaluatedItems':
          if (typeof value !== 'boolean') return { path: at };
          break;
        case '$dynamicRef':
        case 'prefixItems':
          return { path: at };
      }
    }
    // Prefer the actual property declaration to its required array index.
    if ('required' in rule) {
      const issue = requiredIssue(
        fields,
        rule.required,
        [...path, 'required'],
        !!mapValue,
      );
      if (issue) return issue;
    }
  }
  return;
}

// Check the whole envelope before interpreting any branch as validation.
function validationConjunction(branches: unknown): branches is Schema[] {
  return (
    Array.isArray(branches) &&
    branches.length > 0 &&
    branches.every((branch: unknown) => {
      if (!record(branch)) return false;
      const conditional = 'if' in branch;
      if (
        conditional
          ? !isSchema(branch.if) || !('then' in branch || 'else' in branch)
          : !('required' in branch)
      )
        return false;
      return Object.entries(branch).every(([key, child]) => {
        if (annotation(key)) return typeof child === 'string';
        if (key === 'required' || key === 'if') return true;
        return (
          conditional &&
          (key === 'then' || key === 'else') &&
          (typeof child === 'boolean' ||
            (record(child) &&
              Object.entries(child).every(([name, member]) =>
                consequenceMember(name, member),
              )))
        );
      });
    })
  );
}

function constraintIssue(
  catalogs: EditorCatalogs,
  owner: Schema,
  path: Path,
  branches: Schema[] | undefined,
) {
  const uses = catalogs.uses.get(owner);
  if (!uses) return;
  for (const scope of uses) {
    if ('if' in owner) {
      for (const key of ['then', 'else']) {
        if (!(key in owner)) continue;
        const issue = catalogIssue(catalogs, scope, owner[key], [...path, key]);
        if (issue) return issue;
      }
    }
    for (const key of ['dependentSchemas', 'dependentRequired']) {
      if (!(key in owner)) continue;
      const issue = catalogIssue(catalogs, scope, { [key]: owner[key] }, path);
      if (issue) return issue;
    }
    if (branches)
      for (const [index, branch] of branches.entries()) {
        const issue = catalogIssue(catalogs, scope, branch, [
          ...path,
          'allOf',
          index,
        ]);
        if (issue) return issue;
      }
  }
  return;
}

type EditorCatalogs = ReturnType<typeof editorCatalogs>;

// A property or item starts a new editable object. Static allOf branches
// and discriminated oneOf branches contribute to the same object. Record
// each use separately: a referenced branch can occur in multiple wrappers.
// The normal dialect inspectors still enforce eligibility and uniqueness.
function editorCatalogs(root: Schema, whole = new WeakSet<Schema>()) {
  const uses = new WeakMap<Schema, Set<Schema>>();
  const fieldsByOwner = new WeakMap<Schema, Schema>();
  const pending = [root];
  const visited = new WeakSet<Schema>();
  while (pending.length) {
    const owner = pending.pop()!;
    if (whole.has(owner) || visited.has(owner)) continue;
    visited.add(owner);
    const branches = [owner];
    while (branches.length) {
      const node = branches.pop()!;
      if (whole.has(node)) continue;
      let contexts = uses.get(node);
      if (contexts?.has(owner)) continue;
      if (!contexts) {
        contexts = new Set();
        uses.set(node, contexts);
      }
      contexts.add(owner);
      if ('$ref' in node) {
        const target = localTarget(root, node.$ref);
        // A standalone reference keeps its own sibling rules, but the
        // target starts a fresh catalog. A branch shares the wrapper's fields.
        if (target) (node === owner ? pending : branches).push(target.schema);
        continue;
      }
      if (record(node.properties)) {
        if (node === owner && !Array.isArray(node.oneOf))
          fieldsByOwner.set(owner, node.properties);
        else {
          let fields = fieldsByOwner.get(owner);
          if (!fields) {
            fields = Object.create(null) as Schema;
            fieldsByOwner.set(owner, fields);
          }
          for (const [name, child] of Object.entries(node.properties))
            if (!Object.hasOwn(fields, name)) fields[name] = child;
        }
      }
      for (const key of [
        'properties',
        'items',
        'additionalProperties',
        'anyOf',
        'allOf',
        'oneOf',
      ]) {
        if (!(key in node)) continue;
        // A branch beside direct properties is never a static contribution.
        if (key === 'allOf' && record(node.properties)) continue;
        const next = key === 'allOf' || key === 'oneOf' ? branches : pending;
        visitChildren(key, node[key], [], (child) => {
          if (record(child)) next.push(child);
        });
      }
    }
  }
  return { root, uses, fieldsByOwner, whole };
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
          const target = localTarget(
            root,
            child,
            (issue) => warnings.push(issue),
            at,
          );
          if (target) children.push([target.schema, target.documentPath]);
        }
      }
      for (const child of children.reverse()) pending.push(child);
    }
  };
}

// Retain the same detached source and visited set across the opaque retry.
interface PendingConstraint {
  value: Schema;
  path: Path;
  branches: Schema[] | undefined;
}
interface Projection {
  inspectDelegated: ReturnType<typeof delegatedInspector>;
  whole: WeakSet<Schema>;
  root: Schema;
  checks: PendingConstraint[];
}
const projections = new WeakMap<object, Projection>();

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
  const whole = new WeakSet<Schema>();
  const pending = new Map<Schema, PendingConstraint>();
  let initial: EditorCatalogs | undefined;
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
    const direct = type === 'object' && record(value.properties);
    // Branch eligibility depends on source uses, never on which properties
    // have already been projected while traversing the document.
    const branches =
      direct &&
      validationConjunction(value.allOf) &&
      (initial ??= editorCatalogs(root)).uses.has(value)
        ? value.allOf
        : undefined;
    const result: Schema = {};
    for (const [key, child] of Object.entries(value)) {
      const at = [...path, key];
      if (key === 'allOf' && branches) {
        branches.forEach((branch, index) => {
          const location = [...at, index];
          for (const keyword of Object.keys(branch))
            if (!annotation(keyword))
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
      whole.add(value);
      warn(value, path, 'opaque');
      inspectDelegated(value, path, diagnostics);
      const marker = {};
      opaqueFragments.set(marker, value as StructuredJsonValue);
      return marker;
    }
    // A list item or map value with only delegated assertions normalizes
    // to the same JSON editor as an empty schema. Keep typed values reachable.
    if (!Object.keys(result).length) whole.add(value);
    if (
      reachable.has(value) &&
      (branches ||
        ((hasObjectCatalog(value) || '$ref' in value) &&
          ('if' in value ||
            'dependentSchemas' in value ||
            'dependentRequired' in value)))
    )
      pending.set(value, { value, path, branches });
    if (property && !('$ref' in value))
      originals.set(result, value as StructuredJsonValue);
    return result;
  }
  const projected = visit(root, []);
  if (record(projected)) {
    // The cycle guard finishes children (including reference targets) before
    // their owners. Use that order even when $defs follows properties.
    const checks: PendingConstraint[] = [];
    if (pending.size)
      for (const node of reachable) {
        const check = pending.get(node);
        if (check) checks.push(check);
      }
    projections.set(projected, { inspectDelegated, whole, root, checks });
  }
  return projected;
}

// A first pass uses the normal dialect. Retry once, preserving the original
// fragment for application controls when a specific property cannot be
// represented. The second pass still enforces identities, UI and structure.
export function finishExternalProjection(
  schema: unknown,
  issues: readonly Diagnostic[],
  projectionCount: number,
  hasDialectErrors: boolean,
) {
  // Retain projection warnings only. The retry recreates dialect diagnostics.
  if (!record(schema)) return;
  const projection = projections.get(schema);
  if (!projection || (!hasDialectErrors && !projection.checks.length)) return;
  const { inspectDelegated, whole } = projection;
  const warnings = issues.slice(0, projectionCount);
  const start = warnings.length;
  for (const issue of hasDialectErrors ? issues : []) {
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
    if (record(owner.source)) whole.add(owner.source);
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
  const changed = warnings.length > start;
  const constrained = checkProjectedConstraints(schema, projection, warnings);
  return changed || constrained ? { schema, warnings } : undefined;
}

// The first dialect pass can turn an unsupported child into an opaque
// field. Check parent rules after that decision and share its single retry.
function checkProjectedConstraints(
  schema: Schema,
  projection: Projection,
  warnings: Diagnostic[],
) {
  const { root, whole, inspectDelegated, checks } = projection;
  if (!checks.length) return false;
  // Recover property owners before reporting permanent failures. An item
  // or a shared definition may no longer have an editable use afterwards.
  let catalogs = editorCatalogs(root, whole);
  const fixed: PendingConstraint[] = [];
  let changed = false;
  for (const check of checks) {
    const { value, path, branches } = check;
    if (whole.has(value)) continue;
    const name = path.at(-1);
    if (
      typeof name !== 'string' ||
      path.at(-2) !== 'properties' ||
      '$ref' in value
    ) {
      fixed.push(check);
      continue;
    }
    const issue = constraintIssue(catalogs, value, path, branches);
    if (!issue) continue;
    let parent: unknown = schema;
    for (const key of path.slice(0, -1)) {
      if (!parent || typeof parent !== 'object') break;
      parent = Object.getOwnPropertyDescriptor(parent, key)?.value;
    }
    if (!record(parent) || !Object.hasOwn(parent, name)) continue;
    const marker = {};
    opaqueFragments.set(marker, value as StructuredJsonValue);
    whole.add(value);
    parent[name] = marker;
    report(check, issue, true);
  }
  if (changed && fixed.length) catalogs = editorCatalogs(root, whole);
  for (const check of fixed) {
    const issue = constraintIssue(
      catalogs,
      check.value,
      check.path,
      check.branches,
    );
    if (issue) report(check, issue, false);
  }
  return changed;

  function report(
    { value, path }: PendingConstraint,
    issue: Mismatch,
    recover: boolean,
  ) {
    changed = true;
    inspectDelegated(value, path, warnings);
    // Supersede the ordinary delegation warnings for this owner only.
    for (let i = warnings.length - 1; i >= 0; i--) {
      const warning = warnings[i]!;
      const at = warning.documentPath;
      if (
        warning.code === 'EXTERNAL_SCHEMA_VALIDATION' &&
        at &&
        path.every((key, index) => at[index] === key) &&
        (at.length === path.length + 1 ||
          (at[path.length] === 'allOf' && at.length === path.length + 3))
      )
        warnings.splice(i, 1);
    }
    const reason =
      issue.property === undefined
        ? 'unsupported-constraint'
        : 'undeclared-property';
    warnings.push(
      diagnostic({
        code: recover
          ? 'EXTERNAL_SCHEMA_VALIDATION'
          : 'INCOMPATIBLE_SCHEMA_COMPOSITION',
        severity: recover ? 'warning' : 'error',
        source: 'schema',
        documentPath: issue.path,
        parameters: {
          reason,
          ...(issue.property !== undefined && { property: issue.property }),
          ...(recover && { keyword: 'opaque', ownerPath: path }),
        },
        fallbackMessage:
          issue.property === undefined
            ? 'Cannot establish the editable shape of this constraint.'
            : 'The constraint refers to undeclared property "' +
              issue.property +
              '".',
      }),
    );
  }
}
