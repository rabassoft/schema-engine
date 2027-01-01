// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import test from 'node:test';
import { exposeOwner, observeOwner } from '../order-interaction-profile.mjs';

test('profiling leaves unrelated chunks intact and rejects ambiguous hooks', () => {
  const component = 'this.pinnedWidth=a,this.savedColumns=b';
  assert.equal(exposeOwner('other()'), 'other()');
  assert.equal(
    exposeOwner(component),
    'globalThis.orderOwner=this,' + component,
  );
  assert.throws(() => exposeOwner('this.pinnedWidth=a'));
  assert.throws(() => exposeOwner(component + component));
});

test('one input separates direct signal reads from surrounding view and layout work', (t) => {
  let clock = 1;
  t.mock.method(globalThis.performance, 'now', () => clock++);
  t.after(() => {
    delete globalThis.orderOwner;
    delete globalThis.orderProfile;
  });
  const owner = (globalThis.orderOwner = {
    edit(column) {
      return this === owner && column;
    },
    invalid: () => owner.validation(),
    validation: () => false,
    dirty: () => true,
    changes: () => 1,
    reordered: () => false,
    preview: () => 5,
  });
  observeOwner();
  const profile = globalThis.orderProfile;
  owner.dirty();
  profile.begin(0);
  assert.equal(owner.edit('amount'), 'amount');
  assert.equal(owner.invalid(), false);
  assert.equal(owner.dirty(), true);
  assert.equal(owner.changes(), 1);
  assert.equal(owner.changes(), 1);
  assert.equal(owner.preview(), 5);
  profile.finish(20, 23);
  assert.deepEqual(profile.samples, [
    {
      delivery: 1,
      ownerToView: 1,
      validation: 1,
      dirty: 1,
      changes: 2,
      reordered: 0,
      preview: 1,
      remainingView: 13,
      layout: 3,
    },
  ]);
  profile.begin(24);
  owner.edit('amount');
  assert.throws(() => owner.edit('amount'), /Multiple edits/);
});
