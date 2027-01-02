// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { compileFormDefinition } from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  provideSchemaEngineAngularNative,
} from '@rabassoft/schema-engine-angular';
import { SchemaItemDirective } from '@rabassoft/schema-engine-angular/item';

const {
  document,
  options: { editor, layout },
} = globalThis;
const item = editor === 'item';
const fields = ['a', 'b'];
const presentation = [
  {
    kind: layout,
    id: 'block',
    label: 'Block',
    ...(layout === 'tabs'
      ? {
          panels: fields.map((id) => ({
            kind: 'panel',
            id,
            label: id,
            children: [id],
          })),
        }
      : { children: fields }),
  },
];
const row = {
  type: 'object',
  required: ['id'],
  properties: {
    id: { type: 'string' },
    a: { type: 'string' },
    b: { type: 'string' },
  },
};
const schema = item
  ? { type: 'object', properties: { rows: { type: 'array', items: row } } }
  : row;
schema.$schema = 'https://json-schema.org/draft/2020-12/schema';
const ui = { unlisted: 'omit', presentation };
const compiled = compileFormDefinition({
  schema,
  uiSchema: item ? { fields: { rows: { item: ui } } } : ui,
  ...(item
    ? { collectionPolicies: [{ path: ['rows'], itemIdentityProperty: 'id' }] }
    : {}),
});
if (!compiled.success || compiled.diagnostics.length)
  throw Error(JSON.stringify(compiled.diagnostics));
const data = { id: 'one', a: 'First', b: 'Second' };
const value = item ? { rows: [data] } : data;
class Host {
  open = signal(false);
  diagnostics = 0;
  config = {
    schema,
    value,
    baselineValue: value,
    definition: compiled.definition,
    formId: 'cycles',
    locale: 'en',
    validator: { validate: () => ({ valid: true, issues: [] }) },
    ...(item ? { collection: ['rows'], itemId: 'one' } : {}),
  };
}
Component({
  selector: 'cycle-app',
  imports: [item ? SchemaItemDirective : SchemaFormDirective],
  template:
    '@if (open()) { <form [' +
    (item ? 'schemaItem' : 'schemaForm') +
    ']="config" (schemaDiagnostics)="diagnostics = diagnostics + 1"></form> }',
})(Host);

globalThis.ready = bootstrapApplication(Host, {
  providers: [provideSchemaEngineAngularNative()],
}).then((app) => {
  const host = app.components[0].instance;
  globalThis.cycles = async (count) => {
    for (let i = 0; i < count; i++) {
      host.open.set(true);
      app.tick();
      await app.whenStable();
      const inputs = document.querySelectorAll('form input');
      if (
        inputs.length !== 2 ||
        inputs[0].value !== 'First' ||
        inputs[1].value !== 'Second' ||
        document.querySelectorAll('[role=tab]').length !==
          (layout === 'tabs' ? 2 : 0)
      )
        throw Error('Invalid mount ' + editor + ' ' + layout);
      host.open.set(false);
      app.tick();
      await app.whenStable();
      if (document.querySelector('form')) throw Error('Form still mounted');
    }
    return { diagnostics: host.diagnostics };
  };
});
