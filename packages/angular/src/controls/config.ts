// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type { SchemaSectionModel } from '../presentation-container.js';
import {
  InjectionToken,
  type InputSignal,
  type Signal,
  type Type,
} from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import type { FieldDefinition, FieldTemplate } from '@rabassoft/schema-engine';

export type SchemaFieldDefinition = FieldDefinition | FieldTemplate;

export interface SchemaControlState {
  readonly enabled: Signal<boolean>;
  sibling(name: string): unknown;
  readonly field: Signal<SchemaFieldDefinition>;

  readonly control: Signal<string>;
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
  readonly use?: Type<unknown> | 'input' | 'textarea';

  readonly directives?: readonly {
    readonly type: Type<unknown>;
    readonly inputs?: SchemaInputs;
  }[];

  readonly inputs?: SchemaInputs;

  readonly frame?: Type<unknown>;
}

export interface SchemaControls {
  readonly tabs?: Type<unknown>;
  readonly accordion?: Type<unknown>;
  readonly collection?: Type<unknown>;
  readonly item?: Type<unknown>;
  readonly wizard?: Type<unknown>;
  readonly wizardStep?: Type<unknown>;
  readonly object?: Type<unknown>;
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

export const SCHEMA_CONTROL = new InjectionToken<SchemaControlState>(
  'SCHEMA_CONTROL',
);

export function controlName(
  config: SchemaControls,
  field: SchemaFieldDefinition,
): string {
  const chosen = config.choose?.(field);
  if (chosen) return chosen;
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
