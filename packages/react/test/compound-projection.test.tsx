// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  applyFormOperation,
  compileFormDefinition,
  type FormDefinition,
  type FormOperation,
  type SchemaValidator,
  type TextResolutionContext,
} from '@rabassoft/schema-engine';
import { act, useState, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createReactNativeRendererRegistry,
  createReactRendererRegistry,
  SchemaForm,
  type ReactControlledFormConfig,
  type ReactFieldRendererProps,
  type ReactFormHandle,
  type ReactRendererRegistry,
} from '../src/index.js';
import { ReactFormController } from '../src/internal/controller.js';
import {
  CollectionHost,
  type ProjectedItem,
} from '../src/internal/compound.js';
import type {
  ChildArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
} from '@rabassoft/schema-engine';

const validator: SchemaValidator = Object.freeze({
  validate: () => Object.freeze({ valid: true, issues: Object.freeze([]) }),
});

function compile(
  schema: unknown,
  uiSchema?: unknown,
  collectionPolicies?: readonly {
    readonly path: readonly string[];
    readonly itemIdentityProperty: string;
  }[],
): FormDefinition {
  const result = compileFormDefinition({
    schema,
    ...(uiSchema === undefined ? {} : { uiSchema }),
    ...(collectionPolicies === undefined ? {} : { collectionPolicies }),
  });
  if (!result.success)
    throw new Error(
      `Fixture did not compile: ${JSON.stringify(result.diagnostics)}`,
    );
  return result.definition;
}

function nativeRegistry(): ReactRendererRegistry {
  const result = createReactNativeRendererRegistry();
  if (!result.success) throw new Error('Native registry was unavailable.');
  return result.registry;
}

function config<TData extends object>(
  definition: FormDefinition,
  schema: unknown,
  value: TData,
  operations: (operation: FormOperation) => void = vi.fn(),
): ReactControlledFormConfig<TData> {
  return {
    formId: 'compound',
    definition,
    schema,
    validator,
    value,
    baselineValue: value,
    locale: 'en',
    onOperation: operations,
    onWizardIntention: vi.fn(),
  };
}

function ready<TData extends object>(
  input: ReactControlledFormConfig<TData>,
): {
  readonly controller: ReactFormController<TData>;
  readonly handle: ReactFormHandle<TData>;
} {
  const controller = new ReactFormController<TData>();
  controller.commit(input);
  const handle = controller.store.getSnapshot();
  if (handle.state.status !== 'ready')
    throw new Error('Expected ready handle.');
  return { controller, handle };
}

describe('React compound normalized projection', () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  const render = (element: ReactElement) => act(() => root.render(element));

  it('projects nested objects and retains tabs and accordion state across snapshots', async () => {
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        profile: {
          type: 'object',
          title: 'Profile',
          properties: {
            first: { type: 'string', title: 'First' },
            second: { type: 'string', title: 'Second' },
          },
        },
        note: { type: 'string', title: 'Note' },
      },
    };
    const uiSchema = {
      presentation: [
        {
          kind: 'tabs',
          id: 'root-tabs',
          label: 'Root tabs',
          panels: [
            {
              kind: 'panel',
              id: 'profile',
              label: 'Profile panel',
              children: [
                {
                  kind: 'section',
                  id: 'profile-section',
                  label: 'Profile section',
                  children: [
                    {
                      kind: 'grid',
                      id: 'profile-grid',
                      label: 'Profile grid',
                      columns: 2,
                      items: [{ span: 2, child: 'profile' }],
                    },
                  ],
                },
              ],
            },
            {
              kind: 'panel',
              id: 'note',
              label: 'Note panel',
              children: [
                {
                  kind: 'accordion',
                  id: 'note-accordion',
                  label: 'Note details',
                  panels: [
                    {
                      kind: 'panel',
                      id: 'note-body',
                      label: 'Note body',
                      children: ['note'],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };
    const definition = compile(schema, uiSchema);
    const initial = {
      profile: { first: 'Ada', second: 'Lovelace' },
      note: 'Ready',
    };
    const resolver = vi.fn((text: string) => text);
    const input = {
      ...config(definition, schema, initial),
      textResolver: Object.freeze({ resolve: resolver }),
    };
    const { controller, handle } = ready(input);
    const registry = nativeRegistry();

    render(<SchemaForm form={handle} rendererRegistry={registry} />);
    expect(host.querySelectorAll('[role="tab"]')).toHaveLength(2);
    expect(
      host.querySelector('[role="group"][aria-label="Profile grid"]'),
    ).not.toBeNull();
    expect(host.querySelector('input')?.value).toBe('Ada');
    const noteTab = [
      ...host.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ].find((button) => button.textContent === 'Note panel');
    const profileTab = host.querySelector<HTMLButtonElement>('[role="tab"]');
    await act(async () => {
      profileTab?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
      );
      await Promise.resolve();
    });
    expect(noteTab?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(noteTab);
    const disclosure = [
      ...host.querySelectorAll<HTMLButtonElement>('button'),
    ].find((button) => button.textContent === 'Note body');
    expect(disclosure?.getAttribute('aria-expanded')).toBe('false');
    act(() => disclosure?.click());
    expect(disclosure?.getAttribute('aria-expanded')).toBe('true');
    const resolutionCount = resolver.mock.calls.length;

    controller.commit({ ...input, value: { ...initial, note: 'Updated' } });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry}
      />,
    );
    expect(noteTab?.getAttribute('aria-selected')).toBe('true');
    expect(disclosure?.getAttribute('aria-expanded')).toBe('true');
    expect(resolver).toHaveBeenCalledTimes(resolutionCount);
    expect(
      [...host.querySelectorAll('input')].some(
        (input) => input.value === 'Updated',
      ),
    ).toBe(true);
  });

  it('preserves a native item draft across a stable reorder', () => {
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        rows: {
          type: 'array',
          title: 'Rows',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string', title: 'Name' },
            },
            required: ['id', 'name'],
          },
        },
      },
    };
    const definition = compile(schema, undefined, [
      { path: ['rows'], itemIdentityProperty: 'id' },
    ]);
    const alpha = { id: 'alpha', name: 'Alpha' };
    const beta = { id: 'beta', name: 'Beta' };
    const initial = { rows: [alpha, beta] };
    const input = config(definition, schema, initial);
    const { controller, handle } = ready(input);
    const registry = nativeRegistry();

    render(<SchemaForm form={handle} rendererRegistry={registry} />);
    const alphaInput = [
      ...host.querySelectorAll<HTMLInputElement>('input'),
    ].find((candidate) => candidate.value === 'Alpha');
    setInput(alphaInput, 'Draft Alpha');
    controller.commit({ ...input, value: { rows: [beta, alpha] } });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry}
      />,
    );
    const draft = [...host.querySelectorAll<HTMLInputElement>('input')].find(
      (candidate) => candidate.value === 'Draft Alpha',
    );
    expect(draft).toBe(alphaInput);
    expect(draft?.closest('[data-schema-item-key]')).toBe(
      host.querySelectorAll('[data-schema-item-key]')[1],
    );
    act(() => draft?.focus());
    controller.commit({ ...input, value: { rows: [beta] } });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry}
      />,
    );
    expect(
      (document.activeElement as HTMLElement | null)?.closest(
        '[data-schema-item-key]',
      ),
    ).toBe(host.querySelector('[data-schema-item-key]'));

    controller.commit({
      ...input,
      value: { rows: [beta, { id: 'beta', name: 'Duplicate' }] },
    });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry}
      />,
    );
    expect(host.querySelectorAll('[data-schema-item-key]')).toHaveLength(0);
    const identityAlert = host.querySelector<HTMLElement>('[role="alert"]');
    expect(identityAlert?.textContent).toBe(
      'Collection items have invalid identity.',
    );
    expect(
      host
        .querySelector('[data-schema-collection-key]')
        ?.getAttribute('aria-describedby'),
    ).toContain(identityAlert?.parentElement?.id);
  });

  it('routes nullable enum item intentions with stable identity and stale protection', () => {
    const schema = {
      type: 'object',
      properties: {
        rows: {
          type: 'array',
          items: {
            type: 'object',
            required: ['id'],
            properties: {
              id: { type: 'string' },
              mode: { type: ['string', 'null'], enum: ['', null, 'auto'] },
            },
          },
        },
      },
    };
    const definition = compile(schema, undefined, [
      { path: ['rows'], itemIdentityProperty: 'id' },
    ]);
    const value = {
      rows: [
        { id: 'alpha', mode: '' as string | null },
        { id: 'beta', mode: null as string | null },
      ],
    };
    const operations = vi.fn<(operation: FormOperation) => void>();
    const input = config(definition, schema, value, operations);
    const { controller, handle } = ready(input);
    const registry = nativeRegistry();
    render(<SchemaForm form={handle} rendererRegistry={registry} />);
    const items = host.querySelectorAll<HTMLElement>('[data-schema-item-key]');
    const alphaNull = [...items[0]!.querySelectorAll('button')].find(
      (button) => button.textContent === 'Set null',
    );
    if (!alphaNull) throw new Error('Expected alpha null action');
    act(() => alphaNull.click());
    const operation = operations.mock.calls.at(-1)?.[0];
    expect(operation).toMatchObject({
      type: 'set-item-value',
      target: {
        collectionPath: ['rows'],
        itemId: 'alpha',
        relativePath: ['mode'],
      },
      expected: { kind: 'value', value: '' },
      value: null,
    });
    if (!operation) throw new Error('Expected item operation');
    expect(
      applyFormOperation(
        definition,
        { rows: [{ id: 'alpha', mode: 'auto' }, value.rows[1]!] },
        operation,
      ).success,
    ).toBe(false);
    expect(items[0]!.textContent).not.toContain('Null value');
    act(() =>
      controller.commit({
        ...input,
        value: { rows: [{ id: 'alpha', mode: null }, value.rows[1]!] },
      }),
    );
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry}
      />,
    );
    expect(
      host.querySelectorAll('[data-schema-item-key]')[0]?.textContent,
    ).toContain('Null value');
  });

  it('uses stable item ownership for reorder, routes item operations and deactivates removed callbacks', () => {
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        rows: {
          type: 'array',
          title: 'Rows',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string', title: 'Name' },
              details: {
                type: 'object',
                title: 'Details',
                properties: {
                  role: { type: 'string', title: 'Role' },
                },
              },
            },
            required: ['id', 'name'],
          },
        },
      },
    };
    const uiSchema = {
      fields: {
        rows: {
          item: {
            presentation: [
              {
                kind: 'tabs',
                id: 'item-tabs',
                label: 'Item details',
                panels: [
                  {
                    kind: 'panel',
                    id: 'summary',
                    label: 'Summary',
                    children: ['name'],
                  },
                  {
                    kind: 'panel',
                    id: 'details',
                    label: 'Details',
                    children: ['details'],
                  },
                ],
              },
            ],
          },
        },
      },
    };
    const definition = compile(schema, uiSchema, [
      { path: ['rows'], itemIdentityProperty: 'id' },
    ]);
    const initial = {
      rows: [
        { id: 'alpha', name: 'Alpha', details: { role: 'Owner' } },
        { id: 'beta', name: 'Beta', details: { role: 'Reviewer' } },
      ],
    };
    const operations = vi.fn<(operation: FormOperation) => void>();
    const input = config(definition, schema, initial, operations);
    const { controller, handle } = ready(input);
    let mounts = 0;
    const retained = new Map<string, ReactFieldRendererProps>();
    const Renderer = (props: ReactFieldRendererProps) => {
      const [mount] = useState(() => ++mounts);
      const value =
        props.snapshot.presence.kind === 'value'
          ? String(props.snapshot.presence.value)
          : 'missing';
      retained.set(value, props);
      return <output data-value={value}>{`${value}:${mount}`}</output>;
    };
    const registryResult = createReactRendererRegistry([
      { id: 'stateful', component: Renderer, tester: () => 1 },
    ]);
    if (!registryResult.success) throw new Error('Registry failed.');

    render(
      <SchemaForm form={handle} rendererRegistry={registryResult.registry} />,
    );
    const alphaBefore = host.querySelector('[data-value="Alpha"]')?.textContent;
    const betaBefore = host.querySelector('[data-value="Beta"]')?.textContent;
    expect(alphaBefore).toBeDefined();
    expect(betaBefore).toBeDefined();
    expect(host.textContent).toContain('Owner');
    expect(host.textContent).toContain('Reviewer');
    const betaItem = host
      .querySelector('[data-value="Beta"]')
      ?.closest<HTMLElement>('[data-schema-item-key]');
    const betaDetailsTab = [
      ...(betaItem?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? []),
    ].find((button) => button.textContent === 'Details');
    act(() => betaDetailsTab?.click());
    expect(betaDetailsTab?.getAttribute('aria-selected')).toBe('true');
    expect(retained.get('Alpha')?.setValue('Changed').success).toBe(true);
    const itemOperation = operations.mock.calls.at(-1)?.[0];
    expect(itemOperation?.type).toBe('set-item-value');
    if (itemOperation?.type !== 'set-item-value')
      throw new Error('Expected a stable item operation.');
    expect(itemOperation.target).toEqual({
      collectionPath: ['rows'],
      itemId: 'alpha',
      relativePath: ['name'],
    });
    const moveBetaEarlier = [
      ...host.querySelectorAll<HTMLButtonElement>('button'),
    ].find((button) => button.textContent === 'Move item 2 earlier');
    act(() => moveBetaEarlier?.click());
    expect(operations).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'move-item',
        itemId: 'beta',
        placement: { kind: 'before', itemId: 'alpha' },
      }),
    );
    const removeBeta = [
      ...host.querySelectorAll<HTMLButtonElement>('button'),
    ].find((button) => button.textContent === 'Remove item 2');
    act(() => removeBeta?.click());
    expect(operations).toHaveBeenLastCalledWith(
      expect.objectContaining({ type: 'remove-item', itemId: 'beta' }),
    );

    controller.commit({
      ...input,
      value: { rows: [initial.rows[1]!, initial.rows[0]!] },
    });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registryResult.registry}
      />,
    );
    expect(host.querySelector('[data-value="Beta"]')?.textContent).toBe(
      betaBefore,
    );
    expect(host.querySelector('[data-value="Alpha"]')?.textContent).toBe(
      alphaBefore,
    );
    expect(betaDetailsTab?.getAttribute('aria-selected')).toBe('true');

    const betaProps = retained.get('Beta');
    controller.commit({ ...input, value: { rows: [initial.rows[0]!] } });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registryResult.registry}
      />,
    );
    expect(betaProps?.setValue('stale')).toMatchObject({
      success: false,
      diagnostics: [{ code: 'STALE_REACT_FORM_ACTION' }],
    });
  });

  it('unmounts inactive alternatives and restores them with fresh local state', () => {
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        pet: {
          type: 'object',
          title: 'Pet',
          properties: {
            kind: { type: 'string', enum: ['cat', 'dog'], title: 'Kind' },
            name: { type: 'string', title: 'Name' },
          },
          required: ['kind'],
          oneOf: [
            {
              type: 'object',
              properties: {
                kind: { type: 'string', const: 'cat' },
                lives: { type: 'integer', title: 'Lives' },
              },
              required: ['kind'],
            },
            {
              type: 'object',
              properties: {
                kind: { type: 'string', const: 'dog' },
                bark: { type: 'number', title: 'Bark' },
              },
              required: ['kind'],
            },
          ],
        },
      },
    };
    const definition = compile(schema);
    const cat = { pet: { kind: 'cat', name: 'Milo', lives: 9, bark: 2 } };
    const input = config(definition, schema, cat);
    const { controller, handle } = ready(input);
    let mounts = 0;
    let livesProps: ReactFieldRendererProps | undefined;
    const Renderer = (props: ReactFieldRendererProps) => {
      const [mount] = useState(() => ++mounts);
      if (props.field.name === 'lives') livesProps = props;
      return <output tabIndex={0}>{`${props.field.name}:${mount}`}</output>;
    };
    const registryResult = createReactRendererRegistry([
      { id: 'alternative', component: Renderer, tester: () => 1 },
    ]);
    if (!registryResult.success) throw new Error('Registry failed.');

    render(
      <SchemaForm form={handle} rendererRegistry={registryResult.registry} />,
    );
    const firstLivesText = [...host.querySelectorAll('output')].find((output) =>
      output.textContent?.startsWith('lives:'),
    )?.textContent;
    const livesOutput = [
      ...host.querySelectorAll<HTMLOutputElement>('output'),
    ].find((output) => output.textContent?.startsWith('lives:'));
    act(() => livesOutput?.focus());
    const staleLives = livesProps;
    controller.commit({
      ...input,
      value: { pet: { ...cat.pet, kind: 'dog' } },
    });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registryResult.registry}
      />,
    );
    expect(host.textContent).not.toContain('lives:');
    expect(document.activeElement).not.toBe(livesOutput);
    expect(staleLives?.setValue(8).success).toBe(false);

    controller.commit(input);
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registryResult.registry}
      />,
    );
    const secondLivesText = [...host.querySelectorAll('output')].find(
      (output) => output.textContent?.startsWith('lives:'),
    )?.textContent;
    expect(secondLivesText).toBeDefined();
    expect(secondLivesText).not.toBe(firstLivesText);
  });

  it('consumes core visibility and enabled snapshots without evaluating conditions locally', () => {
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        show: { type: 'boolean', title: 'Show' },
        enable: { type: 'boolean', title: 'Enable' },
        target: { type: 'string', title: 'Target' },
      },
    };
    const uiSchema = {
      fields: {
        target: {
          visibleWhen: { path: ['show'], equals: true },
          enabledWhen: { path: ['enable'], equals: true },
        },
      },
    };
    const definition = compile(schema, uiSchema);
    const visible = { show: true, enable: true, target: 'value' };
    const input = config(definition, schema, visible);
    const { controller, handle } = ready(input);
    let targetProps: ReactFieldRendererProps | undefined;
    const Renderer = (props: ReactFieldRendererProps) => {
      if (props.field.name === 'target') targetProps = props;
      return <button type="button">{props.field.name}</button>;
    };
    const registryResult = createReactRendererRegistry([
      { id: 'condition', component: Renderer, tester: () => 1 },
    ]);
    if (!registryResult.success) throw new Error('Registry failed.');

    render(
      <SchemaForm form={handle} rendererRegistry={registryResult.registry} />,
    );
    const retained = targetProps;
    const initialTarget = [...host.querySelectorAll('button')].find(
      (button) => button.textContent === 'target',
    );
    act(() => initialTarget?.focus());
    controller.commit({ ...input, value: { ...visible, show: false } });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registryResult.registry}
      />,
    );
    const target = [...host.querySelectorAll('button')].find(
      (button) => button.textContent === 'target',
    );
    expect(target?.closest('[hidden]')).not.toBeNull();
    expect(document.activeElement).not.toBe(target);
    expect(retained?.setValue('hidden').success).toBe(false);

    controller.commit({ ...input, value: { ...visible, enable: false } });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registryResult.registry}
      />,
    );
    expect(targetProps?.snapshot.enabled).toBe(false);
    expect(target?.closest('[inert]')).not.toBeNull();
    expect(targetProps?.setValue('disabled').success).toBe(false);
  });
  it('projects child fields with equal IDs under distinct parent lineages', () => {
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        sections: {
          type: 'array',
          title: 'Sections',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              fields: {
                type: 'array',
                title: 'Fields',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    label: { type: 'string', title: 'Label' },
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
    const compiled = compileFormDefinition({
      schema,
      uiSchema: {
        fields: {
          sections: {
            item: {
              fields: {
                fields: {
                  item: {
                    presentation: [
                      {
                        kind: 'tabs',
                        id: 'tabset',
                        label: 'Details',
                        panels: [
                          {
                            kind: 'panel',
                            id: 'panel',
                            label: 'Main',
                            children: ['label'],
                          },
                        ],
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      },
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
    const value = {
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
    const operations = vi.fn<(operation: FormOperation) => void>();
    const contexts: string[] = [];
    const input = {
      ...config(compiled.definition, schema, value, operations),
      textResolver: {
        resolve: (text: string, context: TextResolutionContext) => {
          if ('contextKind' in context) contexts.push(context.contextKind);
          return `translated:${text}`;
        },
      },
    };
    const { controller, handle } = ready(input);
    const retained = new Map<string, ReactFieldRendererProps>();
    const Renderer = (props: ReactFieldRendererProps) => {
      const text =
        props.snapshot.presence.kind === 'value'
          ? String(props.snapshot.presence.value)
          : '';
      retained.set(text, props);
      const [mount] = useState(() => Symbol(text).description);
      return (
        <button type="button" data-text={text}>
          {mount}
        </button>
      );
    };
    const registry = createReactRendererRegistry([
      { id: 'test', component: Renderer, tester: () => 1 },
    ]);
    if (!registry.success) throw new Error('registry');
    render(<SchemaForm form={handle} rendererRegistry={registry.registry} />);
    const beta = host.querySelector<HTMLButtonElement>('[data-text=Beta]');
    expect(host.textContent).toContain('translated:Fields');
    expect(contexts).toContain('child-collection-node');
    expect(contexts).toContain('child-collection');
    expect(host.querySelector('[data-text=Alpha]')).not.toBeNull();
    expect(beta).not.toBeNull();
    const childHost = beta?.closest<HTMLElement>(
      '[data-schema-collection-key]',
    );
    const childItem = beta?.closest<HTMLElement>('[data-schema-item-key]');
    expect(childHost?.id).toMatch(/--group$/);
    expect(childItem?.id).toMatch(/--group$/);
    expect(childItem?.querySelector('legend')?.id).toMatch(/--legend$/);
    const tabs = childItem?.querySelector<HTMLElement>('[role="tablist"]');
    const tab = childItem?.querySelector<HTMLElement>('[role="tab"]');
    const panel = childItem?.querySelector<HTMLElement>('[role="tabpanel"]');
    expect(tabs?.id).toMatch(/--tablist$/);
    expect(panel?.id).toMatch(/--tabpanel$/);
    expect(tab?.getAttribute('aria-controls')).toBe(panel?.id);
    expect(panel?.getAttribute('aria-labelledby')).toBe(tab?.id);
    expect(
      [...childItem!.querySelectorAll('button')].map((button) => button.id),
    ).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/--remove$/) as string,
        expect.stringMatching(/--move-earlier$/) as string,
        expect.stringMatching(/--move-later$/) as string,
      ]),
    );
    const childAddress = {
      kind: 'child-collection' as const,
      parentCollectionPath: ['sections'],
      parentItemId: 'b',
      relativePath: ['fields'],
    };
    const itemAddress = {
      kind: 'child-item' as const,
      collection: childAddress,
      itemId: 'title',
    };
    const nodeAddress = {
      kind: 'child-node' as const,
      item: itemAddress,
      relativePath: ['label'],
    };
    expect(handle.actions.getChildItemSnapshot(itemAddress)).toMatchObject({
      success: true,
      value: { nodeKind: 'child-item' },
    });
    expect(handle.actions.getChildNodeSnapshot(nodeAddress)).toMatchObject({
      success: true,
      value: { nodeKind: 'field' },
    });
    const scope = { id: 'child-test', targets: [nodeAddress] };
    expect(handle.actions.getLineageValidationSnapshot(scope).success).toBe(
      true,
    );

    expect(retained.get('Beta')?.setValue('Changed').success).toBe(true);
    expect(operations).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'set-child-item-value',
        target: {
          kind: 'child-node',
          item: {
            kind: 'child-item',
            collection: {
              kind: 'child-collection',
              parentCollectionPath: ['sections'],
              parentItemId: 'b',
              relativePath: ['fields'],
            },
            itemId: 'title',
          },
          relativePath: ['label'],
        },
      }),
    );
    act(() =>
      childItem
        ?.querySelector<HTMLButtonElement>('[id$="--move-later"]')
        ?.click(),
    );
    expect(operations).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'move-child-item',
        target: itemAddress,
        placement: { kind: 'after', itemId: 'other' },
      }),
    );
    const saved = retained.get('Beta');
    act(() => beta?.focus());
    const reordered = {
      sections: [
        {
          ...value.sections[1]!,
          fields: [...value.sections[1]!.fields].reverse(),
        },
        value.sections[0]!,
      ],
    };
    controller.commit({ ...input, value: reordered });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry.registry}
      />,
    );
    expect(host.querySelector('[data-text=Beta]')).toBe(beta);
    expect(document.activeElement).toBe(beta);
    const ids = [...host.querySelectorAll<HTMLElement>('[id]')].map(
      (element) => element.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
    controller.commit({ ...input, value: { sections: [value.sections[0]!] } });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry.registry}
      />,
    );
    expect(saved?.setValue('stale').success).toBe(false);
    expect((document.activeElement as HTMLElement | null)?.tagName).toBe(
      'LEGEND',
    );
    expect(
      (document.activeElement as HTMLElement | null)
        ?.closest('[data-schema-item-key]')
        ?.getAttribute('data-schema-item-key'),
    ).toContain('"a"');
    controller.cleanup();
    expect(handle.actions.getChildItemSnapshot(itemAddress)).toMatchObject({
      success: false,
      diagnostics: [{ code: 'STALE_REACT_FORM_ACTION' }],
    });
    expect(
      handle.actions.requestSetChildItemValue(nodeAddress, 'late'),
    ).toMatchObject({
      success: false,
      diagnostics: [{ code: 'STALE_REACT_FORM_ACTION' }],
    });
  });
  it('associates nullable child controls and status with their own IDs', () => {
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
                    label: {
                      type: ['string', 'null'],
                      enum: ['a', null],
                      title: 'Label',
                    },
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
    const result = compileFormDefinition({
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
    if (!result.success) throw new Error(JSON.stringify(result.diagnostics));
    const input = config(result.definition, schema, {
      sections: [
        { id: 'a', fields: [{ id: 'title', label: null as string | null }] },
      ],
    });
    const { controller, handle } = ready(input);
    render(<SchemaForm form={handle} rendererRegistry={nativeRegistry()} />);
    const control = host.querySelector('select');
    const status = host.querySelector<HTMLElement>('[id$="--null-value"]');
    expect(status).not.toBeNull();
    expect(control?.getAttribute('aria-describedby')).toContain(status?.id);
    controller.commit({
      ...input,
      value: { sections: [{ id: 'a', fields: [{ id: 'title', label: 'a' }] }] },
    });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={nativeRegistry()}
      />,
    );
    const nullButton = host.querySelector<HTMLElement>('[id$="--set-null"]');
    const label = host.querySelector<HTMLLabelElement>('label[for]');
    expect(nullButton?.getAttribute('aria-labelledby')).toBe(
      `${nullButton?.id} ${label?.id}`,
    );
    expect(host.querySelector('[id$="--null-value"]')).toBeNull();
  });
  it('resolves child item texts before child item issues', () => {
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
    const result = compileFormDefinition({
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
    if (!result.success) throw new Error(JSON.stringify(result.diagnostics));
    const members: string[] = [];
    const input = {
      ...config(result.definition, schema, {
        sections: [{ id: 'a', fields: [{ id: 'f', label: 'x' }] }],
      }),
      validator: {
        validate: () => ({
          valid: false,
          issues: [
            { code: 'bad', path: ['sections', 0, 'fields', 0], parameters: {} },
          ],
        }),
      },
      textResolver: {
        resolve: (text: string, context: TextResolutionContext) => {
          if (
            'contextKind' in context &&
            context.contextKind === 'child-collection'
          )
            members.push(context.member);
          return text;
        },
      },
    };
    const { handle } = ready(input);
    render(<SchemaForm form={handle} rendererRegistry={nativeRegistry()} />);
    expect(members).toEqual([
      'item-label',
      'remove-item',
      'move-item-earlier',
      'move-item-later',
      'issue',
    ]);
  });

  it('keeps M10 nullable behavior for literal root path named child-node', () => {
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        'child-node': {
          type: 'object',
          properties: {
            mode: {
              type: ['string', 'null'],
              enum: ['a', null],
              title: 'Mode',
            },
          },
        },
      },
    };
    const definition = compile(schema);
    const { handle } = ready(
      config(definition, schema, {
        'child-node': { mode: null as string | null },
      }),
    );
    render(<SchemaForm form={handle} rendererRegistry={nativeRegistry()} />);
    expect(host.querySelector('[id$="--null-value"]')).toBeNull();
    expect(host.querySelector('[id$="--set-null"]')).toBeNull();
    expect(
      host.querySelector('select')?.getAttribute('aria-describedby'),
    ).toContain('--description');
  });
  it('restores a custom id-less element when a moved item loses browser focus', () => {
    const childItem = {
      nodeKind: 'child-item',
      key: 'child',
      index: 0,
      valid: true,
      showIssues: false,
    } as ChildItemRuntimeSnapshot;
    const snapshot = {
      nodeKind: 'child-array',
      key: 'collection',
      valid: true,
      showIssues: false,
    } as ChildArrayRuntimeSnapshot;
    const items: readonly ProjectedItem[] = [
      {
        snapshot: childItem,
        texts: {
          label: 'Item',
          remove: 'Remove',
          moveEarlier: 'Earlier',
          moveLater: 'Later',
          issueMessages: [],
        },
        content: [<input key="field" data-custom="yes" />],
        remove: () => {},
        moveEarlier: () => {},
        moveLater: () => {},
        canMoveEarlier: false,
        canMoveLater: false,
      },
    ];
    const texts = { label: 'Fields', issueMessages: [] };
    render(
      <CollectionHost
        formId="f"
        ownerKey="collection"
        snapshot={snapshot}
        texts={texts}
        items={items}
      />,
    );
    const input = host.querySelector<HTMLInputElement>('[data-custom=yes]');
    if (!input) throw new Error('Expected custom input');
    act(() => input.focus());
    expect(document.activeElement).toBe(input);
    act(() => input.blur());
    render(
      <CollectionHost
        formId="f"
        ownerKey="collection"
        snapshot={snapshot}
        texts={texts}
        items={[...items]}
        focusBeforeUpdate={{
          collection: input.closest<HTMLElement>(
            '[data-schema-collection-key]',
          )!,
          itemKey: 'child',
          id: '',
          element: input,
        }}
      />,
    );
    expect(document.activeElement).toBe(input);
  });
  it('resolves child text only for addressable parents and current presence', () => {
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
              content: {
                type: 'object',
                properties: {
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
              },
            },
            required: ['id'],
          },
        },
      },
    };
    const compiled = compileFormDefinition({
      schema,
      collectionPolicies: [
        { path: ['sections'], itemIdentityProperty: 'id' },
        {
          kind: 'child',
          parentCollectionPath: ['sections'],
          relativePath: ['content', 'fields'],
          itemIdentityProperty: 'id',
        },
      ],
    });
    if (!compiled.success)
      throw new Error(JSON.stringify(compiled.diagnostics));
    const contexts: Array<{ kind: string; member: string; presence: string }> =
      [];
    const initial: { sections: Record<string, unknown>[] } = {
      sections: [{ id: 'a', content: {} }],
    };
    const input = {
      ...config(compiled.definition, schema, initial),
      textResolver: {
        resolve: (text: string, context: TextResolutionContext) => {
          if (
            'contextKind' in context &&
            (context.contextKind === 'child-collection-node' ||
              context.contextKind === 'child-collection')
          )
            contexts.push({
              kind: context.contextKind,
              member: context.member,
              presence: context.instance.presence.kind,
            });
          return text;
        },
      },
    };
    const { controller, handle } = ready(input);
    const registry = nativeRegistry();
    const show = (value: typeof initial) => {
      contexts.length = 0;
      controller.commit({ ...input, value });
      render(
        <SchemaForm
          form={controller.store.getSnapshot()}
          rendererRegistry={registry}
        />,
      );
    };
    render(<SchemaForm form={handle} rendererRegistry={registry} />);
    expect(contexts).toContainEqual({
      kind: 'child-collection-node',
      member: 'label',
      presence: 'missing',
    });
    expect(contexts.some(({ member }) => member === 'identity-error')).toBe(
      false,
    );
    show({ sections: [{ id: 'a', content: { fields: 'invalid' } }] });
    expect(contexts).toContainEqual({
      kind: 'child-collection-node',
      member: 'label',
      presence: 'incompatible',
    });
    expect(contexts.some(({ member }) => member === 'identity-error')).toBe(
      false,
    );
    show({ sections: [{ id: 'a', content: 'invalid' }] });
    expect(contexts).toContainEqual({
      kind: 'child-collection-node',
      member: 'label',
      presence: 'blocked',
    });
    expect(contexts.some(({ member }) => member === 'identity-error')).toBe(
      false,
    );
    show({
      sections: [{ id: 'a', content: { fields: [{ id: 'f' }, { id: 'f' }] } }],
    });
    expect(contexts).toContainEqual({
      kind: 'child-collection',
      member: 'identity-error',
      presence: 'array',
    });
    show({ sections: [] });
    expect(contexts).toEqual([]);
    show({
      sections: [
        { id: 'a', content: {} },
        { id: 'a', content: {} },
      ],
    });
    expect(contexts).toEqual([]);
  });

  it('isolates IDs, ARIA and collection focus across two forms with identical lineages', () => {
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        'child-node': {
          type: 'array',
          title: 'Rows',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              'child-item': {
                type: 'array',
                title: 'Fields',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    label: {
                      type: 'string',
                      title: 'Label',
                      description: 'Help',
                    },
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
    const result = compileFormDefinition({
      schema,
      uiSchema: {
        fields: {
          'child-node': {
            item: {
              fields: {
                'child-item': {
                  item: {
                    presentation: [
                      {
                        kind: 'tabs',
                        id: 'tab',
                        label: 'View',
                        panels: [
                          {
                            kind: 'panel',
                            id: 'panel',
                            label: 'Main',
                            children: ['label'],
                          },
                        ],
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      },
      collectionPolicies: [
        { path: ['child-node'], itemIdentityProperty: 'id' },
        {
          kind: 'child',
          parentCollectionPath: ['child-node'],
          relativePath: ['child-item'],
          itemIdentityProperty: 'id',
        },
      ],
    });
    if (!result.success) throw new Error(JSON.stringify(result.diagnostics));
    const value = {
      'child-node': [
        { id: '\ud800', 'child-item': [{ id: 'child-item', label: 'Value' }] },
      ],
    };
    const first = ready({
      ...config(result.definition, schema, value),
      formId: 'one',
    });
    const secondConfig = {
      ...config(result.definition, schema, value),
      formId: 'two',
    };
    const second = ready(secondConfig);
    const registry = nativeRegistry();
    const renderBoth = () =>
      render(
        <>
          <div data-form="one">
            <SchemaForm form={first.handle} rendererRegistry={registry} />
          </div>
          <div data-form="two">
            <SchemaForm
              form={second.controller.store.getSnapshot()}
              rendererRegistry={registry}
            />
          </div>
        </>,
      );
    renderBoth();
    const ids = [...host.querySelectorAll<HTMLElement>('[id]')].map(
      (element) => element.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
    for (const form of host.querySelectorAll<HTMLElement>('[data-form]')) {
      const field = form.querySelector<HTMLInputElement>('input');
      const label = form.querySelector<HTMLLabelElement>('label[for]');
      expect(field).not.toBeNull();
      expect(label?.htmlFor).toBe(field?.id);
      const described =
        field?.getAttribute('aria-describedby')?.split(' ') ?? [];
      expect(described.length).toBeGreaterThan(0);
      for (const id of described)
        expect(form.querySelector(`[id="${id}"]`)).not.toBeNull();
      const tab = form.querySelector<HTMLElement>('[role="tab"]');
      const panel = form.querySelector<HTMLElement>('[role="tabpanel"]');
      expect(tab).not.toBeNull();
      expect(panel?.id).toBe(tab?.getAttribute('aria-controls'));
      expect(panel?.getAttribute('aria-labelledby')).toBe(tab?.id);
    }
    const focused = host.querySelector<HTMLInputElement>(
      '[data-form="one"] [data-schema-item-key] [data-schema-item-key] input',
    );
    if (!focused) throw new Error('Expected a child input in the first form');
    act(() => focused.focus());
    const secondForm = host.querySelector<HTMLElement>('[data-form="two"]')!;
    const foreignFocus = vi.fn();
    secondForm.addEventListener('focusin', foreignFocus);
    for (const updatedValue of [
      { 'child-node': [{ ...value['child-node'][0]!, 'child-item': [] }] },
      { 'child-node': [] },
    ]) {
      second.controller.commit({ ...secondConfig, value: updatedValue });
      renderBoth();
      expect(foreignFocus).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(focused);
    }
  });

  it('preserves nullable choices, fixed fields and compound presentation across both reorders', () => {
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
                    mode: {
                      type: ['string', 'null'],
                      enum: ['', 'a', null],
                      title: 'Mode',
                      description: 'Mode description',
                    },
                    fixed: { type: 'string', const: 'locked', title: 'Fixed' },
                    notes: { type: 'string', title: 'Notes' },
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
    const uiSchema = {
      fields: {
        sections: {
          item: {
            fields: {
              fields: {
                item: {
                  fields: { mode: { hint: 'Mode hint' } },
                  presentation: [
                    {
                      kind: 'tabs',
                      id: 'tabs',
                      label: 'Choices',
                      panels: [
                        {
                          kind: 'panel',
                          id: 'main',
                          label: 'Main',
                          children: [
                            {
                              kind: 'grid',
                              id: 'grid',
                              label: 'Grid',
                              columns: 2,
                              items: [
                                { span: 1, child: 'mode' },
                                { span: 1, child: 'fixed' },
                              ],
                            },
                          ],
                        },
                        {
                          kind: 'panel',
                          id: 'extra',
                          label: 'Extra',
                          children: [
                            {
                              kind: 'accordion',
                              id: 'accordion',
                              label: 'More',
                              panels: [
                                {
                                  kind: 'panel',
                                  id: 'details',
                                  label: 'Details',
                                  children: ['notes'],
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
      },
    };
    const result = compileFormDefinition({
      schema,
      uiSchema,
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
    if (!result.success) throw new Error(JSON.stringify(result.diagnostics));
    type Field = {
      id: string;
      mode?: string | null;
      fixed: string;
      notes: string;
    };
    const children: Field[] = [
      { id: 'missing', fixed: 'locked', notes: 'm' },
      { id: 'null', mode: null, fixed: 'locked', notes: 'n' },
      { id: 'empty', mode: '', fixed: 'locked', notes: 'e' },
      { id: 'ordinary', mode: 'a', fixed: 'locked', notes: 'a' },
    ];
    const value = {
      sections: [
        {
          id: 'first',
          fields: [{ id: 'other', mode: 'a', fixed: 'locked', notes: 'x' }],
        },
        { id: 'second', fields: children },
      ],
    };
    const operations = vi.fn<(operation: FormOperation) => void>();
    const input = {
      ...config(result.definition, schema, value, operations),
      validationVisibility: 'all' as const,
      validator: {
        validate: (_schema: unknown, current: unknown) => {
          const sections = (current as typeof value).sections;
          return {
            valid: false,
            issues: sections.flatMap((section, parentIndex) =>
              section.fields.map((_, childIndex) => ({
                code: 'mode-issue',
                path: ['sections', parentIndex, 'fields', childIndex, 'mode'],
                parameters: {},
                fallbackMessage: 'Mode issue',
              })),
            ),
          };
        },
      },
    };
    const { controller, handle } = ready(input);
    const registry = nativeRegistry();
    render(<SchemaForm form={handle} rendererRegistry={registry} />);
    const findItem = (id: string) =>
      [...host.querySelectorAll<HTMLElement>('[data-schema-item-key]')].find(
        (item) =>
          item.dataset['schemaItemKey']?.includes(`"${id}"`) &&
          item.dataset['schemaItemKey']?.includes('child-item'),
      );
    const missing = findItem('missing');
    const nullItem = findItem('null');
    const empty = findItem('empty');
    const ordinary = findItem('ordinary');
    expect(missing?.querySelector('select')?.selectedIndex).toBe(0);
    expect(nullItem?.querySelector('[id$="--null-value"]')).not.toBeNull();
    expect(
      empty?.querySelector('select')?.selectedOptions[0]?.textContent,
    ).toBe('""');
    expect(
      ordinary?.querySelector('select')?.selectedOptions[0]?.textContent,
    ).toBe('a');
    expect(empty?.querySelector('[id$="--fixed-value"]')?.textContent).toBe(
      'locked',
    );
    const extra = [
      ...(empty?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? []),
    ].find((tab) => tab.textContent === 'Extra');
    act(() => extra?.click());
    const disclosure = [
      ...(empty?.querySelectorAll<HTMLButtonElement>('button') ?? []),
    ].find((button) => button.textContent === 'Details');
    act(() => disclosure?.click());
    expect(disclosure?.getAttribute('aria-expanded')).toBe('true');
    const focused = ordinary?.querySelector<HTMLSelectElement>('select');
    act(() => focused?.focus());
    expect(document.activeElement).toBe(focused);
    const fieldHostForTest = (item: HTMLElement | undefined, suffix: string) =>
      item
        ?.querySelector('select')
        ?.parentElement?.querySelector<HTMLElement>(`[id$="${suffix}"]`);
    const verifyReferences = () => {
      for (const [id, item] of [
        ['missing', missing],
        ['null', nullItem],
        ['empty', empty],
        ['ordinary', ordinary],
      ] as const) {
        expect(item).toBeDefined();
        const select = item?.querySelector<HTMLSelectElement>('select');
        const label = item?.querySelector<HTMLLabelElement>('label[for]');
        expect(label?.htmlFor).toBe(select?.id);
        const status = item?.querySelector<HTMLElement>('[id$="--null-value"]');
        const described =
          select?.getAttribute('aria-describedby')?.split(' ') ?? [];
        expect(status !== null && status !== undefined).toBe(id === 'null');
        if (status) expect(described).toContain(status.id);
        const description = fieldHostForTest(item, '--description');
        const hint = fieldHostForTest(item, '--hint');
        const issue = fieldHostForTest(item, '--issues');
        expect(description?.textContent).toContain('Mode description');
        expect(hint?.textContent).toContain('Mode hint');
        expect(issue?.textContent).toContain('Mode issue');
        expect(described).toContain(description?.id);
        expect(described).toContain(hint?.id);
        expect(described).toContain(issue?.id);
        expect(described).toEqual([
          description?.id,
          hint?.id,
          ...(status ? [status.id] : []),
          issue?.id,
        ]);
        for (const ref of described)
          expect(item?.querySelector(`[id="${ref}"]`)).not.toBeNull();
        const fieldHost = select?.parentElement;
        const setNull =
          fieldHost?.querySelector<HTMLElement>('[id$="--set-null"]');
        expect(setNull !== null && setNull !== undefined).toBe(id !== 'null');
        if (setNull)
          expect(setNull.getAttribute('aria-labelledby')).toBe(
            `${setNull.id} ${label?.id}`,
          );
        const clear = fieldHost?.querySelector<HTMLElement>('[id$="--clear"]');
        expect(clear !== null && clear !== undefined).toBe(id !== 'missing');
        if (clear)
          expect(clear.getAttribute('aria-labelledby')).toBe(
            `${clear.id} ${label?.id}`,
          );
        const fixed = item?.querySelector<HTMLElement>(
          '[data-fixed-value-state]',
        );
        const fixedGroup = fixed?.closest<HTMLElement>('[role="group"]');
        expect(fixed?.id).toMatch(/--fixed-value$/);
        expect(fixedGroup?.id).toMatch(/--group$/);
        expect(
          item?.querySelector(
            `[id="${fixedGroup?.getAttribute('aria-labelledby')}"]`,
          ),
        ).not.toBeNull();
        for (const tab of item?.querySelectorAll<HTMLElement>('[role="tab"]') ??
          []) {
          const panel = item?.querySelector<HTMLElement>(
            `[id="${tab.getAttribute('aria-controls')}"]`,
          );
          expect(panel?.getAttribute('aria-labelledby')).toBe(tab.id);
        }
        const trigger = item?.querySelector<HTMLElement>('[id$="--trigger"]');
        const region = item?.querySelector<HTMLElement>(
          `[id="${trigger?.getAttribute('aria-controls')}"]`,
        );
        expect(region?.getAttribute('aria-labelledby')).toBe(trigger?.id);
      }
    };
    verifyReferences();
    expect(operations).not.toHaveBeenCalled();
    const reordered = {
      sections: [
        { ...value.sections[1]!, fields: [...children].reverse() },
        value.sections[0]!,
      ],
    };
    controller.commit({ ...input, value: reordered });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry}
      />,
    );
    expect(findItem('empty')).toBe(empty);
    expect(extra?.getAttribute('aria-selected')).toBe('true');
    expect(disclosure?.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(focused);
    verifyReferences();
    expect(operations).not.toHaveBeenCalled();
    expect(
      findItem('null')?.querySelector('[id$="--null-value"]'),
    ).not.toBeNull();
    expect(
      findItem('empty')?.querySelector('select')?.selectedOptions[0]
        ?.textContent,
    ).toBe('""');
    expect(
      findItem('ordinary')?.querySelector('select')?.selectedOptions[0]
        ?.textContent,
    ).toBe('a');
    expect(findItem('missing')?.querySelector('select')?.selectedIndex).toBe(0);
    expect(
      findItem('empty')?.querySelector('[id$="--fixed-value"]')?.textContent,
    ).toBe('locked');
    for (const item of [missing, nullItem, empty, ordinary]) {
      expect(item?.querySelector('[role="tablist"]')?.id).toMatch(/--tablist$/);
      expect(
        item?.querySelector('[role="group"][id$="--grid"]'),
      ).not.toBeNull();
      expect(
        item?.querySelector('[role="group"][id$="--accordion"]'),
      ).not.toBeNull();
    }
    const ordinaryHost = focused?.parentElement;
    const setNull =
      ordinaryHost?.querySelector<HTMLButtonElement>('[id$="--set-null"]');
    act(() => setNull?.click());
    expect(operations).toHaveBeenCalledTimes(1);
    const setOperation = operations.mock.calls[0]?.[0];
    expect(setOperation).toMatchObject({
      type: 'set-child-item-value',
      target: { item: { itemId: 'ordinary' } },
      value: null,
    });
    expect(focused?.selectedOptions[0]?.textContent).toBe('a');
    expect(document.activeElement).toBe(focused);
    if (!setOperation) throw new Error('Expected set-null operation');
    const confirmedNull = applyFormOperation(
      result.definition,
      reordered,
      setOperation,
    );
    expect(confirmedNull.success).toBe(true);
    if (!confirmedNull.success) return;
    controller.commit({ ...input, value: confirmedNull.value });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry}
      />,
    );
    expect(ordinaryHost?.querySelector('[id$="--null-value"]')).not.toBeNull();
    expect(document.activeElement).toBe(focused);
    const clear =
      ordinaryHost?.querySelector<HTMLButtonElement>('[id$="--clear"]');
    act(() => clear?.click());
    expect(operations).toHaveBeenCalledTimes(2);
    const clearOperation = operations.mock.calls[1]?.[0];
    expect(clearOperation).toMatchObject({
      type: 'remove-child-item-value',
      target: { item: { itemId: 'ordinary' } },
    });
    expect(ordinaryHost?.querySelector('[id$="--null-value"]')).not.toBeNull();
    expect(document.activeElement).toBe(focused);
    if (!clearOperation) throw new Error('Expected clear operation');
    const confirmedClear = applyFormOperation(
      result.definition,
      confirmedNull.value,
      clearOperation,
    );
    expect(confirmedClear.success).toBe(true);
    if (!confirmedClear.success) return;
    controller.commit({ ...input, value: confirmedClear.value });
    render(
      <SchemaForm
        form={controller.store.getSnapshot()}
        rendererRegistry={registry}
      />,
    );
    expect(ordinaryHost?.querySelector('[id$="--null-value"]')).toBeNull();
    expect(focused?.selectedIndex).toBe(0);
    expect(document.activeElement).toBe(focused);
  });
  it('forwards a real child issue through lineage show, hide and reset actions', () => {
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
    const result = compileFormDefinition({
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
    if (!result.success) throw new Error(JSON.stringify(result.diagnostics));
    const value = { sections: [{ id: 'a', fields: [{ id: 'f', label: '' }] }] };
    const issue = {
      code: 'required-child',
      path: ['sections', 0, 'fields', 0, 'label'],
      parameters: {},
    };
    const input = {
      ...config(result.definition, schema, value),
      validator: { validate: () => ({ valid: false, issues: [issue] }) },
    };
    const { handle } = ready(input);
    const target = {
      kind: 'child-node' as const,
      item: {
        kind: 'child-item' as const,
        collection: {
          kind: 'child-collection' as const,
          parentCollectionPath: ['sections'],
          parentItemId: 'a',
          relativePath: ['fields'],
        },
        itemId: 'f',
      },
      relativePath: ['label'],
    };
    const scope = { id: 'child-only', targets: [target] };
    expect(handle.actions.getLineageValidationSnapshot(scope)).toMatchObject({
      success: true,
      value: { valid: false, issues: [issue] },
    });
    expect(handle.actions.showLineageValidationErrors(scope).success).toBe(
      true,
    );
    expect(handle.actions.getChildNodeSnapshot(target)).toMatchObject({
      success: true,
      value: { showIssues: true },
    });
    expect(handle.actions.hideValidationErrors(scope.id).success).toBe(true);
    expect(handle.actions.focusChild(target).success).toBe(true);
    expect(handle.actions.blurChild(target).success).toBe(true);
    expect(handle.actions.getChildNodeSnapshot(target)).toMatchObject({
      success: true,
      value: { touched: true },
    });
    expect(handle.actions.resetLineageTouched(scope).success).toBe(true);
    expect(handle.actions.getChildNodeSnapshot(target)).toMatchObject({
      success: true,
      value: { touched: false, showIssues: false },
    });
  });
});

function setInput(input: HTMLInputElement | undefined, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  );
  if (input === undefined || descriptor?.set === undefined)
    throw new Error('Expected an input value setter.');
  descriptor.set.bind(input)(value);
  act(() => {
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
