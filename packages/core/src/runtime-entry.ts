// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

export {
  loadFormDefinition,
  type FormDefinitionArtifact,
  type FormDefinitionExpectation,
} from './portable.js';
export { createControlledFormRuntime } from './runtime.js';
export { applyFormOperation, applyOperation } from './operations.js';
export {
  createItemSession,
  type ItemIssue,
  type ItemSelection,
  type ItemProjection,
  type ItemApplication,
  type ItemSession,
} from './item-session.js';
export type {
  CompileFormResult,
  FormDefinition,
  FormOperation,
  FormRuntime,
  ControlledFormRuntimeOptions,
  Diagnostic,
} from './contracts.js';
