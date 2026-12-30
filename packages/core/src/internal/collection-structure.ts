// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

// Only the general operation dispatcher and child collection operations
// support editing collection membership and order.
import type {
  ApplyOperationResult,
  Diagnostic,
  FormDefinition,
  FormOperation,
} from '../contracts.js';
import {
  type OwnDataMember as Member,
  isOrdinaryObject,
  readOwnArrayLength,
  readOwnDataMember,
} from './path.js';
import {
  applyCollectionEdit,
  type SuccessfulTraversal,
  type CollectionStructure,
  type StructuralOperation,
  type Placement,
  validateCollectionPath,
  validateString,
  invalidCollection,
  descriptorReason,
  incompatible,
  stale,
  spliceArray,
  success,
  failure,
  rebuildCollection,
} from './collection-operation.js';

export function applyCollectionOperation<TData extends object>(
  definition: FormDefinition | undefined,
  currentValue: Readonly<TData>,
  value: FormOperation,
): ApplyOperationResult<TData> {
  return applyCollectionEdit(definition, currentValue, value, structure);
}

const structure: CollectionStructure = { parse, apply };

function parse(
  type: StructuralOperation['type'],
  value: object,
  diagnostics: Diagnostic[],
): ReturnType<CollectionStructure['parse']> {
  const collectionPath = validateCollectionPath(
    type,
    value,
    'collectionPath',
    diagnostics,
  );
  const identityProperty = validateString(
    type,
    value,
    'identityProperty',
    'identityProperty',
    'string',
    false,
    diagnostics,
    collectionPath,
  );
  const itemId = validateString(
    type,
    value,
    'itemId',
    'itemId',
    'non-blank string',
    true,
    diagnostics,
    collectionPath,
  );
  if (type === 'remove-item') {
    if (
      diagnostics.length > 0 ||
      collectionPath === undefined ||
      identityProperty === undefined ||
      itemId === undefined
    )
      return { diagnostics };
    return {
      operation: { type, collectionPath, identityProperty, itemId },
      diagnostics,
    };
  }
  if (type === 'insert-item') {
    const itemMember = readOwnDataMember(value, 'item');
    let item: unknown;
    if (itemMember.kind !== 'value')
      diagnostics.push(
        invalidCollection(
          type,
          'item',
          'own data property',
          descriptorReason(itemMember.kind),
          collectionPath,
        ),
      );
    else {
      item = itemMember.value;
    }
    const placement = validatePlacement(
      type,
      readOwnDataMember(value, 'placement'),
      itemId,
      collectionPath,
      diagnostics,
    );
    if (
      diagnostics.length > 0 ||
      collectionPath === undefined ||
      identityProperty === undefined ||
      itemId === undefined ||
      placement === undefined
    )
      return { diagnostics };
    return {
      operation: {
        type,
        collectionPath,
        identityProperty,
        itemId,
        item,
        placement,
      },
      diagnostics,
    };
  }
  const placement = validatePlacement(
    type,
    readOwnDataMember(value, 'placement'),
    itemId,
    collectionPath,
    diagnostics,
  );
  if (
    diagnostics.length > 0 ||
    collectionPath === undefined ||
    identityProperty === undefined ||
    itemId === undefined ||
    placement === undefined
  )
    return { diagnostics };
  return {
    operation: { type, collectionPath, identityProperty, itemId, placement },
    diagnostics,
  };
}

function validatePlacement(
  type: StructuralOperation['type'],
  entry: Member,
  targetId: string | undefined,
  path: readonly string[] | undefined,
  diagnostics: Diagnostic[],
): Placement | undefined {
  if (entry.kind !== 'value') {
    diagnostics.push(
      invalidCollection(
        type,
        'placement',
        'collection placement',
        descriptorReason(entry.kind),
      ),
    );
    return undefined;
  }
  if (!isOrdinaryObject(entry.value)) {
    diagnostics.push(
      invalidCollection(
        type,
        'placement',
        'collection placement',
        'invalid-value',
        path,
        entry.value,
      ),
    );
    return undefined;
  }
  const kind = readOwnDataMember(entry.value, 'kind');
  if (kind.kind !== 'value') {
    diagnostics.push(
      invalidCollection(
        type,
        'placement.kind',
        'collection placement',
        descriptorReason(kind.kind),
        path,
      ),
    );
    return undefined;
  }
  if (kind.value === 'start' || kind.value === 'end')
    return Object.freeze({ kind: kind.value });
  if (kind.value !== 'before' && kind.value !== 'after') {
    diagnostics.push(
      invalidCollection(
        type,
        'placement.kind',
        'collection placement',
        'invalid-value',
        path,
        kind.value,
      ),
    );
    return undefined;
  }
  const anchor = validateString(
    type,
    entry.value,
    'itemId',
    'placement.itemId',
    'non-blank string',
    true,
    diagnostics,
    path,
  );
  if (anchor === undefined) return undefined;
  if (targetId !== undefined && anchor === targetId) {
    diagnostics.push(
      invalidCollection(
        type,
        'placement.itemId',
        'different anchor item',
        'self-anchor',
        path,
      ),
    );
    return undefined;
  }
  return Object.freeze({ kind: kind.value, itemId: anchor });
}

function apply<TData extends object>(
  operation: StructuralOperation,
  currentValue: Readonly<TData>,
  traversal: SuccessfulTraversal,
  collection: readonly unknown[],
  indices: ReadonlyMap<string, number>,
): ApplyOperationResult<TData> {
  if (operation.type === 'insert-item') {
    if (indices.has(operation.itemId)) {
      return failure(currentValue, [
        stale(operation, 'item-id-already-exists'),
      ]);
    }
    const insertionIndex = resolvePlacement(
      operation,
      indices,
      readOwnArrayLength(collection) ?? 0,
    );
    if (typeof insertionIndex !== 'number')
      return failure(currentValue, [insertionIndex]);
    const itemError = validateInsertedItem(operation);
    if (itemError !== undefined) return failure(currentValue, [itemError]);
    const nextCollection = spliceArray(
      collection,
      insertionIndex,
      0,
      operation.item,
    );
    return success(
      rebuildCollection(
        traversal,
        operation.collectionPath,
        nextCollection,
      ) as Readonly<TData>,
      true,
    );
  }

  const index = indices.get(operation.itemId);
  if (index === undefined)
    return failure(currentValue, [stale(operation, 'item-not-found')]);
  if (operation.type === 'remove-item') {
    const nextCollection = spliceArray(collection, index, 1);
    return success(
      rebuildCollection(
        traversal,
        operation.collectionPath,
        nextCollection,
      ) as Readonly<TData>,
      true,
    );
  }

  const placementIndex = resolvePlacement(
    operation,
    indices,
    readOwnArrayLength(collection) ?? 0,
  );
  if (typeof placementIndex !== 'number')
    return failure(currentValue, [placementIndex]);
  const adjusted = placementIndex > index ? placementIndex - 1 : placementIndex;
  if (adjusted === index) return success(currentValue, false);
  const itemMember = readOwnDataMember(collection, String(index));
  const item = itemMember.kind === 'value' ? itemMember.value : undefined;
  const removed = spliceArray(collection, index, 1);
  const nextCollection = spliceArray(removed, adjusted, 0, item);
  return success(
    rebuildCollection(
      traversal,
      operation.collectionPath,
      nextCollection,
    ) as Readonly<TData>,
    true,
  );
}

function validateInsertedItem(
  operation: Extract<StructuralOperation, { type: 'insert-item' }>,
): Diagnostic | undefined {
  if (!isOrdinaryObject(operation.item))
    return incompatible(operation, 'item-not-object', operation.item);
  const identity = readOwnDataMember(
    operation.item,
    operation.identityProperty,
  );
  if (identity.kind !== 'value' || identity.value !== operation.itemId)
    return incompatible(
      operation,
      'item-identity-mismatch',
      identity.kind === 'value' ? identity.value : undefined,
      operation.identityProperty,
    );
  return undefined;
}

function resolvePlacement(
  operation: Extract<
    StructuralOperation,
    { type: 'insert-item' | 'move-item' }
  >,
  indices: ReadonlyMap<string, number>,
  length: number,
): number | Diagnostic {
  const placement = operation.placement;
  if (placement.kind === 'start') return 0;
  if (placement.kind === 'end') return length;
  const anchor = indices.get(placement.itemId);
  if (anchor === undefined)
    return stale(operation, 'anchor-not-found', placement.itemId);
  return placement.kind === 'before' ? anchor : anchor + 1;
}
