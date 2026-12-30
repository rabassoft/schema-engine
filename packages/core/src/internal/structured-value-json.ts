// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type { StructuredJsonValue } from '../contracts.js';

export interface StructuredJsonDefect {
  readonly reason: 'sparse-array' | 'accessor' | 'non-json' | 'cycle';
  readonly path: readonly (string | number)[];
  readonly actualType: string;
}
export function inspectStructuredValueJson(
  value: unknown,
  maxObjectDepth = Infinity,
  metadata?: WeakMap<object, StructuredJsonValue>,
  copies?: Map<object, StructuredJsonValue | undefined>,
):
  | { readonly success: true; readonly value: StructuredJsonValue }
  | { readonly success: false; readonly defect: StructuredJsonDefect } {
  type Link = {
    readonly parent: Link | undefined;
    readonly key: string | number;
  };
  type Frame = {
    readonly source: object;
    readonly target:
      Record<string, StructuredJsonValue> | StructuredJsonValue[];
    readonly keys: readonly PropertyKey[];
    readonly array: boolean;
    readonly length: number;
    readonly path: Link | undefined;
    index: number;
  };
  // Never reuse a shallow copy across different remaining depth budgets.
  if (maxObjectDepth !== Infinity) copies = undefined;
  const active = copies ?? new Map<object, StructuredJsonValue | undefined>();
  const stack: Frame[] = [];
  let defect: StructuredJsonDefect = {
    reason: 'non-json',
    path: Object.freeze([]),
    actualType: 'object',
  };
  function fail(
    reason: StructuredJsonDefect['reason'],
    path: Link | undefined,
    actualType: string,
  ): undefined {
    const segments: (string | number)[] = [];
    for (let cursor = path; cursor; cursor = cursor.parent)
      segments.push(cursor.key);
    segments.reverse();
    defect = { reason, path: Object.freeze(segments), actualType };
    return undefined;
  }
  function make(
    input: unknown,
    path: Link | undefined,
  ): StructuredJsonValue | undefined {
    if (
      input === null ||
      typeof input === 'string' ||
      typeof input === 'boolean'
    )
      return input;
    if (typeof input === 'number')
      return Number.isFinite(input) ? input : fail('non-json', path, 'number');
    if (typeof input !== 'object') return fail('non-json', path, typeof input);
    if (stack.length >= maxObjectDepth) return fail('non-json', path, 'object');
    if (active.has(input))
      return active.get(input) ?? fail('cycle', path, 'object');
    const array = Array.isArray(input);
    const proto: unknown = Object.getPrototypeOf(input);
    if (
      (!array && proto !== Object.prototype && proto !== null) ||
      (array && proto !== Array.prototype)
    )
      return fail('non-json', path, array ? 'array' : 'object');
    const length = array
      ? (Object.getOwnPropertyDescriptor(input, 'length')?.value as number)
      : 0;
    if (array && (!Number.isSafeInteger(length) || length < 0))
      return fail('non-json', path, 'array');
    const keys = Reflect.ownKeys(input);
    if (array) {
      // Only canonical index keys count. Stop at the first hole even for
      // a sparse array with a very large declared length.
      // Own array indices are enumerated first, in increasing order.
      for (let i = 0; i < length; i++)
        if (keys[i] !== String(i))
          return fail('sparse-array', { parent: path, key: i }, 'missing');
    }
    const target: Record<string, StructuredJsonValue> | StructuredJsonValue[] =
      array ? [] : (Object.create(null) as Record<string, StructuredJsonValue>);
    const fragment = metadata?.get(input);
    if (fragment !== undefined) metadata!.set(target, fragment);
    active.set(input, undefined);
    stack.push({
      source: input,
      target,
      keys,
      array,
      length,
      path,
      index: 0,
    });
    return target;
  }
  try {
    const result = make(value, undefined);
    if (result === undefined) return { success: false, defect };
    while (stack.length) {
      const frame = stack[stack.length - 1]!;
      if (frame.index === frame.keys.length) {
        Object.freeze(frame.target);
        if (copies) copies.set(frame.source, frame.target);
        else active.delete(frame.source);
        stack.pop();
        continue;
      }
      const key = frame.keys[frame.index++]!;
      if (frame.array && key === 'length') continue;
      if (typeof key !== 'string') {
        fail('non-json', frame.path, 'object');
        break;
      }
      const index = frame.array && /^(0|[1-9]\d*)$/.test(key);
      const childPath = {
        parent: frame.path,
        key: index ? Number(key) : key,
      };
      if (frame.array && (!index || Number(key) >= frame.length)) {
        fail('non-json', childPath, 'array');
        break;
      }
      const descriptor = Object.getOwnPropertyDescriptor(frame.source, key);
      if (!descriptor?.enumerable) {
        fail('non-json', childPath, 'missing');
        break;
      }
      if (!('value' in descriptor)) {
        fail('accessor', childPath, 'accessor');
        break;
      }
      const child = make(descriptor.value, childPath);
      if (child === undefined) break;
      // Records have no prototype and are frozen on exit. Arrays need own
      // definitions even if their prototype has indexed setters.
      if (Array.isArray(frame.target))
        Object.defineProperty(frame.target, key, {
          value: child,
          enumerable: true,
        });
      else frame.target[key] = child;
    }
    if (stack.length) return { success: false, defect };
    return { success: true, value: result };
  } catch {
    return {
      success: false,
      defect: {
        reason: 'non-json',
        path: Object.freeze([]),
        actualType: 'object',
      },
    };
  }
}
