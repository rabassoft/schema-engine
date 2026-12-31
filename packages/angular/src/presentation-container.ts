// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  adapterDiagnostic as presentationDiagnostic,
  safeActual,
  selectRenderer,
  validateRegistrations,
} from './renderer.js';
import {
  Injectable,
  InjectionToken,
  inject,
  type InputSignal,
  type Provider,
  type Type,
} from '@angular/core';
import type {
  Diagnostic,
  FormNodeDefinition,
  FormNodeTemplate,
  PresentationAccordionDefinition,
  PresentationEntryDefinition,
  PresentationGridDefinition,
  PresentationGridItemDefinition,
  PresentationPanelDefinition,
  PresentationSectionDefinition,
  PresentationTabsDefinition,
} from '@rabassoft/schema-engine';
import {
  presentationOwnerDiagnosticParameters,
  type PresentationProjectionOwner,
} from './presentation-context.js';

export type AngularPresentationContainerDefinition =
  | PresentationSectionDefinition<FormNodeDefinition | FormNodeTemplate>
  | PresentationTabsDefinition<FormNodeDefinition | FormNodeTemplate>
  | PresentationAccordionDefinition<FormNodeDefinition | FormNodeTemplate>
  | PresentationGridDefinition<FormNodeDefinition | FormNodeTemplate>;

type SectionChild = PresentationEntryDefinition<
  FormNodeDefinition | FormNodeTemplate
>;
export interface SchemaSectionModel {
  readonly kind: 'section';
  readonly definition: PresentationSectionDefinition<
    FormNodeDefinition | FormNodeTemplate
  >;
  readonly label: string;
  readonly legendId: string;
  readonly columns: 1 | 2 | 3 | 4;
  readonly items: readonly {
    readonly definition: SectionChild;
    readonly child: SectionChild;
    readonly span: 1 | 2 | 3 | 4;
    readonly visible: boolean;
  }[];
}
export type AngularPresentationContainerRenderModel =
  | SchemaSectionModel
  | {
      readonly kind: 'tabs';
      readonly definition: PresentationTabsDefinition<
        FormNodeDefinition | FormNodeTemplate
      >;
      readonly label: string;
      readonly tablistId: string;
      readonly panels: readonly {
        readonly definition: PresentationPanelDefinition<
          FormNodeDefinition | FormNodeTemplate
        >;
        readonly label: string;
        readonly tabId: string;
        readonly tabpanelId: string;
      }[];
    }
  | {
      readonly kind: 'accordion';
      readonly definition: PresentationAccordionDefinition<
        FormNodeDefinition | FormNodeTemplate
      >;
      readonly label: string;
      readonly accordionId: string;
      readonly panels: readonly {
        readonly definition: PresentationPanelDefinition<
          FormNodeDefinition | FormNodeTemplate
        >;
        readonly label: string;
        readonly triggerId: string;
        readonly regionId: string;
      }[];
    }
  | {
      readonly kind: 'grid';
      readonly definition: PresentationGridDefinition<
        FormNodeDefinition | FormNodeTemplate
      >;
      readonly label: string;
      readonly gridId: string;
      readonly items: readonly {
        readonly definition: PresentationGridItemDefinition<
          FormNodeDefinition | FormNodeTemplate
        >;
        readonly cellId: string;
        readonly visible: boolean;
      }[];
    };

export interface AngularPresentationContainerRenderer {
  readonly presentation: InputSignal<AngularPresentationContainerRenderModel>;
}

export type AngularPresentationContainerRendererType =
  Type<AngularPresentationContainerRenderer>;

export type AngularPresentationContainerTester = (
  definition: AngularPresentationContainerDefinition,
) => number | null;

export interface AngularPresentationContainerRegistration {
  readonly id: string;
  readonly renderer: AngularPresentationContainerRendererType;
  readonly tester: AngularPresentationContainerTester;
  readonly priority?: number;
}

/** @internal */
export const SCHEMA_PRESENTATION_CONTAINER_REGISTRATIONS = new InjectionToken<
  readonly AngularPresentationContainerRegistration[]
>('SCHEMA_PRESENTATION_CONTAINER_REGISTRATIONS');

export function provideSchemaPresentationContainer(
  registration: AngularPresentationContainerRegistration,
): Provider {
  return {
    provide: SCHEMA_PRESENTATION_CONTAINER_REGISTRATIONS,
    multi: true,
    useValue: registration,
  };
}

/** @internal */
export type PresentationContainerResolutionResult =
  | {
      readonly success: true;
      readonly registration: AngularPresentationContainerRegistration;
      readonly diagnostics: readonly Diagnostic[];
    }
  | { readonly success: false; readonly diagnostics: readonly Diagnostic[] };

/** @internal */
@Injectable()
export class AngularPresentationContainerResolver {
  readonly ready: boolean;
  readonly configurationDiagnostics: readonly Diagnostic[];
  private readonly registrations: readonly AngularPresentationContainerRegistration[];

  constructor() {
    const injected = inject(SCHEMA_PRESENTATION_CONTAINER_REGISTRATIONS, {
      optional: true,
    });
    const parsed =
      validateRegistrations<AngularPresentationContainerRegistration>(
        injected ?? [],
        true,
      );
    this.ready = parsed.diagnostics.length === 0;
    this.configurationDiagnostics = parsed.diagnostics;
    this.registrations = this.ready ? parsed.registrations : Object.freeze([]);
    Object.freeze(this);
  }

  resolve(
    definition: AngularPresentationContainerDefinition,
    owner?: PresentationProjectionOwner,
  ): PresentationContainerResolutionResult {
    if (!this.ready) {
      return Object.freeze({
        success: false,
        diagnostics: this.configurationDiagnostics,
      });
    }

    const diagnostics: Diagnostic[] = [];
    const context = () => ({
      presentationKind: definition.kind,
      presentationId: definition.id,
      ...(owner === undefined
        ? {}
        : presentationOwnerDiagnosticParameters(owner)),
    });
    const selected = selectRenderer(
      this.registrations,
      definition,
      (exception, index, id, rank) =>
        diagnostics.push(
          presentationDiagnostic(
            exception
              ? 'PRESENTATION_CONTAINER_TESTER_EXCEPTION'
              : 'INVALID_PRESENTATION_CONTAINER_TEST_RESULT',
            'warning',
            { index, id, ...context(), ...(exception ? {} : safeActual(rank)) },
            exception
              ? 'Presentation container tester threw an exception.'
              : 'Presentation container tester returned an invalid rank.',
          ),
        ),
    );
    if (selected === undefined) {
      diagnostics.push(
        presentationDiagnostic(
          'NO_PRESENTATION_CONTAINER_MATCH',
          'error',
          context(),
          'No presentation container renderer matches the definition.',
        ),
      );
      return Object.freeze({
        success: false,
        diagnostics: Object.freeze(diagnostics),
      });
    }
    return Object.freeze({
      success: true,
      registration: selected,
      diagnostics: Object.freeze(diagnostics),
    });
  }
}
