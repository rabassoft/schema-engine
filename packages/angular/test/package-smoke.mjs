import assert from 'node:assert/strict';
import '@angular/compiler';
import { Injector, createEnvironmentInjector } from '@angular/core';
import {
  compileFormDefinition,
  createControlledFormRuntime,
} from '@rabassoft/schema-engine';
import * as light from '@rabassoft/schema-engine-angular/item';
import * as angularApi from '@rabassoft/schema-engine-angular';
import {
  AngularRendererResolver,
  SchemaPresentationEntryOutletComponent,
  SchemaPresentationPanelOutletComponent,
  SchemaPrimitiveArrayRendererComponent,
  SchemaBooleanRendererComponent,
  SchemaFixedValueRendererComponent,
  SchemaFieldOutletDirective,
  SchemaFormDirective,
  SchemaNumberRendererComponent,
  SchemaStringEnumArrayRendererComponent,
  SchemaStringEnumRendererComponent,
  SchemaStringRendererComponent,
  provideSchemaEngineAngular,
  provideSchemaEngineAngularNative,
  provideSchemaRenderer,
  provideSchemaPresentationContainer,
  provideSchemaTextResolver,
} from '@rabassoft/schema-engine-angular';

assert.equal(typeof AngularRendererResolver, 'function');
assert.equal(typeof SchemaFormDirective, 'function');
assert.equal(typeof SchemaFormDirective.ɵcmp, 'object');
// The abstract binding inherits Angular directive metadata.
assert.equal(Object.hasOwn(SchemaFormDirective, 'ɵdir'), false);
assert.equal(typeof light.provideSchemaItemControls, 'function');
assert.equal(light.revealField, angularApi.revealField);
assert.equal(light.SCHEMA_CONTROL, angularApi.SCHEMA_CONTROL);
assert.equal(typeof light.SchemaItemDirective.ɵcmp, 'object');
assert.equal(typeof light.provideSchemaControls, 'function');
assert.equal(typeof SchemaFieldOutletDirective, 'function');
assert.equal(typeof provideSchemaEngineAngular, 'function');
assert.equal(typeof provideSchemaRenderer, 'function');
assert.equal(typeof provideSchemaEngineAngularNative, 'function');
assert.equal(typeof provideSchemaTextResolver, 'function');
assert.equal(typeof provideSchemaPresentationContainer, 'function');
assert.equal(typeof SchemaPresentationEntryOutletComponent, 'function');
assert.equal(typeof SchemaPresentationPanelOutletComponent, 'function');
assert.equal(typeof SchemaPrimitiveArrayRendererComponent, 'function');
assert.equal(typeof SchemaStringRendererComponent, 'function');
assert.equal(typeof SchemaStringEnumRendererComponent, 'function');
assert.equal(typeof SchemaStringEnumArrayRendererComponent, 'function');
assert.equal(typeof SchemaNumberRendererComponent, 'function');
assert.equal(typeof SchemaBooleanRendererComponent, 'function');
assert.equal(typeof SchemaFixedValueRendererComponent, 'function');
assert.deepEqual(Object.keys(angularApi).sort(), [
  'AngularRendererResolver',
  'SCHEMA_CONTROL',
  'SCHEMA_CONTROLS',
  'SCHEMA_TEXT_RESOLVER',
  'SchemaBooleanRendererComponent',
  'SchemaControlOutlet',
  'SchemaFieldOutletDirective',
  'SchemaFixedValueRendererComponent',
  'SchemaFormDirective',
  'SchemaItemDirective',
  'SchemaNumberRendererComponent',
  'SchemaPresentationEntryOutletComponent',
  'SchemaPresentationPanelOutletComponent',
  'SchemaPrimitiveArrayRendererComponent',
  'SchemaStringEnumArrayRendererComponent',
  'SchemaStringEnumRendererComponent',
  'SchemaStringRendererComponent',
  'SchemaStructuredValueRendererComponent',
  'controlFor',
  'controlName',
  'provideSchemaControls',
  'provideSchemaEngineAngular',
  'provideSchemaEngineAngularNative',
  'provideSchemaPresentationContainer',
  'provideSchemaRenderer',
  'provideSchemaTextResolver',
  'provideStructuredControls',
  'revealField',
]);
assert.equal('SCHEMA_RENDERER_REGISTRATIONS' in angularApi, false);
assert.equal(
  'SCHEMA_PRESENTATION_CONTAINER_REGISTRATIONS' in angularApi,
  false,
);
assert.equal('AngularPresentationContainerResolver' in angularApi, false);
assert.equal('PresentationContainerHostFactory' in angularApi, false);
assert.equal('nativeRegistrations' in angularApi, false);
assert.equal('sentinelToken' in angularApi, false);
assert.equal('choiceToken' in angularApi, false);
assert.equal('SchemaNodeOutletComponent' in angularApi, false);
assert.equal('ObjectHostFactory' in angularApi, false);
assert.equal('CollectionHostFactory' in angularApi, false);
assert.equal('ItemHostFactory' in angularApi, false);
assert.equal('AngularObjectTextSnapshot' in angularApi, false);
assert.equal('AngularCollectionTextSnapshot' in angularApi, false);
assert.equal('FIELD_INSTANCE_CONTEXT' in angularApi, false);
assert.equal('WizardHostFactory' in angularApi, false);
assert.equal('WizardStepHostFactory' in angularApi, false);
assert.equal('SchemaWizardHostComponent' in angularApi, false);
assert.equal('SchemaWizardStepHostComponent' in angularApi, false);

for (const method of [
  'getItemSnapshot',
  'getCollectionNodeSnapshot',
  'requestSetItemValue',
  'requestRemoveItemValue',
  'requestInsertItem',
  'requestRemoveItem',
  'requestMoveItem',
  'retryAsyncValidation',
  'requestWizardPrevious',
  'requestWizardNext',
  'requestWizardComplete',
  'rejectWizardIntention',
  'confirmWizardSelection',
  'confirmOperation',
]) {
  assert.equal(typeof SchemaFormDirective.prototype[method], 'function');
}

const injector = createEnvironmentInjector(
  [provideSchemaEngineAngular()],
  Injector.NULL,
);
const resolver = injector.get(AngularRendererResolver);
assert.equal(resolver.ready, true);
injector.destroy();

const conditionalSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    active: { type: 'boolean' },
    ready: { type: 'boolean' },
    target: { type: 'string' },
  },
};
const conditionalDefinition = compileFormDefinition({
  schema: conditionalSchema,
  uiSchema: {
    fields: {
      target: {
        enabledWhen: {
          operator: 'any',
          conditions: [
            { path: ['active'], equals: true },
            { path: ['ready'], equals: true },
          ],
        },
      },
    },
  },
});
assert.equal(conditionalDefinition.success, true);
if (!conditionalDefinition.success)
  throw new Error('Conditional package compilation failed');
const conditionalValue = { active: false, ready: false, target: 'kept' };
const conditionalRuntime = createControlledFormRuntime({
  formId: 'angular-conditional-package-smoke',
  definition: conditionalDefinition.definition,
  schema: conditionalSchema,
  value: conditionalValue,
  baselineValue: conditionalValue,
  locale: 'en',
  validator: { validate: () => ({ valid: true, issues: [] }) },
});
assert.equal(conditionalRuntime.success, true);
if (!conditionalRuntime.success)
  throw new Error('Conditional package runtime failed');
assert.deepEqual(
  conditionalRuntime.runtime.getFieldSnapshot(['target']),
  conditionalRuntime.runtime.getSnapshot().fields[2],
);
assert.equal(
  conditionalRuntime.runtime.getFieldSnapshot(['target'])?.enabled,
  false,
);
assert.equal(
  conditionalRuntime.runtime.requestSetValue(['target'], 'stale').diagnostics[0]
    ?.parameters.reason,
  'disabled',
);
assert.equal(
  conditionalRuntime.runtime.updateExternalState({
    value: { ...conditionalValue, ready: true },
  }).success,
  true,
);
assert.equal(
  conditionalRuntime.runtime.getFieldSnapshot(['target'])?.enabled,
  true,
);
conditionalRuntime.runtime.dispose();

const discriminatedObjectSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    pet: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: ['cat', 'dog'] },
        name: { type: 'string' },
      },
      required: ['kind'],
      oneOf: [
        {
          type: 'object',
          properties: {
            kind: { type: 'string', const: 'cat' },
            lives: { type: 'integer' },
          },
          required: ['kind', 'lives'],
        },
        {
          type: 'object',
          properties: {
            kind: { type: 'string', const: 'dog' },
            barkVolume: { type: 'number' },
          },
          required: ['kind'],
        },
      ],
    },
  },
};
const discriminatedObjectDefinition = compileFormDefinition({
  schema: discriminatedObjectSchema,
});
assert.equal(discriminatedObjectDefinition.success, true);
if (!discriminatedObjectDefinition.success)
  throw new Error('Discriminated object package compilation failed');
const discriminatedObjectValue = {
  pet: { kind: 'cat', name: 'Milo', lives: 9, barkVolume: 4 },
};
const discriminatedObjectRuntime = createControlledFormRuntime({
  formId: 'angular-discriminated-object-package-smoke',
  definition: discriminatedObjectDefinition.definition,
  schema: discriminatedObjectSchema,
  value: discriminatedObjectValue,
  baselineValue: discriminatedObjectValue,
  locale: 'en',
  validator: { validate: () => ({ valid: true, issues: [] }) },
});
assert.equal(discriminatedObjectRuntime.success, true);
if (!discriminatedObjectRuntime.success)
  throw new Error('Discriminated object package runtime failed');
assert.deepEqual(
  discriminatedObjectRuntime.runtime.getNodeSnapshot(['pet'])?.selection,
  { kind: 'active', discriminatorValue: 'cat' },
);
assert.equal(
  discriminatedObjectRuntime.runtime.requestSetValue(['pet', 'barkVolume'], 8)
    .diagnostics[0]?.code,
  'INACTIVE_OBJECT_ALTERNATIVE_TARGET',
);
discriminatedObjectRuntime.runtime.dispose();

const stringEnumArrayDefinition = compileFormDefinition({
  schema: {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    properties: {
      roles: {
        type: 'array',
        items: { type: 'string', enum: ['reader', 'editor'] },
        uniqueItems: true,
      },
    },
  },
});
assert.equal(stringEnumArrayDefinition.success, true);
if (!stringEnumArrayDefinition.success)
  throw new Error('String-enum array package compilation failed');
const nativeInjector = createEnvironmentInjector(
  [provideSchemaEngineAngularNative()],
  Injector.NULL,
);
const stringEnumArrayResolution = nativeInjector
  .get(AngularRendererResolver)
  .resolve(stringEnumArrayDefinition.definition.fields[0]);
assert.equal(stringEnumArrayResolution.success, true);
assert.equal(
  stringEnumArrayResolution.registration?.id,
  'native-string-enum-array',
);
assert.equal(
  stringEnumArrayResolution.registration?.renderer,
  SchemaStringEnumArrayRendererComponent,
);
nativeInjector.destroy();

// Exercise declaration emit, which a noEmit type check does not cover.
const { default: ts } = await import('typescript');
const consumer = ts.createProgram(['test/selection.typecheck.ts'], {
  module: ts.ModuleKind.NodeNext,
  target: ts.ScriptTarget.ES2022,
  declaration: true,
  emitDeclarationOnly: true,
  strict: true,
  exactOptionalPropertyTypes: true,
  skipLibCheck: true,
});
let declarations;
const emitted = consumer.emit(undefined, (file, content) => {
  if (file.endsWith('selection.typecheck.d.ts')) declarations = content;
});
assert.deepEqual(
  [...consumer.getSemanticDiagnostics(), ...emitted.diagnostics].map((d) =>
    ts.flattenDiagnosticMessageText(d.messageText, '\n'),
  ),
  [],
);
assert.ok(declarations);
assert.doesNotMatch(declarations, /selection-runtime|node_modules/);
