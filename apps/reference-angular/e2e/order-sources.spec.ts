import { expect, test, type Page } from '@playwright/test';

function controls(page: Page) {
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  const source = (name: string) =>
    page
      .locator('.property')
      .filter({ has: page.locator('label', { hasText: name }) })
      .locator('.source');
  const input = (name: string) => page.getByLabel(name, { exact: true });
  return {
    button,
    source,
    width: input('Width (px)'),
    heading: input('Heading'),
    dec: input('Decimals'),
    currency: input('Currency'),
    save: button('Save snapshot'),
    summary: page.locator('.change-summary'),
    parents: button('Alternate defaults'),
    labels: page.locator('.property:visible label'),
  };
}
test('equal-value customization changes the role, survives saving and pins only its leaf', async ({
  page,
}) => {
  await page.goto('/?orders');
  const {
    button,
    source,
    width,
    dec,
    currency,
    save,
    summary,
    parents,
    labels,
  } = controls(page);
  const origin = source('Width');
  await expect(origin).toContainText('Group');
  await expect(source('Decimals')).toContainText('Base');
  await expect(source('Text color')).toContainText('Role');
  await origin.press('Enter');
  const panel = page.locator('.source-details');
  await expect(panel).toContainText('140');
  await expect(panel).toContainText('158');
  await button('Customize for this role').press('Enter');
  await expect(origin).toContainText('Role');
  await expect(width).toHaveValue('158');
  await expect(summary).toContainText('1 field changed');
  await expect(page.locator('[data-column=amount] .change-dot')).toHaveCount(1);
  await button('Modified').click();
  await expect(labels).toHaveText(['Width (px)']);
  await button('Undo').click();
  await expect(labels).toHaveCount(0);
  await expect(save).toBeDisabled();
  await button('Redo').click();
  await save.click();
  await parents.click();
  await button('Reply #1').click();
  await expect(labels).toHaveCount(0);
  await button('Own').click();
  await expect(labels).toHaveText(['Width (px)', 'Text color']);
  await button('All').click();
  await expect(width).toHaveValue('158');
  await expect(currency).toHaveValue('GBP');
  await expect(dec).toHaveValue('3');
  await expect(save).toBeDisabled();
  await button('Undo').click();
  await expect(width).toHaveValue('190');
  await expect(origin).toContainText('Group');
  await button('Reset to saved').click();
  await expect(width).toHaveValue('158');
  await expect(origin).toContainText('Role');
  await expect(currency).toHaveValue('GBP');
});

test('restore switches equal-value ownership both ways and acknowledgements never restore old parents', async ({
  page,
}) => {
  await page.goto('/?orders&changes=off');
  const { button, source, width, parents, save, summary } = controls(page);
  const origin = source('Width'),
    restore = button('Restore Width (px)');
  await origin.click();
  await button('Customize for this role').click();
  await expect(origin).toBeFocused();
  await expect(summary).toContainText('Modified');
  await restore.press('Enter');
  await expect(width).toBeFocused();
  await expect(origin).toContainText('Group');
  await expect(save).toBeDisabled();
  await button('Undo').click();
  await save.click();
  await button('Reply #1').click();
  await button('Redo').click();
  await expect(origin).toContainText('Group');
  await expect(width).toHaveValue('158');
  await restore.click();
  await expect(origin).toContainText('Role');
  await expect(save).toBeDisabled();
  await width.fill('208');
  await save.click();
  await width.fill('222');
  await page.getByRole('button', { name: 'Move up' }).click();
  await save.click();
  await parents.click();
  await button('Reply #3').click();
  await button('Reply #2').click();
  await expect(save).toBeDisabled();
  await width.fill('300');
  await save.click();
  await button('Reset to saved').click();
  await expect(width).toHaveValue('222');
  await expect(controls(page).dec).toHaveValue('3');
  await expect(page.locator('[data-column]').nth(2)).toHaveAttribute(
    'data-column',
    'amount',
  );
  await expect(button('Reply #4')).toHaveCount(0);
});

test('hidden and missing required values never inherit, and restore follows the new parent', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { button, width, source, parents, dec, currency, save } =
    controls(page);
  const kind = page.getByLabel('Display as', { exact: true });
  await dec.fill('1.5');
  await kind.selectOption('Text');
  await parents.click();
  await expect(save).toBeDisabled();
  await button('Own').click();
  await button('Go to Display as').click();
  await expect(kind).toBeFocused();
  await kind.selectOption('Number');
  await expect(dec).toHaveValue('1.5');
  await button('All').click();
  await button('Restore Decimals').click();
  await expect(dec).toHaveValue('3');
  await expect(source('Decimals')).toContainText('Base');
  await expect(currency).toHaveValue('GBP');
  await width.fill('');
  await expect(width).toHaveValue('');
  await expect(save).toBeDisabled();
  await source('Width').click();
  await expect(page.locator('.source-details')).toContainText('Missing');
  await parents.click();
  await expect(width).toHaveValue('');
  await button('Restore Width (px)').click();
  await expect(width).toHaveValue('158');
  await expect(save).toBeDisabled();
});

test('source inspection and stale or malformed actions cannot transfer edits', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/?orders');
  const { button, source, width, parents, save } = controls(page);
  const customize = button('Customize for this role');
  await source('Width').click();
  await width.fill('abc');
  await expect(parents).toBeDisabled();
  await expect(customize).toBeDisabled();
  for (const theme of ['light', 'dark']) {
    await page.getByLabel('Theme').selectOption(theme);
    expect(
      await page
        .locator('.properties')
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    ).toBe(true);
  }
  await expect(width).toHaveValue('abc');
  await button('Reset to saved').click();
  await customize.evaluate((b) => {
    document
      .querySelector<HTMLButtonElement>('[data-column=customer]')!
      .click();
    (b as HTMLButtonElement).click();
  });
  await expect(width).toHaveValue('170');
  await expect(source('Width')).toContainText('Base');
  await expect(save).toBeDisabled();
  await expect(page.locator('.source-details')).toHaveCount(0);
  await page.locator('[data-column=amount]').click();
  await expect(source('Width')).toContainText('Group');
});

test('typing back to an equal-value customization keeps its ownership and adds no step', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { source, width, button, summary } = controls(page);
  await source('Width').click();
  await button('Customize for this role').click();
  await width.fill('200');
  await width.fill('158');
  await expect(summary).toContainText('1 field changed');
  await button('Undo').click();
  await expect(source('Width')).toContainText('Group');
  await expect(button('Undo')).toBeDisabled();
});
test('typing after undo of a saved pin returns to the inherited source', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { source, width, button, parents, save } = controls(page);
  await source('Width').click();
  await button('Customize for this role').click();
  await save.click();
  await button('Reply #1').click();
  await button('Undo').click();
  await width.fill('200');
  await width.fill('158');
  await expect(source('Width')).toContainText('Group');
  await expect(button('Undo')).toBeDisabled();
  await parents.click();
  await expect(width).toHaveValue('190');
});

test('same-value restore discards only the local malformed draft', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { source, width, button, dec, save } = controls(page);
  await source('Width').click();
  await button('Customize for this role').click();
  await dec.fill('bad');
  await width.fill('abc');
  await button('Restore Width (px)').click();
  await expect(source('Width')).toContainText('Group');
  await expect(width).toHaveValue('158');
  await expect(dec).toHaveValue('bad');
  await expect(save).toBeDisabled();
  await dec.fill('2');
  await expect(button('Alternate defaults')).toBeEnabled();
});

test('reply then restore and another edit in the same turn use the new baseline', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { heading, save, button, summary } = controls(page);
  await heading.fill('Due');
  await save.click();
  await heading.fill('Total');
  await button('Reply #1').evaluate((b) => {
    const restore = document.querySelector<HTMLButtonElement>(
      '[aria-label="Restore Heading"]',
    )!;
    const tone = document.querySelector<HTMLSelectElement>(
      'order-swatch select',
    )!;
    (b as HTMLButtonElement).click();
    restore.click();
    tone.value = 'Teal';
    tone.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(heading).toHaveValue('Due');
  await expect(page.getByLabel('Text color', { exact: true })).toHaveValue(
    'Teal',
  );
  await expect(summary).toContainText('1 field changed');
});

test('inspection distinguishes literal text and signed zero', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { source, heading, dec } = controls(page);
  await heading.fill('Inherited');
  await source('Heading').click();
  await expect(page.locator('.source-details')).toContainText('"Inherited"');
  await source('Heading').click();
  await dec.fill('-0');
  await source('Decimals').click();
  await expect(page.locator('.source-details')).toContainText('-0');
});

test('captured source actions cannot edit properties hidden by a condition', async ({
  page,
}) => {
  await page.goto('/?orders');
  const { source, dec, save, summary, button } = controls(page);
  await dec.fill('1.5');
  await source('Currency').click();
  await button('Customize for this role').evaluate((customize) => {
    const restore = document.querySelector<HTMLButtonElement>(
      '[aria-label="Restore Decimals"]',
    )!;
    const kind =
      document.querySelector<HTMLSelectElement>('.properties select')!;
    kind.value = 'Text';
    kind.dispatchEvent(new Event('change', { bubbles: true }));
    restore.click();
    (customize as HTMLButtonElement).click();
  });
  await expect(dec).toBeHidden();
  await expect(save).toBeDisabled();
  await expect(summary).toContainText('2 fields changed');
  await button('Undo').click();
  await expect(dec).toHaveValue('1.5');
  await expect(source('Currency')).toContainText('Group');
});
