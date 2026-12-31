// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type { SchemaSectionModel } from '../presentation-container.js';
import {
  InjectionToken,
  type InputSignal,
  type Signal,
  type Type,
} from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import type {
  AngularCollectionTextSnapshot,
  AngularObjectTextSnapshot,
  AngularItemTextSnapshot,
} from '../text.js';
import type {
  DataPath,
  FieldPresence,
  FieldDefinition,
  FieldTemplate,
  ArrayNodeDefinition,
  ArrayNodeTemplate,
  ArrayRuntimeSnapshot,
  ChildArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
  ItemRuntimeSnapshot,
  DiscriminatedObjectRuntimeSnapshot,
  ObjectNodeDefinition,
  ObjectNodeTemplate,
  ObjectRuntimeSnapshot,
  WizardDefinition,
  WizardRuntimeSnapshot,
  WizardStepDefinition,
  WizardStepSnapshot,
  RuntimeActionResult,
  ValidationIssue,
} from '@rabassoft/schema-engine';

export type SchemaFieldDefinition = FieldDefinition | FieldTemplate;

export interface SchemaControlState {
  /** Concrete path in the current snapshot. Selected rows use index zero. */
  readonly path: Signal<DataPath>;
  /** Effective runtime visibility, independent of application filters and CSS. */
  readonly visible: Signal<boolean>;
  readonly dirty: Signal<boolean>;
  readonly baselinePresence: Signal<FieldPresence | undefined>;
  readonly canRestore: Signal<boolean>;
  readonly restore: () => void;
  readonly enabled: Signal<boolean>;
  sibling(name: string): unknown;
  readonly field: Signal<SchemaFieldDefinition>;

  readonly control: Signal<string>;
  readonly config: Signal<
    NonNullable<SchemaFieldDefinition['control']>['config']
  >;
  readonly value: Signal<unknown>;

  readonly formField: FieldTree<unknown>;
  readonly label: Signal<string>;
  readonly help: Signal<string | undefined>;
  readonly placeholder: Signal<string | undefined>;

  readonly errors: Signal<readonly string[]>;
  readonly invalid: Signal<boolean>;
  readonly required: Signal<boolean>;
  readonly options: Signal<readonly SchemaOption[]>;

  readonly id: string;
  readonly helpId: string;
  readonly errorId: string;
  readonly describedBy: Signal<string | null>;
}

export interface SchemaOption {
  readonly value: string;
  readonly label: string;
}

export type SchemaInputs = (
  state: SchemaControlState,
) => Record<string, unknown>;

export interface SchemaControl {
  /** For JSON fields, write null and '' literally. Only undefined removes the property. */
  readonly jsonValues?: boolean;

  readonly use?: Type<unknown> | 'input' | 'textarea';

  readonly directives?: readonly {
    readonly type: Type<unknown>;
    readonly inputs?: SchemaInputs;
  }[];

  readonly inputs?: SchemaInputs;

  readonly frame?: Type<unknown>;
}

export interface SchemaObjectModel {
  readonly definition: ObjectNodeDefinition | ObjectNodeTemplate;
  readonly snapshot: ObjectRuntimeSnapshot | DiscriminatedObjectRuntimeSnapshot;
  readonly texts: AngularObjectTextSnapshot;
  readonly disabled: boolean;
}
export interface SchemaCollectionModel {
  readonly definition: ArrayNodeDefinition | ArrayNodeTemplate;
  readonly snapshot: ArrayRuntimeSnapshot | ChildArrayRuntimeSnapshot;
  readonly texts: AngularCollectionTextSnapshot;
  readonly insert: (id: string, item: unknown) => RuntimeActionResult;
}
export interface SchemaItemModel {
  readonly definition: ArrayNodeDefinition | ArrayNodeTemplate;
  readonly snapshot: ItemRuntimeSnapshot | ChildItemRuntimeSnapshot;
  readonly texts: AngularItemTextSnapshot;
  readonly previousItemId: string | undefined;
  readonly nextItemId: string | undefined;
  readonly remove: () => void;
  readonly moveEarlier: () => void;
  readonly moveLater: () => void;
}
export interface SchemaWizardModel {
  readonly definition: WizardDefinition;
  readonly snapshot: WizardRuntimeSnapshot;
  readonly label: string;
  readonly globalIssues: readonly (ValidationIssue & {
    readonly message: string;
  })[];
  readonly steps: readonly {
    readonly state: WizardStepSnapshot;
    readonly label: string;
    readonly statusId: string;
    readonly position: string;
    readonly progress: string;
    readonly validation: string | undefined;
  }[];
  readonly texts: {
    readonly previous: string;
    readonly next: string;
    readonly complete: string;
  };
  readonly previous: () => void;
  readonly next: () => void;
  readonly complete: () => void;
}
export interface SchemaWizardStepModel {
  readonly definition: WizardStepDefinition;
  readonly snapshot: WizardStepSnapshot;
  readonly label: string;
  readonly headingId: string;
}
type ModelComponent<T> = Type<{ readonly model: T | InputSignal<T> }>;

interface WrapperModels {
  collection: SchemaCollectionModel;
  item: SchemaItemModel;
  wizard: SchemaWizardModel;
  wizardStep: SchemaWizardStepModel;
  object: SchemaObjectModel;
}

export type Wrappers = {
  readonly [K in keyof WrapperModels]?: ModelComponent<WrapperModels[K]>;
};

// Structural assignment alone admits narrower inputs. Check the other
// direction as well: every value projected by this slot must be accepted.
type AcceptsModel<C, M> =
  C extends Type<{ readonly model: infer Input }>
    ? M extends Input
      ? C
      : InputSignal<M> extends Input
        ? C
        : never
    : never;

export type CheckedControls<C extends Wrappers> = SchemaControls & {
  readonly [K in keyof C & keyof WrapperModels]?: C[K] &
    AcceptsModel<C[K], WrapperModels[K]>;
};

export interface SchemaControls extends Wrappers {
  readonly tabs?: Type<unknown>;
  readonly accordion?: Type<unknown>;
  readonly section?: Type<{
    readonly section: InputSignal<SchemaSectionModel> | SchemaSectionModel;
  }>;
  readonly frame: Type<unknown>;
  readonly controls: Readonly<Record<string, SchemaControl | Type<unknown>>>;

  readonly emptyNull?: boolean;

  readonly choose?: (field: SchemaFieldDefinition) => string | undefined;
}

export const SCHEMA_CONTROLS = new InjectionToken<SchemaControls>(
  'SCHEMA_CONTROLS',
);

// The tester runs before the outlet knows the concrete item path.
// Carry its result in this registry only, without invoking choose twice.
export const MISSING_CHOICE = new InjectionToken<
  WeakMap<SchemaFieldDefinition, string>
>('missing choice');

export const SCHEMA_CONTROL = new InjectionToken<SchemaControlState>(
  'SCHEMA_CONTROL',
);

export function controlName(
  config: SchemaControls,
  field: SchemaFieldDefinition,
) {
  const chosen = field.control?.name ?? config.choose?.(field);
  if (chosen && controlFor(config, chosen)) return { name: chosen };
  return { name: defaultControl(field), missing: chosen };
}
function defaultControl(field: SchemaFieldDefinition): string {
  if (field.kind === 'structured-value')
    return field.shape.kind === 'json' && field.shape.opaqueSchema !== undefined
      ? 'opaque'
      : field.shape.kind;
  return field.kind === 'string'
    ? field.choices?.length
      ? 'select'
      : 'text'
    : field.kind;
}

export function controlFor(
  config: SchemaControls,
  name: string,
): SchemaControl | undefined {
  const control = Object.hasOwn(config.controls, name)
    ? config.controls[name]
    : undefined;
  return typeof control === 'function' ? { use: control } : control;
}
