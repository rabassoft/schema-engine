import type { FormRuntime, ValidationSnapshot } from '@rabassoft/schema-engine';
import type { SchemaFormDirective } from '@rabassoft/schema-engine-angular';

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
