// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';

export const scenarios = {
  return: { keys: ['7', 'Backspace'], writes: [57, 5], text: '5' },
  clear: {
    keys: ['7', 'Backspace', 'Backspace'],
    writes: [57, 5, 'absent'],
    text: '',
  },
  decimal: {
    keys: ['Shift+Home', '1', '2', ',', '5'],
    writes: [1, 12, 12.5],
    text: '12,5',
  },
};

export const matrix = [];
for (const editor of ['form', 'item'])
  for (const control of ['native', 'mapped'])
    for (const gap of [30, 60, 110, 200])
      for (const delay of [0, 100, 150, 250, 400])
        for (const action of Object.keys(scenarios))
          matrix.push({ editor, control, gap, delay, action });

export function verifyCoverage(completed) {
  const keys = (rows) => new Set(rows.map((row) => JSON.stringify(row)));
  assert.equal(completed.length, 240);
  assert.equal(keys(completed).size, 240);
  assert.deepEqual(keys(completed), keys(matrix));
}

export function checkEdits(action, edits, editor, heldAtBlur) {
  const { writes } = scenarios[action];
  if (
    editor === 'form' &&
    heldAtBlur &&
    writes.length === 3 &&
    edits.length === 2
  )
    assert.deepEqual(edits, [writes[0], writes[2]]);
  else assert.deepEqual(edits, writes);
}

export function extraCases() {
  const jobs = [];
  for (const control of ['native', 'mapped']) {
    for (const action of [
      'ignore',
      'reject',
      'late',
      'burst',
      'restore',
      'close',
      'teardown',
    ])
      jobs.push({ control, editor: 'form', action });
    for (const step of ['n', 'other'])
      jobs.push({ control, editor: 'form', action: 'wizard', step });
    jobs.push({ control, editor: 'item', action: 'revisions' });
  }
  for (const action of ['reject', 'close'])
    for (const renderBeforeBlur of [false, true])
      jobs.push({
        control: 'mapped',
        editor: 'form',
        action,
        renderBeforeBlur,
      });
  for (const text of ['1234', '12,5'])
    jobs.push({
      control: 'mapped',
      editor: 'item',
      action: 'busy',
      delay: 20,
      text,
    });
  for (const keyboard of [false, true])
    jobs.push({
      editor: 'item',
      control: 'mapped',
      action: 'restoreCursor',
      keyboard,
    });
  for (const control of ['native', 'mapped'])
    for (const delay of [0, 100, 150, 250, 400])
      for (const wait of [false, true])
        jobs.push({ editor: 'form', control, action: 'tabBack', delay, wait });
  for (const action of ['clearButton', 'setNull'])
    for (const delay of [0, 100, 400])
      jobs.push({
        action,
        editor: 'form',
        control: 'native',
        delay,
        pending: delay === 400,
      });
  for (const control of ['native', 'mapped'])
    jobs.push({ editor: 'form', control, action: 'emptyReturn' });
  jobs.push({ editor: 'form', control: 'native', action: 'locale' });
  for (const control of ['native', 'mapped'])
    for (const text of ['abc', '05', '5,0'])
      jobs.push({ editor: 'item', control, action: 'switchDraft', text });
  return jobs;
}

// Hash the reviewed case identities independently of scheduling order.
export function requireCases(group, cases) {
  const ids = cases.map((c) => JSON.stringify(c, Object.keys(c).sort())).sort();
  const [count, digest] = coverage[group];
  assert.equal(ids.length, count, group);
  assert.equal(new Set(ids).size, count, group + ' contains duplicates');
  assert.equal(
    createHash('sha256').update(JSON.stringify(ids)).digest('hex'),
    digest,
    group + ' case identities changed',
  );
}
import { createHash } from 'node:crypto';
const coverage = {
  refusals: [
    9,
    '31fc4982a5917d4d9219df8c8082bc23c54d2e4b2fa2031ea644548d5a98cd9f',
  ],
  lifecycle: [
    63,
    '432bff26bf7988e49fa93c687ff3299c662e3b91bed84cf984f745fbc350a654',
  ],
  selection: [
    120,
    '027d504a2bbc68fd92def8e5a2313ef94ad1a6e319a77803f9e677e5084a9e59',
  ],
};
