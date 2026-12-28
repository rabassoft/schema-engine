// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import { Component } from '@angular/core';
import { SchemaFormDirective } from './form.directive.js';
import { ItemBinding, ITEM_TEMPLATE } from './item-binding.js';
export type { SchemaItemConfig } from './item-binding.js';
@Component({
  selector: '[schemaItem]',
  standalone: true,
  imports: [SchemaFormDirective],
  template: ITEM_TEMPLATE,
})
export class SchemaItemDirective<
  TData extends object,
> extends ItemBinding<TData> {}
