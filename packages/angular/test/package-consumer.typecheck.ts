import type { FormRuntime, ValidationSnapshot } from '@rabassoft/schema-engine';
import type {
  SchemaFormDirective,
  SchemaControls,
} from '@rabassoft/schema-engine-angular';

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
type Assert<T extends true> = T;
type Method =
  | 'getChildCollectionSnapshot'
  | 'getChildItemSnapshot'
  | 'getChildNodeSnapshot'
  | 'requestSetChildItemValue'
  | 'requestRemoveChildItemValue'
  | 'requestInsertChildItem'
  | 'requestRemoveChildItem'
  | 'requestMoveChildItem'
  | 'focusChild'
  | 'blurChild'
  | 'getLineageValidationSnapshot'
  | 'showLineageValidationErrors'
  | 'resetLineageTouched';
type Core = FormRuntime<object>;
type Angular = SchemaFormDirective<object>;
type ParameterChecks = {
  [K in Method]: Equal<Parameters<Angular[K]>, Parameters<Core[K]>>;
};
type ReturnChecks = {
  [K in Exclude<Method, 'getLineageValidationSnapshot'>]: Equal<
    ReturnType<Angular[K]>,
    ReturnType<Core[K]>
  >;
};
export type ParametersMatch = Assert<Equal<ParameterChecks[Method], true>>;
export type ReturnsMatch = Assert<
  Equal<ReturnChecks[keyof ReturnChecks], true>
>;
export type OptionalLineageRead = Assert<
  Equal<
    ReturnType<Angular['getLineageValidationSnapshot']>,
    ValidationSnapshot | undefined
  >
>;

import {
  provideStructuredControls,
  type StructuredControlContext,
  type StructuredControlPresentation,
  type StructuredScalarControl,
} from '@rabassoft/schema-engine-angular';
const hint = (
  context: StructuredControlContext,
): StructuredControlPresentation => ({ label: context.label });
provideStructuredControls(hint);
export type ScalarValueChange = StructuredScalarControl['valueChange'];

export const bridgeConfig: SchemaControls = {
  frame: class {},
  controls: {
    text: {
      use: 'input',
      inputs: (state) => ({ id: state.id, options: state.options() }),
    },
  },
};

import type { InputSignal } from '@angular/core';
import type {
  SchemaObjectModel,
  SchemaCollectionModel,
  SchemaItemModel,
  SchemaWizardModel,
  SchemaWizardStepModel,
} from '@rabassoft/schema-engine-angular';
import { provideSchemaControls } from '@rabassoft/schema-engine-angular';

const wrappers = {
  object: class {
    readonly model!: SchemaObjectModel;
  },
  collection: class {
    readonly model!: InputSignal<SchemaCollectionModel>;
  },
  item: class {
    readonly model!: SchemaItemModel;
  },
  wizard: class {
    readonly model!: InputSignal<SchemaWizardModel>;
  },
  wizardStep: class {
    readonly model!: SchemaWizardStepModel;
  },
};
provideSchemaControls({ ...bridgeConfig, ...wrappers });
provideSchemaControls({
  ...bridgeConfig,
  // @ts-expect-error a collection has a different model
  object: wrappers.collection,
  // @ts-expect-error an item cannot receive a collection model
  collection: wrappers.item,
  // @ts-expect-error a wizard cannot receive an item model
  item: wrappers.wizard,
  // @ts-expect-error a step cannot receive a wizard model
  wizard: wrappers.wizardStep,
  // @ts-expect-error an object cannot receive a step model
  wizardStep: wrappers.object,
});

import { provideSchemaControls as provideItemControls } from '@rabassoft/schema-engine-angular/item';
import type { ChildArrayRuntimeSnapshot } from '@rabassoft/schema-engine';
class ChildOnly {
  readonly model!: SchemaCollectionModel & {
    snapshot: ChildArrayRuntimeSnapshot;
  };
}
class ExtraCaption {
  readonly model!: SchemaWizardModel & { caption: string };
}
const childOnly = {
  ...bridgeConfig,
  collection: ChildOnly,
} satisfies SchemaControls;
provideSchemaControls(bridgeConfig);
provideItemControls({ ...bridgeConfig, ...wrappers });
// @ts-expect-error a collection registration also receives root collections
provideSchemaControls(childOnly);
// @ts-expect-error neither provider supplies a custom caption
provideItemControls({ ...bridgeConfig, wizard: ExtraCaption });
// @ts-expect-error required application properties cannot be invented by the adapter
provideSchemaControls({ ...bridgeConfig, wizard: ExtraCaption });
// @ts-expect-error a misspelled wrapper slot must not be silently ignored
provideSchemaControls({ ...bridgeConfig, wizadr: wrappers.wizard });
