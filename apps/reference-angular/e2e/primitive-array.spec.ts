import { expect, test } from '@playwright/test';

test('edits ordered primitive arrays through controlled whole-list updates', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('combobox', { name: 'Scenario' })
    .selectOption('primitive-array');
  const form = page.getByRole('form', { name: 'Selected schema form' });
  const labels = form.getByRole('group', { name: 'Labels' });
  await labels.getByRole('button', { name: 'Initialize empty list' }).click();
  await labels.getByRole('button', { name: 'Add item' }).click();
  await labels.getByRole('textbox', { name: 'Item 1' }).fill('first');
  await labels.getByRole('textbox', { name: 'Item 1' }).press('Control+Enter');
  await labels.getByRole('button', { name: 'Add item' }).click();
  await labels.getByRole('textbox', { name: 'Item 2' }).fill('second');
  await labels.getByRole('textbox', { name: 'Item 2' }).press('Control+Enter');
  await labels.getByRole('button', { name: 'Move item 2 earlier' }).click();
  await expect(labels.getByRole('textbox', { name: 'Item 1' })).toHaveValue(
    'second',
  );
  await labels.getByRole('textbox', { name: 'Item 1' }).fill('first');
  await labels.getByRole('textbox', { name: 'Item 1' }).press('Control+Enter');
  await expect(labels.getByRole('textbox', { name: 'Item 2' })).toHaveValue(
    'first',
  );
  await labels.getByRole('button', { name: 'Remove item 1' }).click();
  await expect(labels.getByRole('textbox', { name: 'Item 2' })).toHaveCount(0);
  await labels.getByRole('button', { name: /Clear/ }).click();
  await expect(
    labels.getByRole('button', { name: 'Initialize empty list' }),
  ).toBeVisible();
});
