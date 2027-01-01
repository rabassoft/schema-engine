// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import test from 'node:test';
import { checkReturn, checkCoverage, jobs } from './context-checks.mjs';

const evidence = {
  before: {
    focused: true,
    text: '57',
    range: [0, 2],
    id: 'a',
    value: {
      rows: [
        { id: 'b', n: 9 },
        { id: 'a', n: 57 },
      ],
    },
  },
  proposed: [
    ['a', 57],
    ['a', 8],
  ],
  rows: [
    { id: 'b', n: 9 },
    { id: 'a', n: 8 },
  ],
  text: '8',
  saved: [9, 8],
  finished: [true, false],
  errors: [],
};

test('a natural return requires selection, identity and confirmed persistence', () => {
  assert.equal(checkReturn({}, evidence), 'pass');
  for (const diff of [
    { before: { ...evidence.before, range: [1, 2] } },
    { before: { ...evidence.before, focused: false } },
    {
      proposed: [
        ['b', 57],
        ['a', 8],
      ],
    },
    {
      rows: [
        { id: 'a', n: 9 },
        { id: 'b', n: 8 },
      ],
    },
    { saved: [9, 57] },
    { finished: [true, true] },
    { text: '58' },
    { text: '578' },
  ])
    assert.throws(() => checkReturn({}, { ...evidence, ...diff }));
});

test('zero-delay timers are compatibility cases, errors still fail', () => {
  for (const delay of [0, 100, 400, 'held']) {
    assert.equal(checkReturn({ delay }, evidence), 'compatible');
    const late = { ...evidence, text: '578' };
    assert.equal(checkReturn({ delay }, late), 'deviation');
    assert.throws(() =>
      checkReturn({ delay }, { ...late, errors: ['page error'] }),
    );
    assert.throws(() => checkReturn({ delay }, { ...late, before: null }));
    assert.throws(() =>
      checkReturn(
        { delay },
        {
          ...late,
          rows: [
            { id: 'b', n: 8 },
            { id: 'a', n: 57 },
          ],
        },
      ),
    );
  }
});

test('the run requires all reviewed identities once', () => {
  checkCoverage(jobs);
  assert.throws(() => checkCoverage(jobs.slice(1)));
  assert.throws(() => checkCoverage([...jobs.slice(1), jobs.at(-1)]));
  assert.throws(() =>
    checkCoverage([...jobs.slice(1), { ...jobs[0], control: 'other' }]),
  );
});

test('a late local echo does not excuse a corrupt persistence reply', () => {
  const result = {
    ...evidence,
    text: '58',
    rows: [
      { id: 'b', n: 9 },
      { id: 'a', n: 58 },
    ],
    proposed: [
      ['a', 57],
      ['a', 58],
    ],
    saved: [9, 58],
  };
  assert.equal(checkReturn({ delay: 100 }, result), 'deviation');
  for (const diff of [
    { saved: [42, 58] },
    { saved: [9, 57] },
    { finished: [true, true] },
    { finished: [true] },
  ])
    assert.throws(() => checkReturn({ delay: 100 }, { ...result, ...diff }));
});

test('both uncaught errors and Angular console errors are recorded', async () => {
  const { EventEmitter } = await import('node:events');
  const { watchErrors } = await import('./context-checks.mjs');
  const page = new EventEmitter();
  const errors = watchErrors(page);
  page.emit('console', { type: () => 'info', text: () => 'dev mode' });
  page.emit('console', { type: () => 'error', text: () => 'ERROR listener' });
  page.emit('pageerror', new Error('uncaught'));
  assert.deepEqual(errors, ['ERROR listener', 'Error: uncaught']);
});

test('only a real keyboard return with a complete insertion can be classified', async () => {
  const { insertion } = await import('./context-checks.mjs');
  const events = ['reorder', 'focus', 'keydown', 'beforeinput', 'input'].map(
    (type) => ({
      ...evidence.before,
      type,
      detail: { key: '8', trusted: true, data: '8', inputType: 'insertText' },
    }),
  );
  assert.equal(insertion(events), events[3]);
  for (const entry of events)
    assert.throws(() => insertion(events.filter((e) => e !== entry)));
  for (const diff of [
    { range: [null, null] },
    { detail: { trusted: false, data: '8', inputType: 'insertText' } },
    { id: 'b' },
  ])
    assert.throws(() =>
      insertion(
        events.map((e) => (e.type === 'beforeinput' ? { ...e, ...diff } : e)),
      ),
    );
});
