// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type { StructuredShape, StructuredJsonValue } from '../contracts.js';
import { inspectStructuredValueJson } from './structured-value-json.js';

type Path = readonly (string | number)[];
type RecordValue = Record<string, unknown>;
function record(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function strings(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((s: unknown) => typeof s === 'string') &&
    new Set(value).size === value.length
  );
}
function pair(a: StructuredShape, b: StructuredShape): boolean {
  if (a.kind === 'number') return b.kind === 'string';
  if (b.kind === 'number') return a.kind === 'string';
  const list = a.kind === 'list' ? a : b;
  const other = a.kind === 'list' ? b : a;
  return (
    list.kind === 'list' &&
    (other.kind === 'string' || other.kind === 'record') &&
    list.item.kind === other.kind
  );
}
type Normalized =
  StructuredShape | { kind: 'nullable'; values: readonly string[] };
export function normalizeStructured(
  schema: object,
  opaque?: WeakMap<object, StructuredJsonValue>,
): { shape: Normalized } | { problem: Path } {
  const copy = inspectStructuredValueJson(schema, Infinity, opaque);
  if (!copy.success) return { problem: copy.defect.path };
  let problem: Path = [];
  function fail(path: Path): undefined {
    problem = path;
    return undefined;
  }
  function visit(
    o: unknown,
    path: Path,
    depth: number,
  ): StructuredShape | undefined {
    if (depth > 32 || !record(o)) return fail(path);
    const bad = (...keys: string[]) =>
      Object.keys(o).find((k) => !keys.includes(k));
    if (!Object.keys(o).length) {
      const fragment = opaque?.get(o);
      return fragment === undefined
        ? { kind: 'json' }
        : { kind: 'json', opaqueSchema: fragment };
    }
    if ('anyOf' in o) {
      const branches = o.anyOf;
      if (
        bad('anyOf') !== undefined ||
        !Array.isArray(branches) ||
        branches.length !== 2
      )
        return fail([...path, 'anyOf']);
      const a = visit(branches[0], [...path, 'anyOf', 0], depth + 1);
      if (!a) return;
      const b = visit(branches[1], [...path, 'anyOf', 1], depth + 1);
      if (!b) return;
      if (!pair(a, b)) return fail([...path, 'anyOf']);
      return { kind: 'union', branches: [a, b] };
    }
    const extra = bad(
      'type',
      ...(o.type === 'object'
        ? ['properties', 'required', 'additionalProperties']
        : o.type === 'array'
          ? ['items']
          : o.type === 'string'
            ? ['enum']
            : []),
    );
    if (extra !== undefined) return fail([...path, extra]);
    switch (o.type) {
      case 'boolean':
      case 'number':
        return { kind: o.type };
      case 'string':
        if (o.enum === undefined) return { kind: 'string' };
        return strings(o.enum) && o.enum.length
          ? { kind: 'string', choices: o.enum }
          : fail([...path, 'enum']);
      case 'array': {
        const item = visit(o.items, [...path, 'items'], depth + 1);
        return item && { kind: 'list', item };
      }
      case 'object': {
        const additional = o.additionalProperties;
        if (record(additional) && !('properties' in o) && !('required' in o)) {
          const value = visit(
            additional,
            [...path, 'additionalProperties'],
            depth + 1,
          );
          return value && { kind: 'map', value };
        }
        if (additional !== undefined && typeof additional !== 'boolean')
          return fail([...path, 'additionalProperties']);
        const properties = o.properties;
        if (!record(properties)) return fail([...path, 'properties']);
        const required = o.required === undefined ? [] : o.required;
        if (
          !strings(required) ||
          required.some((k) => !Object.hasOwn(properties, k))
        )
          return fail([...path, 'required']);
        const children = [];
        for (const [name, child] of Object.entries(properties)) {
          const shape = visit(child, [...path, 'properties', name], depth + 1);
          if (!shape) return;
          children.push({ name, required: required.includes(name), shape });
        }
        return { kind: 'record', children, open: additional !== false };
      }
      default:
        return fail([...path, 'type']);
    }
  }
  const input = copy.value;
  if (
    record(input) &&
    Object.keys(input).length === 1 &&
    Array.isArray(input.anyOf) &&
    input.anyOf.length === 2
  ) {
    for (const i of [0, 1]) {
      const n: unknown = input.anyOf[i],
        s: unknown = input.anyOf[1 - i];
      if (
        record(n) &&
        n.type === 'null' &&
        Object.keys(n).length === 1 &&
        record(s) &&
        s.type === 'string' &&
        strings(s.enum) &&
        s.enum.length &&
        Object.keys(s).length === 2
      )
        return { shape: { kind: 'nullable', values: s.enum } };
    }
  }
  const shape = visit(input, [], 0);
  return shape ? { shape } : { problem };
}

function validStructuredShape(input: unknown): input is StructuredShape {
  function valid(s: unknown, depth: number): s is StructuredShape {
    if (depth > 32 || !record(s)) return false;
    const count = Object.keys(s).length;
    const child = (v: unknown) => valid(v, depth + 1);
    switch (s.kind) {
      case 'json':
        return (
          count === 1 ||
          (count === 2 &&
            (record(s.opaqueSchema) || typeof s.opaqueSchema === 'boolean'))
        );
      case 'boolean':
      case 'number':
        return count === 1;
      case 'string':
        return (
          count === 1 ||
          (count === 2 && strings(s.choices) && s.choices.length > 0)
        );
      case 'list':
        return count === 2 && child(s.item);
      case 'map':
        return count === 2 && child(s.value);
      case 'record':
        return (
          count === 3 &&
          typeof s.open === 'boolean' &&
          Array.isArray(s.children) &&
          s.children.every(
            (c: unknown) =>
              record(c) &&
              Object.keys(c).length === 3 &&
              typeof c.name === 'string' &&
              typeof c.required === 'boolean' &&
              child(c.shape),
          ) &&
          strings(s.children.map((c: { name: string }) => c.name))
        );
      case 'union':
        return (
          count === 2 &&
          Array.isArray(s.branches) &&
          s.branches.length === 2 &&
          valid(s.branches[0], depth + 1) &&
          valid(s.branches[1], depth + 1) &&
          pair(s.branches[0], s.branches[1])
        );
      default:
        return false;
    }
  }
  return (
    valid(input, 0) &&
    (['list', 'map', 'union'].includes(input.kind) ||
      (input.kind === 'json' && input.opaqueSchema !== undefined))
  );
}

function matches(s: StructuredShape, v: StructuredJsonValue): boolean {
  switch (s.kind) {
    case 'json':
      return true;
    case 'string':
    case 'number':
    case 'boolean':
      return typeof v === s.kind;
    case 'list':
      return (
        Array.isArray(v) &&
        v.every((item: StructuredJsonValue) => matches(s.item, item))
      );
    case 'union':
      return s.branches.some((branch) => matches(branch, v));
    case 'map':
      return (
        record(v) && Object.values(v).every((item) => matches(s.value, item))
      );
    case 'record':
      return (
        record(v) &&
        s.children.every(
          (c) =>
            !Object.hasOwn(v, c.name) ||
            matches(c.shape, v[c.name] as StructuredJsonValue),
        )
      );
  }
}
export function captureStructured(shape: StructuredShape, value: unknown) {
  const copy = inspectStructuredValueJson(value);
  return copy.success && matches(shape, copy.value) ? copy : undefined;
}
export function readStructuredShape(node: object): StructuredShape | undefined {
  const descriptor = Object.getOwnPropertyDescriptor(node, 'shape');
  if (!descriptor?.enumerable || !('value' in descriptor)) return;
  const copy = inspectStructuredValueJson(descriptor.value);
  return copy.success && validStructuredShape(copy.value)
    ? copy.value
    : undefined;
}

/** Capture a JSON draft for an atomic editor without evaluating accessors. */
export function inspectStructuredValue(shape: StructuredShape, value: unknown) {
  const inspected = readStructuredShape({ shape });
  return inspected ? captureStructured(inspected, value) : undefined;
}

export function structuredChoiceValues(shape: StructuredShape) {
  const branch =
    shape.kind === 'map'
      ? shape.value
      : shape.kind === 'union' &&
          shape.branches.some((b) => b.kind === 'number')
        ? shape.branches.find((s) => s.kind === 'string')
        : undefined;
  return branch?.kind === 'string' ? branch.choices : undefined;
}
