// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import { compareTransfer } from '../controlled-editing/transfer.mjs';

export function runChecks(results, checks, start) {
  for (const key of Object.keys(checks)) results[key] = { status: 'not-run' };
  for (const [key, check] of Object.entries(checks)) {
    try {
      start?.(key);
      results[key] = { status: 'passed', evidence: check() };
    } catch (error) {
      results[key] = { status: 'failed', error: error.message.slice(0, 1200) };
      throw error;
    }
  }
}
function compare(bytes, previous) {
  assert(
    Number.isSafeInteger(bytes) && bytes > 0,
    'Missing positive byte count',
  );
  return { bytes, previous, delta: bytes - previous };
}
export function model(rows) {
  const selected = compareTransfer(rows);
  return selected.map(({ navigate, baseline, bytes }) => {
    const row = rows.find(
      (m) =>
        m.navigate === navigate &&
        m.loader === 'selection' &&
        m.provider === 'provideSchemaItemControls' &&
        m.formsProvider === m.provider &&
        m.changes === true &&
        m.inspect === true,
    );
    return {
      navigate,
      limit: baseline,
      selected: compare(bytes, navigate ? 78099 : 76336),
      product: compare(row.product, navigate ? 165401 : 163665),
      combined: compare(row.combined, navigate ? 168675 : 166921),
    };
  });
}
export function pilot(evidence, zip) {
  assert.equal(evidence.zip, zip, 'Pilot measured a different candidate');
  const restore = compare(evidence.restore, 84407),
    links = compare(evidence.links, 86340);
  assert(restore.bytes <= 85000, 'Pilot exceeds 85000 bytes: ' + restore.bytes);
  assert(links.bytes <= 87000, 'Pilot exceeds 87000 bytes: ' + links.bytes);
  return { restore, links };
}
