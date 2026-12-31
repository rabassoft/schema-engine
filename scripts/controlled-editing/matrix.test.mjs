// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import test from 'node:test';
import assert from 'node:assert/strict';
import { extraCases, matrix, verifyCoverage, checkEdits } from './matrix.mjs';

test('cover both editors and controls at every key and reply interval', () => {
  const keys = matrix.map((c) =>
    [c.editor, c.control, c.gap, c.delay, c.action].join('/'),
  );
  assert.equal(keys.length, 240);
  for (const editor of ['form', 'item'])
    for (const control of ['native', 'mapped'])
      for (const gap of [30, 60, 110, 200])
        for (const delay of [0, 100, 150, 250, 400])
          for (const action of ['return', 'clear', 'decimal'])
            assert.ok(
              keys.includes([editor, control, gap, delay, action].join('/')),
            );
  verifyCoverage(matrix);
  assert.throws(() => verifyCoverage(matrix.slice(1)));
  assert.throws(() => verifyCoverage([...matrix.slice(1), matrix[1]]));
});
test('a return to 5 requires a real intermediate operation and a final write', () => {
  checkEdits('return', [57, 5]);
  for (const bad of [[], [5], [57], [57, 57, 5]])
    assert.throws(() => checkEdits('return', bad));
});
test('coalescing can omit only intermediate unsent edits', () => {
  checkEdits('decimal', [1, 12, 12.5]);
  checkEdits('decimal', [1, 12.5], 'form', true);
  checkEdits('clear', [57, 5, 'absent']);
  checkEdits('clear', [57, 'absent'], 'form', true);
  assert.throws(() => checkEdits('clear', [57, null]));
  assert.throws(() => checkEdits('decimal', [1, 125, 12.5]));
});
test('a short sequence requires a full form with edits held at blur', () => {
  for (const [action, edits] of [
    ['clear', [57, 'absent']],
    ['decimal', [1, 12.5]],
  ]) {
    assert.throws(() => checkEdits(action, edits, 'item', true));
    assert.throws(() => checkEdits(action, edits, 'form', false));
  }
});
test('both controls cover the complete lifecycle', () => {
  const all = extraCases();
  const actions = new Set(matrix.map((job) => job.action));
  for (const job of all) assert.ok(!actions.has(job.action));
  for (const action of ['clearButton', 'setNull'])
    assert.deepEqual(
      all.filter((job) => job.action === action).map((job) => job.delay),
      [0, 100, 400],
    );
  assert.deepEqual(
    all.filter((job) => job.action === 'emptyReturn').map((job) => job.control),
    ['native', 'mapped'],
  );
  assert.equal(all.filter((job) => job.action === 'locale').length, 1);
  for (const control of ['native', 'mapped'])
    assert.deepEqual(
      all
        .filter(
          (job) => job.action === 'switchDraft' && job.control === control,
        )
        .map((job) => job.text),
      ['abc', '05', '5,0'],
    );
  const jobs = all.filter(
    (job) =>
      ![
        'switchDraft',
        'locale',
        'emptyReturn',
        'clearButton',
        'setNull',
        'restoreCursor',
        'tabBack',
      ].includes(job.action),
  );
  assert.deepEqual(
    all
      .filter((job) => job.action === 'restoreCursor')
      .map((job) => job.keyboard),
    [false, true],
  );
  const returns = all.filter((job) => job.action === 'tabBack');
  assert.equal(returns.length, 20);
  for (const control of ['native', 'mapped'])
    for (const delay of [0, 100, 150, 250, 400])
      for (const wait of [false, true])
        assert.ok(
          returns.some(
            (job) =>
              job.editor === 'form' &&
              job.control === control &&
              job.delay === delay &&
              job.wait === wait,
          ),
        );
  assert.deepEqual(
    jobs.filter((j) => j.renderBeforeBlur !== undefined),
    ['reject', 'close'].flatMap((action) =>
      [false, true].map((renderBeforeBlur) => ({
        control: 'mapped',
        editor: 'form',
        action,
        renderBeforeBlur,
      })),
    ),
  );
  assert.deepEqual(
    jobs.filter((j) => j.action === 'busy'),
    ['1234', '12,5'].map((text) => ({
      control: 'mapped',
      editor: 'item',
      action: 'busy',
      delay: 20,
      text,
    })),
  );
  const keys = jobs
    .filter((j) => j.renderBeforeBlur === undefined && j.action !== 'busy')
    .map((c) => [c.editor, c.control, c.action, c.step].join('/'));
  assert.equal(keys.length, 20);
  for (const control of ['native', 'mapped']) {
    for (const action of [
      'ignore',
      'reject',
      'late',
      'burst',
      'restore',
      'close',
      'teardown',
      'wizard/n',
      'wizard/other',
    ]) {
      assert.ok(
        keys.includes(
          'form/' + control + '/' + action + (action.includes('/') ? '' : '/'),
        ),
      );
    }
    assert.ok(keys.includes('item/' + control + '/revisions/'));
  }
});
