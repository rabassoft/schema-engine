// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import test from 'node:test';
import { TableOwner } from './owner.mjs';

const a = { id: 'a', n: 5 };
const b = { id: 'b', n: 9 };
const create = () => new TableOwner([a, b]);

test('G: reverse delivery would restore 1, but only the latest save confirms', () => {
  const owner = create();
  const updates = [1, 12, 12.5].map((n) => ({ ...a, n }));
  const replies = updates.map((row) => owner.edit(row));
  assert.deepEqual(
    replies.map((r) => r.revision),
    [1, 2, 3],
  );
  assert.equal(owner.rows[0].n, 12.5);
  let naive;
  for (const i of [2, 1, 0]) {
    naive = updates[i];
    assert.equal(replies[i].finish(true), i === 2);
    assert.deepEqual(owner.saved('a'), updates[2]);
    assert.deepEqual(owner.rows, [updates[2], b]);
  }
  assert.equal(naive.n, 1);
  assert.equal(replies[2].finish(false), false);
  assert.equal(owner.status('a'), 'saved');
});

test('one row never settles a newer request or its sibling', () => {
  const owner = create();
  const old = owner.edit({ ...a, n: 1 });
  const sibling = owner.edit({ ...b, n: 7 });
  const current = owner.edit({ ...a, n: 12 });
  owner.reorder(['b', 'a']);
  assert.equal(old.finish(true), false);
  assert.equal(owner.status('a'), 'pending');
  assert.equal(sibling.finish(true), true);
  assert.equal(current.finish(false), true);
  assert.equal(current.finish(true), false);
  assert.equal(owner.status('a'), 'failed');
  assert.equal(owner.saved('a'), a);
  assert.deepEqual(
    owner.rows.map((r) => r.n),
    [7, 12],
  );
  assert.equal(owner.saved('b').n, 7);
  assert.equal(owner.external({ ...a, n: 3 }), 'conflict');
});

test('external changes remain distinct and need a decision while dirty', () => {
  const owner = create();
  const save = owner.edit({ ...a, n: 4 });
  const remote = { ...a, n: 99 };
  assert.equal(owner.external(remote), 'conflict');
  assert.equal(owner.conflict('a'), remote);
  assert.equal(owner.status('a'), 'conflict');
  assert.equal(owner.rows[0].n, 4);
  assert.throws(() => owner.edit(a));
  assert.equal(save.finish(true), false);
  owner.useExternal('a');
  assert.equal(owner.rows[0], remote);
  assert.equal(owner.saved('a'), remote);
  assert.equal(owner.status('a'), 'saved');
  assert.equal(owner.external(a), 'applied');
  assert.equal(owner.rows[0], a);
});

test('reload, reuse, removal and teardown invalidate old responses', () => {
  const owner = create();
  const first = owner.edit({ ...a, n: 4 });
  owner.replace([b]);
  assert.throws(() => owner.edit(a));
  owner.replace([a, b]);
  const next = owner.edit({ ...a, n: 6 });
  assert.equal(first.finish(true), false);
  assert.equal(owner.status('a'), 'pending');
  owner.destroy();
  assert.equal(next.finish(true), false);
  assert.throws(() => owner.edit(b));
  assert.equal(owner.saved('a'), a);
});

test('ambiguous identities and partial orders cannot redirect writes', () => {
  const owner = create();
  assert.throws(() => owner.replace([a, a]));
  assert.throws(() => owner.reorder(['a', 'a']));
  assert.throws(() => owner.reorder(['a']));
  assert.throws(() => owner.external({ id: 'missing' }));
  assert.deepEqual(owner.rows, [a, b]);
});
