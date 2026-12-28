// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  type EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideSchemaEngineAngularNative } from '../native/provider.js';
import {
  controlFor,
  controlName,
  SCHEMA_CONTROLS,
  type SchemaControls,
  type SchemaFieldDefinition,
} from './config.js';
import { SchemaGenericField } from './field.js';

export function provideSchemaControls(
  config: SchemaControls,
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: SCHEMA_CONTROLS, useValue: config },
    provideSchemaEngineAngularNative({
      id: 'schema-generic',
      renderer: SchemaGenericField,
      tester: (field: SchemaFieldDefinition) => {
        if (
          (field.nullable && !config.emptyNull) ||
          ('fixedValue' in field && field.fixedValue !== undefined) ||
          ('enabledWhen' in field && field.enabledWhen)
        )
          return null;
        return controlFor(config, controlName(config, field)) ? 100 : null;
      },
    }),
  ]);
}
