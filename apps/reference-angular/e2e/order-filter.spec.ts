import { expect, test, type Page } from '@playwright/test';

function panel(page: Page) {
  const box = page.getByRole('region', { name: 'Properties' });
  return {
    search: box.getByRole('searchbox', { name: 'Find properties' }),
    status: box.getByRole('status'),
    mode: (name: string) => box.getByRole('button', { name, exact: true }),
    labels: box.locator('.property:visible label'),
    groups: box.locator('legend:visible'),
    width: box.getByLabel('Width (px)', { exact: true }),
    heading: box.getByLabel('Heading', { exact: true }),
  };
}

test('search combines metadata, visibility and mode across selection and history', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { search, status, mode, labels, groups } = panel(page);
  await expect(labels).toHaveCount(9);
  await expect(status).toHaveText('9 properties');
  await search.fill('  FÓRMAT.decimalsep  ');
  await expect(labels).toHaveText(['Decimal separator']);
  await expect(groups).toHaveText(['Number format']);
  await page.getByLabel('Decimal separator', { exact: true }).selectOption(',');
  await mode('Modified').click();
  await expect(status).toHaveText('1 property');
  await page.getByRole('button', { name: 'Move up' }).click();
  await expect(labels).toHaveText(['Decimal separator']);
  await page.locator('[data-column=customer]').click();
  await expect(status).toHaveText('No matching properties');
  await expect(groups).toHaveCount(0);
  await mode('All').click();
  await expect(labels).toHaveCount(0);
  await page.locator('[data-column=amount]').click();
  await mode('Modified').click();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(labels).toHaveText(['Decimal separator']);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(labels).toHaveCount(0);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await expect(labels).toHaveText(['Decimal separator']);
  await mode('Clear filters').press('Enter');
  await expect(search).toBeFocused();
  await expect(labels).toHaveCount(9);
  await search.fill('TÉXT CO');
  await expect(labels).toHaveText(['Text color']);
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(labels).toHaveCount(9);
  await search.fill('tone');
  await expect(labels).toHaveText(['Text color']);
  await search.fill('format.decimalSeparator');
  await page.locator('.save-order').click();
  await mode('Modified').click();
  await expect(labels).toHaveText(['Decimal separator']);
  await page.getByRole('button', { name: 'Reply #1' }).click();
  await expect(mode('Modified')).toHaveAttribute('aria-pressed', 'true');
  await expect(labels).toHaveCount(0);
});

test('correcting or restoring the last match keeps the control until focus leaves', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { width, mode, search, labels, status } = panel(page);
  await width.fill('40');
  await mode('Errors').click();
  await expect(labels).toHaveText(['Width (px)']);
  await width.fill('18');
  await width.press('0');
  await expect(width).toBeFocused();
  await expect(width).toHaveValue('180');
  await expect(status).toContainText('1 kept');
  await search.focus();
  await expect(labels).toHaveCount(0);
  await mode('Modified').click();
  await mode('Restore Width (px)').click();
  await expect(width).toBeFocused();
  await expect(width).toHaveValue('158');
  await width.press('Shift+Tab');
  await expect(labels).toHaveCount(0);
  await expect(page.locator('.save-order')).toBeDisabled();
});

test('a malformed draft stays editable outside the matches on narrow screens', async ({
  page,
}) => {
  await page.goto('/?orders');
  await page.setViewportSize({ width: 360, height: 800 });
  const { width, search, labels, mode, status } = panel(page);
  await width.fill('bad');
  await search.fill('title');
  await mode('Modified').click();
  await expect(labels).toHaveText(['Width (px)']);
  await expect(width).toHaveValue('bad');
  await expect(status).toContainText('1 kept');
  await expect(page.locator('[data-column=date]')).toBeDisabled();
  for (const theme of ['light', 'dark']) {
    await page.getByLabel('Theme').selectOption(theme);
    expect(
      await page
        .locator('.properties')
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    ).toBe(true);
  }
  await width.fill('120');
  await search.focus();
  await expect(labels).toHaveCount(0);
  await mode('All').click();
  await expect(labels).toHaveText(['Heading']);
  await expect(page.locator('.save-order')).toBeEnabled();
});

test('reviewing distant and hidden errors lifts only filters blocking the destination', async ({
  page,
}) => {
  await page.goto('/?orders&size=1000');
  const { search, mode, labels, heading } = panel(page);
  const dec = page.getByLabel('Decimals', { exact: true });
  const kind = page.getByLabel('Display as', { exact: true });
  await dec.fill('1.5');
  await kind.selectOption('Text');
  await page.locator('[data-column]').last().click();
  await heading.fill('Independent');
  await search.fill('heading');
  await mode('Errors').click();
  await expect(labels).toHaveCount(0);
  await page
    .getByRole('button', { name: /Review .*amount.*Decimals/i })
    .press('Enter');
  await expect(kind).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(mode('All')).toHaveAttribute('aria-pressed', 'true');
  await search.fill('display');
  await mode('Errors').click();
  await expect(labels).toHaveCount(0);
  await page.getByRole('button', { name: 'Go to Display as' }).click();
  await expect(kind).toBeFocused();
  await expect(search).toHaveValue('display');
  await kind.selectOption('Number');
  await mode('Errors').click();
  await page.getByRole('button', { name: 'Next error' }).click();
  await expect(dec).toBeFocused();
  await expect(mode('Errors')).toHaveAttribute('aria-pressed', 'true');
  await expect(dec).toHaveValue('1.5');
  await mode('Restore Decimals').press('Enter');
  await expect(dec).toBeFocused();
  await expect(page.locator('.save-order')).toBeEnabled();
  await mode('Clear filters').click();
  await page.locator('[data-column]').last().click();
  await expect(heading).toHaveValue('Independent');
});

test('a held pointer can restore the next row without losing its target on blur', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { heading, width, mode, status, labels } = panel(page);
  await heading.fill('Total');
  await width.fill('180');
  await mode('Modified').click();
  await heading.fill('Amount');
  await expect(status).toContainText('1 kept');
  await mode('Restore Width (px)').click({ delay: 140 });
  await expect(width).toHaveValue('158');
  await expect(width).toBeFocused();
  await expect(labels).toHaveText(['Width (px)']);
  await mode('All').click();
  await width.fill('40');
  await mode('Errors').click();
  await width.fill('180');
  await mode('Restore Width (px)').click({ delay: 140 });
  await expect(width).toHaveValue('158');
  await expect(width).toBeFocused();
});

test('cancelling a press or moving focus during restore releases the retained row', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { heading, width, mode, labels, search } = panel(page);
  await heading.fill('Total');
  await width.fill('180');
  await mode('Modified').click();
  await heading.fill('Amount');
  const restore = mode('Restore Width (px)');
  await restore.dispatchEvent('pointerdown', {
    pointerId: 17,
    isPrimary: true,
    button: 0,
  });
  await restore.focus();
  await expect(labels).toHaveCount(2);
  await restore.dispatchEvent('pointercancel', {
    pointerId: 17,
    isPrimary: true,
  });
  await expect(labels).toHaveText(['Width (px)']);
  await restore.evaluate((button) => {
    (button as HTMLButtonElement).click();
    document.querySelector<HTMLInputElement>('.order-filters input')!.focus();
  });
  await expect(labels).toHaveCount(0);
  await expect(search).toBeFocused();
  await expect(page.locator('.save-order')).toBeDisabled();
});
