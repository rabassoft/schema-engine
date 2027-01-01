import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { compileFormDefinition } from '@rabassoft/schema-engine';
import { SchemaItemDirective } from '@rabassoft/schema-engine-angular';
import { orderControls, OrderTyping } from '../src/app/order-controls.js';
import { OrderFilter } from '../src/app/order-filter.js';

const properties = Object.fromEntries(
  Array.from({ length: 60 }, (_, i) => [
    'extra' + i,
    { type: 'string', title: 'Etiquétá ' + i },
  ]),
);
const schema = {
  type: 'object',
  properties: {
    columns: {
      type: 'array',
      items: {
        type: 'object',
        required: ['field'],
        properties: { field: { type: 'string' }, ...properties },
      },
    },
  },
};
const built = compileFormDefinition({
  schema,
  collectionPolicies: [{ path: ['columns'], itemIdentityProperty: 'field' }],
  uiSchema: {
    fields: {
      columns: {
        item: { presentation: Object.keys(properties), unlisted: 'omit' },
      },
    },
  },
});
if (!built.success) throw new Error(JSON.stringify(built.diagnostics));
const { definition } = built;
@Component({
  imports: [SchemaItemDirective],
  template: '<form [schemaItem]="config"></form>',
})
class Sheet {
  readonly config = {
    schema,
    definition,
    value: { columns: [{ field: 'a' }] },
    collection: ['columns'] as const,
    itemId: 'a',
  };
}

it('discovers sixty generated controls and their labels without a search index supplied by the owner', async () => {
  TestBed.resetTestingModule();
  const filter = new OrderFilter(() => []);
  TestBed.configureTestingModule({
    providers: [
      orderControls(),
      OrderTyping,
      { provide: OrderFilter, useValue: filter },
    ],
  });
  const fixture = TestBed.createComponent(Sheet);
  try {
    fixture.detectChanges();
    await fixture.whenStable();
    expect(filter.counts().matches).toBe(60);
    const controls = () =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll(
          '.property:not([hidden]) label',
        ),
        (label) => label.textContent,
      );
    filter.query.set('  ETIQUETA 59 ');
    await fixture.whenStable();
    expect(controls()).toEqual(['Etiquétá 59']);
    filter.query.set('extra4');
    await fixture.whenStable();
    expect(controls()).toHaveLength(11);
    expect(filter.counts().matches).toBe(11);
  } finally {
    fixture.destroy();
  }
  expect(filter.counts().matches).toBe(0);
});
