// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  Injectable,
  InjectionToken,
  inject,
  type InputSignal,
  type OutputEmitterRef,
  type Provider,
  type Type,
} from '@angular/core';
import type {
  Diagnostic,
  FieldDefinition,
  FieldTemplate,
  FieldRuntimeSnapshot,
} from '@rabassoft/schema-engine';
import type { AngularFieldTextSnapshot } from './text.js';

export interface AngularFieldRenderer {
  readonly field: InputSignal<FieldDefinition | FieldTemplate>;
  readonly snapshot: InputSignal<FieldRuntimeSnapshot>;
  readonly formId: InputSignal<string>;
  readonly locale: InputSignal<string>;
  readonly texts: InputSignal<AngularFieldTextSnapshot>;
  readonly setValue: OutputEmitterRef<unknown>;
  readonly removeValue: OutputEmitterRef<void>;
  readonly fieldFocus: OutputEmitterRef<void>;
  readonly fieldBlur: OutputEmitterRef<void>;
  readonly rendererDiagnostics: OutputEmitterRef<readonly Diagnostic[]>;
}

export type AngularRendererType = Type<AngularFieldRenderer>;
export type RendererTester = (
  field: FieldDefinition | FieldTemplate,
) => number | null;

export interface AngularRendererRegistration {
  readonly id: string;
  readonly renderer: AngularRendererType;
  readonly tester: RendererTester;
  readonly priority?: number;
}

export type RendererResolutionResult =
  | {
      readonly success: true;
      readonly registration: AngularRendererRegistration;
      readonly diagnostics: readonly Diagnostic[];
    }
  | { readonly success: false; readonly diagnostics: readonly Diagnostic[] };

export const SCHEMA_RENDERER_REGISTRATIONS = new InjectionToken<
  readonly AngularRendererRegistration[]
>('SCHEMA_RENDERER_REGISTRATIONS');

export function provideSchemaRenderer(
  registration: AngularRendererRegistration,
): Provider {
  return {
    provide: SCHEMA_RENDERER_REGISTRATIONS,
    multi: true,
    useValue: registration,
  };
}

@Injectable()
export class AngularRendererResolver {
  readonly ready: boolean;
  readonly configurationDiagnostics: readonly Diagnostic[];
  private readonly registrations: readonly AngularRendererRegistration[];

  constructor() {
    const injected = inject(SCHEMA_RENDERER_REGISTRATIONS, { optional: true });
    const raw: readonly unknown[] = injected ?? [];
    const parsed = validateRegistrations(raw);
    this.ready = parsed.diagnostics.length === 0;
    this.configurationDiagnostics = parsed.diagnostics;
    this.registrations = this.ready ? parsed.registrations : Object.freeze([]);
    Object.freeze(this);
  }

  resolve(field: FieldDefinition | FieldTemplate): RendererResolutionResult {
    if (!this.ready) {
      return Object.freeze({
        success: false,
        diagnostics: this.configurationDiagnostics,
      });
    }

    const diagnostics: Diagnostic[] = [];
    const selected = selectRenderer(
      this.registrations,
      field,
      (exception, index, id, rank) =>
        diagnostics.push(
          adapterDiagnostic(
            exception
              ? 'RENDERER_TESTER_EXCEPTION'
              : 'INVALID_RENDERER_TEST_RESULT',
            'warning',
            { id, index, ...(exception ? {} : safeActual(rank)) },
            exception
              ? 'Renderer tester threw an exception.'
              : 'Renderer tester returned an invalid rank.',
          ),
        ),
    );
    if (selected === undefined) {
      const path = 'path' in field ? field.path : undefined;
      diagnostics.push(
        adapterDiagnostic(
          'NO_RENDERER_MATCH',
          'error',
          {
            field: field.name,
            ...('path' in field
              ? { path: Object.freeze([...field.path]) }
              : { relativePath: Object.freeze([...field.relativePath]) }),
          },
          `No renderer matches field "${field.name}".`,
          path,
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

/** @internal Resolve equal ranks by priority and then registration order. */
export function selectRenderer<
  T,
  R extends {
    readonly id: string;
    readonly priority?: number;
    tester(field: T): number | null;
  },
>(
  registrations: readonly R[],
  field: T,
  report: (
    exception: boolean,
    index: number,
    id: string,
    rank?: unknown,
  ) => void,
): R | undefined {
  let selected: R | undefined;
  let best = -1;
  registrations.forEach((registration, index) => {
    let rank;
    try {
      rank = registration.tester(field);
    } catch {
      report(true, index, registration.id);
      return;
    }
    if (rank === null) return;
    if (!Number.isInteger(rank) || rank < 0) {
      report(false, index, registration.id, rank);
      return;
    }
    if (
      rank > best ||
      (rank === best &&
        (registration.priority ?? 0) > (selected?.priority ?? 0))
    ) {
      selected = registration;
      best = rank;
    }
  });
  return selected;
}

/** @internal Container registrations have stricter member rules and report duplicates last. */
export function validateRegistrations<R = AngularRendererRegistration>(
  raw: readonly unknown[],
  container = false,
) {
  const registrations: R[] = [];
  const diagnostics: Diagnostic[] = [];
  const duplicates = container ? ([] as Diagnostic[]) : diagnostics;
  const ids = new Map<string, number>();
  raw.forEach((value, index) => {
    const invalid = (member: string, expected: string, reason: string) => {
      diagnostics.push(
        adapterDiagnostic(
          container
            ? 'INVALID_PRESENTATION_CONTAINER_REGISTRATION'
            : 'INVALID_RENDERER_REGISTRATION',
          'error',
          { index, member, expected, reason },
          container
            ? 'Presentation container registration is invalid.'
            : `Renderer registration member "${member}" is invalid.`,
        ),
      );
    };
    if (
      !value ||
      typeof value !== 'object' ||
      Array.isArray(value) ||
      (container &&
        ![Object.prototype, null].includes(Reflect.getPrototypeOf(value)))
    ) {
      invalid('registration', 'object', 'registration-not-object');
      return;
    }
    const entry: Record<string, unknown> = {};
    for (const [member, expected] of [
      ['id', 'non-empty string'],
      ['renderer', 'Angular component type'],
      ['tester', 'callable tester'],
      ['priority', 'finite integer'],
    ] as const) {
      const descriptor = Object.getOwnPropertyDescriptor(value, member);
      const v: unknown = descriptor?.value;
      if (
        member === 'priority' &&
        (!descriptor || (!container && v === undefined))
      )
        continue;
      if (!descriptor || !('value' in descriptor)) {
        invalid(
          member,
          expected,
          container
            ? descriptor
              ? 'member-accessor'
              : 'member-missing'
            : descriptor
              ? 'accessor-member'
              : 'missing-member',
        );
        return;
      }
      if (
        member === 'priority'
          ? !Number.isInteger(v)
          : member === 'id'
            ? typeof v !== 'string' || !v
            : typeof v !== 'function'
      ) {
        invalid(member, expected, 'invalid-' + member);
        return;
      }
      entry[member] = v;
    }
    const id = entry['id'] as string;
    const firstIndex = ids.get(id);
    if (firstIndex !== undefined) {
      duplicates.push(
        container
          ? adapterDiagnostic(
              'DUPLICATE_PRESENTATION_CONTAINER_RENDERER_ID',
              'error',
              { index, id, firstIndex },
              'Presentation container renderer id is duplicated.',
            )
          : adapterDiagnostic(
              'DUPLICATE_RENDERER_ID',
              'error',
              { id, firstIndex, duplicateIndex: index },
              `Renderer id "${id}" is duplicated.`,
            ),
      );
      return;
    }
    ids.set(id, index);
    registrations.push(Object.freeze(entry) as R);
  });
  if (container) diagnostics.push(...duplicates);
  return {
    registrations: Object.freeze(registrations),
    diagnostics: Object.freeze(diagnostics),
  };
}

function adapterDiagnostic(
  code: string,
  severity: 'warning' | 'error',
  parameters: Readonly<Record<string, unknown>>,
  fallbackMessage: string,
  dataPath?: readonly (string | number)[],
): Diagnostic {
  const safeParameters = Object.freeze({ ...parameters });
  const diagnostic: Diagnostic = {
    code,
    severity,
    source: 'runtime',
    ...(dataPath === undefined
      ? {}
      : { dataPath: Object.freeze([...dataPath]) }),
    parameters: safeParameters,
    fallbackMessage,
  };
  return Object.freeze(diagnostic);
}

export function safeActual(value: unknown): Readonly<Record<string, unknown>> {
  const actualType =
    value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
  return value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value))
    ? { actualType, actualValue: value }
    : { actualType };
}

export { adapterDiagnostic };

export function sameIdentity(
  left: readonly unknown[] | undefined,
  right: readonly unknown[],
): boolean {
  return (
    left !== undefined &&
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
}
