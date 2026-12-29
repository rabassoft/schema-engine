import type * as ReactModule from 'react';
import type * as ReactDomModule from 'react-dom/client';
import type * as CoreModule from '@rabassoft/schema-engine';
import type * as AdapterModule from '@rabassoft/schema-engine-react';
import type { KeyboardEvent } from 'react';
import type {
  ReactFormHandle,
  ReactFieldRendererProps,
} from '@rabassoft/schema-engine-react';
import { expect, test } from '@playwright/test';

test('identified child edits follow both levels and stale confirmations fail', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#react-scenario').selectOption('identified-sections');
  await expect(page.getByTestId('compile-status')).toHaveText(
    'Configuration compiled and runtime ready.',
  );
  const preview = page.getByTestId('form-preview');
  const labels = preview.getByRole('textbox', { name: 'label', exact: true });
  await expect(labels).toHaveCount(4);
  const betaTitle = labels.nth(2);
  const originalId = await betaTitle.getAttribute('id');
  expect(originalId).toBeTruthy();
  const decision = page.locator('.decision-control');
  await decision.getByRole('button', { name: 'Pending', exact: true }).click();
  await betaTitle.fill('Changed title');
  await expect(
    page.getByRole('heading', { name: 'Pending operations' }),
  ).toBeVisible();
  await decision.getByRole('button', { name: 'Confirm', exact: true }).click();
  const childItem = betaTitle.locator(
    'xpath=ancestor::fieldset[@data-schema-item-key][1]',
  );
  const parentItem = betaTitle.locator(
    'xpath=ancestor::fieldset[@data-schema-item-key][2]',
  );
  await betaTitle.focus();
  await childItem
    .locator(':scope > div > button[id$="--move-later"]')
    .evaluate((button: HTMLButtonElement) => button.click());
  await parentItem
    .locator(':scope > div > button')
    .filter({ hasText: 'Move item 2 earlier' })
    .evaluate((button: HTMLButtonElement) => button.click());
  const field = page.locator(`[id=${JSON.stringify(originalId)}]`);
  await expect(field).toBeFocused();
  await page
    .locator('.pending-decisions')
    .getByRole('button', { name: 'Confirm', exact: true })
    .click();
  await expect(field).toHaveValue('Changed title');
  await expect(
    preview.getByRole('textbox', { name: 'label', exact: true }).nth(2),
  ).toHaveValue('Title');
  const ids = await preview
    .locator('[id]')
    .evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  await decision.getByRole('button', { name: 'Pending', exact: true }).click();
  await field.fill('Pending stale');
  await decision.getByRole('button', { name: 'Confirm', exact: true }).click();
  await field.fill('Newer value');
  await page
    .locator('.pending-decisions')
    .getByRole('button', { name: 'Confirm', exact: true })
    .click();
  await expect(field).toHaveValue('Newer value');
  await page
    .getByTestId('evidence-panel')
    .getByRole('tab', { name: 'Operations' })
    .click();
  await expect(page.getByTestId('evidence-panel')).toContainText(
    'STALE_OPERATION',
  );
});

test('moving a child with the real control leaves focus in the moved item', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#react-scenario').selectOption('identified-sections');
  const preview = page.getByTestId('form-preview');
  const field = preview
    .getByRole('textbox', { name: 'label', exact: true })
    .nth(2);
  const item = field.locator(
    'xpath=ancestor::fieldset[@data-schema-item-key][1]',
  );
  const move = item.locator(':scope > div > button[id$="--move-later"]');
  const moveId = await move.getAttribute('id');
  const fieldId = await field.getAttribute('id');
  await move.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator(`[id=${JSON.stringify(moveId)}]`)).toBeDisabled();
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.tagName))
    .not.toBe('BODY');
  await expect
    .poll(() =>
      page
        .locator(`[id=${JSON.stringify(fieldId)}]`)
        .evaluate((element) =>
          element
            .closest('fieldset[data-schema-item-key]')
            ?.contains(document.activeElement),
        ),
    )
    .toBe(true);
});

test('a custom renderer without an id keeps focus through both moves', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(async () => {
    const dynamicImport = (url: string): Promise<Record<string, unknown>> =>
      import(/* @vite-ignore */ url);
    const appSource = await (
      await fetch('/src/reference-application.tsx')
    ).text();
    const mainSource = await (await fetch('/src/main.tsx')).text();
    const reactPath = appSource.match(/from "([^"]*\/react\.js\?[^"]*)"/)?.[1];
    const domPath = mainSource.match(
      /from "([^"]*react-dom_client\.js\?[^"]*)"/,
    )?.[1];
    if (!reactPath || !domPath) throw new Error('Vite React modules not found');
    const reactModule = await dynamicImport(reactPath);
    const React = (reactModule['default'] ?? reactModule) as typeof ReactModule;
    const domModule = await dynamicImport(domPath);
    const ReactDOM = (domModule['default'] ??
      domModule) as typeof ReactDomModule;
    const corePath = appSource.match(
      /from "([^"]*\/packages\/core\/dist\/index\.js)"/,
    )?.[1];
    const adapterPath = appSource.match(
      /from "([^"]*\/packages\/react\/dist\/index\.js)"/,
    )?.[1];
    if (!corePath || !adapterPath)
      throw new Error('Workspace modules not found');
    const core = (await dynamicImport(corePath)) as typeof CoreModule;
    const adapter = (await dynamicImport(adapterPath)) as typeof AdapterModule;
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        sections: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              fields: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    label: { type: 'string' },
                  },
                  required: ['id'],
                },
              },
            },
            required: ['id'],
          },
        },
      },
    };
    const compiled = core.compileFormDefinition({
      schema,
      collectionPolicies: [
        { path: ['sections'], itemIdentityProperty: 'id' },
        {
          kind: 'child',
          parentCollectionPath: ['sections'],
          relativePath: ['fields'],
          itemIdentityProperty: 'id',
        },
      ],
    });
    if (!compiled.success)
      throw new Error(JSON.stringify(compiled.diagnostics));
    const definition = compiled.definition;
    const initial = {
      sections: [
        { id: 'a', fields: [{ id: 'title', label: 'Alpha' }] },
        {
          id: 'b',
          fields: [
            { id: 'title', label: 'Beta' },
            { id: 'other', label: 'Other' },
          ],
        },
      ],
    };
    const collection = {
      kind: 'child-collection' as const,
      parentCollectionPath: ['sections'],
      parentItemId: 'b',
      relativePath: ['fields'],
    };
    let handle: ReactFormHandle<typeof initial>;
    const Renderer = (props: ReactFieldRendererProps) =>
      React.createElement('input', {
        'data-custom':
          props.snapshot.presence.kind === 'value'
            ? String(props.snapshot.presence.value)
            : '',
        defaultValue:
          props.snapshot.presence.kind === 'value'
            ? String(props.snapshot.presence.value)
            : '',
        onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
          if (event.key === 'F6')
            handle.actions.requestMoveChildItem(
              { kind: 'child-item', collection, itemId: 'title' },
              { kind: 'after', itemId: 'other' },
            );
          if (event.key === 'F7')
            handle.actions.requestMoveItem(
              { collectionPath: ['sections'], itemId: 'b' },
              { kind: 'before', itemId: 'a' },
            );
        },
      });
    const registryResult = adapter.createReactRendererRegistry([
      { id: 'custom', component: Renderer, tester: () => 1 },
    ]);
    if (!registryResult.success) throw new Error('registry');
    const registry = registryResult.registry;
    const validator = { validate: () => ({ valid: true, issues: [] }) };
    function App() {
      const [value, setValue] = React.useState(initial);
      handle = adapter.useSchemaForm({
        formId: 'custom-no-id',
        schema,
        definition,
        value,
        baselineValue: initial,
        locale: 'en',
        validator,
        onWizardIntention: () => {},
        onOperation: (operation) =>
          setValue((previous) => {
            const applied = core.applyFormOperation(
              definition,
              previous,
              operation,
            );
            return applied.success ? applied.value : previous;
          }),
      });
      return React.createElement(adapter.SchemaForm, {
        form: handle,
        rendererRegistry: registry,
      });
    }
    const host = document.createElement('div');
    host.id = 'custom-test';
    document.body.append(host);
    ReactDOM.createRoot(host).render(React.createElement(App));
  });
  const field = page.locator('#custom-test input[data-custom="Beta"]');
  await expect(field).toBeVisible();
  await expect(field).not.toHaveAttribute('id');
  await field.focus();
  await field.press('F6');
  await expect(
    field.locator(
      'xpath=ancestor::fieldset[@data-schema-item-key][1]/preceding-sibling::fieldset[@data-schema-item-key]',
    ),
  ).toHaveCount(1);
  await expect(field).toBeFocused();
  await field.press('F7');
  await expect(
    field.locator(
      'xpath=ancestor::fieldset[@data-schema-item-key][2]/preceding-sibling::fieldset[@data-schema-item-key]',
    ),
  ).toHaveCount(0);
  await expect(field).toBeFocused();
});

test('host inserts a section and a field into that section', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#react-scenario').selectOption('identified-sections');
  const controls = page.getByRole('group', {
    name: 'Section and field controls',
  });
  await controls.getByLabel('New section ID').fill('gamma');
  await controls.getByLabel('New section name').fill('Gamma');
  await controls.getByRole('button', { name: 'Insert section' }).click();
  const preview = page.getByTestId('form-preview');
  await expect(
    preview.getByRole('textbox', { name: 'name', exact: true }),
  ).toHaveCount(3);
  await expect(
    preview.getByRole('textbox', { name: 'name', exact: true }).last(),
  ).toHaveValue('Gamma');
  await controls.getByLabel('Parent section ID').fill('gamma');
  await controls.getByLabel('New field ID').fill('headline');
  await controls.getByLabel('New field label').fill('Headline');
  await controls.getByRole('button', { name: 'Insert field' }).click();
  const labels = preview.getByRole('textbox', { name: 'label', exact: true });
  await expect(labels).toHaveCount(5);
  await expect(labels.last()).toHaveValue('Headline');
  await expect(labels.nth(0)).toHaveValue('Title');
  await expect(labels.nth(2)).toHaveValue('Title');
});
