import { expect, test } from '@playwright/test';

test('one keyboard action returns from column 1000 to the cause of a hidden error', async ({
  page,
}) => {
  await page.goto('/?orders&size=1000');
  const dec = page.getByLabel('Decimals', { exact: true });
  const kind = page.getByLabel('Display as', { exact: true });
  await dec.fill('1.5');
  await kind.selectOption('Text');
  await page.locator('[data-column]').last().click();
  await page.getByLabel('Heading', { exact: true }).fill('Last status');
  const summary = page.getByRole('region', { name: 'Validation errors' });
  await expect(summary).toContainText('Amount');
  await expect(summary).toContainText('Decimals must be a whole number.');
  await expect(page.locator('.save-order')).toBeDisabled();
  await page.getByRole('button', { name: 'Reset to saved' }).focus();
  for (const name of [
    'Previous error',
    'Next error',
    /Review .*amount.*Decimals/i,
  ]) {
    await page.keyboard.press('Tab');
    await expect(summary.getByRole('button', { name })).toBeFocused();
  }
  await page.keyboard.press('Enter');
  await expect(kind).toBeFocused();
  await expect(kind).toHaveValue('Text');
  await expect(page.locator('.order-warning')).toContainText(
    'Set Display as to Number',
  );
  await expect(page.locator('[data-column=amount]')).toBeInViewport({
    ratio: 0.9,
  });
  await kind.selectOption('Number');
  await expect(dec).toHaveValue('1.5');
  await page.getByRole('button', { name: 'Restore Decimals' }).click();
  await expect(summary).toHaveCount(0);
  await expect(page.locator('.save-order')).toBeEnabled();
  await expect(page.locator('.order-list button')).toHaveCount(1000);
  await expect(page.locator('tbody td')).toHaveCount(5000);
  await page.locator('[data-column]').last().click();
  await expect(page.getByLabel('Heading', { exact: true })).toHaveValue(
    'Last status',
  );
});

test('cycles across rows and keeps the selected error through reorder and history', async ({
  page,
}) => {
  await page.goto('/?orders');
  const summary = page.getByRole('region', { name: 'Validation errors' });
  const dec = page.getByLabel('Decimals', { exact: true });
  const width = page.getByLabel('Width (px)', { exact: true });
  const heading = page.getByLabel('Heading', { exact: true });
  await dec.fill('1.5');
  await width.fill('50');
  await page.locator('[data-column=customer]').click();
  await heading.fill('');
  await expect(summary).toContainText('3 errors in 2 columns');
  const next = summary.getByRole('button', { name: 'Next error' });
  const prev = summary.getByRole('button', { name: 'Previous error' });
  await next.press('Enter');
  await expect(heading).toBeFocused();
  await expect(summary).toContainText('1 of 3');
  await page.keyboard.press('Shift+Tab');
  await expect(
    page.getByRole('button', { name: 'Back to errors' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(summary).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(prev).toBeFocused();
  await page.keyboard.press('Space');
  await expect(dec).toBeFocused();
  await prev.press('Enter');
  await expect(width).toBeFocused();
  await page.getByRole('button', { name: /Move up/ }).click();
  await page.getByRole('button', { name: /Move up/ }).click();
  await expect(summary).toContainText('1 of 3');
  await next.click();
  await expect(dec).toBeFocused();
  await dec.fill('2');
  await expect(summary).toContainText('2 errors in 2 columns');
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(summary).toContainText('3 errors in 2 columns');
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(summary).toContainText('2 errors in 2 columns');
  await page.getByRole('button', { name: 'Reset to saved' }).click();
  await expect(summary).toHaveCount(0);
});

test('parse drafts block navigation and the summary fits both themes on narrow screens', async ({
  page,
}) => {
  await page.goto('/?orders');
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByLabel('Heading', { exact: true }).fill('X'.repeat(48));
  await page.locator('[data-column=customer]').click();
  const width = page.getByLabel('Width (px)', { exact: true });
  await width.fill('bad');
  const summary = page.getByRole('region', { name: 'Validation errors' });
  const action = summary.getByRole('button', {
    name: /Review .*amount.*Heading/i,
  });
  await expect(action).toBeDisabled();
  await expect(
    summary.getByRole('button', { name: 'Next error' }),
  ).toBeDisabled();
  await expect(width).toHaveValue('bad');
  for (const theme of ['light', 'dark']) {
    await page.getByLabel('Theme').selectOption(theme);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
  }
  await width.fill('180');
  await action.click();
  await expect(page.getByLabel('Heading', { exact: true })).toBeFocused();
});

test('a later selection, another issue, or a deliberate focus move wins the race', async ({
  page,
}) => {
  await page.goto('/?orders');
  await page.getByLabel('Decimals', { exact: true }).fill('1.5');
  await page.locator('[data-column=customer]').click();
  const width = page.getByLabel('Width (px)', { exact: true });
  await width.fill('40');
  const summary = page.getByRole('region', { name: 'Validation errors' });
  const amount = summary.getByRole('button', {
    name: /Review .*amount.*Decimals/i,
  });
  await amount.evaluate((button) => {
    (button as HTMLButtonElement).click();
    document.querySelector<HTMLButtonElement>('[data-column=date]')!.click();
  });
  const title = page.getByLabel('Heading', { exact: true });
  await expect(title).toHaveValue('Placed');
  await amount.evaluate((button) => {
    (button as HTMLButtonElement).click();
    document.querySelector<HTMLButtonElement>('.inspect-toggle')!.focus();
  });
  await expect(title).toHaveValue('Amount');
  await expect(page.locator('.inspect-toggle')).toBeFocused();
  await amount.evaluate((button) => {
    (button as HTMLButtonElement).click();
    document
      .querySelector<HTMLButtonElement>('[aria-label^="Review Customer"]')!
      .click();
  });
  await expect(width).toBeFocused();
  await expect(title).toHaveValue('Customer');
});

test('reports an unavailable focus target and cancels pending focus on reset', async ({
  page,
}) => {
  await page.goto('/?orders');
  const dec = page.getByLabel('Decimals', { exact: true });
  await dec.fill('1.5');
  const action = page.getByRole('button', {
    name: /Review .*amount.*Decimals/i,
  });
  await dec.evaluate((control) => control.setAttribute('disabled', ''));
  await action.click();
  await expect(page.locator('.order-feedback')).toContainText(
    'Could not focus',
  );
  await expect(dec).not.toBeFocused();
  await dec.evaluate((control) => control.removeAttribute('disabled'));
  await action.evaluate((button) => {
    (button as HTMLButtonElement).click();
    queueMicrotask(() =>
      Array.from(document.querySelectorAll('button'))
        .find((b) => b.textContent?.trim() === 'Reset to saved')!
        .click(),
    );
  });
  await expect(dec).toHaveValue('2');
  await expect(action).toHaveCount(0);
  await page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );
  await expect(dec).not.toBeFocused();
  await expect(page.locator('.order-feedback')).toContainText(
    'Restored the saved configuration',
  );
});

test('resolving the last issue clears the cursor even if the same rule fails again', async ({
  page,
}) => {
  await page.goto('/?orders');
  const summary = page.getByRole('region', { name: 'Validation errors' });
  const width = page.getByLabel('Width (px)', { exact: true });
  await width.fill('40');
  await summary.getByRole('button', { name: /Review .*Width/ }).click();
  await expect(width).toBeFocused();
  await expect(summary.locator('[aria-current=true]')).toHaveCount(1);
  await width.fill('180');
  await expect(summary).toHaveCount(0);
  await width.fill('50');
  await expect(summary).toHaveCount(1);
  await expect(summary.locator('[aria-current=true]')).toHaveCount(0);
  await page.getByLabel('Decimals', { exact: true }).fill('1.5');
  await summary.getByRole('button', { name: 'Next error' }).click();
  await expect(width).toBeFocused();
});
