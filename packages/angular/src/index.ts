// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

export { AngularRendererResolver, provideSchemaRenderer } from './renderer.js';
export { provideSchemaEngineAngular } from './provider.js';
export {
  SchemaItemDirective,
  type SchemaItemConfig,
} from './item.directive.js';
export type { SchemaText } from './text.js';
export { SchemaFormDirective } from './form.directive.js';
export { SchemaFieldOutletDirective } from './field-outlet.directive.js';
export { SchemaPrimitiveArrayRendererComponent } from './native/primitive-array-renderer.js';
export { SchemaStringRendererComponent } from './native/string-renderer.js';
export { SchemaStringEnumRendererComponent } from './native/string-enum-renderer.js';
export { SchemaStringEnumArrayRendererComponent } from './native/string-enum-array-renderer.js';
export { SchemaNumberRendererComponent } from './native/number-renderer.js';
export { SchemaBooleanRendererComponent } from './native/boolean-renderer.js';
export { SchemaFixedValueRendererComponent } from './native/fixed-value-renderer.js';
export { provideSchemaEngineAngularNative } from './native/provider.js';
export { SCHEMA_TEXT_RESOLVER, provideSchemaTextResolver } from './text.js';
export { provideSchemaPresentationContainer } from './presentation-container.js';
export {
  SchemaPresentationEntryOutletComponent,
  SchemaPresentationPanelOutletComponent,
} from './presentation-outlets.js';
export type {
  AngularFieldRenderer,
  AngularRendererRegistration,
  AngularRendererType,
  RendererResolutionResult,
  RendererTester,
} from './renderer.js';
export type { AngularControlledFormConfig } from './form.directive.js';
export type { AngularFieldTextSnapshot } from './text.js';
export type {
  SchemaSectionModel,
  AngularPresentationContainerDefinition,
  AngularPresentationContainerRegistration,
  AngularPresentationContainerRenderer,
  AngularPresentationContainerRendererType,
  AngularPresentationContainerRenderModel,
  AngularPresentationContainerTester,
} from './presentation-container.js';
export { SchemaStructuredValueRendererComponent } from './native/structured-value-renderer.js';
export {
  provideStructuredControls,
  type StructuredControlContext,
  type StructuredControlPresentation,
  type StructuredScalarControl,
} from './native/structured-controls.js';

export { provideSchemaControls } from './controls/provide.js';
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
export {
  revealField,
  type RevealFieldResult,
  type RevealFieldOptions,
} from './navigation.js';
