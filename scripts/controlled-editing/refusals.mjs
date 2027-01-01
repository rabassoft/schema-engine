// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';

import { requireCases } from './matrix.mjs';

export function refusalCases() {
  const cases = [
    ['native', 'reject'],
    ['transformed', 'reject'],
    ['native', 'saveText'],
  ];
  return [undefined, 'n', 'other'].flatMap((step) =>
    cases.map(([control, action]) => ({ control, action, step })),
  );
}

export async function runRefusals(browser, js, version) {
  const completed = [];
  for (const job of refusalCases()) {
    const { control, action, step } = job;
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.setContent('<editing-app></editing-app>');
      await page.evaluate(
        (options) => {
          globalThis.options = options;
        },
        {
          control,
          action,
          editor: 'form',
          kind: 'refuseDraft',
          step,
          wizard: !!step,
        },
      );
      await page.addScriptTag({ content: js });
      const field = page.locator('input:visible').first();
      await field.waitFor();
      const text = action === 'saveText';
      const original = text ? 'casa' : 5;
      const proposed = text ? 'casax' : 57;
      await field.focus();
      await field.press('End');
      await field.press(text ? 'x' : '7');
      if (step) {
        const method = step === 'n' ? 'next' : 'complete';
        const button = page.locator('button[id$="--' + method + '"]');
        await page.waitForFunction(() => globalThis.host.stable);
        assert.equal(await button.isDisabled(), true);
        const blocked = await page.evaluate(() => {
          const h = globalThis.host;
          return [
            h.version,
            h.navigate().success,
            h.feedback,
            h.intentions,
            h.editor.unresolvedRefusals(),
            h.editor.hasPendingInput(),
            h.editor.snapshot().valid,
          ];
        });
        assert.deepEqual(blocked, [
          version,
          false,
          [['UNRESOLVED_REFUSAL', 'error', [step], method]],
          [],
          [[step]],
          false,
          true,
        ]);
        assert.equal(await field.inputValue(), String(proposed));
        assert.equal(await field.evaluate((e) => e.matches(':focus')), true);
        await field.press('Tab');
        await page.waitForFunction(() => globalThis.host.stable);
        assert.equal(await field.inputValue(), String(original));
        assert.equal(await button.isEnabled(), true);
        assert.equal(
          await page.evaluate(() => globalThis.host.intentions.length),
          0,
        );
        await button.click();
        assert.deepEqual(
          await page.evaluate(() =>
            globalThis.host.intentions.map((i) => i.kind),
          ),
          [method],
        );
      } else {
        await field.press('Enter');
        const before = await page.evaluate(() => {
          const h = globalThis.host;
          return [
            h.version,
            h.editor.unresolvedRefusals(),
            h.editor.hasPendingInput(),
            h.editor.snapshot().valid,
            h.config().value.n,
            h.submissions,
            h.close(),
          ];
        });
        assert.deepEqual(before, [
          version,
          [['n']],
          false,
          true,
          original,
          ['blocked'],
          false,
        ]);
        assert.equal(await field.inputValue(), String(proposed));
        assert.equal(await field.evaluate((e) => e.matches(':focus')), true);
        await field.press('Tab');
        await page.waitForFunction(() => globalThis.host.stable);
        assert.equal(await field.inputValue(), String(original));
        const after = await page.evaluate(() => {
          const h = globalThis.host;
          globalThis.document.querySelector('form').requestSubmit();
          return [
            h.editor.unresolvedRefusals(),
            h.submissions,
            h.edits,
            h.close(),
          ];
        });
        assert.deepEqual(after, [[], ['blocked', original], [proposed], true]);
      }
      assert.deepEqual(errors, []);
      completed.push(job);
    } finally {
      await page.close();
    }
  }
  requireCases('refusals', completed);
  console.log(
    version,
    browser.browserType().name(),
    completed.length,
    'refusal checks passed',
  );
}
