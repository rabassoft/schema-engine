// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { build } from 'esbuild';
import { join } from 'node:path';

const bundle = await build({
  entryPoints: [join(import.meta.dirname, 'teardown-fixture.mjs')],
  bundle: true,
  format: 'iife',
  write: false,
});

const browser = await chromium.launch();
const cases = [];
try {
  for (const editor of ['form', 'item']) {
    for (const layout of ['section', 'tabs']) {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      const cdp = await page.context().newCDPSession(page);
      await page.setContent('<cycle-app></cycle-app>');
      await page.evaluate(
        (options) => {
          globalThis.options = options;
        },
        { editor, layout },
      );
      await page.addScriptTag({ content: bundle.outputFiles[0].text });
      assert.deepEqual(errors, []);
      await page.evaluate(() => globalThis.ready);
      async function sample(count) {
        const state = await page.evaluate((n) => globalThis.cycles(n), count);
        await cdp.send('HeapProfiler.collectGarbage');
        const { nodes, jsEventListeners } = await cdp.send(
          'Memory.getDOMCounters',
        );
        return { ...state, nodes, jsEventListeners };
      }
      const warm = await sample(10);
      const end = await sample(120);
      cases.push({ editor, layout, warm, end, errors });
      await page.close();
    }
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify(cases));
for (const { editor, layout, warm, end, errors } of cases) {
  const name = editor + ' ' + layout;
  assert.deepEqual(errors, [], name);
  // Allow transient framework bookkeeping, not a node or listener per close.
  assert(end.nodes - warm.nodes <= 30, name + ' retained DOM nodes');
  assert(
    end.jsEventListeners - warm.jsEventListeners <= 5,
    name + ' retained listeners',
  );
  assert.equal(end.diagnostics, 0, name + ' teardown warnings');
}
