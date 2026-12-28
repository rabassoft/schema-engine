// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import { provideSchemaEngineAngularNative } from '../native/provider.js';
import type { CheckedControls, Wrappers } from './config.js';
import { registerControls } from './registration.js';
export function provideSchemaControls<C extends Wrappers>(
  config: CheckedControls<C>,
) {
  return registerControls(config, provideSchemaEngineAngularNative);
}
