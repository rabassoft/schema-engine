import type { Diagnostic, FormRuntime } from '@rabassoft/schema-engine';
import type {
  ReactFormActions,
  ReactFormHandle,
} from '@rabassoft/schema-engine-react';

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
type Read =
  | 'getChildCollectionSnapshot'
  | 'getChildItemSnapshot'
  | 'getChildNodeSnapshot'
  | 'getLineageValidationSnapshot';
type ReadResult<T> =
  | {
      readonly success: true;
      readonly value: T;
      readonly diagnostics: readonly [];
    }
  | {
      readonly success: false;
      readonly value?: never;
      readonly diagnostics: readonly [Diagnostic];
    };
type Core = FormRuntime<object>;
type ParameterChecks = {
  [K in Method]: Equal<Parameters<ReactFormActions[K]>, Parameters<Core[K]>>;
};
type ActionChecks = {
  [K in Exclude<Method, Read>]: Equal<
    ReturnType<ReactFormActions[K]>,
    ReturnType<Core[K]>
  >;
};
type ReadChecks = {
  [K in Read]: Equal<
    ReturnType<ReactFormActions[K]>,
    ReadResult<ReturnType<Core[K]>>
  >;
};
export type ParametersMatch = Assert<Equal<ParameterChecks[Method], true>>;
export type ActionsMatch = Assert<
  Equal<ActionChecks[keyof ActionChecks], true>
>;
export type ReadsMatch = Assert<Equal<ReadChecks[Read], true>>;
export type HandleActionsMatch = Assert<
  Equal<ReactFormHandle<object>['actions'], ReactFormActions>
>;
