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
