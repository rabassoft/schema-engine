// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Component, forwardRef } from '@angular/core';
import { createSelectionRuntime } from '@rabassoft/schema-engine/selection';
import { AngularTextProjector } from './text.js';
import { SchemaPresentationOutletComponent } from './node-outlet.js';
import { FormBinding, ITEM_CONTENT } from './form-binding.js';
import { ItemBinding, ITEM_TEMPLATE } from './item-binding.js';
@Component({
  selector: '[schemaForm]',
  standalone: true,
  imports: [SchemaPresentationOutletComponent],
  providers: [
    AngularTextProjector,
    { provide: FormBinding, useExisting: forwardRef(() => SelectedForm) },
  ],
  template: ITEM_CONTENT,
})
export class SelectedForm extends FormBinding<object> {
  protected override readonly createRuntime: typeof createSelectionRuntime<object> =
    createSelectionRuntime;
}
@Component({
  selector: '[schemaItem]',
  exportAs: 'schemaItem',
  host: { 'data-schema-selected': '' },
  standalone: true,
  imports: [SelectedForm],
  template: ITEM_TEMPLATE,
})
export class SchemaItemDirective<
  TData extends object,
  const TPath extends readonly string[] = readonly string[],
> extends ItemBinding<TData, TPath> {}
