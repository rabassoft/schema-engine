// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

export const jobs = [];
for (const control of ['native', 'mapped']) {
  for (const kind of ['reorder', 'render', 'switch', 'external', 'refuse'])
    jobs.push({ control, kind });
  jobs.push(
    { control, kind: 'after' },
    { control, kind: 'after', delay: 'held' },
  );
  for (const delay of [0, 100, 400, 'held'])
    jobs.push({ control, kind: 'reorder', delay });
}
jobs.push({ control: 'mapped', kind: 'restore' });
for (const control of ['native', 'mapped', 'textarea', 'custom']) {
  jobs.push({ control, kind: 'rapid' });
  for (const kind of [
    'paste',
    'replace',
    'accent',
    'composition',
    'history',
    'uppercase',
  ])
    jobs.push({ control, kind, observe: true });
}

export function checkCoverage(done) {
  const identities = done.map((job) => JSON.stringify(job)).sort();
  assert.equal(identities.length, 51);
  assert.equal(new Set(identities).size, 51);
  assert.equal(
    createHash('sha256').update(JSON.stringify(identities)).digest('hex'),
    '0b7974fade0e73247e7df50c134fb9ba8d444cae12b3d52fc212af601b14a115',
  );
}

export function checkReturn(job, result) {
  const { before, proposed, rows, text, errors, saved, finished } = result;
  assert.deepEqual(errors, []);
  assert.equal(before?.id, 'a');
  assert.equal(before.focused, true);
  assert.deepEqual(
    before.value.rows.map((row) => row.id),
    ['b', 'a'],
  );
  assert.ok(['5', '57'].includes(before.text));
  assert.deepEqual(rows[0], { id: 'b', n: 9 });
  assert.equal(rows[1].id, 'a');
  assert.equal(rows.length, 2);
  assert.deepEqual(proposed[0], ['a', 57]);
  assert.ok(proposed.every(([id]) => id === 'a'));
  // Even the delayed example must persist exactly its latest local proposal.
  assert.deepEqual(
    finished,
    proposed.map((_, i) => i === 0),
  );
  assert.equal(rows[1].n, proposed.at(-1)[1]);
  assert.deepEqual(saved, [9, rows[1].n]);
  if (job.delay === undefined) {
    assert.equal(before.text, '57');
    assert.equal(before.value.rows[1].n, 57);
  }
  const replaced =
    before.range[0] === 0 &&
    before.range[1] === before.text.length &&
    text === '8' &&
    rows[1].n === 8 &&
    proposed.length === 2 &&
    proposed[1][1] === 8;
  if (job.delay !== undefined && !replaced) return 'deviation';
  assert.ok(replaced, 'expected a selected number replaced by 8');
  return job.delay === undefined ? 'pass' : 'compatible';
}

// Angular's ErrorHandler can log a caught listener failure instead of throwing.
export function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

export function insertion(events) {
  const flip = events.findIndex((e) => e.type === 'reorder');
  assert.ok(flip >= 0, 'missing reorder');
  const relevant = events
    .slice(flip + 1)
    .filter(
      (e) =>
        e.focused &&
        ['focus', 'keydown', 'beforeinput', 'input'].includes(e.type),
    );
  assert.deepEqual(
    relevant.map((e) => e.type),
    ['focus', 'keydown', 'beforeinput', 'input'],
  );
  for (const event of relevant) {
    assert.equal(event.id, 'a');
    assert.equal(event.detail.trusted, true);
    const [start, end] = event.range;
    assert.ok(
      Number.isInteger(start) &&
        Number.isInteger(end) &&
        start >= 0 &&
        start <= end &&
        end <= event.text.length,
    );
  }
  assert.equal(relevant[1].detail.key, '8');
  for (const event of relevant.slice(2)) {
    assert.equal(event.detail.data, '8');
    assert.equal(event.detail.inputType, 'insertText');
  }
  return relevant[2];
}
