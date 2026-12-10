import { expect, test } from '@playwright/test';
import type { Document } from '../src/app/field-key-host.js';

test('confirms a projected field label into source and rebuilds the preview', async ({
  page,
}) => {
  await page.goto('/#nested-inspector');
  await page
    .getByRole('button', { name: 'Projected label', exact: true })
    .click();
  const preview = page.getByRole('region', { name: 'Projected preview' });
  const source = page.getByTestId('projected-source');
  const original = JSON.parse(await source.innerText()) as Document;
  await expect(preview.getByLabel('Access', { exact: true })).toHaveCount(1);
  await expect(
    preview.getByLabel('Access confirmation', { exact: true }),
  ).toBeVisible();
  await preview.getByRole('button', { name: 'Edit Alpha / Access' }).click();
  const label = page
    .getByRole('form', { name: 'Projected field inspector' })
    .getByRole('textbox', { name: 'label', exact: true });
  await label.fill('Discarded label');
  await expect(preview.getByLabel('Access', { exact: true })).toHaveCount(1);
  expect(JSON.parse(await source.innerText())).toEqual(original);
  await page.getByRole('button', { name: 'Rebuild projected view' }).click();
  await expect(preview.getByLabel('Access', { exact: true })).toHaveCount(1);
  expect(JSON.parse(await source.innerText())).toEqual(original);
  await page.getByRole('button', { name: 'Cancel projected edit' }).click();
  await expect(label).toHaveValue('Access');
  expect(JSON.parse(await source.innerText())).toEqual(original);
  const originalNode = await preview
    .getByLabel('Access', { exact: true })
    .first()
    .elementHandle();
  await label.fill('New access label');
  await page.getByRole('button', { name: 'Confirm projected edit' }).click();
  await expect(
    preview.getByLabel('New access label', { exact: true }),
  ).toBeVisible();
  await expect(
    preview.getByLabel('Access confirmation', { exact: true }),
  ).toBeVisible();
  expect(await originalNode!.evaluate((node) => node.isConnected)).toBe(false);
  await expect(preview.getByText('Access', { exact: true })).toBeVisible();
  await expect(
    preview.getByText('Prepared hint for access', { exact: true }),
  ).toHaveCount(2);
  const updated = JSON.parse(await source.innerText()) as Document;
  expect(updated.groups[0]!.fields[0]).toEqual({
    ...original.groups[0]!.fields[0],
    label: 'New access label',
  });
  expect(updated.groups[1]).toEqual(original.groups[1]);
  expect(JSON.stringify(updated)).not.toContain('Prepared hint');
  await page.getByRole('button', { name: 'Rebuild projected view' }).click();
  await expect(
    preview.getByLabel('New access label', { exact: true }),
  ).toBeVisible();
  expect(JSON.parse(await source.innerText())).toEqual(updated);
  await label.fill('Unconfirmed session');
  await page
    .getByRole('button', { name: 'Nested groups', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Projected label', exact: true })
    .click();
  await expect(page.getByTestId('projected-source')).not.toContainText(
    'Unconfirmed session',
  );
  await expect(page.getByTestId('projected-source')).toContainText(
    'New access label',
  );
  await expect(
    page
      .getByRole('region', { name: 'Projected preview' })
      .getByLabel('New access label'),
  ).toBeVisible();
  await expect(
    page.getByRole('form', { name: 'Projected field inspector' }),
  ).toHaveCount(0);
});
