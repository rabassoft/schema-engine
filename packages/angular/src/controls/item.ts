// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type { EnvironmentProviders } from '@angular/core';
import { provideFields } from '../field-providers.js';
import {
  sectionRegistration,
  gridRegistration,
} from '../native/basic-containers.js';
import { provideSchemaPresentationContainer } from '../presentation-container.js';
import type { CheckedControls, Wrappers } from './config.js';
import { registerControls } from './registration.js';

export function provideSchemaItemControls<C extends Wrappers>(
  config: CheckedControls<C>,
): EnvironmentProviders {
  return registerControls(config, (...fields) =>
    provideFields(
      [
        provideSchemaPresentationContainer(sectionRegistration),
        provideSchemaPresentationContainer(gridRegistration),
      ],
      fields,
    ),
  );
}
