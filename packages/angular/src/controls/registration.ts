// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  Component,
  inject,
  input,
  type EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import {
  provideSchemaPresentationContainer,
  type AngularPresentationContainerRenderModel,
} from '../presentation-container.js';
import type { AngularRendererRegistration } from '../renderer.js';
import {
  controlFor,
  controlName,
  SCHEMA_CONTROLS,
  type SchemaControls,
  type SchemaFieldDefinition,
} from './config.js';
import { SchemaGenericField } from './field.js';

@Component({
  selector: 'schema-control-section',
  imports: [NgComponentOutlet],
  template:
    '<ng-container *ngComponentOutlet="renderer; inputs: { section: presentation() }" />',
})
class SchemaControlSection {
  readonly presentation =
    input.required<AngularPresentationContainerRenderModel>();
  protected readonly renderer = inject(SCHEMA_CONTROLS).section!;
}

@Component({
  selector: 'schema-control-panels',
  imports: [NgComponentOutlet],
  template:
    '<ng-container *ngComponentOutlet="renderer(); inputs: { presentation: presentation() }" />',
})
class SchemaControlPanels {
  readonly presentation =
    input.required<AngularPresentationContainerRenderModel>();
  private readonly config = inject(SCHEMA_CONTROLS);
  protected renderer() {
    return this.presentation().kind === 'tabs'
      ? this.config.tabs!
      : this.config.accordion!;
  }
}

export function registerControls(
  config: SchemaControls,
  provideFields: (
    ...fields: AngularRendererRegistration[]
  ) => EnvironmentProviders,
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: SCHEMA_CONTROLS, useValue: config },
    ...(config.tabs || config.accordion
      ? [
          provideSchemaPresentationContainer({
            id: 'schema-control-panels',
            renderer: SchemaControlPanels,
            tester: ({ kind }) =>
              (kind === 'tabs' || kind === 'accordion') && config[kind]
                ? 100
                : null,
          }),
        ]
      : []),
    ...(config.section
      ? [
          provideSchemaPresentationContainer({
            id: 'schema-control-section',
            renderer: SchemaControlSection,
            tester: (definition) =>
              definition.kind === 'section' ? 100 : null,
          }),
        ]
      : []),
    provideFields({
      id: 'schema-generic',
      renderer: SchemaGenericField,
      tester: (field: SchemaFieldDefinition) => {
        if (
          (field.nullable && !config.emptyNull) ||
          ('fixedValue' in field && field.fixedValue !== undefined)
        )
          return null;
        return controlFor(config, controlName(config, field)) ? 100 : null;
      },
    }),
  ]);
}
