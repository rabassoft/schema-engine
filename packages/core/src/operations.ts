// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import {
  captureStructured,
  readStructuredShape,
} from './internal/structured-fields.js';
import type { StructuredShape } from './contracts.js';

import type {
  ApplyOperationResult,
  Diagnostic,
  FormDefinition,
  FormOperation,
} from './contracts.js';
import {
  createDefinitionView,
  sharedPreparation,
} from './internal/definition-view.js';
import { diagnostic } from './internal/diagnostics.js';
import {
  collectCollectionFormDefinitionDefects,
  type NestedDefinitionDefect,
} from './internal/nested-definition.js';
import {
  canonicalDataPathKey,
  copyOwnArray,
  copyStringDataPath,
  isOrdinaryObject,
  readOwnArrayLength,
  readOwnDataMember,
} from './internal/path.js';
import { actualType, describeActualValue } from './internal/value.js';
import {
  inspectDenseStringArray,
  inspectPrimitiveArray,
  orderedPrimitiveArraysEqual,
  orderedDenseStringArraysEqual,
} from './internal/string-enum-array.js';
import {
  applyCollectionOperation,
  isCollectionOperation,
} from './internal/collection-operation.js';

type ParsedExpectation =
  | { readonly kind: 'missing' }
  | { readonly kind: 'value'; readonly value: unknown };

import {
  applyChildCollectionOperation,
  childCollectionOperationType,
  operationTypeMember,
} from './internal/child-collection-operation.js';

interface ParsedOperation {
  readonly type: 'set-value' | 'remove-value';
  readonly path: readonly string[];
  readonly expected: ParsedExpectation;
  readonly value?: unknown;
}

interface ManagedField {
  readonly name: string;
  readonly type:
    | 'string'
    | 'number'
    | 'integer'
    | 'boolean'
    | 'string-enum-array'
    | 'primitive-array'
    | 'structured-value';
  readonly shape?: StructuredShape | undefined;
  readonly itemType?: 'string' | 'number' | undefined;
  readonly nullable: boolean;
}

interface ValidatedDefinition {
  readonly fields: ReadonlyMap<string, ManagedField>;
  readonly objectKeys: ReadonlySet<string>;
  readonly alternativeOwners: ReadonlyMap<string, AlternativeOwner>;
}

interface AlternativeOwner {
  readonly childName: string;
  readonly ownerPath: readonly string[];
  readonly discriminator: string;
  readonly discriminatorValues: readonly string[];
  readonly alternativeIndex: number;
}

export const EMPTY_DIAGNOSTICS: readonly [] = Object.freeze([]);

export function applyOperation<TData extends object>(
  currentValue: Readonly<TData>,
  operation: FormOperation,
): ApplyOperationResult<TData> {
  return apply(undefined, currentValue, operation);
}

// Keep the immutable read version with the proposal, never the shared definition.
// A transported or hand-built operation must supply that version explicitly.
export const cleanupSources = new WeakMap<FormOperation, object>();

export function applyFormOperation<TData extends object>(
  definition: FormDefinition,
  currentValue: Readonly<TData>,
  operation: FormOperation,
  options?: {
    readonly inactiveAlternative?: 'remove';
    readonly expectedDocument?: object;
  },
): ApplyOperationResult<TData> {
  const remove =
    options != null &&
    Object.getOwnPropertyDescriptor(options, 'inactiveAlternative')?.value ===
      'remove';
  const source: unknown = remove
    ? (cleanupSources.get(operation) ??
      Object.getOwnPropertyDescriptor(options, 'expectedDocument')?.value)
    : undefined;
  return apply(definition, currentValue, operation, remove, source);
}

function apply<TData extends object>(
  definition: FormDefinition | undefined,
  currentValue: Readonly<TData>,
  operation: FormOperation,
  removeOutgoing = false,
  source?: unknown,
): ApplyOperationResult<TData> {
  const typeMember = operationTypeMember(operation);
  const childType = childCollectionOperationType(operation, typeMember);
  if (childType !== undefined) {
    return applyChildCollectionOperation(
      definition,
      currentValue,
      operation,
      childType,
    );
  }
  if (isCollectionOperation(operation, typeMember)) {
    return applyCollectionOperation(definition, currentValue, operation);
  }
  const targetDiagnostic = validateTarget(currentValue);
  const parsed = validateOperation(operation);
  const shapeDiagnostics = [
    ...(targetDiagnostic === undefined ? [] : [targetDiagnostic]),
    ...parsed.diagnostics,
  ];
  if (shapeDiagnostics.length > 0 || parsed.operation === undefined) {
    return failure(currentValue, shapeDiagnostics);
  }

  const parsedOperation = parsed.operation;
  let managedField: ManagedField | undefined;
  let owners: ReadonlyMap<string, AlternativeOwner> | undefined;
  if (definition !== undefined) {
    let validated: ReturnType<typeof validateDefinition>;
    try {
      const view = createDefinitionView(definition);
      const fields = preparedFields(view.definition);
      if (fields.index)
        validated = { definition: fields.index, diagnostics: [] };
      else {
        validated = validateDefinition(view.definition, parsedOperation.path);
        if (validated.definition && !validated.diagnostics.length)
          fields.index = validated.definition;
      }
    } catch {
      return failure(currentValue, [
        nestedFormDiagnostic(
          { reason: 'inspection-failed' },
          parsedOperation.path,
        ),
      ]);
    }
    if (
      validated.diagnostics.length > 0 ||
      validated.definition === undefined
    ) {
      return failure(currentValue, validated.diagnostics);
    }
    const pathKey = canonicalDataPathKey(parsedOperation.path);
    const managed = validated.definition.fields.get(pathKey);
    if (managed === undefined) {
      if (validated.definition.objectKeys.has(pathKey)) {
        return failure(currentValue, [
          pathDiagnostic(
            'object-target-not-supported',
            parsedOperation.path.length,
            undefined,
            parsedOperation.path,
          ),
        ]);
      }
      return failure(currentValue, [
        runtimeDiagnostic(
          'FORM_PATH_NOT_MANAGED',
          { path: [...parsedOperation.path] },
          'Operation path is not managed by the form.',
          parsedOperation.path,
        ),
      ]);
    }
    managedField = managed;
    if (removeOutgoing) owners = validated.definition.alternativeOwners;
    const ownership = validated.definition.alternativeOwners.get(pathKey);
    if (ownership !== undefined) {
      const selection = inspectAlternativeSelection(currentValue, ownership);
      if (selection.kind === 'accessor') {
        return failure(currentValue, [
          unsupportedProperty(selection.property, selection.path),
        ]);
      }
      const activeAlternativeIndex =
        selection.kind === 'active' ? selection.alternativeIndex : undefined;
      if (activeAlternativeIndex !== ownership.alternativeIndex) {
        return failure(currentValue, [
          inactiveObjectAlternativeDiagnostic(
            parsedOperation.path,
            ownership,
            activeAlternativeIndex,
          ),
        ]);
      }
    }
    if (
      parsedOperation.type === 'set-value' &&
      managed.type !== 'string-enum-array' &&
      managed.type !== 'primitive-array' &&
      managed.type !== 'structured-value'
    ) {
      const compatibility = validateCompatibleValue(
        managed,
        parsedOperation.value,
        parsedOperation.path,
      );
      if (compatibility !== undefined) {
        return failure(currentValue, [compatibility]);
      }
    }
  }

  const traversal = traverseOperationPath(currentValue, parsedOperation);
  if (!traversal.success) {
    return failure(currentValue, [traversal.diagnostic]);
  }
  const { present, actual } = traversal;
  if (!expectationMatches(parsedOperation.expected, present, actual)) {
    return failure(currentValue, [
      staleDiagnostic(
        parsedOperation.expected,
        present,
        actual,
        parsedOperation.path,
      ),
    ]);
  }

  if (parsedOperation.type === 'set-value') {
    let replacement = parsedOperation.value;
    if (managedField?.type === 'structured-value') {
      const captured =
        managedField.shape &&
        captureStructured(managedField.shape, replacement);
      if (!captured)
        return failure(currentValue, [
          runtimeDiagnostic(
            'INCOMPATIBLE_OPERATION_VALUE',
            { field: managedField.name, fieldType: managedField.type },
            'Invalid structured value.',
            parsedOperation.path,
          ),
        ]);
      replacement = captured.value;
    }
    if (
      managedField?.type === 'string-enum-array' ||
      managedField?.type === 'primitive-array'
    ) {
      const compatibility = validateCompatibleValue(
        managedField,
        parsedOperation.value,
        parsedOperation.path,
      );
      if (compatibility !== undefined) {
        return failure(currentValue, [compatibility]);
      }
    }
    if (
      present &&
      (Object.is(actual, parsedOperation.value) ||
        (managedField?.type === 'string-enum-array' &&
          orderedDenseStringArraysEqual(actual, parsedOperation.value)) ||
        (managedField?.type === 'primitive-array' &&
          orderedPrimitiveArraysEqual(
            actual,
            parsedOperation.value,
            managedField.itemType!,
          )))
    ) {
      return success(currentValue, false);
    }
    const discard = new Set<string>();
    if (
      owners &&
      present &&
      typeof actual === 'string' &&
      typeof replacement === 'string'
    ) {
      const retained = new Set<string>();
      for (const owner of owners.values()) {
        if (
          canonicalDataPathKey([...owner.ownerPath, owner.discriminator]) !==
            canonicalDataPathKey(parsedOperation.path) ||
          !owner.discriminatorValues.includes(replacement)
        )
          continue;
        if (owner.discriminatorValues[owner.alternativeIndex] === actual)
          discard.add(owner.childName);
        else retained.add(owner.childName);
      }
      for (const name of retained) discard.delete(name);
      if (discard.size) {
        const original = isOrdinaryObject(source)
          ? traverseOperationPath(source, parsedOperation)
          : undefined;
        if (
          !original?.success ||
          !original.present ||
          !Object.is(original.actual, actual)
        ) {
          return failure(currentValue, [
            runtimeDiagnostic(
              'STALE_OPERATION',
              { reason: 'missing-or-mismatched-cleanup-source' },
              'Expected the original document for alternative cleanup.',
              parsedOperation.path,
            ),
          ]);
        }
        for (const name of discard) {
          const path = [...parsedOperation.path.slice(0, -1), name];
          const before = readOwnDataMember(original.parents.at(-1)!, name);
          const now = readOwnDataMember(traversal.parents.at(-1)!, name);
          if (before.kind === 'accessor' || now.kind === 'accessor')
            return failure(currentValue, [unsupportedProperty(name, path)]);
          const value = now.kind === 'value' ? now.value : undefined;
          if (!expectationMatches(before, now.kind === 'value', value))
            return failure(currentValue, [
              staleDiagnostic(before, now.kind === 'value', value, path),
            ]);
        }
      }
    }
    return success(
      rebuildOperationPath(
        traversal.parents,
        parsedOperation.path,
        replacement,
        false,
        discard,
      ) as Readonly<TData>,
      true,
    );
  }

  return success(
    rebuildOperationPath(
      traversal.parents,
      parsedOperation.path,
      undefined,
      true,
    ) as Readonly<TData>,
    true,
  );
}

type PathTraversal =
  | {
      readonly success: true;
      readonly parents: readonly object[];
      readonly present: boolean;
      readonly actual: unknown;
    }
  | { readonly success: false; readonly diagnostic: Diagnostic };

function traverseOperationPath(
  root: object,
  operation: ParsedOperation,
): PathTraversal {
  const parents: object[] = [root];
  let parent = root;
  for (let index = 0; index < operation.path.length - 1; index += 1) {
    const property = operation.path[index] as string;
    const prefix = operation.path.slice(0, index + 1);
    const member = readOwnDataMember(parent, property);
    if (member.kind === 'accessor') {
      return {
        success: false,
        diagnostic: unsupportedProperty(property, prefix),
      };
    }
    if (member.kind === 'missing') {
      if (operation.type === 'remove-value') {
        return {
          success: true,
          parents,
          present: false,
          actual: undefined,
        };
      }
      const created: object = {};
      parents.push(created);
      parent = created;
      continue;
    }
    if (!isOrdinaryObject(member.value)) {
      return {
        success: false,
        diagnostic: runtimeDiagnostic(
          'INCOMPATIBLE_OPERATION_ANCESTOR',
          {
            reason: 'non-object-ancestor',
            actualType: actualType(member.value),
          },
          'Operation ancestor is not an ordinary object.',
          prefix,
        ),
      };
    }
    parent = member.value;
    parents.push(parent);
  }

  const terminal = operation.path.at(-1) as string;
  const member = readOwnDataMember(parent, terminal);
  if (member.kind === 'accessor') {
    return {
      success: false,
      diagnostic: unsupportedProperty(terminal, operation.path),
    };
  }
  return {
    success: true,
    parents,
    present: member.kind === 'value',
    actual: member.kind === 'value' ? member.value : undefined,
  };
}

function unsupportedProperty(
  property: string,
  dataPath: readonly string[],
): Diagnostic {
  return runtimeDiagnostic(
    'UNSUPPORTED_OPERATION_PROPERTY',
    { property, reason: 'accessor-property' },
    'Accessor properties cannot be operation targets.',
    dataPath,
  );
}

function rebuildOperationPath(
  parents: readonly object[],
  path: readonly string[],
  value: unknown,
  remove: boolean,
  discard?: ReadonlySet<string>,
): object {
  const terminalIndex = path.length - 1;
  let next = remove
    ? cloneWithout(
        parents[terminalIndex] as object,
        path[terminalIndex] as string,
      )
    : cloneWithSet(
        parents[terminalIndex] as object,
        path[terminalIndex] as string,
        value,
      );

  if (discard)
    for (const key of discard)
      if (Object.hasOwn(next, key)) next = cloneWithout(next, key);
  for (let index = terminalIndex - 1; index >= 0; index -= 1) {
    next = cloneWithSet(parents[index] as object, path[index] as string, next);
  }
  return next;
}

function validateTarget(value: unknown): Diagnostic | undefined {
  if (!isOrdinaryObject(value)) {
    return runtimeDiagnostic(
      'INVALID_OPERATION_TARGET',
      { actualType: actualType(value) },
      'Operation target must be an ordinary object.',
    );
  }
  return undefined;
}

function validateOperation(value: unknown): {
  readonly operation?: ParsedOperation;
  readonly diagnostics: readonly Diagnostic[];
} {
  if (!isObject(value)) {
    return {
      diagnostics: [invalidMember('operation', 'non-null object', value)],
    };
  }

  const diagnostics: Diagnostic[] = [];
  const typeMember = member(value, 'type');
  let type: ParsedOperation['type'] | undefined;
  if (typeMember.kind !== 'value') {
    diagnostics.push(
      invalidDescriptorMember(
        'type',
        'set-value or remove-value',
        typeMember.kind,
      ),
    );
  } else if (
    typeMember.value === 'set-value' ||
    typeMember.value === 'remove-value'
  ) {
    type = typeMember.value;
  } else {
    diagnostics.push(
      invalidMember('type', 'set-value or remove-value', typeMember.value),
    );
  }

  validateMetadata(member(value, 'metadata'), diagnostics);
  validateLiteralMember(value, 'source', 'user', diagnostics);
  const path = validatePath(member(value, 'path'), diagnostics);
  const expected = validateExpectation(
    member(value, 'expected'),
    type,
    diagnostics,
  );

  let setValue: unknown;
  if (type === 'set-value') {
    const valueMember = member(value, 'value');
    if (valueMember.kind !== 'value') {
      diagnostics.push(
        invalidDescriptorMember(
          'value',
          'defined own data property',
          valueMember.kind,
        ),
      );
    } else if (valueMember.value === undefined) {
      diagnostics.push(
        invalidMember('value', 'defined own data property', undefined),
      );
    } else {
      setValue = valueMember.value;
    }
  }

  if (
    diagnostics.length > 0 ||
    type === undefined ||
    path === undefined ||
    expected === undefined
  ) {
    return { diagnostics };
  }
  return {
    operation: {
      type,
      path,
      expected,
      ...(type === 'set-value' ? { value: setValue } : {}),
    },
    diagnostics,
  };
}

function validateMetadata(entry: Member, diagnostics: Diagnostic[]): void {
  if (entry.kind !== 'value') {
    diagnostics.push(
      invalidDescriptorMember('metadata', 'metadata object', entry.kind),
    );
    return;
  }
  if (!isObject(entry.value)) {
    diagnostics.push(invalidMember('metadata', 'metadata object', entry.value));
    return;
  }
  const id = member(entry.value, 'id');
  if (id.kind !== 'value') {
    diagnostics.push(
      invalidDescriptorMember('metadata.id', 'integer >= 1', id.kind),
    );
  } else if (
    !Number.isInteger(id.value) ||
    typeof id.value !== 'number' ||
    id.value < 1
  ) {
    diagnostics.push(invalidMember('metadata.id', 'integer >= 1', id.value));
  }
  const formId = member(entry.value, 'formId');
  if (formId.kind !== 'value') {
    diagnostics.push(
      invalidDescriptorMember(
        'metadata.formId',
        'non-empty string',
        formId.kind,
      ),
    );
  } else if (typeof formId.value !== 'string' || formId.value.length === 0) {
    diagnostics.push(
      invalidMember('metadata.formId', 'non-empty string', formId.value),
    );
  }
}

function validateLiteralMember(
  object: object,
  key: string,
  expected: string,
  diagnostics: Diagnostic[],
): void {
  const entry = member(object, key);
  if (entry.kind !== 'value') {
    diagnostics.push(invalidDescriptorMember(key, expected, entry.kind));
  } else if (entry.value !== expected) {
    diagnostics.push(invalidMember(key, expected, entry.value));
  }
}

function validatePath(
  entry: Member,
  diagnostics: Diagnostic[],
): readonly string[] | undefined {
  if (entry.kind !== 'value') {
    diagnostics.push(invalidDescriptorMember('path', 'array', entry.kind));
    return undefined;
  }
  if (!Array.isArray(entry.value)) {
    diagnostics.push(invalidMember('path', 'array', entry.value));
    return undefined;
  }
  const length = readOwnArrayLength(entry.value);
  if (length === undefined) {
    diagnostics.push(invalidMember('path', 'array', entry.value));
    return undefined;
  }
  if (length === 0) {
    diagnostics.push(pathDiagnostic('root-not-supported', 0));
    return undefined;
  }
  const path: string[] = [];
  for (let index = 0; index < length; index += 1) {
    const segment = member(entry.value, String(index));
    if (segment.kind !== 'value' || typeof segment.value !== 'string') {
      diagnostics.push(
        pathDiagnostic(
          'non-string-segment',
          length,
          segment.kind === 'value' ? segment.value : undefined,
          undefined,
          index,
        ),
      );
      return undefined;
    }
    path.push(segment.value);
  }
  return Object.freeze(path);
}

function validateExpectation(
  entry: Member,
  type: ParsedOperation['type'] | undefined,
  diagnostics: Diagnostic[],
): ParsedExpectation | undefined {
  if (entry.kind !== 'value') {
    diagnostics.push(
      invalidDescriptorMember('expected', 'expectation object', entry.kind),
    );
    return undefined;
  }
  if (!isObject(entry.value)) {
    diagnostics.push(
      invalidMember('expected', 'expectation object', entry.value),
    );
    return undefined;
  }
  const kind = member(entry.value, 'kind');
  if (kind.kind !== 'value') {
    diagnostics.push(
      invalidDescriptorMember('expected.kind', 'missing or value', kind.kind),
    );
    return undefined;
  }
  if (kind.value !== 'missing' && kind.value !== 'value') {
    diagnostics.push(
      invalidMember('expected.kind', 'missing or value', kind.value),
    );
    return undefined;
  }
  if (type === 'remove-value' && kind.value !== 'value') {
    diagnostics.push(invalidMember('expected.kind', 'value', kind.value));
    return undefined;
  }
  if (kind.value === 'missing') return { kind: 'missing' };
  const expectedValue = member(entry.value, 'value');
  if (expectedValue.kind !== 'value') {
    diagnostics.push(
      invalidDescriptorMember(
        'expected.value',
        'own data property',
        expectedValue.kind,
      ),
    );
    return undefined;
  }
  return { kind: 'value', value: expectedValue.value };
}

const preparedFields = sharedPreparation(
  (): { index?: ValidatedDefinition } => ({}),
);

function validateDefinition(
  definition: unknown,
  dataPath: readonly string[],
): {
  readonly definition?: ValidatedDefinition;
  readonly diagnostics: readonly Diagnostic[];
} {
  if (!isObject(definition)) {
    return { diagnostics: [formDiagnostic('definition-not-object', dataPath)] };
  }
  const fieldsMember = member(definition, 'fields');
  if (fieldsMember.kind !== 'value' || !Array.isArray(fieldsMember.value)) {
    return { diagnostics: [formDiagnostic('fields-not-array', dataPath)] };
  }
  const diagnostics: Diagnostic[] = [];
  let containsStringEnumArray = false;
  for (let index = 0; index < fieldsMember.value.length; index += 1) {
    const field = member(fieldsMember.value, String(index));
    if (field.kind !== 'value' || !isObject(field.value)) continue;
    const kind = member(field.value, 'kind');
    if (
      kind.kind === 'value' &&
      (kind.value === 'string-enum-array' ||
        kind.value === 'primitive-array' ||
        kind.value === 'structured-value')
    ) {
      containsStringEnumArray = true;
      break;
    }
  }
  if (containsStringEnumArray) {
    const nestedDefects = collectCollectionFormDefinitionDefects(definition);
    if (nestedDefects.length > 0) {
      const selectedDefects = definitionContainsDiscriminatedObject(definition)
        ? nestedDefects.slice(0, 1)
        : nestedDefects;
      return {
        diagnostics: selectedDefects.map((defect) =>
          nestedFormDiagnostic(defect, dataPath),
        ),
      };
    }
  }
  const fields = new Map<string, ManagedField>();
  for (let index = 0; index < fieldsMember.value.length; index += 1) {
    const fieldMember = member(fieldsMember.value, String(index));
    if (fieldMember.kind !== 'value' || !isObject(fieldMember.value)) {
      diagnostics.push(formDiagnostic('field-not-object', dataPath, index));
      continue;
    }
    const pathMember = member(fieldMember.value, 'path');
    const path =
      pathMember.kind === 'value'
        ? copyStringDataPath(pathMember.value)
        : undefined;
    if (path === undefined) {
      diagnostics.push(formDiagnostic('invalid-field-path', dataPath, index));
      continue;
    }
    const key = canonicalDataPathKey(path);
    if (fields.has(key)) {
      diagnostics.push(
        formDiagnostic('duplicate-field-path', dataPath, index, path),
      );
      continue;
    }
    const kind = member(fieldMember.value, 'kind');
    if (
      kind.kind !== 'value' ||
      (kind.value !== 'string' &&
        kind.value !== 'number' &&
        kind.value !== 'boolean' &&
        kind.value !== 'string-enum-array' &&
        kind.value !== 'primitive-array' &&
        kind.value !== 'structured-value')
    ) {
      diagnostics.push(
        formDiagnostic('unsupported-field-kind', dataPath, index),
      );
      continue;
    }
    let fieldType: ManagedField['type'] = kind.value;
    if (kind.value === 'number') {
      const numericType = member(fieldMember.value, 'numericType');
      if (
        numericType.kind !== 'value' ||
        (numericType.value !== 'number' && numericType.value !== 'integer')
      ) {
        diagnostics.push(
          formDiagnostic('invalid-numeric-type', dataPath, index),
        );
        continue;
      }
      fieldType = numericType.value;
    }
    const nullable = member(fieldMember.value, 'nullable');
    fields.set(key, {
      name: path.at(-1) as string,
      type: fieldType,
      ...(kind.value === 'structured-value'
        ? { shape: readStructuredShape(fieldMember.value) }
        : {}),
      ...(kind.value === 'primitive-array'
        ? {
            itemType:
              member(fieldMember.value, 'itemType').kind === 'value'
                ? (
                    member(fieldMember.value, 'itemType') as {
                      kind: 'value';
                      value: 'string' | 'number';
                    }
                  ).value
                : undefined,
          }
        : {}),
      nullable: nullable.kind === 'value' && nullable.value === true,
    });
  }
  if (diagnostics.length > 0) return { diagnostics };

  const nestedDefects = collectCollectionFormDefinitionDefects(definition);
  if (nestedDefects.length > 0) {
    const selectedDefects = definitionContainsDiscriminatedObject(definition)
      ? nestedDefects.slice(0, 1)
      : nestedDefects;
    return {
      diagnostics: selectedDefects.map((defect) =>
        nestedFormDiagnostic(defect, dataPath),
      ),
    };
  }

  const objectKeys = collectObjectKeys(definition);
  const alternativeOwners = collectAlternativeOwners(definition);
  return {
    definition: { fields, objectKeys, alternativeOwners },
    diagnostics,
  };
}

function definitionContainsDiscriminatedObject(definition: object): boolean {
  const nodes = readOwnDataMember(definition, 'nodes');
  if (nodes.kind !== 'value' || !Array.isArray(nodes.value)) return false;
  const stack: unknown[] = [];
  const seen = new Set<object>();
  for (let index = nodes.value.length - 1; index >= 0; index -= 1) {
    const node = readOwnDataMember(nodes.value, String(index));
    if (node.kind === 'value') stack.push(node.value);
  }
  while (stack.length > 0) {
    const node = stack.pop();
    if (!isOrdinaryObject(node)) continue;
    if (seen.has(node)) continue;
    seen.add(node);
    const kind = readOwnDataMember(node, 'kind');
    if (kind.kind === 'value' && kind.value === 'discriminated-object') {
      return true;
    }
    if (
      kind.kind !== 'value' ||
      (kind.value !== 'object' && kind.value !== 'discriminated-object')
    ) {
      continue;
    }
    const children = readOwnDataMember(node, 'children');
    if (children.kind !== 'value' || !Array.isArray(children.value)) continue;
    for (let index = children.value.length - 1; index >= 0; index -= 1) {
      const child = readOwnDataMember(children.value, String(index));
      if (child.kind === 'value') stack.push(child.value);
    }
  }
  return false;
}

function collectObjectKeys(definition: object): ReadonlySet<string> {
  const result = new Set<string>();
  const nodes = readOwnDataMember(definition, 'nodes');
  if (nodes.kind !== 'value' || !Array.isArray(nodes.value)) return result;
  const stack: unknown[] = [];
  for (let index = nodes.value.length - 1; index >= 0; index -= 1) {
    const item = readOwnDataMember(nodes.value, String(index));
    if (item.kind === 'value') stack.push(item.value);
  }
  while (stack.length > 0) {
    const node = stack.pop();
    if (!isOrdinaryObject(node)) continue;
    const kind = readOwnDataMember(node, 'kind');
    const path = readOwnDataMember(node, 'path');
    if (
      kind.kind !== 'value' ||
      (kind.value !== 'object' && kind.value !== 'discriminated-object')
    )
      continue;
    const copiedPath =
      path.kind === 'value' ? copyStringDataPath(path.value) : undefined;
    if (copiedPath !== undefined) {
      result.add(canonicalDataPathKey(copiedPath));
    }
    const children = readOwnDataMember(node, 'children');
    if (children.kind !== 'value' || !Array.isArray(children.value)) continue;
    for (let index = children.value.length - 1; index >= 0; index -= 1) {
      const child = readOwnDataMember(children.value, String(index));
      if (child.kind === 'value') stack.push(child.value);
    }
  }
  return result;
}

function collectAlternativeOwners(
  definition: object,
): ReadonlyMap<string, AlternativeOwner> {
  const result = new Map<string, AlternativeOwner>();
  const nodes = readOwnDataMember(definition, 'nodes');
  if (nodes.kind !== 'value' || !Array.isArray(nodes.value)) return result;
  const stack: unknown[] = [];
  for (let index = nodes.value.length - 1; index >= 0; index -= 1) {
    const node = readOwnDataMember(nodes.value, String(index));
    if (node.kind === 'value') stack.push(node.value);
  }
  while (stack.length > 0) {
    const node = stack.pop();
    if (!isOrdinaryObject(node)) continue;
    const kind = readOwnDataMember(node, 'kind');
    const children = readOwnDataMember(node, 'children');
    if (children.kind !== 'value' || !Array.isArray(children.value)) continue;
    for (let index = children.value.length - 1; index >= 0; index -= 1) {
      const child = readOwnDataMember(children.value, String(index));
      if (child.kind === 'value') stack.push(child.value);
    }
    if (kind.kind !== 'value' || kind.value !== 'discriminated-object') {
      continue;
    }
    const path = readOwnDataMember(node, 'path');
    const discriminator = readOwnDataMember(node, 'discriminator');
    const alternatives = readOwnDataMember(node, 'alternatives');
    const ownerPath =
      path.kind === 'value' ? copyStringDataPath(path.value) : undefined;
    if (
      ownerPath === undefined ||
      discriminator.kind !== 'value' ||
      typeof discriminator.value !== 'string' ||
      alternatives.kind !== 'value' ||
      !Array.isArray(alternatives.value)
    ) {
      continue;
    }
    const childByName = new Map<string, object>();
    for (let index = 0; index < children.value.length; index += 1) {
      const child = readOwnDataMember(children.value, String(index));
      if (child.kind !== 'value' || !isOrdinaryObject(child.value)) continue;
      const name = readOwnDataMember(child.value, 'name');
      if (name.kind === 'value' && typeof name.value === 'string') {
        childByName.set(name.value, child.value);
      }
    }
    const discriminatorValues: string[] = [];
    const alternativeChildren: string[][] = [];
    for (let index = 0; index < alternatives.value.length; index += 1) {
      const alternative = readOwnDataMember(alternatives.value, String(index));
      if (
        alternative.kind !== 'value' ||
        !isOrdinaryObject(alternative.value)
      ) {
        continue;
      }
      const value = readOwnDataMember(alternative.value, 'discriminatorValue');
      const names = readOwnDataMember(alternative.value, 'children');
      if (
        value.kind !== 'value' ||
        typeof value.value !== 'string' ||
        names.kind !== 'value' ||
        !Array.isArray(names.value)
      ) {
        continue;
      }
      discriminatorValues.push(value.value);
      alternativeChildren.push(
        copyOwnArray(names.value).filter(
          (name): name is string => typeof name === 'string',
        ),
      );
    }
    for (
      let alternativeIndex = 0;
      alternativeIndex < alternativeChildren.length;
      alternativeIndex += 1
    ) {
      for (const childName of alternativeChildren[alternativeIndex] ?? []) {
        const child = childByName.get(childName);
        if (child === undefined) continue;
        const childStack: object[] = [child];
        while (childStack.length > 0) {
          const descendant = childStack.pop();
          if (descendant === undefined) break;
          const descendantPath = readOwnDataMember(descendant, 'path');
          const copiedPath =
            descendantPath.kind === 'value'
              ? copyStringDataPath(descendantPath.value)
              : undefined;
          if (copiedPath !== undefined) {
            result.set(canonicalDataPathKey(copiedPath), {
              childName,
              ownerPath,
              discriminator: discriminator.value,
              discriminatorValues,
              alternativeIndex,
            });
          }
          const descendantKind = readOwnDataMember(descendant, 'kind');
          if (
            descendantKind.kind !== 'value' ||
            descendantKind.value !== 'object'
          ) {
            continue;
          }
          const descendants = readOwnDataMember(descendant, 'children');
          if (
            descendants.kind !== 'value' ||
            !Array.isArray(descendants.value)
          ) {
            continue;
          }
          for (
            let index = descendants.value.length - 1;
            index >= 0;
            index -= 1
          ) {
            const next = readOwnDataMember(descendants.value, String(index));
            if (next.kind === 'value' && isOrdinaryObject(next.value)) {
              childStack.push(next.value);
            }
          }
        }
      }
    }
  }
  return result;
}

function nestedFormDiagnostic(
  defect: NestedDefinitionDefect,
  dataPath: readonly string[],
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_FORM_DEFINITION',
    {
      reason: defect.reason,
      ...(defect.nodeIndexPath === undefined
        ? {}
        : { nodeIndexPath: [...defect.nodeIndexPath] }),
      ...(defect.alternativeIndex === undefined
        ? {}
        : { alternativeIndex: defect.alternativeIndex }),
      ...(defect.childIndex === undefined
        ? {}
        : { childIndex: defect.childIndex }),
      ...(defect.firstNodeIndexPath === undefined
        ? {}
        : { firstNodeIndexPath: [...defect.firstNodeIndexPath] }),
      ...(defect.templateIndexPath === undefined
        ? {}
        : { templateIndexPath: [...defect.templateIndexPath] }),
      ...(defect.firstTemplateIndexPath === undefined
        ? {}
        : { firstTemplateIndexPath: [...defect.firstTemplateIndexPath] }),
      ...(defect.childTemplateIndexPath === undefined
        ? {}
        : { childTemplateIndexPath: [...defect.childTemplateIndexPath] }),
      ...(defect.childRelativePath === undefined
        ? {}
        : { childRelativePath: [...defect.childRelativePath] }),
      ...(defect.fieldIndex === undefined
        ? {}
        : { fieldIndex: defect.fieldIndex }),
      ...(defect.path === undefined ? {} : { path: [...defect.path] }),
      ...(defect.relativePath === undefined
        ? {}
        : { relativePath: [...defect.relativePath] }),
      ...(defect.presentationIndexPath === undefined
        ? {}
        : { presentationIndexPath: [...defect.presentationIndexPath] }),
      ...(defect.presentationOwnerKind === undefined
        ? {}
        : { presentationOwnerKind: defect.presentationOwnerKind }),
      ...(defect.presentationOwnerPath === undefined
        ? {}
        : { presentationOwnerPath: [...defect.presentationOwnerPath] }),
      ...(defect.presentationTemplatePath === undefined
        ? {}
        : {
            presentationTemplatePath: [...defect.presentationTemplatePath],
          }),
      ...(defect.member === undefined ? {} : { member: defect.member }),
      ...(defect.expected === undefined ? {} : { expected: defect.expected }),
      ...(defect.actualType === undefined
        ? {}
        : { actualType: defect.actualType }),
      ...(Object.hasOwn(defect, 'actualValue')
        ? { actualValue: defect.actualValue }
        : {}),
      ...(defect.members === undefined ? {} : { members: [...defect.members] }),
      ...(defect.conditionMember === undefined
        ? {}
        : { conditionMember: defect.conditionMember }),
      ...(defect.conditionReason === undefined
        ? {}
        : { conditionReason: defect.conditionReason }),
      ...(defect.conditionGroupReason === undefined
        ? {}
        : { conditionGroupReason: defect.conditionGroupReason }),
      ...(defect.conditionDetailMember === undefined
        ? {}
        : { member: defect.conditionDetailMember }),
      ...(defect.conditionExpected === undefined
        ? {}
        : { expected: defect.conditionExpected }),
      ...(defect.conditionActualType === undefined
        ? {}
        : { actualType: defect.conditionActualType }),
      ...(defect.conditionActualLength === undefined
        ? {}
        : { actualLength: defect.conditionActualLength }),
      ...(defect.conditionActualOperator === undefined
        ? {}
        : { conditionActualOperator: defect.conditionActualOperator }),
      ...(defect.conditionIndex === undefined
        ? {}
        : { index: defect.conditionIndex }),
      ...(defect.conditionPathKey === undefined
        ? {}
        : { pathKey: defect.conditionPathKey }),
      ...(defect.conditionGroupIndex === undefined
        ? {}
        : { conditionGroupIndex: defect.conditionGroupIndex }),
      ...(defect.conditionGroupKey === undefined
        ? {}
        : { conditionGroupKey: defect.conditionGroupKey }),
      ...(defect.sourcePath === undefined
        ? {}
        : { sourcePath: [...defect.sourcePath] }),
      ...(defect.sourceReason === undefined
        ? {}
        : { sourceReason: defect.sourceReason }),
      ...(defect.sourceKind === undefined
        ? {}
        : { sourceKind: defect.sourceKind }),
      ...(defect.sourceNullable === undefined
        ? {}
        : { sourceNullable: defect.sourceNullable }),
      ...(defect.conditionTargetCapability === undefined
        ? {}
        : { targetCapability: defect.conditionTargetCapability }),
      ...(defect.conditionLocation === undefined
        ? {}
        : { location: defect.conditionLocation }),
    },
    'Form definition is invalid.',
    dataPath,
  );
}

function inspectAlternativeSelection(
  root: object,
  ownership: AlternativeOwner,
):
  | { readonly kind: 'none' }
  | { readonly kind: 'active'; readonly alternativeIndex: number }
  | {
      readonly kind: 'accessor';
      readonly property: string;
      readonly path: readonly string[];
    } {
  let current = root;
  for (let index = 0; index < ownership.ownerPath.length; index += 1) {
    const segment = ownership.ownerPath[index] as string;
    const entry = readOwnDataMember(current, segment);
    if (entry.kind === 'accessor') {
      return {
        kind: 'accessor',
        property: segment,
        path: ownership.ownerPath.slice(0, index + 1),
      };
    }
    if (entry.kind !== 'value' || !isOrdinaryObject(entry.value)) {
      return { kind: 'none' };
    }
    current = entry.value;
  }
  const discriminator = readOwnDataMember(current, ownership.discriminator);
  if (discriminator.kind === 'accessor') {
    return {
      kind: 'accessor',
      property: ownership.discriminator,
      path: [...ownership.ownerPath, ownership.discriminator],
    };
  }
  if (
    discriminator.kind !== 'value' ||
    typeof discriminator.value !== 'string'
  ) {
    return { kind: 'none' };
  }
  const index = ownership.discriminatorValues.indexOf(discriminator.value);
  return index < 0
    ? { kind: 'none' }
    : { kind: 'active', alternativeIndex: index };
}

function inactiveObjectAlternativeDiagnostic(
  targetPath: readonly string[],
  ownership: AlternativeOwner,
  activeAlternativeIndex: number | undefined,
): Diagnostic {
  return runtimeDiagnostic(
    'INACTIVE_OBJECT_ALTERNATIVE_TARGET',
    {
      action: 'applyFormOperation',
      ownerPath: Object.freeze([...ownership.ownerPath]),
      discriminatorPath: Object.freeze([
        ...ownership.ownerPath,
        ownership.discriminator,
      ]),
      requiredAlternativeIndex: ownership.alternativeIndex,
      selection: activeAlternativeIndex === undefined ? 'none' : 'different',
      ...(activeAlternativeIndex === undefined
        ? {}
        : { activeAlternativeIndex }),
    },
    'Runtime target belongs to an inactive object alternative.',
    targetPath,
  );
}

function validateCompatibleValue(
  field: ManagedField,
  value: unknown,
  dataPath: readonly string[],
): Diagnostic | undefined {
  if (field.type === 'string-enum-array' || field.type === 'primitive-array') {
    const inspection =
      field.type === 'primitive-array'
        ? inspectPrimitiveArray(value, field.itemType!)
        : inspectDenseStringArray(value);
    if (inspection.success) return undefined;
    return runtimeDiagnostic(
      'INCOMPATIBLE_OPERATION_VALUE',
      {
        field: field.name,
        fieldType: field.type,
        ...describeActualValue(value),
        ...(inspection.defect ?? {}),
      },
      `Operation value is incompatible with field "${field.name}".`,
      dataPath,
    );
  }
  const compatible =
    (field.nullable && value === null) ||
    (field.type === 'string' && typeof value === 'string') ||
    (field.type === 'boolean' && typeof value === 'boolean') ||
    (field.type === 'number' &&
      typeof value === 'number' &&
      Number.isFinite(value)) ||
    (field.type === 'integer' &&
      typeof value === 'number' &&
      Number.isFinite(value) &&
      Number.isInteger(value));
  if (compatible) return undefined;
  return runtimeDiagnostic(
    'INCOMPATIBLE_OPERATION_VALUE',
    { field: field.name, fieldType: field.type, ...describeActualValue(value) },
    `Operation value is incompatible with field "${field.name}".`,
    dataPath,
  );
}

function expectationMatches(
  expectation: ParsedExpectation,
  present: boolean,
  actual: unknown,
): boolean {
  return expectation.kind === 'missing'
    ? !present
    : present && Object.is(expectation.value, actual);
}

function staleDiagnostic(
  expectation: ParsedExpectation,
  present: boolean,
  actual: unknown,
  dataPath: readonly string[],
): Diagnostic {
  const parameters: Record<string, unknown> = {
    expectedKind: expectation.kind,
    actualKind: present ? 'value' : 'missing',
  };
  if (expectation.kind === 'value')
    Object.assign(parameters, describeSide('expected', expectation.value));
  if (present) Object.assign(parameters, describeSide('actual', actual));
  return runtimeDiagnostic(
    'STALE_OPERATION',
    parameters,
    'Operation expectation does not match current data.',
    dataPath,
  );
}

function describeSide(
  prefix: 'expected' | 'actual',
  value: unknown,
): Record<string, unknown> {
  const description = describeActualValue(value);
  return {
    [`${prefix}Type`]: description.actualType,
    ...(Object.hasOwn(description, 'actualValue')
      ? { [`${prefix}Value`]: description.actualValue }
      : {}),
  };
}

function cloneWithSet(
  value: object,
  property: string,
  nextValue: unknown,
): object {
  const next = cloneWithout(value, property);
  Object.defineProperty(next, property, {
    value: nextValue,
    writable: true,
    enumerable: true,
    configurable: true,
  });
  return next;
}

function cloneWithout(value: object, omitted: string): object {
  const created: unknown = Object.create(Reflect.getPrototypeOf(value));
  if (typeof created !== 'object' || created === null) {
    throw new Error('Failed to create operation result object.');
  }
  const next = created;
  for (const key of Reflect.ownKeys(value)) {
    if (key === omitted) continue;
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (descriptor !== undefined) Object.defineProperty(next, key, descriptor);
  }
  return next;
}

type Member =
  | { readonly kind: 'missing' }
  | { readonly kind: 'accessor' }
  | { readonly kind: 'value'; readonly value: unknown };

function member(object: object, key: PropertyKey): Member {
  const descriptor = Object.getOwnPropertyDescriptor(object, key);
  if (descriptor === undefined) return { kind: 'missing' };
  return 'value' in descriptor
    ? { kind: 'value', value: descriptor.value }
    : { kind: 'accessor' };
}

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function invalidDescriptorMember(
  memberName: string,
  expected: string,
  kind: 'missing' | 'accessor',
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_OPERATION',
    {
      member: memberName,
      expected,
      reason: kind === 'missing' ? 'missing-member' : 'accessor-member',
    },
    `Operation member "${memberName}" is invalid.`,
  );
}

function invalidMember(
  memberName: string,
  expected: string,
  value: unknown,
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_OPERATION',
    {
      member: memberName,
      expected,
      reason: 'invalid-value',
      ...describeActualValue(value),
    },
    `Operation member "${memberName}" is invalid.`,
  );
}

function pathDiagnostic(
  reason: string,
  pathLength: number,
  value?: unknown,
  dataPath?: readonly string[],
  segmentIndex = 0,
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_OPERATION_PATH',
    {
      reason,
      pathLength,
      ...(reason === 'non-string-segment' ? { segmentIndex } : {}),
      ...(value === undefined ? {} : describeActualValue(value)),
    },
    'Operation path is outside the supported root-property scope.',
    dataPath,
  );
}

function formDiagnostic(
  reason: string,
  dataPath: readonly string[],
  fieldIndex?: number,
  path?: readonly string[],
): Diagnostic {
  return runtimeDiagnostic(
    'INVALID_FORM_DEFINITION',
    {
      reason,
      ...(fieldIndex === undefined ? {} : { fieldIndex }),
      ...(path === undefined ? {} : { path: [...path] }),
    },
    'Form definition is invalid.',
    dataPath,
  );
}

function runtimeDiagnostic(
  code: string,
  parameters: Readonly<Record<string, unknown>>,
  fallbackMessage: string,
  dataPath?: readonly string[],
): Diagnostic {
  const copiedParameters = { ...parameters };
  for (const value of Object.values(copiedParameters)) {
    if (Array.isArray(value)) Object.freeze(value);
    else if (typeof value === 'object' && value !== null) Object.freeze(value);
  }
  Object.freeze(copiedParameters);
  const result = diagnostic({
    code,
    severity: 'error',
    source: 'runtime',
    ...(dataPath === undefined ? {} : { dataPath }),
    parameters: copiedParameters,
    fallbackMessage,
  });
  if (result.dataPath !== undefined) Object.freeze(result.dataPath);
  Object.freeze(result.parameters);
  return Object.freeze(result);
}

function failure<TData extends object>(
  value: Readonly<TData>,
  diagnostics: readonly Diagnostic[],
): ApplyOperationResult<TData> {
  return Object.freeze({
    success: false,
    value,
    changed: false,
    diagnostics: Object.freeze([...diagnostics]),
  });
}

function success<TData extends object>(
  value: Readonly<TData>,
  changed: boolean,
): ApplyOperationResult<TData> {
  return Object.freeze({
    success: true,
    value,
    changed,
    diagnostics: EMPTY_DIAGNOSTICS,
  });
}
