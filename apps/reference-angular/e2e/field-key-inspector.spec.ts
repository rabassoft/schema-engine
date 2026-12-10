import { expect, test } from '@playwright/test';

test('shows both owners before confirmation and keeps the last accepted edit when a type conflicts', async ({
  page,
}) => {
  await page.goto('/#nested-inspector');
  await page
    .getByRole('button', { name: 'Flat control names', exact: true })
    .click();
  const form = page.getByRole('form', { name: 'Fields inspector' });
  const type = form
    .getByRole('combobox', { name: 'type', exact: true })
    .first();
  const label = form
    .getByRole('textbox', { name: 'label', exact: true })
    .first();
  const confirm = page.getByRole('button', {
    name: 'Confirm pending',
    exact: true,
  });
  const cancel = page.getByRole('button', {
    name: 'Cancel pending',
    exact: true,
  });
  const conflict = page.getByRole('status', { name: 'Field key validation' });
  const doc = page.getByTestId('flat-document');
  const preview = page.getByTestId('flat-preview');

  await label.fill('Accepted access label');
  await confirm.click();
  await expect(doc).toContainText('Accepted access label');
  const lastDocument = await doc.innerText();
  const access = preview.getByLabel('access', { exact: true });
  const confirmation = preview.getByLabel('access_confirm', { exact: true });
  await expect(confirmation).toBeVisible();
  await access.fill('Keep this preview value');

  await type.selectOption({ label: 'password' });
  await expect(conflict).toContainText('access_confirm');
  const generated = conflict
    .getByRole('listitem')
    .filter({ hasText: 'groups[0].fields[0].key' });
  const explicit = conflict
    .getByRole('listitem')
    .filter({ hasText: 'groups[1].fields[0].key' });
  await expect(generated).toContainText('Alpha');
  await expect(generated).toContainText(/generated/i);
  await expect(explicit).toContainText('Beta');
  await expect(explicit).toContainText(/explicit/i);
  await expect(doc).toHaveText(lastDocument);
  await expect(access).toHaveValue('Keep this preview value');
  await confirm.click();
  await expect(conflict).toContainText('groups[1].fields[0].key');
  await expect(doc).toHaveText(lastDocument);
  await expect(access).toHaveValue('Keep this preview value');

  await cancel.click();
  await expect(conflict).not.toContainText('access_confirm');
  await expect(doc).toHaveText(lastDocument);
  await type.selectOption({ label: 'password' });
  await expect(conflict).toContainText('access_confirm');
  await type.selectOption({ label: 'presentation' });
  await expect(conflict).not.toContainText('access_confirm');
  await expect(doc).toHaveText(lastDocument);
  await confirm.click();
  await expect
    .poll(async () => JSON.parse(await doc.innerText()) as unknown)
    .toMatchObject({
      groups: [
        { key: 'alpha', fields: [{ key: 'access', type: 'presentation' }] },
        { key: 'beta' },
      ],
    });
  await expect(doc).toContainText('Accepted access label');
  await expect(access).toHaveCount(0);
  await expect(confirmation).toBeVisible();
});

test('shows both explicit controls, including the owner outside the selected group', async ({
  page,
}) => {
  await page.goto('/#nested-inspector');
  await page
    .getByRole('button', { name: 'Flat control names', exact: true })
    .click();
  await page.getByRole('button', { name: 'Beta', exact: true }).click();
  const doc = page.getByTestId('flat-document');
  const accepted = await doc.innerText();
  const type = page
    .getByRole('form', { name: 'Fields inspector' })
    .getByRole('combobox', { name: 'type', exact: true })
    .nth(1);
  await type.selectOption({ label: 'text' });
  const conflict = page.getByRole('status', { name: 'Field key validation' });
  await expect(conflict).toContainText('groups[0].fields[0].key');
  await expect(conflict).toContainText('groups[1].fields[1].key');
  await expect(conflict).toContainText('Alpha');
  await expect(conflict).toContainText('Beta');
  await expect(conflict).toContainText(/explicit/i);
  await page.getByRole('button', { name: 'Alpha', exact: true }).click();
  await expect(conflict).toContainText('groups[1].fields[1].key');
  await expect(doc).toHaveText(accepted);
  await page
    .getByRole('button', { name: 'Cancel pending', exact: true })
    .click();
  await expect(conflict).not.toContainText('groups[0].fields[0].key');
  await expect(doc).toHaveText(accepted);
});
