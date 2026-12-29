// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { type EnvironmentProviders } from '@angular/core';
import { nativePresentationContainerProviders } from './native/presentation-containers.js';
import { type AngularRendererRegistration } from './renderer.js';

import { provideFields } from './field-providers.js';
export function provideSchemaEngineAngular(
  ...registrations: readonly AngularRendererRegistration[]
): EnvironmentProviders {
  return provideFields(nativePresentationContainerProviders(), registrations);
}
