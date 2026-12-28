import { expect, it } from 'vitest';
import { createStructuredDraft, type StructuredShape } from '../src/index.js';

const record = {
  kind: 'record',
  open: true,
  children: [
    { name: 'label', required: true, shape: { kind: 'string' } },
    { name: 'enabled', required: false, shape: { kind: 'boolean' } },
    {
      name: 'color',
      required: false,
      shape: { kind: 'string', choices: ['red', ''] },
    },
    {
      name: 'items',
      required: false,
      shape: { kind: 'list', item: { kind: 'json' } },
    },
  ],
} as const;
const shape: StructuredShape = { kind: 'map', value: record };
it('keeps literal keys and copies only edited ancestors', () => {
  const source = { a: { label: 'a' }, b: { label: 'b' } };
  const original = createStructuredDraft(shape, source)!;
  const renamed = original.edit([], {
    kind: 'rename',
    from: 'a',
    to: '__proto__',
  })!;
  const edited = renamed.edit(['__proto__', 'label'], {
    kind: 'set',
    value: 'c',
  })!;
  expect(edited.node(['__proto__', 'label'])?.value).toBe('c');
  expect(edited.node(['b'])?.value).toBe(original.node(['b'])?.value);
  expect(edited.node(['constructor'])).toBeUndefined();
  expect(Object.isFrozen(edited.node(['__proto__'])?.value)).toBe(true);
  expect(source.a.label).toBe('a');
  expect(
    original.edit([], { kind: 'rename', from: 'a', to: 'b' }),
  ).toBeUndefined();
  expect(original.edit([], { kind: 'add', key: 'a' })).toBeUndefined();
  expect(
    renamed.edit([], { kind: 'rename', from: '__proto__', to: 'a' })?.changed,
  ).toBe(false);
  expect(
    original.edit([], { kind: 'add', key: '' })?.node([''])?.value,
  ).toEqual({ label: '' });
});
it('distinguishes missing, optional, required and open properties', () => {
  const a = createStructuredDraft(shape, { x: { extra: 42 } })!;
  expect(a.changed).toBe(false);
  expect(a.node(['x', 'label'])).toBeUndefined();
  expect(
    a.edit(['x'], { kind: 'rename', from: 'extra', to: 'label' }),
  ).toBeUndefined();
  const b = a
    .edit(['x'], { kind: 'add', key: 'label' })!
    .edit(['x'], { kind: 'add', key: 'enabled' })!;
  expect(b.value).toEqual({ x: { label: '', enabled: false, extra: 42 } });
  expect(b.edit(['x'], { kind: 'remove', key: 'label' })).toBeUndefined();
  expect(b.edit(['x'], { kind: 'remove', key: 'enabled' })?.value).toEqual({
    x: { label: '', extra: 42 },
  });
  const c = b.edit(['x'], { kind: 'add', key: 'color' })!;
  expect(c.node(['x', 'color'])?.value).toBe('red');
  expect(
    c.edit(['x', 'color'], { kind: 'set', value: 'green' }),
  ).toBeUndefined();
  expect(
    c.edit(['x', 'color'], { kind: 'set', value: '' })?.node(['x', 'color'])
      ?.value,
  ).toBe('');
  const closed = createStructuredDraft(
    { kind: 'map', value: { ...record, open: false } },
    a.value,
  )!;
  expect(closed.node(['x', 'extra'])).toBeUndefined();
  expect(closed.edit(['x'], { kind: 'add', key: 'unknown' })).toBeUndefined();
  expect(closed.edit(['x'], { kind: 'add', key: 'label' })?.value).toEqual({
    x: { extra: 42, label: '' },
  });
});
it('handles nested list operations and arbitrary JSON without coercion', () => {
  const list = createStructuredDraft({ kind: 'list', item: { kind: 'json' } }, [
    1,
    '1',
    false,
    null,
    { a: [0] },
  ])!;
  expect(list.node(['1'])).toBeUndefined();
  expect(list.edit([], { kind: 'move', index: 0, to: 10 })).toBeUndefined();
  const next = list
    .edit([], { kind: 'duplicate', index: 4 })!
    .edit([5, 'a', 0], { kind: 'set', value: 4 })!
    .edit([], { kind: 'move', index: 5, to: 0 })!
    .edit([], { kind: 'delete', index: 1 })!;
  expect(next.value).toEqual([{ a: [4] }, '1', false, null, { a: [0] }]);
  expect(next.edit([], { kind: 'append' })?.node([5])?.value).toBe(null);
  expect(next.edit([1], { kind: 'set', value: 1 })).toBeUndefined();
  for (const [index, zero] of ['', 0, false, null, {}, []].entries()) {
    expect(next.edit([3], { kind: 'select', index })?.node([3])?.value).toEqual(
      zero,
    );
  }
});
it('supports disjoint branches and rejects unsafe input', () => {
  const alt = {
    kind: 'union',
    branches: [{ kind: 'list', item: record }, record],
  } as const;
  const initial = createStructuredDraft(alt, { label: 'sample' })!;
  expect(initial.node([])?.selected.kind).toBe('record');
  expect(
    initial.edit([], { kind: 'select', index: 0 })?.edit([], { kind: 'append' })
      ?.value,
  ).toEqual([{ label: '' }]);
  expect(initial.edit([], { kind: 'select', index: -1 })).toBeUndefined();
  expect(
    createStructuredDraft(shape, {
      get key() {
        throw Error('read');
      },
    }),
  ).toBeUndefined();
  expect(createStructuredDraft(shape, null)).toBeUndefined();
  expect(createStructuredDraft(shape)?.changed).toBe(true);
  expect(initial.edit(['label'], { kind: 'set', value: NaN })).toBeUndefined();
});

it('guards the original presence and ignores accessor actions and paths', () => {
  const original = { a: { label: 'x' } };
  const draft = createStructuredDraft(shape, original)!.edit([], {
    kind: 'add',
    key: 'new',
  })!;
  expect(draft.conflictsWith({ kind: 'value', value: original })).toBe(false);
  expect(draft.conflictsWith({ kind: 'value', value: { ...original } })).toBe(
    true,
  );
  expect(draft.conflictsWith({ kind: 'missing' })).toBe(true);
  const path = Object.defineProperty(['a'], 0, {
    get() {
      throw Error('read');
    },
  });
  expect(draft.edit(path, { kind: 'remove', key: 'extra' })).toBeUndefined();
  expect(
    draft.edit([], {
      kind: 'add',
      get key(): string {
        throw Error('read');
      },
    }),
  ).toBeUndefined();
  expect(
    createStructuredDraft(shape)!.conflictsWith({ kind: 'value', value: {} }),
  ).toBe(true);
});
it('keeps negative zero and NaN distinct, and refuses non-JSON values', () => {
  const shape = { kind: 'list', item: { kind: 'json' } } as const;
  const initial = createStructuredDraft(shape, [0])!;
  expect(initial.edit([0], { kind: 'set', value: -0 })?.changed).toBe(true);
  for (const value of [Infinity, NaN])
    expect(initial.edit([0], { kind: 'set', value })).toBeUndefined();
  expect(initial.edit([0], { kind: 'set', value: false })).toBeUndefined();
});
