import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/?orders');
  await expect(
    page.getByRole('heading', { name: 'Order columns' }),
  ).toBeVisible();
});

test('metadata drives the selected controls, preview, move and restore', async ({
  page,
}) => {
  const cell = page.locator('[data-cell=amount]').first();
  const separator = page.getByLabel('Decimal separator', { exact: true });
  await expect(page.getByLabel('Display as', { exact: true })).toHaveValue(
    'Number',
  );
  await expect(page.getByLabel('Text color', { exact: true })).toHaveValue(
    'Indigo',
  );
  await expect(cell).toHaveText('EUR 1240.50');
  await separator.selectOption(',');
  await expect(cell).toHaveText('EUR 1240,50');
  await expect(page.locator('.change-summary')).toContainText('1 field');
  await page.getByRole('button', { name: 'Move up' }).click();
  await expect(page.locator('thead th').nth(2)).toHaveText('Amount');
  await expect(page.locator('[data-column=amount]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.locator('[data-column=customer]').click();
  await expect(separator).toBeHidden();
  await expect(page.getByLabel('Heading', { exact: true })).toHaveValue(
    'Customer',
  );
  await page.locator('[data-column=amount]').click();
  await expect(separator).toHaveValue(',');
  await page.getByRole('button', { name: 'Restore Decimal separator' }).click();
  await expect(separator).toHaveValue('.');
  await expect(cell).toHaveText('EUR 1240.50');
  await expect(page.locator('.change-summary')).toContainText('order changed');
  await page
    .getByRole('button', { name: 'Inspect schema', exact: false })
    .click();
  await expect(page.locator('.order-inspect pre').nth(2)).toContainText(
    '"decimalSeparator": "."',
  );
  await expect(page.locator('.activity')).toContainText(
    'amount.format.decimalSeparator',
  );
});

test('hidden invalid data stays actionable across selections', async ({
  page,
}) => {
  const decimals = page.getByLabel('Decimals', { exact: true });
  const kind = page.getByLabel('Display as', { exact: true });
  await decimals.fill('1.5');
  await expect(
    page.getByRole('button', { name: 'Save snapshot' }),
  ).toBeDisabled();
  await kind.selectOption('Text');
  await expect(decimals).toBeHidden();
  await expect(page.locator('.order-warning')).toContainText(
    'Decimals must be a whole number.',
  );
  await page.locator('[data-column=customer]').click();
  const heading = page.getByLabel('Heading', { exact: true });
  await expect(heading).toHaveValue('Customer');
  await heading.fill('Buyer');
  await expect(page.locator('[data-column=customer]')).toContainText('Buyer');
  await expect(
    page.getByRole('button', { name: 'Save snapshot' }),
  ).toBeDisabled();
  await page.locator('[data-column=amount]').click();
  await page.getByRole('button', { name: /Go to Display as/ }).click();
  await expect(kind).toBeFocused();
  await kind.selectOption('Number');
  await expect(decimals).toHaveValue('1.5');
  await page.getByRole('button', { name: 'Restore Decimals' }).click();
  await expect(decimals).toHaveValue('2');
  await expect(
    page.getByRole('button', { name: 'Save snapshot' }),
  ).toBeEnabled();
});

test('pending replies cannot regress newer drafts or saved snapshots', async ({
  page,
}) => {
  const heading = page.getByLabel('Heading', { exact: true });
  const send = page.getByRole('button', { name: 'Save snapshot' });
  await heading.fill('Subtotal');
  await send.click();
  await heading.fill('Due');
  await send.click();
  await heading.fill('Balance');
  await page.getByRole('button', { name: 'Reply #2' }).click();
  await page.getByRole('button', { name: 'Reply #1' }).click();
  await expect(heading).toHaveValue('Balance');
  await expect(page.locator('.order-feedback')).toContainText('Ignored older');
  await page.getByRole('button', { name: 'Reset to saved' }).click();
  await expect(heading).toHaveValue('Due');
  await expect(send).toBeDisabled();
});

test('keyboard, custom swatch and live column presentation', async ({
  page,
}) => {
  const cell = page.locator('[data-cell=amount]').first();
  await page.getByLabel('Text color', { exact: true }).selectOption('Teal');
  await expect(cell).toHaveAttribute('data-tone', 'Teal');
  await page.getByLabel('Width (px)').fill('210');
  await expect(page.locator('thead th').nth(3)).toHaveCSS('min-width', '210px');
  const pin = page.getByLabel('Pin to left', { exact: true });
  await pin.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('thead th').first()).toHaveText('Amount');
  await expect(cell).toHaveCSS('position', 'sticky');
  await page.getByLabel('Visible', { exact: true }).uncheck();
  await expect(cell).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset to saved' }).click();
  await expect(cell).toHaveAttribute('data-tone', 'Indigo');
  await expect(pin).not.toBeChecked();
  const target = page.locator('[data-column=status]');
  await target.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Heading', { exact: true })).toHaveValue(
    'Status',
  );
});

test('invalid input blocks a switch and cannot be submitted', async ({
  page,
}) => {
  const field = page.getByLabel('Decimals', { exact: true });
  await field.fill('bad');
  await expect(page.locator('[data-column=customer]')).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Save snapshot' }),
  ).toBeDisabled();
  await expect(page.locator('.order-feedback')).toContainText(
    'Correct the number',
  );
  await page.getByRole('button', { name: 'Reset to saved' }).click();
  await expect(field).toHaveValue('2');
  await expect(page.locator('[data-column=customer]')).toBeEnabled();
});

test('light and dark layouts keep wide tables inside the preview', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const theme of ['light', 'dark']) {
    await page.getByLabel('Theme').selectOption(theme);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('.order-scroll')).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
  }
});

test('restore of a missing property clears its row marker', async ({
  page,
}) => {
  const heading = page.getByLabel('Heading', { exact: true });
  await heading.fill('');
  await expect(
    page.getByRole('button', { name: 'Save snapshot' }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Restore Heading' }).click();
  await expect(heading).toHaveValue('Amount');
  await expect(page.locator('.change-dot')).toHaveCount(0);
  await expect(page.locator('.change-summary')).toContainText('0 fields');
});

test('the current column stays visible when the layout narrows', async ({
  page,
}) => {
  await page.locator('[data-column=status]').click();
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator('[data-column=status]')).toBeInViewport({
    ratio: 0.9,
  });
});

test('pinned cells leave the last keyboard target accessible after resize', async ({
  page,
}) => {
  await page.getByLabel('Width (px)').fill('400');
  await page.getByLabel('Pin to left').check();
  await page.setViewportSize({ width: 360, height: 800 });
  const last = page.locator('thead button').last();
  await last.focus();
  await page.locator('.order-scroll').evaluate((el) => {
    el.scrollLeft = el.scrollWidth;
  });
  await expect
    .poll(() =>
      last.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return (
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) ===
          el
        );
      }),
    )
    .toBe(true);
});

test('a whitespace-only heading retains an accessible name', async ({
  page,
}) => {
  await page.getByLabel('Heading', { exact: true }).fill('   ');
  await expect(
    page.locator('thead').getByRole('button', { name: 'amount', exact: true }),
  ).toBeVisible();
});

test('row and document indicators distinguish negative zero', async ({
  page,
}) => {
  const decimals = page.getByLabel('Decimals', { exact: true });
  await decimals.fill('0');
  await page.getByRole('button', { name: 'Save snapshot' }).click();
  await page.getByRole('button', { name: 'Reply #1' }).click();
  await decimals.fill('-0');
  await expect(page.locator('.change-summary')).toContainText(
    '1 field changed',
  );
  await expect(page.locator('[data-column=amount] .change-dot')).toHaveCount(1);
});

test('header edits, formatting and reorders keep all five preview rows aligned', async ({
  page,
}) => {
  const cells = page.locator('[data-cell=amount]');
  const heading = page.getByLabel('Heading', { exact: true });
  await heading.fill('Total');
  await expect(page.locator('thead th.selected')).toHaveText('Total');
  await expect(cells).toHaveText([
    'EUR 1240.50',
    'EUR 348.75',
    'EUR 579.00',
    'EUR 92.40',
    'EUR 815.25',
  ]);
  await page.getByLabel('Currency', { exact: true }).selectOption('USD');
  await page.getByLabel('Decimals', { exact: true }).fill('3');
  await expect(cells.last()).toHaveText('USD 815.250');
  await page.getByRole('button', { name: 'Move up' }).click();
  await expect(page.locator('tbody tr').last().locator('td').nth(2)).toHaveText(
    'USD 815.250',
  );
  await page.getByLabel('Display as', { exact: true }).selectOption('Text');
  await expect(cells.first()).toHaveText('1240.5');
  await page.getByRole('button', { name: 'Reset to saved' }).click();
  await expect(cells.first()).toHaveText('EUR 1240.50');
  await expect(page.locator('tbody tr').last().locator('td').nth(2)).toHaveText(
    '22/12/2026',
  );
});
