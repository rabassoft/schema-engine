// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  makeEnvironmentProviders,
  type EnvironmentProviders,
  type Provider,
} from '@angular/core';
import { AngularPresentationContainerResolver } from './presentation-container.js';
import {
  AngularRendererResolver,
  provideSchemaRenderer,
  type AngularRendererRegistration,
} from './renderer.js';

export function provideFields(
  containers: readonly Provider[],
  registrations: readonly AngularRendererRegistration[],
): EnvironmentProviders {
  return makeEnvironmentProviders([
    AngularRendererResolver,
    AngularPresentationContainerResolver,
    ...containers,
    ...registrations.map((registration) => provideSchemaRenderer(registration)),
  ]);
}
