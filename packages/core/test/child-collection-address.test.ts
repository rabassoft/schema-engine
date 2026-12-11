import { describe, expect, it, vi } from 'vitest';
import {
  canonicalChildCollectionKey,
  canonicalChildItemKey,
  canonicalChildNodeKey,
  copyChildCollectionAddress,
  copyChildItemAddress,
  copyChildNodeAddress,
} from '../src/internal/collection-address.js';

describe('child collection addresses', () => {
  it('copies and freezes a full lineage without conflating parents or path segments', () => {
    const collection = {
      kind: 'child-collection',
      parentCollectionPath: ['sections'],
      parentItemId: 'b',
      relativePath: ['fields'],
    } as const;
    const item = { kind: 'child-item', collection, itemId: 'title' } as const;
    const node = { kind: 'child-node', item, relativePath: ['label'] } as const;
    const copied = copyChildNodeAddress(node);
    expect(copied).toEqual(node);
    expect(copied).not.toBe(node);
    expect(Object.isFrozen(copied?.item.collection.relativePath)).toBe(true);
    expect(canonicalChildCollectionKey(collection)).not.toBe(
      canonicalChildCollectionKey({ ...collection, parentItemId: 'a' }),
    );
    expect(canonicalChildItemKey(item)).not.toBe(
      canonicalChildItemKey({
        ...item,
        collection: { ...collection, parentItemId: 'a' },
      }),
    );
    expect(canonicalChildNodeKey(node)).toBe(
      JSON.stringify([
        'child-node',
        ['sections'],
        'b',
        ['fields'],
        'title',
        ['label'],
      ]),
    );
  });

  it('rejects malformed or accessor members without invoking getters', () => {
    const getter = vi.fn(() => 'b');
    const bad = {
      kind: 'child-collection',
      parentCollectionPath: ['sections'],
      get parentItemId() {
        return getter();
      },
      relativePath: ['fields'],
    };
    expect(copyChildCollectionAddress(bad)).toBeUndefined();
    expect(
      copyChildItemAddress({
        kind: 'child-item',
        collection: bad,
        itemId: 'title',
      }),
    ).toBeUndefined();
    expect(getter).not.toHaveBeenCalled();
  });
});
