import { expect, test, type Page } from '@playwright/test';

const selector = (page: Page) =>
  page.getByRole('combobox', { name: 'Scenario' });
const age = (page: Page) =>
  page.getByRole('textbox', { name: 'Age', exact: true });
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const dialog = (page: Page) => page.getByRole('alertdialog');
async function changeSchema(page: Page) {
  await page.getByRole('tab', { name: 'Schema', exact: true }).click();
  const editor = page.getByRole('textbox', { name: 'JSON Schema editor' });
  await editor.press('ControlOrMeta+a');
  await page.keyboard.insertText(
    JSON.stringify({
      type: 'object',
      properties: {
        name: { type: 'string', title: 'Name' },
        age: { type: 'integer', title: 'New age' },
        active: { type: 'boolean', title: 'Active' },
      },
    }),
  );
  await expect(button(page, 'Apply')).toBeEnabled();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(age(page)).toHaveValue('37');
});

test('Apply protects a parse-only draft and cancellation keeps the live editor', async ({
  page,
}) => {
  await age(page).fill('abc');
  await changeSchema(page);
  await button(page, 'Apply').click();
  await expect(dialog(page)).toBeVisible({ timeout: 2000 });
  await expect(dialog(page)).toContainText('age');
  await expect(dialog(page)).not.toContainText('abc');
  await expect(button(page, 'Confirm configuration')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(button(page, 'Apply')).toBeFocused();
  await expect(age(page)).toHaveValue('abc');
  await expect(page.getByTestId('editing-status')).toContainText('Check age');
  await button(page, 'Apply').click();
  await button(page, 'Confirm configuration').click();
  await expect(page.getByRole('textbox', { name: 'New age' })).toHaveValue(
    '37',
  );
  await expect(page.getByTestId('editing-status')).toContainText(
    'Input errors: 0',
  );
});

test('changing scenario preserves the selection and both drafts until explicitly confirmed', async ({
  page,
}) => {
  await age(page).fill('abc');
  await changeSchema(page);
  await selector(page).selectOption('stable-team');
  await expect(dialog(page)).toBeVisible({ timeout: 2000 });
  await expect(dialog(page)).toContainText('Stable team collection');
  await expect(dialog(page)).toContainText('age');
  await expect(dialog(page)).toContainText('JSON Schema');
  await expect(selector(page)).toHaveValue('controlled-primitives');
  await expect(button(page, 'Keep current scenario')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(selector(page)).toBeFocused();
  await expect(age(page)).toHaveValue('abc');
  await expect(button(page, 'Apply')).toBeEnabled();
  await selector(page).selectOption('stable-team');
  await button(page, 'Switch scenario').click();
  await expect(selector(page)).toBeFocused();
  await expect(selector(page)).toHaveValue('stable-team');
  await expect(
    page.getByRole('group', { name: 'Team collection controls' }),
  ).toBeVisible();
  await expect(button(page, 'Apply')).toBeDisabled();
});

test('a configuration draft alone prompts on switch and survives reset but applies immediately', async ({
  page,
}) => {
  await page.getByRole('tab', { name: 'UI Schema', exact: true }).click();
  const ui = page.getByRole('textbox', { name: 'UI Schema editor' });
  await ui.press('ControlOrMeta+a');
  await page.keyboard.insertText('{"fields":{"age":{"label":"Years"}}}');
  await expect(button(page, 'Apply')).toBeEnabled();
  await selector(page).selectOption('nested-profile');
  await expect(dialog(page)).toContainText('UI Schema');
  await button(page, 'Reset scenario').click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(ui).toContainText('Years');
  await button(page, 'Apply').click();
  await expect(
    page.getByRole('textbox', { name: 'Years', exact: true }),
  ).toHaveValue('37');
  await selector(page).selectOption('stable-team');
  await expect(dialog(page)).toContainText('custom configuration');
  await button(page, 'Keep current scenario').press('Escape');
  await expect(selector(page)).toBeFocused();
  await expect(
    page.getByRole('textbox', { name: 'Years', exact: true }),
  ).toBeVisible();
});

test('pending number survives cancellation, even when Schemas is collapsed', async ({
  page,
}) => {
  await page.getByTestId('decision-pending').click();
  await age(page).fill('40');
  await age(page).fill('41');
  await page.getByRole('heading', { name: 'Schemas', exact: true }).click();
  await selector(page).selectOption('stable-team');
  await expect(button(page, 'Keep current scenario')).toBeFocused();
  await expect(dialog(page)).toContainText(
    'numeric edits awaiting confirmation in age',
  );
  await expect(dialog(page)).toContainText('pending operation decisions');
  await page.keyboard.press('Escape');
  await expect(selector(page)).toBeFocused();
  await page
    .getByRole('button', { name: /Reject pending operation 1/ })
    .click();
  await page
    .getByRole('button', { name: /Confirm pending operation 2/ })
    .click();
  await expect(age(page)).toHaveValue('41');
  await expect(
    page.getByTestId('inspector-value').locator('pre'),
  ).toContainText('"age": 41');
});

test('a later edit cancels the previous request and Restore explains the remaining losses', async ({
  page,
}) => {
  await age(page).fill('first');
  await changeSchema(page);
  await selector(page).selectOption('stable-team');
  await expect(dialog(page)).toBeVisible();
  await age(page).fill('another');
  await expect(dialog(page)).toHaveCount(0);
  await button(page, 'Restore original').click();
  await expect(dialog(page)).toContainText('unparsed input in age');
  await expect(dialog(page)).toContainText('JSON Schema');
  await button(page, 'Keep current configuration').click();
  await expect(button(page, 'Restore original')).toBeFocused();
  await expect(age(page)).toHaveValue('another');
  await button(page, 'Restore original').click();
  await button(page, 'Confirm configuration').click();
  await expect(age(page)).toHaveValue('37');
  await expect(page.locator('.configuration-status')).toBeFocused();
  await expect(button(page, 'Apply')).toBeDisabled();
});
