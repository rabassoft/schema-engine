import { expect, test } from '@playwright/test';

test('keeps missing, null and literal choices distinct for root and item fields', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('combobox', { name: 'Scenario' })
    .selectOption('nullable-string-enum');
  const form = page.getByRole('form', { name: 'Selected schema form' });
  const root = form
    .locator('schema-string-enum-renderer')
    .filter({ has: page.getByRole('combobox', { name: 'Mode', exact: true }) });
  const mode = root.getByRole('combobox', { name: 'Mode', exact: true });
  await expect(mode).toHaveValue('');
  await root.getByRole('button', { name: 'Set null Mode' }).click();
  await expect(root.getByText('Null value', { exact: true })).toBeVisible();
  await expect(mode).toHaveValue('');
  await page.getByTestId('decision-reject').click();
  await mode.selectOption('choice:0');
  await expect(mode).toHaveValue('');
  await expect(root.getByText('Null value', { exact: true })).toBeVisible();
  await page.getByTestId('decision-confirm').click();
  await mode.selectOption('choice:0');
  await expect(mode).toHaveValue('choice:0');
  await root.getByRole('button', { name: 'Clear Mode' }).click();
  await expect(mode).toHaveValue('');
  await expect(
    root.getByRole('button', { name: 'Set null Mode' }),
  ).toBeVisible();
  const alpha = form.getByRole('group', { name: 'Item 1' });
  const column = alpha.getByRole('combobox', { name: 'Column mode' });
  await expect(alpha.getByText('Null value', { exact: true })).toBeVisible();
  await column.selectOption('choice:1');
  await expect(column).toHaveValue('choice:1');
  await column.selectOption('choice:2');
  await expect(column).toHaveValue('choice:2');
  await alpha.getByRole('button', { name: 'Set null Column mode' }).click();
  await expect(alpha.getByText('Null value', { exact: true })).toBeVisible();
});
