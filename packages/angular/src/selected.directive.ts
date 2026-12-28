// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import { Component, forwardRef } from '@angular/core';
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
export class SelectedForm extends FormBinding<object> {}
@Component({
  selector: '[schemaItem]',
  host: { 'data-schema-selected': '' },
  standalone: true,
  imports: [SelectedForm],
  template: ITEM_TEMPLATE,
})
export class SchemaItemDirective<
  TData extends object,
> extends ItemBinding<TData> {}
