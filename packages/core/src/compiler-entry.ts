// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

export { compileFormDefinition } from './compiler.js';
export {
  serializeFormDefinition,
  type FormDefinitionArtifact,
} from './portable.js';
export type {
  CompileFormDefinitionInput,
  CompileFormResult,
  FormDefinition,
  UiSchema,
  Diagnostic,
} from './contracts.js';
