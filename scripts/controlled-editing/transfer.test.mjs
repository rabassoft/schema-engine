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
const plain = bind(false, 76350);
const linked = bind(true, 78117);
test('compare both selected routes against the RC.6 gzip baselines', () => {
  assert.deepEqual(
    compareTransfer([plain, bind(true, 78115)]).map((m) => m.delta),
    [0, -2],
  );
  assert.throws(() => compareTransfer([linked, bind(false, 76351)]), /76351/);
  assert.throws(() => compareTransfer([plain, bind(true, 78118)]), /78118/);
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
