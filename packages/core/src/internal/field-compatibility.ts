// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type { FieldDefinition, FieldTemplate } from '../contracts.js';
import { inspectDenseStringArray } from './string-enum-array.js';

export function fieldType(
  field: FieldDefinition | FieldTemplate,
):
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'string-enum-array'
  | 'primitive-array'
  | 'structured-value' {
  return field.kind === 'number' ? field.numericType : field.kind;
}
export function compatible(
  field: FieldDefinition | FieldTemplate,
  value: unknown,
): boolean {
  const type = fieldType(field);
  return (
    (field.nullable && value === null) ||
    (type === 'string' && typeof value === 'string') ||
    (type === 'boolean' && typeof value === 'boolean') ||
    (type === 'number' &&
      typeof value === 'number' &&
      Number.isFinite(value)) ||
    (type === 'integer' &&
      typeof value === 'number' &&
      Number.isFinite(value) &&
      Number.isInteger(value)) ||
    (type === 'string-enum-array' && inspectDenseStringArray(value).success)
  );
}
