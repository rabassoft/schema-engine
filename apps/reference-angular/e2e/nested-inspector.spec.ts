import { expect, test } from '@playwright/test';

test('confirms a generated entry edit on its original group after keyboard reselection', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Nested inspector trial' }).click();
  const trial = page.getByRole('region', { name: 'Nested inspector trial' });
  const groups = trial.getByRole('form', { name: 'Groups inspector' });
  const entries = trial.getByRole('form', { name: 'Entries inspector' });
  const caption = entries
    .getByRole('textbox', { name: 'caption', exact: true })
    .first();
  const selectGroup = (name: string) =>
    trial.getByRole('button', { name, exact: true });
  const confirm = trial.getByRole('button', { name: 'Confirm pending' });
  const doc = trial.getByTestId('trial-document');
  const validationPaths = async () => {
    const issues = JSON.parse(
      (await trial.getByTestId('validation-paths').textContent()) ?? '[]',
    ) as { path: (string | number)[] }[];
    return issues.map((issue) => issue.path);
  };

  await expect(groups).toBeVisible();
  await caption.pressSequentially('Edited in A');
  await expect(confirm).toBeVisible();
  await expect(doc).not.toContainText('Edited in A');
  await selectGroup('Group B').focus();
  await page.keyboard.press('Enter');
  await expect(selectGroup('Group B')).toHaveAttribute('aria-pressed', 'true');
  await expect(caption).toHaveValue('');
  const pending = trial.getByTestId('pending-proposal');
  await expect(pending).toContainText('Edited in A');
  await expect(pending).toContainText('shared');
  await selectGroup('Group A').click();
  await expect(caption).toHaveValue('Edited in A');
  await selectGroup('Group B').click();
  await confirm.click();
  await expect(doc).toContainText('Edited in A');
  await expect(caption).toHaveValue('');

  await selectGroup('Group A').click();
  await expect(caption).toHaveValue('Edited in A');
  const preview = trial.getByRole('region', { name: 'Group preview' });
  await expect(preview).toContainText('Edited in A');
  await caption.fill('Discard this');
  await trial.getByRole('button', { name: 'Cancel pending' }).click();
  await expect(caption).toHaveValue('Edited in A');
  await expect(preview).toContainText('Edited in A');
  await groups.getByRole('button', { name: 'Move item 1 later' }).click();
  await confirm.click();
  await expect(
    groups.getByRole('textbox', { name: 'name', exact: true }).first(),
  ).toHaveValue('Group B');

  await caption.fill('');
  await confirm.click();
  await expect(caption).toHaveAttribute('aria-invalid', 'true');
  await expect
    .poll(validationPaths)
    .toContainEqual(['groups', 1, 'entries', 0, 'caption']);

  await entries.getByRole('button', { name: 'Move item 1 later' }).click();
  await confirm.click();
  await expect(
    entries.getByRole('textbox', { name: 'caption', exact: true }).nth(1),
  ).toHaveAttribute('aria-invalid', 'true');
  await expect
    .poll(validationPaths)
    .toContainEqual(['groups', 1, 'entries', 1, 'caption']);
});

test('keeps the original name when typing is undone before confirmation', async ({
  page,
}) => {
  await page.goto('/#nested-inspector');
  const entries = page.getByRole('form', { name: 'Entries inspector' });
  const name = entries
    .getByRole('textbox', { name: 'name', exact: true })
    .first();
  const confirm = page.getByRole('button', { name: 'Confirm pending' });
  await name.focus();
  await name.press('End');
  await name.pressSequentially('X');
  await expect(name).toHaveValue('SameX');
  await expect(confirm).toBeVisible();
  await name.press('Backspace');
  await expect(name).toHaveValue('Same');
  if (await confirm.isVisible()) await confirm.click();
  await expect(page.getByTestId('trial-document')).not.toContainText('SameX');
  await expect(name).toHaveValue('Same');
  await expect(page.getByRole('status')).toContainText('Matches baseline');
});

test('keeps keyboard focus on a group moved ahead of its sibling', async ({
  page,
}) => {
  await page.goto('/#nested-inspector');
  const groups = page.getByRole('form', { name: 'Groups inspector' });
  const chooseB = page.getByRole('button', { name: 'Group B', exact: true });
  await groups.getByRole('button', { name: 'Move item 2 earlier' }).click();
  await chooseB.focus();
  // Deliver the host's decision while the keyboard user is in the selector.
  await page
    .getByRole('button', { name: 'Confirm pending' })
    .dispatchEvent('click');
  await expect(
    groups.getByRole('textbox', { name: 'name', exact: true }).first(),
  ).toHaveValue('Group B');
  await expect(chooseB).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(chooseB).toHaveAttribute('aria-pressed', 'true');
});
