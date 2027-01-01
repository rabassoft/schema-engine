// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';

// Only patch the production response served to this Playwright page.
// Refuse drift in the constructor rather than timing another component.
export function exposeOwner(js) {
  const marker = 'this.pinnedWidth=';
  if (!js.includes(marker)) return js;
  assert.equal(js.split(marker).length, 2);
  assert(js.includes('this.savedColumns='));
  return js.replace(marker, 'globalThis.orderOwner=this,' + marker);
}

// Serialized into the page after the selection warmup. Each read still goes
// through the original computed signal. The intervals include cache hits.
export function observeOwner() {
  const owner = globalThis.orderOwner;
  const now = () => globalThis.performance.now();
  const samples = [];
  let sample;
  globalThis.orderProfile = {
    begin(start) {
      sample = { start };
    },
    finish(layout, end) {
      const {
        start,
        edit,
        view,
        changes,
        validation,
        dirty,
        preview,
        reordered = 0,
      } = sample;
      samples.push({
        delivery: edit - start,
        ownerToView: view - edit,
        validation,
        changes,
        dirty,
        reordered,
        preview,
        remainingView:
          layout - view - changes - validation - dirty - reordered - preview,
        layout: end - layout,
      });
      sample = undefined;
    },
    samples,
  };
  const edit = owner.edit.bind(owner);
  owner.edit = (column) => {
    if (sample) {
      if (sample.edit !== undefined)
        throw Error('Multiple edits during a single key');
      sample.edit = now();
    }
    return edit(column);
  };
  // invalid() is read at the beginning of the owner template, before
  // dirty() and changes(). Issue indexing stays in remainingView.
  const invalid = owner.invalid;
  owner.invalid = () => {
    if (sample?.edit !== undefined) sample.view ??= now();
    return invalid();
  };
  for (const key of [
    'validation',
    'changes',
    'dirty',
    'preview',
    'reordered',
  ]) {
    const read = owner[key];
    owner[key] = () => {
      if (sample?.view === undefined) return read();
      const start = now();
      const value = read();
      sample[key] = (sample[key] ?? 0) + (now() - start);
      return value;
    };
  }
}
