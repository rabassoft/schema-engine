import { expect, test } from '@playwright/test';

test('edits child values and retains focus through both collection moves', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('combobox', { name: 'Scenario' })
    .selectOption('identified-sections');
  const form = page.getByRole('form', { name: 'Schema Engine form preview' });
  const beta = form.locator('fieldset[data-item-id="beta"]');
  const alpha = form.locator('fieldset[data-item-id="alpha"]');
  const betaTitle = beta.locator('fieldset[data-item-id="title"]');
  const alphaTitle = alpha.locator('fieldset[data-item-id="title"]');
  const betaHelp = betaTitle.getByLabel('Help');
  const alphaHelp = alphaTitle.getByLabel('Help');
  const alphaBefore = await alphaHelp.inputValue();
  await betaHelp.fill('Updated beta help');
  await expect(alphaHelp).toHaveValue(alphaBefore);
  const moveChild = betaTitle.locator('button[id$="--move-later"]');
  await moveChild.click();
  await expect(moveChild).toBeFocused();
  const moveParent = beta
    .locator(':scope > .field-actions')
    .getByRole('button', { name: 'Move earlier' });
  await moveParent.click();
  await expect(beta.locator(':scope > legend')).toBeFocused();
  await expect(betaHelp).toHaveValue('Updated beta help');
  await expect(alphaHelp).toHaveValue(alphaBefore);
});
