import { expect, it } from 'vitest';
import { History } from '../src/app/order-history.js';
import {
  columnEdit,
  createDocument,
  SaveQueue,
  replace,
  sameColumn,
} from '../src/app/order-columns.js';

it('coalesces a field session, including a return to its original value', () => {
  const start = new History('a');
  const typed = start.record('ab', 'heading').record('abc', 'heading');
  expect(typed.undo().current).toBe('a');
  expect(typed.record('a', 'heading').canUndo).toBe(false);
  expect(typed.record('d', 'width').undo().current).toBe('abc');
  expect(typed.close().record('e', 'heading').undo().current).toBe('abc');
  expect(typed.record('a').undo().current).toBe('abc');
});

it('preserves redo on no-op, clears it on a branch and never merges through navigation', () => {
  const start = new History(0);
  expect(start.undo()).toBe(start);
  const two = start.record(1, 'a').record(2, 'b');
  const one = two.undo();
  expect(one.record(1)).toBe(one);
  expect(one.redo().current).toBe(2);
  expect(one.redo().redo().current).toBe(2);
  const branch = one.record(3, 'a');
  expect(branch.canRedo).toBe(false);
  expect(branch.undo().current).toBe(1);
  expect(two.current).toBe(2);
});

it('keeps the most recent 50 actions across both directions', () => {
  let state = new History(0);
  for (let n = 1; n <= 120; n++) state = state.record(n);
  for (let n = 119; n >= 70; n--) {
    state = state.undo();
    expect(state.current).toBe(n);
  }
  expect(state.canUndo).toBe(false);
  for (let n = 71; n <= 120; n++) {
    state = state.redo();
    expect(state.current).toBe(n);
  }
  expect(state.canRedo).toBe(false);
});

it('shares immutable columns and compares only the affected column in a typing group', () => {
  const doc = createDocument(1000);
  const first = doc.columns[0]!;
  const changed = replace(doc, { ...first, title: 'Edited' });
  const returned = replace(changed, { ...first });
  const history = new History(doc).record(changed, 'title');
  expect(history.current.columns[999]).toBe(doc.columns[999]);
  expect(history.undo().current).toBe(doc);
  expect(history.undo().redo().current).toBe(changed);
  const restored = history.record(returned, 'title', (a, b) =>
    sameColumn(a.columns[0]!, b.columns[0]!),
  );
  expect(restored.canUndo).toBe(false);
  expect(restored.current).toBe(returned);
});

it('describes the confirmed leaf, including absent keys and signed zero', () => {
  const amount = createDocument().columns[3]!;
  const { title, ...untitled } = amount;
  expect(columnEdit(amount, amount)).toBeUndefined();
  expect(columnEdit(amount, untitled)).toEqual({
    path: ['title'],
    present: false,
    value: undefined,
  });
  expect(columnEdit(untitled, amount)).toEqual({
    path: ['title'],
    present: true,
    value: title,
  });
  const zero = { ...amount, format: { ...amount.format, decimals: 0 } };
  const negative = { ...amount, format: { ...amount.format, decimals: -0 } };
  expect(columnEdit(zero, negative)).toEqual({
    path: ['format', 'decimals'],
    present: true,
    value: -0,
  });
});

it('only blocks a duplicate of the latest request that could still be saved', () => {
  const base = createDocument();
  const queue = new SaveQueue(base);
  const a = replace(base, { ...base.columns[0]!, title: 'A' });
  const b = replace(base, { ...base.columns[0]!, title: 'B' });
  const first = queue.send(a);
  expect(queue.canSend(a, true)).toBe(false);
  expect(queue.canSend(base, false)).toBe(true);
  const second = queue.send(b);
  expect(queue.canSend(a, true)).toBe(true);
  expect(queue.finish(second)).toBe(true);
  expect(queue.canSend(a, true)).toBe(true);
  expect(queue.canSend(b, false)).toBe(false);
  expect(queue.finish(first)).toBe(false);
  expect(queue.baseline()).toBe(b);
});
