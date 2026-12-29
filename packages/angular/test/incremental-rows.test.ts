import { Component, signal, type TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgTemplateOutlet } from '@angular/common';
import { it, expect, afterEach } from 'vitest';
import { compileFormDefinition } from '@rabassoft/schema-engine';
import {
  provideSchemaControls,
  provideSchemaTextResolver,
  SchemaFormDirective,
  type SchemaItemModel,
  type SchemaCollectionModel,
  type AngularControlledFormConfig,
} from '../dist/index.js';

const schema = {
  type: 'object',
  properties: {
    active: { type: 'boolean' },
    note: { type: 'string' },
    groups: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          conditions: {
            type: 'array',
            items: {
              type: 'object',
              required: ['id'],
              properties: { id: { type: 'string' }, limit: { type: 'number' } },
            },
          },
        },
      },
    },
  },
};
const built = compileFormDefinition({
  schema,
  extendedConditions: true,
  collectionPolicies: [
    { path: ['groups'], itemIdentityProperty: 'id' },
    {
      kind: 'child',
      parentCollectionPath: ['groups'],
      relativePath: ['conditions'],
      itemIdentityProperty: 'id',
    },
  ],
  uiSchema: {
    fields: { note: { enabledWhen: { path: ['active'], equals: true } } },
  },
});
if (!built.success) throw Error(JSON.stringify(built.diagnostics));
const { definition } = built;
const parents = new Map<string, SchemaItemModel>();
const collections = new Map<string, SchemaCollectionModel>();
@Component({
  inputs: ['model', 'content'],
  imports: [NgTemplateOutlet],
  template: '<ng-container *ngTemplateOutlet="content"/>',
})
class List {
  readonly content!: TemplateRef<unknown>;
  set model(list: SchemaCollectionModel) {
    if (list.snapshot.nodeKind === 'array')
      collections.set(list.snapshot.key, list);
  }
}
const models = new Map<string, SchemaItemModel>();
@Component({
  inputs: ['model', 'content'],
  imports: [NgTemplateOutlet],
  template: '<ng-container *ngTemplateOutlet="content"/>',
})
class Row {
  readonly content!: TemplateRef<unknown>;
  set model(row: SchemaItemModel) {
    if (row.snapshot.nodeKind === 'child-item')
      models.set(row.snapshot.address.itemId, row);
    else parents.set(row.snapshot.address.itemId, row);
  }
}
@Component({ template: '' })
class Frame {}
function documentWith(n: number) {
  return {
    groups: [
      {
        id: 'one',
        conditions: Array.from({ length: n }, (_, i) => ({
          id: String(i),
          limit: i,
        })),
      },
    ],
  };
}
@Component({
  imports: [SchemaFormDirective],
  template: '<div [schemaForm]="config()"></div>',
})
class Host {
  readonly config = signal<
    AngularControlledFormConfig<ReturnType<typeof documentWith>>
  >({
    schema,
    definition,
    value: documentWith(0),
    baselineValue: documentWith(0),
    formId: 'example',
    locale: 'es',
    validator: { validate: () => ({ valid: true, issues: [] }) },
  });
}
afterEach(() => {
  TestBed.resetTestingModule();
  models.clear();
  parents.clear();
  collections.clear();
});
async function render(n: number, contextual = false) {
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({ frame: Frame, controls: {}, item: Row }),
      ...(contextual
        ? [
            provideSchemaTextResolver({
              resolve(source, context) {
                if ('instance' in context && context.member === 'item-label')
                  return (
                    source +
                    ' ' +
                    context.instance.items[0]?.address.itemId +
                    ' ' +
                    context.locale
                  );
                return source;
              },
            }),
          ]
        : []),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  const config = fixture.componentInstance.config;
  const value = documentWith(n);
  config.update((c) => ({ ...c, value, baselineValue: value }));
  await fixture.whenStable();
  expect(models.size).toBe(n);
  const update = async (
    conditions: { id: string; limit: number }[],
    locale = 'es',
  ) => {
    config.update((c) => ({
      ...c,
      value: { groups: [{ id: 'one', conditions }] },
      locale,
    }));
    await fixture.whenStable();
  };
  return { update, conditions: value.groups[0]!.conditions };
}
it.each([2, 20, 50, 100])(
  'preserves unaffected nested models and texts for %i rows',
  async (n) => {
    const { update, conditions } = await render(n);
    const old = new Map(models);
    await update([{ id: '0', limit: 901 }, ...conditions.slice(1)]);
    expect(models.get('0')).not.toBe(old.get('0'));
    for (let i = 1; i < n; i++) {
      const id = String(i);
      expect(models.get(id)?.snapshot).toBe(old.get(id)?.snapshot);
      expect(models.get(id)?.texts).toBe(old.get(id)?.texts);
      expect(models.get(id)).toBe(old.get(id));
    }
  },
);
it('reconciles equal contextual text while honoring sibling, locale and position changes', async () => {
  const { update } = await render(3, true);
  const last = models.get('2');
  const [a, b, c] = documentWith(3).groups[0]!.conditions;
  await update([{ id: '0', limit: 100 }, b!, c!]);
  expect(models.get('2')).toBe(last);
  await update([b!, a!, c!]);
  expect(models.get('2')?.texts.label).toBe('Item 3 1 es');
  await update([c!, a!, b!], 'fr');
  expect(models.get('2')?.texts.label).toBe('Item 1 2 fr');
});

it.each(['list', 'row'])(
  'retranslates an unchanged %s issue after an unrelated edit',
  async (target) => {
    TestBed.configureTestingModule({
      providers: [
        provideSchemaControls({
          frame: Frame,
          controls: {},
          item: Row,
          collection: List,
        }),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    const config = fixture.componentInstance.config;
    const first = documentWith(1).groups[0]!;
    const value = {
      groups: [first, { id: 'two', conditions: [{ id: '0', limit: 1 }] }],
    };
    const path = target === 'list' ? ['groups'] : ['groups', 0];
    const current = () =>
      target === 'list' ? [...collections.values()][0]! : parents.get('one')!;
    const translate = (message: string) => (key: string, fallback: string) =>
      key === 'issue.custom' ? message : fallback;
    config.update((c) => ({
      ...c,
      value,
      baselineValue: value,
      validationVisibility: 'all',
      text: translate('First'),
      validator: {
        validate: () => ({
          valid: false,
          issues: [{ path, code: 'custom', parameters: {} }],
        }),
      },
    }));
    await fixture.whenStable();
    const original = current();
    expect(original.texts.issueMessages).toEqual(['First']);
    const edited =
      target === 'list'
        ? { ...value, note: 'changed' }
        : {
            groups: [first, { id: 'two', conditions: [{ id: '0', limit: 2 }] }],
          };
    config.update((c) => ({ ...c, value: edited, text: translate('Second') }));
    await fixture.whenStable();
    expect(current().snapshot).toBe(original.snapshot);
    expect(current().texts.issueMessages).toEqual(['Second']);
    const texts = current().texts;
    config.update((c) => ({ ...c, text: translate('Second') }));
    await fixture.whenStable();
    expect(current().texts).toBe(texts);
  },
);

it('tracks parent labels through child edits and reactive resolver changes', async () => {
  const language = signal('en');
  TestBed.configureTestingModule({
    providers: [
      provideSchemaControls({ frame: Frame, controls: {}, item: Row }),
      provideSchemaTextResolver({
        resolve(source, context) {
          if (context.member !== 'item-label' || 'instance' in context)
            return source;
          const limit = context.item.fields.at(-1)?.presence;
          return (
            language() +
            ' ' +
            String(limit?.kind === 'value' ? limit.value : '')
          );
        },
      }),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  const config = fixture.componentInstance.config;
  const group = documentWith(2).groups[0]!;
  const setLimits = async (first: number, last: number) => {
    config.update((c) => ({
      ...c,
      value: {
        groups: [
          {
            ...group,
            conditions: [
              { id: '0', limit: first },
              { id: '1', limit: last },
            ],
          },
        ],
      },
    }));
    await fixture.whenStable();
  };
  const row = () => parents.get('one')!;
  await setLimits(0, 1);
  expect(row().texts.label).toBe('en 1');
  const texts = row().texts;
  await setLimits(9, 1);
  expect(row().texts).toBe(texts);
  await setLimits(9, 200);
  expect(row().texts.label).toBe('en 200');
  language.set('it');
  await fixture.whenStable();
  expect(row().texts.label).toBe('it 200');
});
