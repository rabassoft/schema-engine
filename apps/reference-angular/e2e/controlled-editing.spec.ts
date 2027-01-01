import { expect, test, type Page } from '@playwright/test';

const age = (page: Page) =>
  page.getByRole('textbox', { name: 'Age', exact: true });
const mode = (page: Page, decision: string) =>
  page.getByTestId('decision-' + decision).click();
const reject = (page: Page) =>
  page.getByRole('button', { name: /Reject pending operation/ }).click();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('combobox', { name: 'Scenario' })
    .selectOption('controlled-primitives');
  await expect(age(page)).toHaveValue('37');
});

for (const choice of ['confirm', 'reject', 'pending']) {
  test('accepts 41 without reset after ' + choice, async ({ page }) => {
    const field = age(page);
    if (choice !== 'confirm') {
      await mode(page, choice);
      await field.fill('40');
      await field.press('Tab');
      if (choice === 'pending') await reject(page);
      await expect(field).toHaveValue('37');
      await mode(page, 'confirm');
    }
    await field.fill('41');
    await field.press('Tab');
    await expect(
      page.getByTestId('inspector-value').locator('pre'),
    ).toContainText('"age": 41', { timeout: 2500 });
    await expect(field).toHaveValue('41');
    await expect(page.getByTestId('reference-state')).toContainText(
      '0 pending',
    );
  });
}

test('settles a queued successor and closes only after a local save', async ({
  page,
}) => {
  const save = page.getByRole('button', { name: 'Commit baseline' });
  const close = page.getByRole('button', { name: 'Close editor', exact: true });
  const status = page.getByTestId('editing-status');
  const field = age(page);
  await mode(page, 'pending');
  await field.fill('40');
  await field.fill('41');
  await expect(status).toContainText('Pending decisions: 1');
  await expect(status).toContainText('Waiting for age');
  await expect(save).toBeDisabled();
  await expect(close).toBeDisabled();
  await reject(page);
  await expect(status).toContainText('Pending decisions: 1');
  await expect(status).toContainText('Waiting for age');
  await expect(save).toBeDisabled();
  await page
    .getByRole('button', { name: /Confirm pending operation 2/ })
    .click();
  await expect(field).toHaveValue('41');
  await expect(status).toContainText('Commit baseline before closing.');
  await expect(close).toBeDisabled();
  await save.click();
  await close.click();
  await expect(field).toHaveCount(0);
  await expect(save).toBeDisabled();
  await page.getByRole('button', { name: 'Reopen editor' }).click();
  await expect(field).toHaveValue('41');
  await expect(status).toContainText('Ready to close.');
  await expect(page.getByTestId('reference-state')).toContainText(
    'Matches baseline',
  );
});

test('refusing one field preserves another input error until explicit reset', async ({
  page,
}) => {
  const score = page.getByRole('textbox', { name: 'Score', exact: true });
  const save = page.getByRole('button', { name: 'Commit baseline' });
  const status = page.getByTestId('editing-status');
  await mode(page, 'pending');
  await age(page).fill('40');
  await score.fill('abc');
  await reject(page);
  await expect(score).toHaveValue('abc');
  await expect(status).toContainText('Check score');
  await expect(status).toContainText('Numeric fields awaiting confirmation: 0');
  await expect(save).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Close editor', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Reset scenario' }).click();
  await expect(score).toHaveValue('9.5');
  await expect(save).toBeEnabled();
  await expect(status).toContainText('Input errors: 0');
});

test('disables scenario controls while closed and enables them again on reopen', async ({
  page,
}) => {
  await page
    .getByRole('combobox', { name: 'Scenario' })
    .selectOption('stable-team');
  const insert = page.getByRole('button', { name: 'Insert member at end' });
  await page.getByRole('button', { name: 'Close editor', exact: true }).click();
  await expect(insert).toBeDisabled();
  await page.getByRole('button', { name: 'Reopen editor' }).click();
  await insert.click();
  await expect(
    page.getByTestId('inspector-value').locator('pre'),
  ).toContainText('new-member');
});

for (const [label, proposed, path] of [
  ['Age', '40', 'age'],
  ['Name', 'Refused', 'name'],
] as const) {
  test(
    'guards an active refused draft until reconciliation in ' + label,
    async ({ page }) => {
      const field = page.getByRole('textbox', { name: label, exact: true });
      const save = page.getByRole('button', { name: 'Commit baseline' });
      const close = page.getByRole('button', {
        name: 'Close editor',
        exact: true,
      });
      const status = page.getByTestId('editing-status');
      const accepted = await field.inputValue();
      await mode(page, 'reject');
      await field.fill(proposed);
      await expect(status).toContainText('Edit refused');
      await expect(status).toContainText(path);
      await expect(save).toBeDisabled();
      await expect(close).toBeDisabled();
      await field.press('Enter');
      await field.evaluate((el) =>
        (el as HTMLInputElement).form!.requestSubmit(),
      );
      await expect(field).toBeFocused();
      await expect(field).toHaveValue(proposed);
      await expect(status).not.toContainText('Ready to close');
      await field.press('Tab');
      await expect(field).toHaveValue(accepted);
      await expect(status).toContainText('Ready to close');
      await expect(save).toBeEnabled();
      await expect(close).toBeEnabled();
    },
  );
}
