// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import { provideSchemaEngineAngular } from '../provider.js';
import type { SchemaControls } from './config.js';
import { registerControls } from './registration.js';
export function provideSchemaControls(config: SchemaControls) {
  return registerControls(config, provideSchemaEngineAngular);
}
