// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type { DataPath } from '../contracts.js';

export type OwnDataMember =
  | { readonly kind: 'missing' }
  | { readonly kind: 'accessor' }
  | { readonly kind: 'value'; readonly value: unknown };

export function readOwnDataMember(
  target: object,
  key: PropertyKey,
): OwnDataMember {
  const descriptor = Object.getOwnPropertyDescriptor(target, key);
  if (descriptor === undefined) return { kind: 'missing' };
  if (!('value' in descriptor)) return { kind: 'accessor' };
  return { kind: 'value', value: descriptor.value as unknown };
}

export function readOwnArrayLength(
  value: readonly unknown[],
): number | undefined {
  const length = readOwnDataMember(value, 'length');
  return length.kind === 'value' &&
    typeof length.value === 'number' &&
    Number.isSafeInteger(length.value) &&
    length.value >= 0
    ? length.value
    : undefined;
}

/** Copy indexed own data without invoking iteration or indexed getters. */
export function copyOwnArray<T>(value: readonly T[]): T[] {
  const result: T[] = [];
  const length = readOwnArrayLength(value) ?? 0;
  for (let index = 0; index < length; index++) {
    const entry = readOwnDataMember(value, String(index));
    result.push((entry.kind === 'value' ? entry.value : undefined) as T);
  }
  return result;
}

export function isOrdinaryObject(value: unknown): value is object {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype = Reflect.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function copyStringDataPath(
  value: unknown,
  allowEmpty = false,
): readonly string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const length = readOwnArrayLength(value);
  if (length === undefined || (!allowEmpty && length === 0)) return undefined;

  const result: string[] = [];
  for (let index = 0; index < length; index += 1) {
    const member = readOwnDataMember(value, String(index));
    if (member.kind !== 'value' || typeof member.value !== 'string') {
      return undefined;
    }
    result.push(member.value);
  }
  return Object.freeze(result);
}

export function canonicalDataPathKey(
  path: readonly (string | number)[],
): string {
  return JSON.stringify(copyOwnArray(path));
}

export function appendDataPath(
  parent: readonly string[],
  name: string,
): readonly string[] {
  return Object.freeze([...parent, name]);
}

export function sameDataPath(
  left: DataPath,
  right: readonly string[],
): boolean {
  return (
    left.length === right.length &&
    left.every((segment, index) => segment === right[index])
  );
}

// Address parsers share the descriptor rules. Actions collect all segment
// errors while a strict operation stops at the first one.
export function readAddressPath(
  entry: OwnDataMember,
  reporting: 'first' | 'all',
  invalid: (entry: OwnDataMember, index?: number) => void,
): readonly string[] | undefined {
  const value = entry.kind === 'value' ? entry.value : undefined;
  const length = Array.isArray(value) ? readOwnArrayLength(value) : undefined;
  if (!length) {
    invalid(entry);
    return undefined;
  }
  const path: string[] = [];
  for (let i = 0; i < length; i++) {
    const part = readOwnDataMember(value as object, String(i));
    if (part.kind === 'value' && typeof part.value === 'string')
      path.push(part.value);
    else {
      invalid(part, i);
      if (reporting === 'first') return undefined;
    }
  }
  return path.length === length ? Object.freeze(path) : undefined;
}

export function memberProblem(member: OwnDataMember) {
  return member.kind === 'value'
    ? 'invalid-value'
    : member.kind === 'accessor'
      ? 'accessor-member'
      : 'missing-member';
}
