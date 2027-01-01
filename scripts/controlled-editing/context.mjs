// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  checkReturn,
  checkCoverage,
  jobs,
  insertion,
  watchErrors,
} from './context-checks.mjs';
import { observe, simulate } from './context-page.mjs';

const idle = (page) => page.waitForFunction(() => globalThis.probe.idle());
const state = (page) =>
  page.evaluate(() => {
    const { host, probe, document } = globalThis;
    return {
      ...host.state(),
      value: host.config().value,
      proposed: probe.proposed,
      text: document.querySelector('input,textarea').value,
    };
  });

async function numeric(page, field, job) {
  const press = (key) => page.keyboard.press(key);
  await press('End');
  if (job.kind === 'switch') {
    await press(',');
    await page.evaluate(() => globalThis.host.selectB());
    await idle(page);
    assert.equal(await field.inputValue(), '9');
    assert.equal(
      await page.evaluate(
        () => globalThis.probe.events.find((e) => e.type === 'input')?.text,
      ),
      '5,',
    );
    await field.focus();
    await press('End');
    await press('8');
    await idle(page);
    const result = await state(page);
    assert.deepEqual(result.proposed, [['b', 98]]);
    assert.deepEqual(result.value.rows, [
      { id: 'b', n: 98 },
      { id: 'a', n: 5 },
    ]);
    assert.equal(result.text, '98');
    return 'pass';
  }
  await press('7');
  if (job.kind === 'restore') {
    await page.locator('#restore').click();
    await page.waitForFunction(
      () =>
        globalThis.document.activeElement ===
        globalThis.document.querySelector('input'),
    );
    await press('3');
    await idle(page);
    const result = await state(page);
    assert.deepEqual(result.proposed, [
      ['a', 57],
      ['a', 5],
      ['a', 53],
    ]);
    assert.deepEqual(result.value.rows, [{ id: 'a', n: 53 }]);
    assert.equal(result.text, '53');
    return 'pass';
  }
  await press('Tab');
  if (job.kind === 'external') {
    await idle(page);
    assert.deepEqual(
      await page.evaluate(() => {
        const { host, probe } = globalThis;
        const saved = host.saves[0].finish(true);
        const accepted = host.owner.external({ id: 'a', n: 42 });
        host.config.update((c) => ({ ...c, value: { rows: host.owner.rows } }));
        probe.record('external');
        return [saved, accepted];
      }),
      [true, 'applied'],
    );
    await idle(page);
    const result = await state(page);
    assert.deepEqual(result.proposed, [['a', 57]]);
    assert.deepEqual(result.value.rows, [
      { id: 'a', n: 42 },
      { id: 'b', n: 9 },
    ]);
    assert.equal(result.text, '42');
    return 'pass';
  }
  if (job.kind === 'refuse') {
    await idle(page);
    assert.equal(await field.inputValue(), '5');
    await press('Shift+Tab');
    await press('8');
    await idle(page);
    const result = await state(page);
    assert.deepEqual(
      await page.evaluate(() =>
        globalThis.probe.events
          .filter((e) => e.type === 'decision')
          .map((e) => e.detail),
      ),
      [57, 8],
    );
    assert.deepEqual(result.proposed, [['a', 8]]);
    assert.deepEqual(result.value.rows, [
      { id: 'a', n: 8 },
      { id: 'b', n: 9 },
    ]);
    assert.equal(result.text, '8');
    return 'pass';
  }

  // No focus, selection, idle wait or value repair on the way back.
  await page.evaluate(() => globalThis.probe.flip());
  await press('Shift+Tab');
  if (job.kind === 'after')
    await page.evaluate(() => {
      globalThis.app.tick();
      globalThis.probe.record('render-after-return');
    });
  await press('8');
  await page.evaluate(() => globalThis.probe.release());
  await idle(page);
  const evidence = await page.evaluate(() => {
    const { host, probe } = globalThis;
    const finished = host.saves
      .slice()
      .reverse()
      .map((save) => save.finish(true));
    probe.record('persistence', finished);
    return {
      events: probe.events,
      finished,
      saved: host.owner.rows.map((row) => host.owner.saved(row.id).n),
    };
  });
  const result = await state(page);
  return checkReturn(job, {
    ...evidence,
    before: insertion(evidence.events),
    text: result.text,
    rows: result.value.rows,
    proposed: result.proposed,
    errors: result.feedback,
  });
}

async function textCase(page, field, { kind, observe }) {
  await page.keyboard.press('End');
  if (kind === 'rapid') {
    await page.keyboard.press('x');
    await page.keyboard.press('y');
    await page.keyboard.press('Tab');
    await idle(page);
    const first = await state(page);
    // Mapped writes can coalesce before render. Both characters must arrive.
    assert.equal(first.text, 'casaxy');
    assert.equal(first.value.n, 'casaxy');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('End');
    await page.keyboard.press('Shift+Home');
    await page.keyboard.press('z');
  } else if (kind === 'history') {
    await page.keyboard.press('x');
    await page.keyboard.press('ControlOrMeta+z');
    await page.keyboard.press('ControlOrMeta+Shift+z');
  } else if (kind === 'uppercase') {
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('x');
    await idle(page);
    await page.evaluate(() => {
      const { host, probe } = globalThis;
      host.localValue.update((c) => ({ n: c.n.toUpperCase() }));
      host.config.update((c) => ({ ...c, value: host.localValue() }));
      probe.record('normalize');
    });
    await idle(page);
    await page.keyboard.press('y');
  } else {
    await page.keyboard.press('Shift+ArrowLeft');
    await field.evaluate(simulate, kind);
  }
  await idle(page);
  const result = await state(page);
  if (observe) {
    assert.ok(result.edits.length > 0, 'expected a text operation');
    return 'observation';
  }
  assert.deepEqual(result.edits.slice(-2), ['casaxy', 'z']);
  assert.equal(result.text, 'z');
  assert.equal(result.value.n, 'z');
  return 'pass';
}

export async function runContext(browser, js, version) {
  const dir = mkdtempSync(join(tmpdir(), 'editing-context-'));
  console.log(version, dir);
  const done = [];
  const totals = {};
  for (const job of jobs) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = watchErrors(page);
    const full = job.observe || job.kind === 'rapid';
    const options = {
      control: job.control,
      editor: full ? 'form' : 'item',
      action: full
        ? 'saveText'
        : job.kind === 'restore'
          ? 'restoreCursor'
          : 'revisions',
      local: true,
    };
    const report = {
      version,
      browser: browser.version(),
      job,
      options,
      errors,
    };
    const path = join(
      dir,
      [job.control, job.kind, job.delay]
        .filter((x) => x !== undefined)
        .join('-'),
    );
    await context.tracing.start({ screenshots: true, snapshots: true });
    try {
      await page.setContent('<editing-app></editing-app>');
      await page.evaluate((o) => {
        globalThis.options = o;
      }, options);
      await page.addScriptTag({ content: js });
      const field = page.locator('input,textarea');
      await field.waitFor();
      assert.equal(await page.evaluate(() => globalThis.host.version), version);
      await page.evaluate(observe, job);
      await idle(page);
      assert.equal(await field.inputValue(), full ? 'casa' : '5');
      await field.focus();
      const outcome = full
        ? await textCase(page, field, job)
        : await numeric(page, field, job);
      report.final = await state(page);
      assert.deepEqual(errors, []);
      assert.deepEqual(report.final.feedback, []);
      assert.equal(report.final.valid, true);
      assert.equal(report.final.canLeave, true);
      if (outcome === 'deviation') console.log('Delayed owner deviation', path);
      report.outcome = outcome;
      totals[outcome] = (totals[outcome] ?? 0) + 1;
      done.push(job);
    } catch (error) {
      report.failure = error.stack;
      // Preserve the actual settled state even when a scenario assertion threw.
      await page
        .evaluate(() => globalThis.probe?.record('failure'))
        .catch(() => {});
      report.final = await state(page).catch(() => report.final);
      throw new Error(path, { cause: error });
    } finally {
      report.events = await page
        .evaluate(() => globalThis.probe?.events)
        .catch(() => []);
      writeFileSync(path + '.json', JSON.stringify(report, null, 2));
      await context.tracing.stop(
        report.failure || report.outcome === 'deviation'
          ? { path: path + '.zip' }
          : {},
      );
      await context.close();
    }
  }
  checkCoverage(done);
  console.log(version, totals);
}
