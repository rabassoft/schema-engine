// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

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
