// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type {
  ChildCollectionAddress,
  ChildItemAddress,
  ChildNodeAddress,
  CollectionItemAddress,
  CollectionNodeAddress,
} from '../contracts.js';
import {
  copyStringDataPath,
  isOrdinaryObject,
  readOwnDataMember,
  copyOwnArray,
} from './path.js';

export function copyCollectionItemAddress(
  value: unknown,
): CollectionItemAddress | undefined {
  const exterior = inspectAddressExterior(value);
  if (exterior === undefined) return undefined;
  return Object.freeze(exterior);
}

export function copyCollectionNodeAddress(
  value: unknown,
): CollectionNodeAddress | undefined {
  const exterior = inspectAddressExterior(value);
  if (exterior === undefined || !isOrdinaryObject(value)) return undefined;
  const relativePathMember = readOwnDataMember(value, 'relativePath');
  const relativePath =
    relativePathMember.kind === 'value'
      ? copyStringDataPath(relativePathMember.value, true)
      : undefined;
  if (relativePath === undefined) return undefined;
  return Object.freeze({ ...exterior, relativePath });
}

export function canonicalTemplateKey(
  collectionPath: readonly string[],
  relativePath: readonly string[],
): string {
  return JSON.stringify([
    'template',
    copyOwnArray(collectionPath),
    copyOwnArray(relativePath),
  ]);
}

export function canonicalItemKey(
  collectionPath: readonly string[],
  itemId: string,
): string {
  return JSON.stringify(['item', copyOwnArray(collectionPath), itemId]);
}

export function canonicalInstanceNodeKey(
  collectionPath: readonly string[],
  itemId: string,
  relativePath: readonly string[],
): string {
  return JSON.stringify([
    'item-node',
    copyOwnArray(collectionPath),
    itemId,
    copyOwnArray(relativePath),
  ]);
}

function inspectAddressExterior(
  value: unknown,
): CollectionItemAddress | undefined {
  if (!isOrdinaryObject(value)) return undefined;
  const collectionPathMember = readOwnDataMember(value, 'collectionPath');
  const itemIdMember = readOwnDataMember(value, 'itemId');
  const collectionPath =
    collectionPathMember.kind === 'value'
      ? copyStringDataPath(collectionPathMember.value)
      : undefined;
  if (
    collectionPath === undefined ||
    itemIdMember.kind !== 'value' ||
    typeof itemIdMember.value !== 'string' ||
    itemIdMember.value.trim().length === 0
  ) {
    return undefined;
  }
  return { collectionPath, itemId: itemIdMember.value };
}

export function copyChildCollectionAddress(
  value: unknown,
  kindChecked = false,
): ChildCollectionAddress | undefined {
  if (!isOrdinaryObject(value)) return undefined;
  const kind = kindChecked ? undefined : readOwnDataMember(value, 'kind');
  if (
    kind !== undefined &&
    (kind.kind !== 'value' || kind.value !== 'child-collection')
  )
    return undefined;
  const parentPath = readOwnDataMember(value, 'parentCollectionPath');
  const parentCollectionPath =
    parentPath.kind === 'value'
      ? copyStringDataPath(parentPath.value)
      : undefined;
  if (!parentCollectionPath) return undefined;
  const parentId = readOwnDataMember(value, 'parentItemId');
  if (
    parentId.kind !== 'value' ||
    typeof parentId.value !== 'string' ||
    parentId.value.trim().length === 0
  )
    return undefined;
  const childPath = readOwnDataMember(value, 'relativePath');
  const relativePath =
    childPath.kind === 'value'
      ? copyStringDataPath(childPath.value)
      : undefined;
  if (!relativePath) return undefined;
  return Object.freeze({
    kind: 'child-collection',
    parentCollectionPath,
    parentItemId: parentId.value,
    relativePath,
  });
}

export function copyChildItemAddress(
  value: unknown,
  kindChecked = false,
): ChildItemAddress | undefined {
  if (!isOrdinaryObject(value)) return undefined;
  const kind = kindChecked ? undefined : readOwnDataMember(value, 'kind');
  if (
    kind !== undefined &&
    (kind.kind !== 'value' || kind.value !== 'child-item')
  )
    return undefined;
  const collectionMember = readOwnDataMember(value, 'collection');
  const collection =
    collectionMember.kind === 'value'
      ? copyChildCollectionAddress(collectionMember.value)
      : undefined;
  if (!collection) return undefined;
  const itemId = readOwnDataMember(value, 'itemId');
  if (
    itemId.kind !== 'value' ||
    typeof itemId.value !== 'string' ||
    itemId.value.trim().length === 0
  )
    return undefined;
  return Object.freeze({
    kind: 'child-item',
    collection,
    itemId: itemId.value,
  });
}

export function copyChildNodeAddress(
  value: unknown,
  kindChecked = false,
): ChildNodeAddress | undefined {
  if (!isOrdinaryObject(value)) return undefined;
  const kind = kindChecked ? undefined : readOwnDataMember(value, 'kind');
  if (
    kind !== undefined &&
    (kind.kind !== 'value' || kind.value !== 'child-node')
  )
    return undefined;
  const itemMember = readOwnDataMember(value, 'item');
  const item =
    itemMember.kind === 'value'
      ? copyChildItemAddress(itemMember.value)
      : undefined;
  if (!item) return undefined;
  const path = readOwnDataMember(value, 'relativePath');
  const relativePath =
    path.kind === 'value' ? copyStringDataPath(path.value, true) : undefined;
  if (!relativePath) return undefined;
  return Object.freeze({ kind: 'child-node', item, relativePath });
}

export function canonicalChildCollectionKey(
  address: ChildCollectionAddress,
): string {
  return JSON.stringify([
    'child-collection',
    copyOwnArray(address.parentCollectionPath),
    address.parentItemId,
    copyOwnArray(address.relativePath),
  ]);
}
export function canonicalChildItemKey(address: ChildItemAddress): string {
  const c = address.collection;
  return JSON.stringify([
    'child-item',
    copyOwnArray(c.parentCollectionPath),
    c.parentItemId,
    copyOwnArray(c.relativePath),
    address.itemId,
  ]);
}
export function canonicalChildNodeKey(address: ChildNodeAddress): string {
  const c = address.item.collection;
  return JSON.stringify([
    'child-node',
    copyOwnArray(c.parentCollectionPath),
    c.parentItemId,
    copyOwnArray(c.relativePath),
    address.item.itemId,
    copyOwnArray(address.relativePath),
  ]);
}
