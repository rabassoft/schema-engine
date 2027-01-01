// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';

export async function runRefusals(browser, js, version) {
  const cases = [
    ['native', 'reject'],
    ['transformed', 'reject'],
    ['native', 'saveText'],
  ];
  for (const [control, action] of cases) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.setContent('<editing-app></editing-app>');
      await page.evaluate(
        (options) => {
          globalThis.options = options;
        },
        { control, action, editor: 'form', kind: 'refuseDraft' },
      );
      await page.addScriptTag({ content: js });
      const field = page.locator('input').first();
      await field.waitFor();
      const text = action === 'saveText';
      const original = text ? 'casa' : 5;
      const proposed = text ? 'casax' : 57;
      await field.focus();
      await field.press('End');
      await field.press(text ? 'x' : '7');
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
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  }
  console.log(
    version,
    browser.browserType().name(),
    cases.length,
    'refusal checks passed',
  );
}
