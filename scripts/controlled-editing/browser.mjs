// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { setTimeout as pause } from 'node:timers/promises';
import {
  extraCases,
  matrix,
  verifyCoverage,
  requireCases,
  checkEdits,
  scenarios,
} from './matrix.mjs';

const read = (page) => page.evaluate(() => globalThis.host.state());
const settle = async (page) => {
  await page.waitForFunction(() => globalThis.host.idle());
  await page.waitForFunction(() => globalThis.host.stable);
};

async function exercise(page, field, job) {
  const scenario = scenarios[job.action];
  await field.press('End');
  for (const key of scenario.keys) {
    await field.press(key);
    if (key !== 'Shift+Home') await pause(job.gap);
  }
  await field.press('Tab');
  await settle(page);
  const state = await read(page);
  checkEdits(
    job.action,
    state.edits,
    job.editor,
    state.feedback.some(
      ([code, , , action]) =>
        code === 'PENDING_CONFIRMATION' && action === 'blur',
    ),
  );
  assert.deepEqual(state.rows, [scenario.writes.at(-1)]);
  assert.equal(await field.inputValue(), scenario.text);
  assert.equal(state.valid, true);
  assert.equal(state.errors, 0);
  assert.deepEqual(state.pending, []);
}

const held = ['PENDING_CONFIRMATION', 'warning', ['n'], 'blur'];
async function refocus(page, field, paint, pending) {
  // Force a render between selecting the resumed draft and typing 8.
  const proposal = pending ? 57 : 1;
  const selection = await field.evaluate(
    (el, { paint, proposal }) => {
      el.value = String(proposal);
      el.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
      if (paint) globalThis.app.tick();
      el.blur();
      el.focus();
      el.select();
      globalThis.app.tick();
      return [el.value, el.selectionStart, el.selectionEnd];
    },
    { paint, proposal },
  );
  assert.deepEqual(selection, pending ? ['57', 0, 2] : ['5', 0, 1]);
  await field.press('8');
  await field.press('Tab');
  if (pending) {
    for (const value of [5, 57]) {
      const current = await read(page);
      assert.deepEqual(current.rows, [value]);
      assert.deepEqual(current.pending, [['n']]);
      await page.evaluate(() => globalThis.host.reply());
      await page.waitForFunction(() => globalThis.host.stable);
    }
  }
  await settle(page);
  const state = await read(page);
  assert.deepEqual(state.edits, [proposal, 8]);
  if (!pending) assert.equal(state.refused, true);
  assert.deepEqual(state.rows, [8]);
  assert.equal(state.canLeave, true);
  assert.equal(await field.inputValue(), '8');
}

async function clearNumber(page, field, { action, pending }) {
  if (pending) {
    await field.press('End');
    await field.press('7');
  }
  await page.locator('form button').first().click();
  await settle(page);
  assert.equal(await field.inputValue(), '');
  await page.keyboard.press('3');
  await settle(page);
  const state = await read(page);
  assert.deepEqual(state.edits, [
    ...(pending ? [57] : []),
    action === 'clearButton' ? 'absent' : null,
    3,
  ]);
  assert.deepEqual(state.rows, [3]);
  assert.equal(state.canLeave, true);
}

const lifecycle = {
  async emptyReturn(page, field) {
    await page.evaluate(() => {
      globalThis.host.config.update((c) => ({ ...c, value: {} }));
      globalThis.app.tick();
    });
    await field.press('5');
    await field.press('Tab');
    await page.waitForFunction(() => globalThis.host.stable);
    assert.equal(await field.inputValue(), '');
    await field.click();
    assert.deepEqual(
      await field.evaluate((el) => [
        el.value,
        el.selectionStart === el.selectionEnd,
      ]),
      ['5', true],
    );
    await page.evaluate(() => globalThis.host.reply());
    await settle(page);
    assert.deepEqual((await read(page)).rows, [5]);
  },
  async locale(page, field) {
    await page.evaluate(() => {
      globalThis.host.config.update((c) => ({ ...c, value: { n: 12.5 } }));
      globalThis.app.tick();
    });
    await field.press('Tab');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await field.inputValue(), '12,5');
    await page.evaluate(() => {
      globalThis.host.config.update((c) => ({ ...c, locale: 'en-US' }));
      globalThis.app.tick();
    });
    assert.equal(await field.inputValue(), '12.5');
    await field.press('End');
    await field.press('3');
    await settle(page);
    assert.deepEqual((await read(page)).rows, [12.53]);
  },
  clearButton: clearNumber,
  setNull: clearNumber,
  async tabBack(page, field, { wait }) {
    await field.press('End');
    await field.press('7');
    await field.press('Tab');
    await page.keyboard.press('Shift+Tab');
    if (wait) await settle(page);
    // Keep Chromium's own selection. Reselecting here masks a lost range.
    await page.keyboard.press('8');
    await settle(page);
    assert.equal(await field.inputValue(), '8');
    const state = await read(page);
    assert.deepEqual(state.edits, [57, 8]);
    assert.deepEqual(state.rows, [8]);
    assert.equal(state.canLeave, true);
  },
  async restoreCursor(page, field, { keyboard }) {
    await field.press('7');
    await settle(page);
    const button = page.locator('#restore');
    if (keyboard) await button.press('Enter');
    else await button.click();
    await page.waitForFunction(
      () =>
        globalThis.document.activeElement ===
        globalThis.document.querySelector('input'),
    );
    assert.equal(await field.inputValue(), '5');
    await page.keyboard.press('3');
    await settle(page);
    assert.equal(await field.inputValue(), '53');
    const state = await read(page);
    assert.deepEqual(state.edits, [7, 5, 53]);
    assert.deepEqual(state.rows, [53]);
    assert.equal(state.canLeave, true);
  },
  async late(page, field) {
    await field.press('7');
    await page.waitForFunction(() => globalThis.host.stable);
    const decline = () =>
      page.evaluate(() => {
        const refuse = globalThis.host.decline;
        return [refuse(), refuse()];
      });
    assert.deepEqual(await decline(), [true, false]);
    await settle(page);
    assert.equal(await field.inputValue(), '5');
    assert.equal(
      await field.evaluate((el) => el === globalThis.document.activeElement),
      true,
    );
    await field.press('Shift+Home');
    await field.pressSequentially('78');
    await field.press('Tab');
    const before = await read(page);
    assert.deepEqual(before.edits, [7, 7]);
    assert.deepEqual(before.pending, [['n']]);
    assert.deepEqual(before.rows, [5]);
    assert.deepEqual(await decline(), [true, false]);
    await settle(page);
    const after = await read(page);
    assert.deepEqual(after.edits, [7, 7, 78]);
    assert.deepEqual(after.rows, [78]);
    assert.equal(after.canLeave, true);
    assert.equal(await field.inputValue(), '78');
  },
  async busy(page, field, { text }) {
    // H: let ordered echoes compete with a render on a busy main thread.
    await field.evaluate(async (el, text) => {
      el.value = '';
      for (const char of text) {
        el.value += char;
        el.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
        const until = globalThis.performance.now() + 16;
        while (globalThis.performance.now() < until) {
          // Simulate synchronous application work during the input event.
        }
        await new Promise((resolve) => globalThis.setTimeout(resolve, 0));
      }
    }, text);
    await settle(page);
    const writes = text === '1234' ? [1, 12, 123, 1234] : [1, 12, 12.5];
    const state = await read(page);
    assert.deepEqual(state.edits, writes);
    assert.deepEqual(state.rows, [writes.at(-1)]);
    assert.equal(await field.inputValue(), text);
    await field.press('9');
    await settle(page);
    await field.press('Tab');
    await settle(page);
    const final = await read(page);
    const next = Number(text.replace(',', '.') + '9');
    assert.deepEqual(final.edits, [...writes, next]);
    assert.deepEqual(final.rows, [next]);
    assert.equal(final.valid, true);
    assert.equal(final.errors, 0);
    assert.equal(await field.inputValue(), text + '9');
  },
  async burst(page, field) {
    // One JavaScript turn, including blur, without an intervening render.
    await field.evaluate((el) => {
      for (const value of ['1', '12', '123']) {
        el.value = value;
        el.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
      }
      el.blur();
    });
    await settle(page);
    const first = await field.inputValue();
    const refused = await read(page);
    assert.deepEqual(refused.edits, [1, 12, 123]);
    assert.deepEqual(refused.rows, [5]);
    assert.deepEqual(refused.pending, []);
    await field.fill('123');
    await field.press('Tab');
    await settle(page);
    const retry = await read(page);
    assert.deepEqual(
      { first, retry: retry.edits, rows: retry.rows },
      { first: '5', retry: [1, 12, 123, 123], rows: [123] },
    );
    assert.equal(await field.inputValue(), '123');
  },
  async reject(page, field, { renderBeforeBlur }) {
    if (renderBeforeBlur !== undefined)
      return refocus(page, field, renderBeforeBlur, false);
    await field.pressSequentially('123', { delay: 30 });
    await field.press('Tab');
    await settle(page);
    const state = await read(page);
    assert.deepEqual(state.edits, [1, 12, 123]);
    assert.equal(state.refused, true);
    assert.deepEqual(state.feedback, []);
    assert.deepEqual(state.rows, [123]);
    assert.equal(await field.inputValue(), '123');
  },
  async ignore(page, field) {
    for (const key of ['1', '2', '3']) {
      await field.press(key);
      await page.waitForFunction(() => globalThis.host.stable);
    }
    await field.press('Tab');
    const state = await read(page);
    assert.deepEqual(state.rows, [5]);
    assert.deepEqual(state.edits, [1]);
    assert.deepEqual(state.feedback, [held]);
    assert.equal(state.canLeave, false);
    await page.evaluate(() => globalThis.host.editor.discardPendingInput());
    await settle(page);

    assert.equal(await field.inputValue(), '5');
  },
  async close(page, field, { renderBeforeBlur }) {
    if (renderBeforeBlur !== undefined)
      return refocus(page, field, renderBeforeBlur, true);
    await field.pressSequentially('12,5');
    await field.press('Tab');
    const submit = () =>
      page.evaluate(() => {
        globalThis.document.querySelector('form').requestSubmit();
        return globalThis.host.submissions;
      });
    let attempts = 0;
    for (const value of [5, 1]) {
      assert.deepEqual(await submit(), Array(++attempts).fill('blocked'));
      const state = await read(page);
      assert.deepEqual(state.rows, [value]);
      assert.deepEqual(state.pending, [['n']]);
      assert.equal(state.valid, true);
      assert.equal(await page.evaluate(() => globalThis.host.close()), false);
      await page.evaluate(() => globalThis.host.reply());
    }
    await settle(page);
    assert.deepEqual((await read(page)).rows, [12.5]);
    assert.deepEqual(await submit(), ['blocked', 'blocked', 12.5]);
    assert.equal(await page.evaluate(() => globalThis.host.close()), true);
    await field.waitFor({ state: 'detached' });
  },
  async teardown(page, field) {
    await field.pressSequentially('12');
    assert.deepEqual((await read(page)).pending, [['n']]);
    await page.evaluate(() => globalThis.host.unmount());
    await field.waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => globalThis.host.reply()), false);
    assert.deepEqual(await page.evaluate(() => globalThis.host.edits), [1]);
    assert.equal(
      await page.evaluate(() => globalThis.host.config().value.n),
      5,
    );
    assert.equal(await field.count(), 0);
  },
  async wizard(page, field, { step }) {
    const action = step === 'n' ? 'next' : 'complete';
    const button = page.locator('button[id$="--' + action + '"]');
    await field.pressSequentially('57');
    await field.press('Backspace');
    await field.press('Tab');
    for (const value of [5, 57]) {
      const state = await read(page);
      assert.deepEqual(state.rows, [value]);
      assert.deepEqual(state.pending, [[step]]);
      // The pending signal is synchronous. Read the rendered button only
      // after Angular has painted it, still withholding the owner reply.
      await page.waitForFunction(() => globalThis.host.stable);
      assert.equal(await button.isDisabled(), true);
      assert.equal(
        await page.evaluate(() => globalThis.host.navigate().success),
        false,
      );
      assert.deepEqual((await read(page)).feedback.at(-1), [
        'PENDING_CONFIRMATION',
        'error',
        [step],
        action,
      ]);
      await page.evaluate(() => globalThis.host.reply());
    }
    await settle(page);
    const final = await read(page);
    assert.equal(final.intentions, 0);
    assert.deepEqual(final.edits, [57, 5]);
    assert.deepEqual(final.rows, [5]);
    await button.click();
    assert.equal((await read(page)).intentions, 1);
  },
  async switchDraft(page, field, { text }) {
    // No render between typing into A and selecting the same value in B.
    await field.evaluate((el, raw) => {
      el.value = raw;
      el.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
      globalThis.host.config.update((c) => ({ ...c, itemId: 'b' }));
    }, text);
    await settle(page);
    const state = await read(page);
    assert.deepEqual(state.rows, [5, 5]);
    assert.deepEqual(state.edits, []);
    assert.equal(state.errors, 0);
    assert.equal(state.canLeave, true);
    assert.equal(await field.inputValue(), '5');
    await field.press('End');
    await field.press('3');
    await settle(page);
    assert.deepEqual((await read(page)).rows, [5, 53]);
  },
  async revisions(page, field) {
    await field.pressSequentially('12,5', { delay: 30 });
    await field.press('Tab');
    const local = await read(page);
    assert.deepEqual(local.edits, [1, 12, 12.5]);
    assert.deepEqual(local.rows, [12.5, 9]);
    await page.evaluate(() => globalThis.host.selectB());
    await page.waitForFunction(
      () => globalThis.document.querySelector('input')?.value === '9',
    );
    assert.deepEqual(
      await page.evaluate(() =>
        globalThis.host.saves.reverse().map((s) => s.finish(true)),
      ),
      [true, false, false],
    );
    assert.deepEqual((await read(page)).rows, [9, 12.5]);
    assert.equal(await field.inputValue(), '9');
    assert.equal(
      await page.evaluate(() => globalThis.host.owner.saved('a').n),
      12.5,
    );
  },
  async restore(page, field, { control }) {
    await field.press('7');
    await field.press('Tab');
    await settle(page);
    assert.deepEqual((await read(page)).rows, [7]);
    if (control === 'mapped') await page.locator('#restore').click();
    else
      await page.evaluate(() => {
        const host = globalThis.host;
        host.editor.discardPendingInput();
        host.config.update((c) => ({ ...c, value: c.baselineValue }));
      });
    await settle(page);
    const state = await read(page);
    assert.deepEqual(state.rows, [5]);
    assert.deepEqual(state.edits, control === 'mapped' ? [7, 5] : [7]);
    assert.equal(await field.inputValue(), '5');
  },
};

export async function runCases(browser, js, version) {
  const extra = extraCases();
  const burst = process.argv.includes('--burst');
  const jobs = burst
    ? ['native', 'mapped'].map((control) => ({
        control,
        editor: 'form',
        action: 'burst',
      }))
    : [...extra, ...matrix];
  const completed = [];
  const done = [];
  const run = async (job) => {
    const page = await browser.newPage();
    const errors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));
    page.setDefaultTimeout(8000);
    try {
      await page.setContent('<editing-app></editing-app>');
      await page.evaluate((options) => {
        globalThis.options = options;
      }, job);
      await page.addScriptTag({ content: js });
      const field = page.locator('input').nth(job.step === 'other' ? 1 : 0);
      await field.waitFor();
      assert.equal(await page.evaluate(() => globalThis.host.version), version);
      assert.equal(await field.inputValue(), '5');
      await field.focus();
      if (job.action in lifecycle) {
        await field.press('Shift+Home');
        await lifecycle[job.action](page, field, job);
        done.push(job);
      } else {
        await exercise(page, field, job);
        completed.push(job);
      }
      const feedback = await page.evaluate(() => globalThis.host.feedback);
      if (job.action === 'wizard') {
        const block = [
          'PENDING_CONFIRMATION',
          'error',
          [job.step],
          job.step === 'n' ? 'next' : 'complete',
        ];
        assert.deepEqual(feedback, [
          [held[0], held[1], [job.step], 'blur'],
          block,
          block,
        ]);
      } else if (['ignore', 'close', 'late'].includes(job.action))
        assert.deepEqual(feedback, [held]);
      else if (job.action in lifecycle && job.action !== 'teardown')
        assert.deepEqual(feedback, []);
      else {
        assert.ok(feedback.length <= 1);
        for (const diagnostic of feedback) assert.deepEqual(diagnostic, held);
      }
      assert.deepEqual(errors, []);
    } catch (error) {
      throw new Error(
        JSON.stringify({
          version,
          job,
          errors,
          state: await read(page).catch(() => null),
        }),
        { cause: error },
      );
    } finally {
      await page.close();
    }
  };
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (jobs.length) await run(jobs.shift());
    }),
  );
  if (burst) {
    assert.equal(done.length, 2);
    console.log('Angular', version, 'same-turn refusal and retry passed');
    return;
  }
  requireCases('lifecycle', done);
  verifyCoverage(completed);
  console.log(
    'Angular',
    version,
    completed.length,
    'keyboard cases and',
    done.length,
    'lifecycle cases passed',
  );
}
