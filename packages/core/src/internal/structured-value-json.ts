// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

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
  const active = new Set<object>();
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
    if (active.has(input)) return fail('cycle', path, 'object');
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
      const indices = keys
        .filter(
          (key): key is string =>
            typeof key === 'string' &&
            /^(0|[1-9]\d*)$/.test(key) &&
            Number(key) < length,
        )
        .map(Number)
        .sort((a, b) => a - b);
      for (let i = 0; i < indices.length; i++)
        if (indices[i] !== i)
          return fail('sparse-array', { parent: path, key: i }, 'missing');
      if (indices.length !== length)
        return fail(
          'sparse-array',
          { parent: path, key: indices.length },
          'missing',
        );
    }
    const target: Record<string, StructuredJsonValue> | StructuredJsonValue[] =
      array ? [] : (Object.create(null) as Record<string, StructuredJsonValue>);
    const fragment = metadata?.get(input);
    if (fragment !== undefined) metadata!.set(target, fragment);
    active.add(input);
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
        active.delete(frame.source);
        stack.pop();
        continue;
      }
      const key = frame.keys[frame.index++]!;
      if (frame.array && key === 'length') continue;
      if (typeof key !== 'string') {
        fail('non-json', frame.path, 'object');
        return { success: false, defect };
      }
      const childPath = {
        parent: frame.path,
        key: frame.array && /^(0|[1-9]\d*)$/.test(key) ? Number(key) : key,
      };
      if (
        frame.array &&
        (!/^(0|[1-9]\d*)$/.test(key) || Number(key) >= frame.length)
      ) {
        fail('non-json', childPath, 'array');
        return { success: false, defect };
      }
      const descriptor = Object.getOwnPropertyDescriptor(frame.source, key);
      if (!descriptor?.enumerable) {
        fail('non-json', childPath, 'missing');
        return { success: false, defect };
      }
      if (!('value' in descriptor)) {
        fail('accessor', childPath, 'accessor');
        return { success: false, defect };
      }
      const child = make(descriptor.value, childPath);
      if (child === undefined) return { success: false, defect };
      Object.defineProperty(frame.target, key, {
        value: child,
        enumerable: true,
        configurable: false,
        writable: false,
      });
    }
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
