// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

export {
  loadFormDefinition,
  type FormDefinitionArtifact,
  type FormDefinitionExpectation,
} from './portable.js';
export {
  createSelectionRuntime,
  type SelectionRuntime,
  type SelectionRuntimeOptions,
  type SelectionExternalStateUpdate,
  type CreateSelectionRuntimeResult,
} from './selection-runtime.js';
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
  FieldPresence,
  FieldRuntimeSnapshot,
  FormRuntimeSnapshot,
  FormOperation,
  ControlledFormRuntimeOptions,
  Diagnostic,
} from './contracts.js';
export {
  getFieldChange,
  getChangedFields,
  requestFieldRestore,
  type FieldChange,
} from './internal/field-restoration.js';
export {
  getFormChanges,
  type FormChange,
  type FormChangeDiagnostic,
  type FormChangePath,
  type FormChanges,
} from './internal/form-changes.js';
export {
  getUnrepresentedIssues,
  inspectFieldState,
  type FieldInspection,
  type FailedConditionGroup,
  type FailedPredicate,
  type UnrepresentedIssue,
} from './internal/field-inspection.js';
export {
  locateField,
  type FieldLocation,
  type FieldContainer,
} from './internal/field-location.js';
