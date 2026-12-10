// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import { readOwnDataMember } from './path.js';
import { actualType } from './value.js';

export type DenseStringArrayDefect = {
  readonly reason: 'sparse-array' | 'array-index-accessor' | 'array-item-type';
  readonly index: number;
  readonly actualType: string;
};

export type DenseStringArrayInspection =
  | { readonly success: true }
  | { readonly success: false; readonly defect?: DenseStringArrayDefect };

export function detachPrimitiveArray(
  value: unknown,
  itemType: 'string' | 'number',
):
  | { readonly success: true; readonly value: readonly (string | number)[] }
  | { readonly success: false; readonly defect?: DenseStringArrayDefect } {
  if (!Array.isArray(value)) return { success: false };
  const copy: (string | number)[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const member = readOwnDataMember(value, String(index));
    if (member.kind === 'missing')
      return {
        success: false,
        defect: { reason: 'sparse-array', index, actualType: 'missing' },
      };
    if (member.kind === 'accessor')
      return {
        success: false,
        defect: {
          reason: 'array-index-accessor',
          index,
          actualType: 'accessor',
        },
      };
    if (
      typeof member.value !== itemType ||
      (itemType === 'number' && !Number.isFinite(member.value))
    )
      return {
        success: false,
        defect: {
          reason: 'array-item-type',
          index,
          actualType: actualType(member.value),
        },
      };
    copy.push(member.value as string | number);
  }
  return { success: true, value: Object.freeze(copy) };
}

export function inspectPrimitiveArray(
  value: unknown,
  itemType: 'string' | 'number',
): DenseStringArrayInspection {
  return detachPrimitiveArray(value, itemType);
}

export function orderedPrimitiveArraysEqual(
  left: unknown,
  right: unknown,
  itemType: 'string' | 'number',
): boolean {
  const a = detachPrimitiveArray(left, itemType);
  const b = detachPrimitiveArray(right, itemType);
  if (!a.success || !b.success || a.value.length !== b.value.length)
    return false;
  return a.value.every((value, index) => Object.is(value, b.value[index]));
}

export function inspectDenseStringArray(
  value: unknown,
): DenseStringArrayInspection {
  return inspectPrimitiveArray(value, 'string');
}
export function detachDenseStringArray(value: unknown) {
  return detachPrimitiveArray(value, 'string');
}
export function orderedDenseStringArraysEqual(
  left: unknown,
  right: unknown,
): boolean {
  return orderedPrimitiveArraysEqual(left, right, 'string');
}
