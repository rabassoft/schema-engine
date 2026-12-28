// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import { Component, forwardRef } from '@angular/core';
import { AngularTextProjector } from './text.js';
import { FullFormBinding } from './full-form-binding.js';
import { FormBinding, ITEM_CONTENT } from './form-binding.js';
import {
  SchemaPresentationOutletComponent,
  COLLECTION_VIEWS,
} from './node-outlet.js';
import { collectionViews } from './collection-views.js';
import { SchemaWizardOutletComponent } from './wizard.js';
export type { AngularControlledFormConfig } from './form-binding.js';

@Component({
  selector: '[schemaForm]',
  providers: [
    AngularTextProjector,
    {
      provide: FormBinding,
      useExisting: forwardRef(() => SchemaFormDirective),
    },
    {
      provide: FullFormBinding,
      useExisting: forwardRef(() => SchemaFormDirective),
    },
    { provide: COLLECTION_VIEWS, useFactory: collectionViews },
  ],
  exportAs: 'schemaForm',
  standalone: true,
  imports: [SchemaPresentationOutletComponent, SchemaWizardOutletComponent],
  template: `
    @if (wizardProjection(); as projected) {
      <schema-wizard-outlet
        [wizard]="projected.wizard"
        [definition]="projected.definition"
        [snapshot]="projected.snapshot"
      />
    } @else {
      ${ITEM_CONTENT}
    }
    <ng-content />
  `,
})
export class SchemaFormDirective<
  TData extends object,
> extends FullFormBinding<TData> {}
