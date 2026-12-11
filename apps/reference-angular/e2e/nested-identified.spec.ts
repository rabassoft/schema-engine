import { expect, test } from '@playwright/test';

const formId = 'reference-identified-sections';
const base = (...parts: unknown[]) =>
  `se-${encodeURIComponent(JSON.stringify(parts))}`;
const childField = (parent: string, field: string, leaf: string) =>
  base(formId, 'child-item', ['sections'], parent, ['fields'], field, [leaf]);
const childItem = (parent: string, field: string) =>
  base(formId, 'child-item', ['sections'], parent, ['fields'], field, []);
const parentItem = (parent: string) =>
  base(formId, 'item', ['sections'], parent, []);
const byId = (id: string) => `[id="${id}"]`;

test('keeps pending child lineage through both reorders, rejects stale edits and rebuilds', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('combobox', { name: 'Scenario' })
    .selectOption('identified-sections');
  const form = page.getByRole('form', { name: 'Selected schema form' });
  const alpha = form.locator(byId(childField('alpha', 'title', 'label')));
  const beta = form.locator(byId(childField('beta', 'title', 'label')));
  await expect(alpha).toHaveValue('Title');
  await expect(beta).toHaveValue('Title');

  await page.getByTestId('decision-pending').click();
  await beta.fill('Confirmed by lineage');
  await expect(page.getByTestId('reference-state')).toContainText('1 pending');
  await page.getByTestId('decision-confirm').click();
  await form.locator(byId(`${childItem('beta', 'title')}--move-later`)).click();
  await form.locator(byId(`${parentItem('beta')}--move-earlier`)).click();
  await page
    .getByRole('button', {
      name: /Confirm pending operation .*set-child-item-value/u,
    })
    .click();
  await expect(beta).toHaveValue('Confirmed by lineage');
  await expect(alpha).toHaveValue('Title');
  await expect(
    form.locator(byId(childField('beta', 'note', 'help'))),
  ).toHaveValue('Note help');

  await page.getByTestId('decision-pending').click();
  await beta.fill('Stale edit');
  await page.getByTestId('decision-confirm').click();
  await beta.fill('Newer value');
  await page
    .getByRole('button', {
      name: /Confirm pending operation .*set-child-item-value/u,
    })
    .click();
  await expect(beta).toHaveValue('Newer value');
  const betaHelp = form.locator(byId(childField('beta', 'title', 'help')));
  const alphaHelp = form.locator(byId(childField('alpha', 'title', 'help')));
  const alphaHelpBefore = await alphaHelp.inputValue();
  await betaHelp.fill('Updated beta help');
  await expect(alphaHelp).toHaveValue(alphaHelpBefore);
  await page.getByRole('tab', { name: 'Runtime', exact: true }).click();
  const history = page.getByTestId('inspector-history');
  if (
    !(await history.evaluate((element) => (element as HTMLDetailsElement).open))
  )
    await history.locator('summary').click();
  await expect(history).toContainText('STALE_OPERATION');

  await page.getByRole('button', { name: 'Insert example section' }).click();
  await expect(
    form.locator(byId(`${parentItem('section-1')}--legend`)),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Insert example field in Beta (beta)' })
    .click();
  await expect(
    form.locator(byId(childField('beta', 'field-1', 'label'))),
  ).toHaveValue('Field 1');
  await page.getByRole('tab', { name: 'State', exact: true }).click();
  const valueInspector = page.getByTestId('inspector-value');
  if (
    !(await valueInspector.evaluate(
      (element) => (element as HTMLDetailsElement).open,
    ))
  )
    await valueInspector.locator('summary').click();
  await expect(valueInspector).toContainText('"section-1"');
  await expect(valueInspector).toContainText('"field-1"');
  await form.locator(byId(`${childItem('beta', 'field-1')}--remove`)).click();
  await expect(
    form.locator(byId(childField('beta', 'field-1', 'label'))),
  ).toHaveCount(0);
  await form.locator(byId(`${parentItem('section-1')}--remove`)).click();
  await expect(
    form.locator(byId(`${parentItem('section-1')}--legend`)),
  ).toHaveCount(0);
  await expect(valueInspector).not.toContainText('"section-1"');
  await expect(valueInspector).not.toContainText('"field-1"');
  await expect(valueInspector).toContainText('"Newer value"');
  await page.getByRole('button', { name: 'Rebuild identified editor' }).click();
  await expect(
    form.locator(byId(childField('beta', 'title', 'label'))),
  ).toHaveValue('Newer value');
  await expect(
    form.locator(byId(childField('alpha', 'title', 'label'))),
  ).toHaveValue('Title');
  await expect(betaHelp).toHaveValue('Updated beta help');
  await expect(alphaHelp).toHaveValue(alphaHelpBefore);
});

test('retains focus when a child move reaches the boundary', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('combobox', { name: 'Scenario' })
    .selectOption('identified-sections');
  const button = page.locator(
    byId(`${childItem('beta', 'title')}--move-later`),
  );
  await button.click();
  await expect(
    page.locator(byId(`${childItem('beta', 'title')}--legend`)),
  ).toBeFocused();
});

test('adds sections repeatedly and fields to every selected section', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('combobox', { name: 'Scenario' })
    .selectOption('identified-sections');
  const form = page.getByRole('form', { name: 'Selected schema form' });
  await page.getByRole('button', { name: 'Insert example section' }).click();
  await page.getByRole('button', { name: 'Insert example section' }).click();
  await expect(
    form.locator(byId(`${parentItem('section-1')}--legend`)),
  ).toBeVisible();
  await expect(
    form.locator(byId(`${parentItem('section-2')}--legend`)),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Insert example field in Alpha (alpha)' })
    .click();
  await page
    .getByRole('button', { name: 'Insert example field in Alpha (alpha)' })
    .click();
  await page
    .getByRole('button', { name: 'Insert example field in Beta (beta)' })
    .click();
  await page
    .getByRole('button', {
      name: 'Insert example field in Section 1 (section-1)',
    })
    .click();
  await expect(
    form.locator(byId(childField('alpha', 'field-1', 'label'))),
  ).toHaveValue('Field 1');
  await expect(
    form.locator(byId(childField('alpha', 'field-2', 'label'))),
  ).toHaveValue('Field 2');
  await expect(
    form.locator(byId(childField('beta', 'field-3', 'label'))),
  ).toHaveValue('Field 3');
  await expect(
    form.locator(byId(childField('section-1', 'field-4', 'label'))),
  ).toHaveValue('Field 4');
  await expect(
    form.locator(byId(childField('beta', 'field-1', 'label'))),
  ).toHaveCount(0);
  await form.locator(byId(`${childItem('alpha', 'field-1')}--remove`)).click();
  await page
    .getByRole('button', { name: 'Insert example field in Alpha (alpha)' })
    .click();
  await expect(
    form.locator(byId(childField('alpha', 'field-5', 'label'))),
  ).toHaveValue('Field 5');
  await expect(
    form.locator(byId(childField('alpha', 'field-1', 'label'))),
  ).toHaveCount(0);
});
