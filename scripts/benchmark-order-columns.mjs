// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { arch, platform } from 'node:os';
import { exposeOwner, observeOwner } from './order-interaction-profile.mjs';

process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve('.playwright-browsers');
const { chromium } = await import('@playwright/test');
const root = resolve(process.argv[2] ?? 'dist/apps/reference-angular/browser');
const profile = process.argv[3] === '--profile';
const historyMode = profile ? undefined : process.argv[3];
assert.ok([undefined, '--baseline', '--history'].includes(historyMode));
const index = readFileSync(resolve(root, 'index.html'), 'utf8');
assert.match(
  index,
  /main-[\w-]+\.js/,
  'build the production Angular reference first',
);

function summary(values) {
  const sorted = [...values].sort((a, b) => a - b);
  assert.ok(
    sorted.length > 0 && sorted.every((n) => Number.isFinite(n) && n >= 0),
  );
  const half = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
  return {
    samples: values.length,
    medianMs: +median.toFixed(2),
    p95Ms: +sorted[Math.ceil(0.95 * sorted.length) - 1].toFixed(2),
  };
}

// Install before Angular. Stop at the first DOM update satisfying the expected
// result, after reading layout. No Playwright round trip in the measured interval.
function install() {
  const { document, performance, MutationObserver } = globalThis;
  let start;
  let expected;
  let result;
  const observe = new MutationObserver(() => {
    if (!expected || start === undefined) return;
    const { kind, title, position, size } = expected;
    const input = document.querySelector('.properties form input');
    if (input?.value !== title) return;
    if (
      kind === 'opening' &&
      document.querySelectorAll('thead th').length !== size
    )
      return;
    if (
      kind === 'input' &&
      document.querySelector('thead th.selected button')?.textContent.trim() !==
        title
    )
      return;
    if (
      kind === 'select' &&
      document.querySelector('.picker [aria-pressed=true] small')
        ?.textContent !== expected.id
    )
      return;
    if (
      kind === 'move' &&
      (document.querySelector('.order-list')?.children[position]?.dataset
        .column !== 'amount' ||
        document
          .querySelector('thead tr')
          ?.children[position]?.textContent.trim() !== title)
    )
      return;
    const probe = kind === 'input' && globalThis.orderProfile;
    const layout = probe && performance.now();
    document.querySelector('table').getBoundingClientRect();
    const end = performance.now();
    result = end - start;
    if (probe) probe.finish(layout, end);
    expected = null;
    observe.disconnect();
  });
  globalThis.arm = (job) => {
    expected = job;
    result = undefined;
    start = job.kind === 'opening' ? 0 : undefined;
    observe.observe(document, {
      subtree: true,
      characterData: true,
      childList: true,
      attributes: true,
    });
  };
  globalThis.read = () => result;
  for (const type of ['click', 'input']) {
    document.addEventListener(
      type,
      (e) => {
        if (
          expected &&
          start === undefined &&
          e.isTrusted &&
          type === (expected.kind === 'input' ? 'input' : 'click')
        ) {
          start = performance.now();
          if (expected.kind === 'input') globalThis.orderProfile?.begin(start);
        }
      },
      true,
    );
  }
  globalThis.arm({
    kind: 'opening',
    title: 'Amount',
    size: Number(
      new globalThis.URLSearchParams(globalThis.location.search).get('size'),
    ),
  });
}

async function trial(browser, size, changes) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 940 },
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.addInitScript(install);
  await page.route('**/*', async (route) => {
    const url = new globalThis.URL(route.request().url());
    const file = url.pathname.slice(1) || 'index.html';
    if (
      url.origin !== 'http://orders.test' ||
      !/^[-\w]+\.(?:html|css|js)$/.test(file)
    )
      return route.abort();
    if (profile && file.endsWith('.js')) {
      const body = exposeOwner(readFileSync(resolve(root, file), 'utf8'));
      return route.fulfill({ body, contentType: 'application/javascript' });
    }
    await route.fulfill({ path: resolve(root, file) });
  });
  const cdp = await page.context().newCDPSession(page);
  const heap = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    return (await cdp.send('Runtime.getHeapUsage')).usedSize;
  };
  const completed = async () => {
    const ready = await page.waitForFunction(
      () => globalThis.read() !== undefined,
      undefined,
      { timeout: 10000 },
    );
    await ready.dispose();
    return page.evaluate(() => globalThis.read());
  };
  const arm = (job) => page.evaluate((j) => globalThis.arm(j), job);
  const result = { size, changes };
  try {
    const open = [];
    for (let i = 0; i < 3; i++) {
      await page.goto(
        'http://orders.test/?orders&size=' + size + '&changes=' + changes,
      );
      open.push(await completed());
    }
    result.open = summary(open);
    assert.equal(await page.locator('.order-list button').count(), size);
    assert.equal(
      (await page.locator('.change-summary').innerText()).includes(
        'comparison off',
      ),
      changes === 'off',
    );
    const heading = page.getByLabel('Heading', { exact: true });
    let title = 'Amount';
    async function switches(count) {
      const times = [];
      for (let i = 0; i < count; i++) {
        const id = i % 2 ? 'amount' : 'customer';
        await arm({ kind: 'select', id, title: i % 2 ? title : 'Customer' });
        await page.locator('[data-column=' + id + ']').click();
        times.push(await completed());
      }
      return times;
    }
    await switches(4);
    result.clean = summary(await switches(10));
    await heading.focus();
    await page.keyboard.press('End');
    if (profile) await page.evaluate(observeOwner);
    const keys = [];
    for (let i = 0; i < 23; i++) {
      title += 'x';
      await arm({ kind: 'input', title });
      await page.keyboard.press('x');
      keys.push(await completed());
    }
    result.input = summary(keys.slice(3));
    assert.equal(await heading.inputValue(), title);
    assert.equal(await page.locator('.change-dot').count(), 1);
    if (profile) {
      const samples = await page.evaluate(
        () => globalThis.orderProfile.samples,
      );
      assert.equal(samples.length, keys.length);
      result.profile = Object.fromEntries(
        Object.keys(samples[0]).map((key) => [
          key,
          summary(samples.slice(3).map((sample) => sample[key])),
        ]),
      );
      assert.equal(await page.locator('tbody td').count(), size * 5);
      assert.deepEqual(errors, []);
      return result;
    }
    result.dirty = summary(await switches(10));
    const moves = [];
    for (let i = 0; i < 10; i++) {
      await arm({ kind: 'move', title, position: i % 2 ? 3 : 2 });
      await page
        .getByRole('button', { name: i % 2 ? 'Move down' : 'Move up' })
        .click();
      moves.push(await completed());
      assert.equal(
        await page
          .locator('tbody tr')
          .first()
          .locator('td')
          .nth(i % 2 ? 3 : 2)
          .getAttribute('data-cell'),
        'amount',
      );
    }
    result.move = summary(moves);
    assert.equal(await page.locator('tbody td').count(), size * 5);
    assert.equal(
      await page.locator('tbody tr').last().locator('td').nth(3).innerText(),
      'EUR 815.25',
    );
    result.beforeBytes = await heap();
    await switches(40);
    result.afterBytes = await heap();
    assert.equal(await heading.inputValue(), title);
    assert.equal(
      await page
        .locator('.order-list [aria-pressed=true]')
        .getAttribute('data-column'),
      'amount',
    );
    if (historyMode) {
      const reset = page.getByRole('button', { name: 'Reset to saved' });
      const undo = page.getByRole('button', { name: 'Undo', exact: true });
      const redo = page.getByRole('button', { name: 'Redo', exact: true });
      const enabled = historyMode === '--history';
      assert.equal(await undo.count(), Number(enabled));
      const checkTitle = async (label) => {
        await page
          .locator('thead th.selected button')
          .filter({
            hasText: new RegExp('^\\s*' + label + '\\s*$'),
          })
          .waitFor();
        assert.equal(await heading.inputValue(), label);
      };
      await reset.click();
      await checkTitle('Amount');
      result.emptyBytes = await heap();
      // Separate focus sessions. Check the preview after every owner write.
      for (let n = 1; n <= 100; n++) {
        await heading.fill('Heading ' + n);
        await checkTitle('Heading ' + n);
        await heading.blur();
        if (n === 50) result.fullBytes = await heap();
      }
      result.evictedBytes = await heap();
      if (enabled) assert.ok(await undo.isEnabled());
      await reset.click();
      await checkTitle('Amount');
      if (enabled) {
        assert.ok(await undo.isDisabled());
        assert.ok(await redo.isDisabled());
      }
      result.resetBytes = await heap();
    }
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch();
try {
  console.log(
    JSON.stringify({
      chromium: browser.version(),
      angular: JSON.parse(
        readFileSync('apps/reference-angular/package.json', 'utf8'),
      ).dependencies['@angular/core'],
      platform: platform(),
      arch: arch(),
      node: process.version,
    }),
  );
  for (const size of profile ? [1000] : [50, 200, 1000]) {
    for (const changes of historyMode
      ? ['on']
      : size === 200
        ? ['on', 'off']
        : ['off', 'on'])
      console.log(JSON.stringify(await trial(browser, size, changes)));
  }
} finally {
  await browser.close();
}
