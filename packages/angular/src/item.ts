// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

export { SchemaItemDirective } from './selected.directive.js';
export type { SchemaItemConfig } from './item-binding.js';
export type { SchemaText } from './text.js';
export type { SchemaSectionModel } from './presentation-container.js';
export {
  SchemaPresentationEntryOutletComponent,
  SchemaPresentationPanelOutletComponent,
} from './presentation-outlets.js';
export { provideSchemaControls } from './controls/application.js';
export { SchemaControlOutlet } from './controls/field.js';
export {
  SCHEMA_CONTROL,
  SCHEMA_CONTROLS,
  controlName,
  controlFor,
  type SchemaFieldDefinition,
  type SchemaControlState,
  type SchemaOption,
  type SchemaInputs,
  type SchemaControl,
  type SchemaControls,
  type SchemaObjectModel,
  type SchemaCollectionModel,
  type SchemaItemModel,
  type SchemaWizardModel,
  type SchemaWizardStepModel,
} from './controls/config.js';
export { provideSchemaItemControls } from './controls/item.js';
export {
  revealField,
  type RevealFieldResult,
  type RevealFieldOptions,
} from './navigation.js';
