// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type {
  FormNodeDefinition,
  FormNodeTemplate,
  PresentationEntryDefinition,
} from '@rabassoft/schema-engine';
import type {
  AngularPresentationContainerDefinition,
  AngularPresentationContainerRegistration,
  AngularPresentationContainerRenderer,
  AngularPresentationContainerRenderModel,
} from '../presentation-container.js';
import { SchemaPresentationEntryOutletComponent } from '../presentation-outlets.js';

@Component({
  selector: 'schema-native-presentation-section',
  standalone: true,
  imports: [SchemaPresentationEntryOutletComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (section(); as model) {
      <fieldset>
        <legend [id]="model.legendId">{{ model.label }}</legend>
        @if (model.definition.columns) {
          <div
            style="display:grid"
            [style.grid-template-columns]="
              'repeat(' + model.columns + ', minmax(0, 1fr))'
            "
          >
            @for (item of model.items; track item.definition) {
              <div
                [hidden]="!item.visible"
                [style.grid-column]="'span ' + item.span"
              >
                <schema-presentation-entry-outlet [entry]="item.child" />
              </div>
            }
          </div>
        } @else {
          @for (child of model.definition.children; track entryKey(child)) {
            <schema-presentation-entry-outlet [entry]="child" />
          }
        }
      </fieldset>
    }
  `,
})
export class NativePresentationSectionComponent implements AngularPresentationContainerRenderer {
  readonly presentation =
    input.required<AngularPresentationContainerRenderModel>();
  protected readonly section = () => {
    const model = this.presentation();
    return model.kind === 'section' ? model : undefined;
  };
  protected entryKey(
    entry: PresentationEntryDefinition<FormNodeDefinition | FormNodeTemplate>,
  ): string {
    return entry.kind === 'form-node' ? entry.node.key : entry.key;
  }
}

@Component({
  selector: 'schema-native-presentation-grid',
  standalone: true,
  imports: [SchemaPresentationEntryOutletComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host [data-schema-presentation-grid] {
      display: grid;
      grid-template-columns: repeat(var(--schema-grid-columns), minmax(0, 1fr));
    }
    :host [data-schema-presentation-grid-cell] {
      grid-column: span var(--schema-grid-span);
    }
    @media (max-width: 40rem) {
      :host [data-schema-presentation-grid] {
        grid-template-columns: minmax(0, 1fr);
      }
      :host [data-schema-presentation-grid-cell] {
        grid-column: span 1;
      }
    }
  `,
  template: `
    @if (grid(); as model) {
      <div
        role="group"
        data-schema-presentation-grid
        [id]="model.gridId"
        [attr.aria-label]="model.label"
        [style.--schema-grid-columns]="model.definition.columns"
      >
        @for (item of model.items; track item.definition.key) {
          <div
            data-schema-presentation-grid-cell
            [id]="item.cellId"
            [hidden]="!item.visible"
            [style.--schema-grid-span]="item.definition.span"
          >
            <schema-presentation-entry-outlet [entry]="item.definition.child" />
          </div>
        }
      </div>
    }
  `,
})
export class NativePresentationGridComponent implements AngularPresentationContainerRenderer {
  readonly presentation =
    input.required<AngularPresentationContainerRenderModel>();
  protected readonly grid = () => {
    const model = this.presentation();
    return model.kind === 'grid' ? model : undefined;
  };
}

export const sectionRegistration: AngularPresentationContainerRegistration =
  Object.freeze({
    id: 'native-section',
    renderer: NativePresentationSectionComponent,
    tester: (definition: AngularPresentationContainerDefinition) =>
      definition.kind === 'section' ? 0 : null,
  });
export const gridRegistration: AngularPresentationContainerRegistration =
  Object.freeze({
    id: 'native-grid',
    renderer: NativePresentationGridComponent,
    tester: (definition: AngularPresentationContainerDefinition) =>
      definition.kind === 'grid' ? 0 : null,
  });
