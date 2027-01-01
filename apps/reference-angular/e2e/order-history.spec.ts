import { expect, test, type Page } from '@playwright/test';

function controls(page: Page) {
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  return {
    undo: button('Undo'),
    redo: button('Redo'),
    reset: button('Reset to saved'),
    save: button('Save snapshot'),
    title: page.getByLabel('Heading', { exact: true }),
    decimals: page.getByLabel('Decimals', { exact: true }),
    button,
  };
}

test.beforeEach(async ({ page }) => {
  await page.goto('/?orders');
  await expect(controls(page).title).toHaveValue('Amount');
});

test('one step per typing session, keyboard traversal and a new branch', async ({
  page,
}) => {
  const { undo, redo, title, reset } = controls(page);
  await expect(undo).toBeDisabled();
  await expect(redo).toBeDisabled();
  await title.fill('');
  await title.pressSequentially('Subtotal');
  await expect(page.locator('thead th.selected')).toHaveText('Subtotal');
  await title.press('Tab');
  await title.fill('');
  await title.pressSequentially('Balance');
  await expect(page.locator('thead th.selected')).toHaveText('Balance');
  await undo.press('Enter');
  await expect(title).toHaveValue('Subtotal');
  await undo.press('Space');
  await expect(title).toHaveValue('Amount');
  await expect(undo).toBeDisabled();
  await redo.press('Enter');
  await expect(title).toHaveValue('Subtotal');
  await title.fill('New');
  await expect(redo).toBeDisabled();
  await reset.click();
  await expect(undo).toBeDisabled();
  await expect(redo).toBeDisabled();
});

test('move and field restore are separate actions across selections', async ({
  page,
}) => {
  const { button, undo, redo, title } = controls(page);
  const amount = page.locator('[data-column=amount]');
  const buyer = page.locator('[data-column=customer]');
  const headers = page.locator('thead th');
  await title.fill('Total');
  await button('Restore Heading').click();
  await expect(title).toHaveValue('Amount');
  await button('↑ Move up').click();
  await buyer.click();
  await undo.click();
  await expect(headers.nth(3)).toHaveText('Amount');
  await undo.click();
  await expect(headers.nth(3)).toHaveText('Total');
  await expect(buyer).toHaveAttribute('aria-pressed', 'true');
  await expect(title).toHaveValue('Customer');
  await redo.click();
  await redo.click();
  await expect(headers.nth(2)).toHaveText('Amount');
  await amount.click();
  await expect(title).toHaveValue('Amount');
  await expect(redo).toBeDisabled();
});

test('number typing is grouped, draft errors guard both directions and reset clears a branch', async ({
  page,
}) => {
  const { undo, redo, reset, title } = controls(page);
  const width = page.getByLabel('Width (px)', { exact: true });
  await title.fill('Total');
  await width.fill('');
  await width.pressSequentially('240');
  await expect(page.locator('thead th.selected')).toHaveCSS(
    'min-width',
    '240px',
  );
  await undo.click();
  await expect(width).toHaveValue('158');
  await width.fill('bad');
  await expect(undo).toBeDisabled();
  await expect(redo).toBeDisabled();
  await expect(width).toHaveValue('bad');
  await expect(page.locator('.order-feedback')).toContainText(
    'Correct the number',
  );
  await reset.click();
  await expect(width).toHaveValue('158');
  await expect(title).toHaveValue('Amount');
  await expect(undo).toBeDisabled();
  await expect(redo).toBeDisabled();
});

test('undo and redo recalculate hidden issues, preview and save availability', async ({
  page,
}) => {
  const { decimals, undo, redo, save } = controls(page);
  const type = page.getByLabel('Display as', { exact: true });
  const issue = page.locator('.order-warning');
  const cell = page.locator('[data-cell=amount]').first();
  await decimals.fill('1.5');
  await type.selectOption('Text');
  await expect(issue).toContainText('Decimals');
  await undo.click();
  await expect(decimals).toHaveValue('1.5');
  await expect(issue).toHaveCount(0);
  await expect(save).toBeDisabled();
  await undo.click();
  await expect(decimals).toHaveValue('2');
  await expect(cell).toHaveText('EUR 1240.50');
  await redo.click();
  await redo.click();
  await expect(issue).toContainText('Decimals');
  await expect(cell).toHaveText('1240.5');
  await expect(save).toBeDisabled();
});

test('undo while saving only rewinds the current value, including after acknowledgment', async ({
  page,
}) => {
  const { undo, redo, save, button, title, reset } = controls(page);
  await title.fill('Due');
  await save.click();
  await undo.click();
  await expect(title).toHaveValue('Amount');
  await expect(page.locator('.change-summary')).toContainText('0 fields');
  await button('Reply #1').click();
  await expect(title).toHaveValue('Amount');
  await expect(save).toBeEnabled();
  await redo.click();
  await expect(title).toHaveValue('Due');
  await expect(save).toBeDisabled();
  await expect(undo).toBeEnabled();
  await reset.click();
  await expect(undo).toBeDisabled();
  await expect(title).toHaveValue('Due');
});

test('reversed replies cannot consume history or overwrite the baseline', async ({
  page,
}) => {
  const { undo, redo, save, button, title, reset } = controls(page);
  await title.fill('Due');
  await save.click();
  await title.fill('Total');
  await save.click();
  await undo.click();
  await button('Reply #2').click();
  await button('Reply #1').click();
  await expect(title).toHaveValue('Due');
  await expect(save).toBeEnabled();
  await redo.click();
  await expect(title).toHaveValue('Total');
  await expect(save).toBeDisabled();
  await undo.click();
  await reset.click();
  await expect(title).toHaveValue('Total');
  await expect(redo).toBeDisabled();
});

test('activation without focus transfer keeps a restore separate from typing', async ({
  page,
}) => {
  const { undo, title, button } = controls(page);
  await title.fill('Total');
  // A non-pointer activation can dispatch click without focusing the button.
  await button('Restore Heading').dispatchEvent('click');
  await expect(title).toHaveValue('Amount');
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(title).toHaveValue('Total');
});

test('each toggle or choice stays independent, even when focus does not change', async ({
  page,
}) => {
  const { undo, redo } = controls(page);
  const pin = page.getByLabel('Pin to left', { exact: true });
  await pin.check();
  await pin.uncheck();
  await undo.click();
  await expect(pin).toBeChecked();
  await redo.click();
  await expect(pin).not.toBeChecked();
  const color = page.getByLabel('Text color', { exact: true });
  await color.selectOption('Amber');
  await color.selectOption('Teal');
  await undo.click();
  await expect(color).toHaveValue('Amber');
  await undo.click();
  await expect(color).toHaveValue('Indigo');
});

test('an obsolete pending save cannot block saving the same document again', async ({
  page,
}) => {
  const { undo, save, title, button } = controls(page);
  await title.fill('Due');
  await save.click();
  await title.fill('Total');
  await save.click();
  await button('Reply #2').click();
  await expect(save).toBeDisabled();
  await undo.click();
  await expect(title).toHaveValue('Due');
  await expect(save).toBeEnabled();
  await save.click();
  await button('Reply #1').click();
  await button('Reply #3').click();
  await expect(title).toHaveValue('Due');
  await expect(save).toBeDisabled();
  await expect(page.locator('.change-summary')).toContainText('0 fields');
});

test('two activations on another control do not become a typing session', async ({
  page,
}) => {
  const { undo, title } = controls(page);
  const pin = page.getByLabel('Pin to left', { exact: true });
  await title.focus();
  await pin.evaluate((el) => (el as HTMLInputElement).click());
  await expect(page.locator('thead th').first()).toHaveText('Amount');
  await pin.evaluate((el) => (el as HTMLInputElement).click());
  await expect(page.locator('thead th').nth(3)).toHaveText('Amount');
  await expect(title).toBeFocused();
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(pin).toBeChecked();
});

test('the owner evicts exactly one of 51 separate sessions and announces each undo', async ({
  page,
}) => {
  const { undo, redo, title } = controls(page);
  const preview = page.locator('thead th.selected');
  const status = page.locator('.order-feedback');
  for (let i = 1; i <= 51; i++) {
    await title.fill('Heading ' + i);
    await expect(preview).toHaveText('Heading ' + i);
    await title.blur();
  }
  let message = '';
  for (let i = 50; i > 0; i--) {
    await undo.click();
    await expect(preview).toHaveText('Heading ' + i);
    await expect(status).not.toHaveText(message);
    message = await status.innerText();
  }
  await expect(undo).toBeDisabled();
  await expect(redo).toBeEnabled();
  await expect(title).toHaveValue('Heading 1');
});

test('a stale input on the old column cannot replace a redo branch', async ({
  page,
}) => {
  const { undo, redo, title } = controls(page);
  await title.fill('Total');
  await undo.click();
  await expect(title).toHaveValue('Amount');
  await title.evaluate((input) => {
    const field = input as HTMLInputElement;
    // Switch and issue the old binding's event in the same JavaScript turn.
    document
      .querySelector<HTMLButtonElement>('[data-column=customer]')!
      .click();
    field.value = 'Wrong column';
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(title).toHaveValue('Customer');
  await expect(page.locator('.change-summary')).toContainText('0 fields');
  await expect(undo).toBeDisabled();
  await redo.click();
  await expect(page.locator('[data-column=amount]')).toContainText('Total');
  await expect(title).toHaveValue('Customer');
});

test('moving after undo clears the old status and redo branch', async ({
  page,
}) => {
  const { undo, redo, title, button } = controls(page);
  await title.fill('Total');
  await undo.click();
  const status = page.locator('.order-feedback');
  await expect(status).toContainText('1 to redo');
  await button('↑ Move up').click();
  await expect(status).not.toContainText('1 to redo');
  await expect(redo).toBeDisabled();
  await expect(undo).toBeEnabled();
});

for (const action of ['Undo', 'Redo', 'Reset to saved']) {
  test(
    action +
      ' immediately rebinds the same row before another property changes',
    async ({ page }) => {
      const { undo, title, button } = controls(page);
      await title.fill('Total');
      await expect(page.locator('thead th.selected')).toHaveText('Total');
      if (action === 'Redo') {
        await undo.click();
        await expect(title).toHaveValue('Amount');
      }
      await button(action).evaluate((el) => {
        (el as HTMLButtonElement).click();
        const color = document.querySelector<HTMLSelectElement>(
          'order-swatch select',
        )!;
        color.value = 'Teal';
        color.dispatchEvent(new Event('change', { bubbles: true }));
      });
      await expect(page.locator('[data-cell=amount]').first()).toHaveAttribute(
        'data-tone',
        'Teal',
      );
      const expected = action === 'Redo' ? 'Total' : 'Amount';
      await expect(title).toHaveValue(expected);
      await undo.click();
      await expect(title).toHaveValue(expected);
      await expect(page.getByLabel('Text color', { exact: true })).toHaveValue(
        'Indigo',
      );
    },
  );
}
