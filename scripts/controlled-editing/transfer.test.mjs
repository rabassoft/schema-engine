// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import test from 'node:test';
import assert from 'node:assert/strict';
import { compareTransfer } from './transfer.mjs';

const bind = (navigate, selected) => ({
  changes: true,
  inspect: true,
  navigate,
  loader: 'selection',
  provider: 'provideSchemaItemControls',
  formsProvider: 'provideSchemaItemControls',
  selected,
});
const plain = bind(false, 76363);
const linked = bind(true, 78140);
test('compare both selected routes against the RC.5 gzip baselines', () => {
  assert.deepEqual(
    compareTransfer([plain, bind(true, 78138)]).map((m) => m.delta),
    [0, -2],
  );
  assert.throws(() => compareTransfer([linked, bind(false, 76364)]), /76364/);
  assert.throws(() => compareTransfer([plain, bind(true, 78141)]), /78141/);
});
test('refuse missing, duplicated, invalid or differently composed route evidence', () => {
  for (const bad of [
    { loader: 'runtime' },
    { inspect: false },
    { changes: false },
    { formsProvider: undefined },
    { provider: 'provideSchemaControls' },
    { selected: 0 },
    { selected: NaN },
    { selected: -3 },
    { selected: 1.2 },
    { selected: '123' },
  ]) {
    assert.throws(() => compareTransfer([plain, { ...linked, ...bad }]));
  }
  assert.throws(() => compareTransfer([plain]));
  assert.throws(() => compareTransfer([plain, linked, linked]));
});
