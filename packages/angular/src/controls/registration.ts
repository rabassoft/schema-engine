// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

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
  MISSING_CHOICE,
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
  const missing = new WeakMap<SchemaFieldDefinition, string>();
  return makeEnvironmentProviders([
    { provide: MISSING_CHOICE, useValue: missing },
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
        missing.delete(field);
        if (
          (field.nullable && !config.emptyNull) ||
          ('fixedValue' in field && field.fixedValue !== undefined)
        )
          return null;
        const choice = controlName(config, field);
        if (choice.missing) missing.set(field, choice.missing);
        return controlFor(config, choice.name) ? 100 : null;
      },
    }),
  ]);
}
