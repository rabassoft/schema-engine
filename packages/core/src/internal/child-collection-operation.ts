// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type {
  ApplyOperationResult,
  Diagnostic,
  FormDefinition,
  FormOperation,
  ChildCollectionAddress,
  ChildItemAddress,
  ChildNodeAddress,
  CollectionPlacement,
} from '../contracts.js';
import {
  applyCollectionOperation,
  definitionDiagnostic,
  validateCollectionExpectation,
  validateCollectionMetadata,
  validateCollectionSource,
} from './collection-operation.js';
import { createDefinitionView } from './definition-view.js';
import {
  captureDefinition,
  DefinitionCaptureError,
} from './capture-definition.js';
import { inspectCollectionIdentity } from './collection-runtime.js';
import { collectCollectionFormDefinitionDefects } from './nested-definition.js';
import {
  isOrdinaryObject,
  readOwnDataMember,
  readOwnArrayLength,
  copyOwnArray,
  canonicalDataPathKey,
} from './path.js';
import { actualType } from './value.js';

const types = new Set([
  'set-child-item-value',
  'remove-child-item-value',
  'insert-child-item',
  'remove-child-item',
  'move-child-item',
]);
export type ChildType =
  | 'set-child-item-value'
  | 'remove-child-item-value'
  | 'insert-child-item'
  | 'remove-child-item'
  | 'move-child-item';
type Member = ReturnType<typeof readOwnDataMember>;
type Path = readonly (string | number)[];
const EMPTY_DIAGNOSTICS: readonly [] = Object.freeze([]);

function diag(
  code: string,
  parameters: Readonly<Record<string, unknown>>,
  fallbackMessage: string,
  dataPath?: Path,
): Diagnostic {
  return Object.freeze({
    code,
    severity: 'error',
    source: 'runtime',
    parameters: Object.freeze(parameters),
    fallbackMessage,
    ...(dataPath === undefined
      ? {}
      : { dataPath: Object.freeze([...dataPath]) }),
  });
}
function fail<T extends object>(
  value: Readonly<T>,
  diagnostics: readonly Diagnostic[],
): ApplyOperationResult<T> {
  return Object.freeze({
    success: false,
    value,
    changed: false,
    diagnostics: Object.freeze([...diagnostics]),
  });
}
function success<T extends object>(
  value: Readonly<T>,
  changed: boolean,
): ApplyOperationResult<T> {
  return Object.freeze({
    success: true,
    value,
    changed,
    diagnostics: EMPTY_DIAGNOSTICS,
  });
}
function own(value: unknown, key: string): Member {
  return value !== null && typeof value === 'object'
    ? readOwnDataMember(value, key)
    : { kind: 'missing' };
}
export function operationTypeMember(value: unknown): Member {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    return { kind: 'missing' };
  return own(value, 'type');
}
export function childCollectionOperationType(
  value: unknown,
  knownType?: Member,
): ChildType | undefined {
  const type = knownType ?? operationTypeMember(value);
  return type.kind === 'value' &&
    typeof type.value === 'string' &&
    types.has(type.value)
    ? (type.value as ChildType)
    : undefined;
}
export interface ParsedChildAction {
  readonly collection: ChildCollectionAddress;
  readonly item?: ChildItemAddress;
  readonly node?: ChildNodeAddress;
  readonly placement?: CollectionPlacement;
}

/** Internal child operation dispatcher. It never mutates the input root. */
export function applyChildCollectionOperation<T extends object>(
  definition: FormDefinition | undefined,
  currentValue: Readonly<T>,
  value: FormOperation,
  knownType?: ChildType,
  onParsed?: (parsed: ParsedChildAction) => void,
): ApplyOperationResult<T> {
  const type = knownType ?? childCollectionOperationType(value)!;
  const errors: Diagnostic[] = [];
  if (!isOrdinaryObject(currentValue))
    errors.push(
      diag(
        'INVALID_OPERATION_TARGET',
        { actualType: actualType(currentValue) },
        'Operation target must be an ordinary object.',
      ),
    );
  const operation = value as unknown as object;
  const leaf =
    type === 'set-child-item-value' || type === 'remove-child-item-value';
  const insert = type === 'insert-child-item';
  const innerType = type.replace('-child', '') as
    | 'set-item-value'
    | 'remove-item-value'
    | 'insert-item'
    | 'remove-item'
    | 'move-item';

  const failed = new WeakSet<object>();
  const containers = new WeakMap<object, { name: string; expected: string }>();
  containers.set(operation, {
    name: 'operation',
    expected: 'child operation envelope',
  });
  const context: { parentPath?: readonly string[] } = {};
  function inspectionFailed(
    name: string,
    expected: string,
    path = context.parentPath,
  ): void {
    errors.push(
      diag(
        'INVALID_CHILD_COLLECTION_OPERATION',
        {
          operationType: type,
          member: name,
          expected,
          reason: 'inspection-failed',
        },
        'Child collection operation is invalid.',
        path,
      ),
    );
  }
  function inspectMember(
    parent: object | undefined,
    key: string,
  ): Member | undefined {
    if (!parent || failed.has(parent)) return undefined;
    try {
      return own(parent, key);
    } catch {
      failed.add(parent);
      const container = containers.get(parent) ?? {
        name: 'operation',
        expected: 'child operation envelope',
      };
      inspectionFailed(container.name, container.expected);
      return undefined;
    }
  }
  function invalid(
    name: string,
    expected: string,
    member: Member,
    path?: readonly string[],
  ): void {
    let actual: { actualType: string } | Record<string, never> = {};
    if (member.kind === 'value') {
      try {
        actual = { actualType: actualType(member.value) };
      } catch {
        inspectionFailed(name, expected, path);
        return;
      }
    }
    errors.push(
      diag(
        'INVALID_CHILD_COLLECTION_OPERATION',
        {
          operationType: type,
          member: name,
          expected,
          reason:
            member.kind === 'missing'
              ? 'missing-member'
              : member.kind === 'accessor'
                ? 'accessor-member'
                : 'invalid-value',
          ...actual,
        },
        'Child collection operation is invalid.',
        path,
      ),
    );
  }
  function objectAt(
    parent: object | undefined,
    key: string,
    name: string,
    expected: string,
    path?: readonly string[],
  ): object | undefined {
    const member = inspectMember(parent, key);
    if (!member) return undefined;
    if (member.kind !== 'value') {
      invalid(name, expected, member, path);
      return undefined;
    }
    try {
      if (!isOrdinaryObject(member.value)) {
        invalid(name, expected, member, path);
        return undefined;
      }
    } catch {
      inspectionFailed(name, expected, path);
      return undefined;
    }
    containers.set(member.value, { name, expected });
    return member.value;
  }
  function literal(
    parent: object | undefined,
    name: string,
    expected: string,
  ): void {
    const member = inspectMember(parent, 'kind');
    if (member && (member.kind !== 'value' || member.value !== expected))
      invalid(`${name}.kind`, expected, member, context.parentPath);
  }
  function stringAt(
    parent: object | undefined,
    key: string,
    name: string,
    nonBlank: boolean,
    path?: readonly string[],
  ): string | undefined {
    const member = inspectMember(parent, key);
    if (!member) return undefined;
    if (
      member.kind !== 'value' ||
      typeof member.value !== 'string' ||
      (nonBlank && member.value.trim().length === 0)
    ) {
      invalid(name, nonBlank ? 'non-blank string' : 'string', member, path);
      return undefined;
    }
    return member.value;
  }
  function pathAt(
    parent: object | undefined,
    key: string,
    name: string,
    relative: boolean,
    path?: readonly string[],
  ): readonly string[] | undefined {
    const member = inspectMember(parent, key);
    if (!member) return undefined;
    const expected = relative
      ? 'non-empty string-only relative path'
      : 'non-empty string-only path';
    if (member.kind !== 'value') {
      invalid(name, expected, member, path);
      return undefined;
    }
    let isArray: boolean;
    try {
      isArray = Array.isArray(member.value);
    } catch {
      inspectionFailed(name, expected, path);
      return undefined;
    }
    if (!isArray) {
      invalid(name, expected, member, path);
      return undefined;
    }
    const array = member.value as readonly unknown[];
    let length: Member;
    try {
      length = readOwnDataMember(array, 'length');
    } catch {
      inspectionFailed(name, expected, path);
      return undefined;
    }
    if (
      length.kind !== 'value' ||
      typeof length.value !== 'number' ||
      !Number.isSafeInteger(length.value) ||
      length.value <= 0
    ) {
      invalid(name, expected, member, path);
      return undefined;
    }
    const result: string[] = [];
    for (let i = 0; i < length.value; i++) {
      let part: Member;
      try {
        part = own(array, String(i));
      } catch {
        inspectionFailed(name, expected, path);
        return undefined;
      }
      if (part.kind !== 'value' || typeof part.value !== 'string') {
        invalid(`${name}.${i}`, expected, part, path);
        return undefined;
      }
      result.push(part.value);
    }
    return Object.freeze(result);
  }
  const metadata = inspectMember(operation, 'metadata');
  if (metadata) {
    try {
      validateCollectionMetadata(metadata, errors);
    } catch {
      inspectionFailed('metadata', 'metadata object');
    }
  }
  const source = inspectMember(operation, 'source');
  if (source) {
    try {
      validateCollectionSource(source, errors);
    } catch {
      inspectionFailed('source', 'user');
    }
  }
  const target = insert
    ? undefined
    : objectAt(
        operation,
        'target',
        'target',
        leaf ? 'child node address' : 'child item address',
      );
  if (target !== undefined)
    literal(target, 'target', leaf ? 'child-node' : 'child-item');
  const item =
    leaf && target !== undefined
      ? objectAt(target, 'item', 'target.item', 'child item address')
      : target;
  if (leaf && item !== undefined) literal(item, 'target.item', 'child-item');
  const collectionName = insert
    ? 'collection'
    : leaf
      ? 'target.item.collection'
      : 'target.collection';
  const collection = insert
    ? objectAt(
        operation,
        'collection',
        collectionName,
        'child collection address',
      )
    : item === undefined
      ? undefined
      : objectAt(
          item,
          'collection',
          collectionName,
          'child collection address',
        );
  if (collection !== undefined)
    literal(collection, collectionName, 'child-collection');
  const parentPath = pathAt(
    collection,
    'parentCollectionPath',
    `${collectionName}.parentCollectionPath`,
    false,
  );
  if (parentPath !== undefined) context.parentPath = parentPath;
  const parentId = stringAt(
    collection,
    'parentItemId',
    `${collectionName}.parentItemId`,
    true,
    parentPath,
  );
  const childPath = pathAt(
    collection,
    'relativePath',
    `${collectionName}.relativePath`,
    true,
    parentPath,
  );
  let itemId = insert
    ? undefined
    : stringAt(
        item,
        'itemId',
        leaf ? 'target.item.itemId' : 'target.itemId',
        true,
        parentPath,
      );
  const leafPath = leaf
    ? pathAt(target, 'relativePath', 'target.relativePath', true, parentPath)
    : undefined;
  const parentIdentity = stringAt(
    operation,
    'parentIdentityProperty',
    'parentIdentityProperty',
    false,
    parentPath,
  );
  const identity = stringAt(
    operation,
    'identityProperty',
    'identityProperty',
    false,
    parentPath,
  );

  if (insert)
    itemId = stringAt(operation, 'itemId', 'itemId', true, parentPath);
  let expected: ReturnType<typeof validateCollectionExpectation>;
  if (leaf) {
    const member = inspectMember(operation, 'expected');
    if (member) {
      try {
        expected = validateCollectionExpectation(
          member,
          type === 'remove-child-item-value',
          errors,
        );
      } catch {
        inspectionFailed('expected', 'expectation object', parentPath);
      }
    }
  }
  let payload: unknown;
  if (type === 'set-child-item-value' || insert) {
    const key = insert ? 'item' : 'value';
    const member = inspectMember(operation, key);
    if (member?.kind === 'value') payload = member.value;
    else if (member) invalid(key, 'own data property', member, parentPath);
  }
  let placement: CollectionPlacement | undefined;
  if (insert || type === 'move-child-item') {
    const obj = objectAt(
      operation,
      'placement',
      'placement',
      'collection placement',
      parentPath,
    );
    if (obj !== undefined) {
      const kind = inspectMember(obj, 'kind');
      if (!kind) {
        /* inspection failure already recorded */
      } else if (
        kind.kind !== 'value' ||
        (kind.value !== 'start' &&
          kind.value !== 'end' &&
          kind.value !== 'before' &&
          kind.value !== 'after')
      )
        invalid('placement.kind', 'collection placement', kind, parentPath);
      else if (kind.value === 'before' || kind.value === 'after') {
        const anchor = stringAt(
          obj,
          'itemId',
          'placement.itemId',
          true,
          parentPath,
        );
        if (
          type === 'move-child-item' &&
          anchor !== undefined &&
          anchor === itemId
        )
          errors.push(
            diag(
              'INVALID_CHILD_COLLECTION_OPERATION',
              {
                operationType: type,
                member: 'placement.itemId',
                expected: 'different anchor item',
                reason: 'self-anchor',
              },
              'Child collection operation is invalid.',
              parentPath,
            ),
          );
        else if (anchor !== undefined)
          placement = Object.freeze({ kind: kind.value, itemId: anchor });
      } else placement = Object.freeze({ kind: kind.value });
    }
  }
  if (
    errors.length ||
    parentPath === undefined ||
    parentId === undefined ||
    childPath === undefined ||
    itemId === undefined ||
    parentIdentity === undefined ||
    identity === undefined ||
    (leaf && leafPath === undefined)
  )
    return fail(currentValue, errors);

  const copiedCollection: ChildCollectionAddress = Object.freeze({
    kind: 'child-collection',
    parentCollectionPath: parentPath,
    parentItemId: parentId,
    relativePath: childPath,
  });
  const copiedItem: ChildItemAddress | undefined = insert
    ? undefined
    : Object.freeze({
        kind: 'child-item',
        collection: copiedCollection,
        itemId,
      });
  const copiedNode: ChildNodeAddress | undefined = leaf
    ? Object.freeze({
        kind: 'child-node',
        item: copiedItem!,
        relativePath: leafPath!,
      })
    : undefined;
  onParsed?.({
    collection: copiedCollection,
    ...(copiedItem ? { item: copiedItem } : {}),
    ...(copiedNode ? { node: copiedNode } : {}),
    ...(placement ? { placement } : {}),
  });

  const identityTargetError = (): Diagnostic | undefined =>
    leafPath?.length === 1 && leafPath[0] === identity
      ? diag(
          'INVALID_CHILD_COLLECTION_OPERATION',
          {
            operationType: type,
            member: 'target.relativePath',
            expected: 'editable template leaf',
            reason: 'identity-target-not-editable',
          },
          'Child collection operation is invalid.',
          parentPath,
        )
      : undefined;
  // The definition is checked before any data access; membership follows only a valid definition.
  let managedField:
    | { kind: string; name?: string; nullable?: boolean; numericType?: string }
    | undefined;
  if (definition !== undefined) {
    let view: ReturnType<typeof createDefinitionView>;
    try {
      view = createDefinitionView(definition);
    } catch {
      return fail(currentValue, [
        definitionDiagnostic({ reason: 'inspection-failed' }, parentPath),
      ]);
    }
    const defects = collectCollectionFormDefinitionDefects(view.definition);
    if (defects.length)
      return fail(
        currentValue,
        defects.map((defect) => definitionDiagnostic(defect, parentPath)),
      );
    try {
      definition = captureDefinition(view.definition, view.sources).definition;
    } catch (error) {
      return fail(currentValue, [
        definitionDiagnostic(
          {
            reason: 'inspection-failed',
            ...(error instanceof DefinitionCaptureError &&
            error.presentationIndexPath !== undefined
              ? { presentationIndexPath: error.presentationIndexPath }
              : {}),
          },
          parentPath,
        ),
      ]);
    }
    type Node = {
      kind: string;
      path?: readonly string[];
      relativePath?: readonly string[];
      identity?: { property: string };
      children?: readonly Node[];
      item?: { children: readonly Node[]; fields: readonly Node[] };
      name?: string;
      nullable?: boolean;
      numericType?: string;
    };
    const visit = (
      nodes: readonly Node[],
      key: 'path' | 'relativePath',
      path: readonly string[],
    ): Node | undefined => {
      for (const node of copyOwnArray(nodes)) {
        if (
          node.kind === 'array' &&
          node[key] !== undefined &&
          canonicalDataPathKey(node[key]) === canonicalDataPathKey(path)
        )
          return node;
        if (node.kind === 'object' && node.children) {
          const result = visit(node.children, key, path);
          if (result) return result;
        }
      }
      return undefined;
    };
    const parent = visit(
      definition.nodes as unknown as readonly Node[],
      'path',
      parentPath,
    );
    const child =
      parent?.item && visit(parent.item.children, 'relativePath', childPath);
    if (!parent || !child)
      return fail(currentValue, [
        diag(
          'COLLECTION_PATH_NOT_MANAGED',
          {
            operationType: type,
            collectionPath: parentPath,
            childRelativePath: childPath,
            ...(leaf ? { relativePath: leafPath } : {}),
          },
          'Collection operation path is not managed.',
          parentPath,
        ),
      ]);
    for (const [member, actual, expected] of [
      ['parentIdentityProperty', parentIdentity, parent.identity?.property],
      ['identityProperty', identity, child.identity?.property],
    ] as const)
      if (actual !== expected)
        return fail(currentValue, [
          diag(
            'INVALID_CHILD_COLLECTION_OPERATION',
            {
              operationType: type,
              member,
              expected: 'definition identity property',
              reason: 'identity-property-mismatch',
            },
            'Child collection operation is invalid.',
            parentPath,
          ),
        ]);
    const identityError = identityTargetError();
    if (identityError) return fail(currentValue, [identityError]);
    managedField = leaf
      ? child.item &&
        copyOwnArray(child.item.fields).find(
          (field) =>
            field.relativePath !== undefined &&
            leafPath !== undefined &&
            canonicalDataPathKey(field.relativePath) ===
              canonicalDataPathKey(leafPath),
        )
      : undefined;
    if (leaf && !managedField)
      return fail(currentValue, [
        diag(
          'COLLECTION_PATH_NOT_MANAGED',
          {
            operationType: type,
            collectionPath: parentPath,
            childRelativePath: childPath,
            relativePath: leafPath,
          },
          'Collection operation path is not managed.',
          parentPath,
        ),
      ]);
  }
  if (definition === undefined) {
    const identityError = identityTargetError();
    if (identityError) return fail(currentValue, [identityError]);
  }
  let cursor: object = currentValue;
  const parents: object[] = [];
  for (let i = 0; i < parentPath.length; i++) {
    parents.push(cursor);
    const part = parentPath[i]!;
    const member = readOwnDataMember(cursor, part);
    const at = parentPath.slice(0, i + 1);
    if (member.kind === 'accessor')
      return fail(currentValue, [
        diag(
          'UNSUPPORTED_OPERATION_PROPERTY',
          { property: part, reason: 'accessor-property' },
          'Accessor properties cannot be operation targets.',
          at,
        ),
      ]);
    if (member.kind === 'missing')
      return fail(currentValue, [
        diag(
          'STALE_CHILD_COLLECTION_OPERATION',
          {
            operationType: type,
            level: 'parent',
            reason: 'collection-missing',
            itemId: parentId,
          },
          'Child collection operation target is stale.',
          parentPath,
        ),
      ]);
    if (i < parentPath.length - 1) {
      if (!isOrdinaryObject(member.value))
        return fail(currentValue, [
          diag(
            'INCOMPATIBLE_OPERATION_ANCESTOR',
            {
              reason: 'non-object-ancestor',
              actualType: actualType(member.value),
            },
            'Operation ancestor is not an ordinary object.',
            at,
          ),
        ]);
      cursor = member.value;
    } else {
      if (!Array.isArray(member.value))
        return fail(currentValue, [
          diag(
            'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
            {
              operationType: type,
              reason: 'collection-not-array',
              actualType: actualType(member.value),
            },
            'Collection operation value is incompatible.',
            parentPath,
          ),
        ]);
      const parentArray = member.value as unknown[];
      const scan = inspectCollectionIdentity(parentArray, parentIdentity);
      if (scan.state.kind === 'invalid')
        return fail(currentValue, [
          diag(
            'STALE_CHILD_COLLECTION_OPERATION',
            {
              operationType: type,
              level: 'parent',
              reason:
                scan.state.reason === 'duplicate-identity'
                  ? 'duplicate-identity'
                  : 'invalid-identity',
              itemId: parentId,
            },
            'Child collection operation target is stale.',
            parentPath,
          ),
        ]);
      const index = scan.ids.indexOf(parentId);
      if (index < 0)
        return fail(currentValue, [
          diag(
            'STALE_CHILD_COLLECTION_OPERATION',
            {
              operationType: type,
              level: 'parent',
              reason: 'item-not-found',
              itemId: parentId,
            },
            'Child collection operation target is stale.',
            parentPath,
          ),
        ]);
      const selected = scan.items[index]!;
      const inner: Record<string, unknown> = {
        type: innerType,
        metadata: { id: 1, formId: 'child' },
        source: 'user',
        identityProperty: identity,
        ...(leaf
          ? {
              target: {
                collectionPath: childPath,
                itemId,
                relativePath: leafPath,
              },
              expected,
            }
          : { collectionPath: childPath, itemId }),
        ...(type === 'set-child-item-value' ? { value: payload } : {}),
        ...(insert ? { item: payload } : {}),
        ...(placement === undefined ? {} : { placement }),
      };
      const placementKind = own(placement, 'kind');
      const placementId = own(placement, 'itemId');
      const insertOwnAnchor =
        insert &&
        placementKind.kind === 'value' &&
        (placementKind.value === 'before' || placementKind.value === 'after') &&
        placementId.kind === 'value' &&
        placementId.value === itemId;
      if (insertOwnAnchor) {
        let current: unknown = selected;
        let missing = false;
        for (const part of childPath) {
          if (!isOrdinaryObject(current)) break;
          const entry = readOwnDataMember(current, part);
          if (entry.kind === 'missing') {
            missing = true;
            break;
          }
          if (entry.kind === 'accessor') break;
          current = entry.value;
        }
        if (missing)
          return fail(currentValue, [
            diag(
              'STALE_CHILD_COLLECTION_OPERATION',
              {
                operationType: type,
                level: 'child',
                reason: 'collection-missing',
                itemId,
              },
              'Child collection operation target is stale.',
              [...parentPath, index, ...childPath],
            ),
          ]);
        if (Array.isArray(current)) {
          const children = inspectCollectionIdentity(current, identity);
          const reason =
            children.state.kind === 'invalid'
              ? children.state.reason === 'duplicate-identity'
                ? 'duplicate-identity'
                : 'invalid-identity'
              : children.ids.includes(itemId)
                ? 'item-id-already-exists'
                : 'anchor-not-found';
          return fail(currentValue, [
            diag(
              'STALE_CHILD_COLLECTION_OPERATION',
              {
                operationType: type,
                level: 'child',
                reason,
                itemId,
                ...(reason === 'anchor-not-found'
                  ? { anchorItemId: itemId }
                  : {}),
              },
              'Child collection operation target is stale.',
              [...parentPath, index, ...childPath],
            ),
          ]);
        }
        // Preserve M10's accessor/incompatible-ancestor errors without ever
        // reaching an effect for an unavailable child collection.
        const synthetic = Object.create(null) as object;
        Object.defineProperty(synthetic, identity, {
          value: itemId,
          enumerable: true,
        });
        inner.item = synthetic;
        inner.placement = { kind: 'end' };
      }
      // Resolve an incompatible leaf only as far as necessary to establish the
      // earlier identity and expectation gates. Never build a candidate before
      // rejecting it; unresolved paths fall through to the M10 diagnostics.
      if (type === 'set-child-item-value' && managedField !== undefined) {
        const data = payload;
        const fieldType =
          managedField.kind === 'number' &&
          managedField.numericType === 'integer'
            ? 'integer'
            : managedField.kind;
        const compatible =
          (managedField.nullable === true && data === null) ||
          (fieldType === 'string' && typeof data === 'string') ||
          (fieldType === 'boolean' && typeof data === 'boolean') ||
          ((fieldType === 'number' || fieldType === 'integer') &&
            typeof data === 'number' &&
            Number.isFinite(data) &&
            (fieldType !== 'integer' || Number.isInteger(data)));
        if (!compatible) {
          let array: unknown = selected;
          for (const part of childPath) {
            if (!isOrdinaryObject(array)) {
              array = undefined;
              break;
            }
            const entry = readOwnDataMember(array, part);
            array = entry.kind === 'value' ? entry.value : undefined;
          }
          if (Array.isArray(array)) {
            const children = inspectCollectionIdentity(array, identity);
            const childIndex =
              children.state.kind === 'valid'
                ? children.ids.indexOf(itemId)
                : -1;
            if (childIndex >= 0) {
              let parent: object | undefined = children.items[childIndex];
              let unavailable = false;
              for (const part of leafPath!.slice(0, -1)) {
                if (parent === undefined) break;
                const entry = readOwnDataMember(parent, part);
                if (entry.kind === 'missing') {
                  parent = undefined;
                  break;
                }
                if (entry.kind !== 'value' || !isOrdinaryObject(entry.value)) {
                  unavailable = true;
                  break;
                }
                parent = entry.value;
              }
              const terminal =
                parent === undefined
                  ? { kind: 'missing' as const }
                  : readOwnDataMember(parent, leafPath!.at(-1)!);
              const matches =
                !unavailable &&
                ((expected?.kind === 'missing' &&
                  terminal.kind === 'missing') ||
                  (expected?.kind === 'value' &&
                    terminal.kind === 'value' &&
                    Object.is(expected.value, terminal.value)));
              if (matches)
                return fail(currentValue, [
                  diag(
                    'INCOMPATIBLE_COLLECTION_OPERATION_VALUE',
                    {
                      operationType: type,
                      reason: 'leaf-type',
                      actualType: actualType(data),
                      field: managedField.name,
                      fieldType,
                    },
                    'Collection operation value is incompatible.',
                    [
                      ...parentPath,
                      index,
                      ...childPath,
                      childIndex,
                      ...leafPath!,
                    ],
                  ),
                ]);
            }
          }
        }
      }
      const result = applyCollectionOperation(
        undefined,
        selected,
        inner as unknown as FormOperation,
      );
      if (!result.success)
        return fail(
          currentValue,
          result.diagnostics.map((entry) => {
            const mappedPath =
              entry.dataPath === undefined
                ? undefined
                : [...parentPath, index, ...entry.dataPath];
            const parameters = {
              ...entry.parameters,
              ...(Object.hasOwn(entry.parameters, 'operationType')
                ? { operationType: type }
                : {}),
            };
            if (entry.code === 'STALE_COLLECTION_OPERATION')
              return diag(
                'STALE_CHILD_COLLECTION_OPERATION',
                { ...parameters, level: 'child' },
                'Child collection operation target is stale.',
                mappedPath,
              );
            return diag(
              entry.code,
              parameters,
              entry.fallbackMessage ?? '',
              mappedPath,
            );
          }),
        );
      if (!result.changed) return success(currentValue, false);
      const array = new Array(readOwnArrayLength(parentArray) ?? 0);
      for (const key of Reflect.ownKeys(parentArray)) {
        if (key === 'length') continue;
        const d = Object.getOwnPropertyDescriptor(parentArray, key);
        if (d)
          Object.defineProperty(
            array,
            key,
            key === String(index) ? { ...d, value: result.value } : d,
          );
      }
      let next: unknown = array;
      for (let j = parentPath.length - 1; j >= 0; j--) {
        const source = parents[j]!;
        const key = parentPath[j]!;
        const clone = Object.create(Reflect.getPrototypeOf(source)) as object;
        for (const ownKey of Reflect.ownKeys(source)) {
          if (ownKey === key) continue;
          const d = Object.getOwnPropertyDescriptor(source, ownKey);
          if (d) Object.defineProperty(clone, ownKey, d);
        }
        Object.defineProperty(clone, key, {
          value: next,
          enumerable: true,
          configurable: true,
          writable: true,
        });
        next = clone;
      }
      return success(next as Readonly<T>, true);
    }
  }
  return fail(currentValue, []);
}
