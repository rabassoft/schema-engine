// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  Directive,
  EnvironmentInjector,
  InjectionToken,
  ViewContainerRef,
  effect,
  inject,
  input,
  inputBinding,
  output,
  outputBinding,
  type InputSignal,
  type OutputEmitterRef,
  type Provider,
  type Type,
} from '@angular/core';
import type {
  DataPath,
  FieldDefinition,
  FieldTemplate,
  StructuredDraftNode,
} from '@rabassoft/schema-engine';

type Scalar = string | number | boolean;
export interface StructuredControlContext {
  readonly field: FieldDefinition | FieldTemplate;
  readonly path: DataPath;
  readonly shape: StructuredDraftNode['selected'];
  readonly label: string;
  readonly locale: string;
}
export interface StructuredScalarControl {
  readonly context:
    InputSignal<StructuredControlContext> | StructuredControlContext;
  readonly value: InputSignal<Scalar> | Scalar;
  readonly valueChange: OutputEmitterRef<Scalar>;
}
export interface StructuredControlPresentation {
  readonly label?: string;
  readonly keyLabel?: string;
  /** Use an item's own scalar member as the row heading. */
  readonly labelProperty?: string;
  readonly component?: Type<StructuredScalarControl>;
}
type Resolver = (
  context: StructuredControlContext,
) => StructuredControlPresentation | undefined;
export const STRUCTURED_CONTROLS = new InjectionToken<Resolver>(
  'Structured controls',
);
/** Configure draft controls without creating a runtime field per child. */
export function provideStructuredControls(resolve: Resolver): Provider {
  return { provide: STRUCTURED_CONTROLS, useValue: resolve };
}

@Directive({ selector: '[schemaDraftControl]', standalone: true })
export class DraftControlOutlet {
  readonly schemaDraftControl = input.required<Type<StructuredScalarControl>>();
  readonly context = input.required<StructuredControlContext>();
  readonly value = input.required<Scalar>();
  readonly valueChange = output<Scalar>();
  readonly failed = output<void>();
  constructor() {
    const container = inject(ViewContainerRef);
    const environmentInjector = inject(EnvironmentInjector);
    effect((cleanup) => {
      const component = this.schemaDraftControl();
      let active = true;
      cleanup(() => {
        active = false;
        container.clear();
      });
      try {
        container.createComponent(component, {
          environmentInjector,
          bindings: [
            inputBinding('context', this.context),
            inputBinding('value', this.value),
            outputBinding<Scalar>('valueChange', (value) => {
              if (active) this.valueChange.emit(value);
            }),
          ],
        });
      } catch {
        active = false;
        container.clear();
        this.failed.emit();
      }
    });
  }
}
