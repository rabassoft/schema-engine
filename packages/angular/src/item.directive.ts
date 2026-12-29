// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Component } from '@angular/core';
import { SelectedForm } from './selected.directive.js';
import { ItemBinding, ITEM_TEMPLATE } from './item-binding.js';
export type { SchemaItemConfig } from './item-binding.js';
@Component({
  selector: '[schemaItem]',
  exportAs: 'schemaItem',
  standalone: true,
  imports: [SelectedForm],
  template: ITEM_TEMPLATE,
})
export class SchemaItemDirective<
  TData extends object,
  const TPath extends readonly string[] = readonly string[],
> extends ItemBinding<TData, TPath> {}
