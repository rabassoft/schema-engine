// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  afterNextRender,
  type Binding,
  Component,
  computed,
  Directive,
  effect,
  forwardRef,
  inject,
  Injector,
  input,
  inputBinding,
  linkedSignal,
  output,
  reflectComponentType,
  signal,
  untracked,
  ViewContainerRef,
  viewChild,
} from '@angular/core';

import { form, FormField, required, validate } from '@angular/forms/signals';
import type {
  Diagnostic,
  FieldRuntimeSnapshot,
} from '@rabassoft/schema-engine';
import { SchemaFormDirective } from '../form.directive.js';
import {
  currentFieldSnapshot,
  FIELD_INSTANCE_CONTEXT,
  fieldInteractive,
} from '../native/common.js';
import type { AngularFieldRenderer } from '../renderer.js';
import type { AngularFieldTextSnapshot } from '../text.js';
import {
  controlFor,
  controlName,
  SCHEMA_CONTROL,
  SCHEMA_CONTROLS,
  type SchemaControlState,
  type SchemaFieldDefinition,
} from './config.js';
import { SchemaNativeInput, SchemaNativeTextarea } from './native.js';

@Component({
  selector: 'schema-generic-field',

  providers: [
    {
      provide: SCHEMA_CONTROL,
      useExisting: forwardRef(() => SchemaGenericField),
    },
  ],
  host: { '(focusin)': 'fieldFocus.emit()', '(focusout)': 'leave()' },
  template: `<ng-template #frameHost />`,
})
export class SchemaGenericField
  implements AngularFieldRenderer, SchemaControlState
{
  private static count = 0;
  private readonly formDirective = inject(SchemaFormDirective, {
    optional: true,
  });
  private readonly context = inject(FIELD_INSTANCE_CONTEXT, { optional: true });
  private readonly config = inject(SCHEMA_CONTROLS);

  readonly field = input.required<SchemaFieldDefinition>();
  readonly snapshot = input.required<FieldRuntimeSnapshot>();
  readonly formId = input.required<string>();
  readonly locale = input.required<string>();
  readonly texts = input.required<AngularFieldTextSnapshot>();
  readonly setValue = output<unknown>();
  readonly removeValue = output<void>();
  readonly fieldFocus = output<void>();
  readonly fieldBlur = output<void>();
  readonly rendererDiagnostics = output<readonly Diagnostic[]>();

  readonly id = `schema-control-${SchemaGenericField.count++}`;
  readonly helpId = `${this.id}-help`;
  readonly errorId = `${this.id}-error`;

  readonly control = computed(() => controlName(this.config, this.field()));
  readonly definition = computed(() =>
    controlFor(this.config, this.control())!,
  );
  protected readonly frame = computed(
    () => this.definition().frame ?? this.config.frame,
  );

  readonly value = computed(() => {
    const { presence } = this.snapshot();
    return presence.kind === 'value' ? presence.value : undefined;
  });
  readonly label = computed(() => this.texts().label);
  readonly help = computed(() => this.texts().hint ?? this.texts().description);
  readonly placeholder = computed(() => this.texts().placeholder);
  readonly required = computed(() => this.field().required);
  readonly invalid = computed(
    () => this.snapshot().showIssues && !this.snapshot().valid,
  );
  readonly errors = computed(() =>
    this.invalid() ? this.texts().issueMessages : [],
  );
  readonly describedBy = computed(
    () =>
      [this.help() && this.helpId, this.invalid() && this.errorId]
        .filter(Boolean)
        .join(' ') || null,
  );
  readonly options = computed(() => {
    const field = this.field();
    const labels = this.texts().choiceLabels;
    return (
      ((field.kind === 'string' || field.kind === 'structured-value') &&
        field.choices) ||
      []
    ).map(({ value }, index) => ({
      value,
      label: labels[index] ?? value,
    }));
  });

  private readonly empty = computed(() => {
    const field = this.field();
    if (field.kind === 'boolean') return false;
    return field.kind === 'string' && !field.choices?.length ? '' : null;
  });

  private readonly model = linkedSignal<unknown>(
    () => this.value() ?? this.empty(),
  );
  readonly formField = form(this.model, (path) => {
    required(path, { when: () => this.required(), error: () => [] });
    validate(path, () =>
      this.errors().map((message) => ({ kind: 'schema', message })),
    );
  });

  private readonly frameHost = viewChild.required('frameHost', {
    read: ViewContainerRef,
  });
  constructor() {
    effect(() => {
      const frame = this.frame();
      const host = this.frameHost();
      untracked(() => {
        host.clear();
        host.createComponent(frame);
      });
    });
    const injector = inject(Injector);
    effect(() => {
      const next = this.model();
      untracked(() => {
        const current = this.value();
        if (Object.is(next, current ?? this.empty())) return;
        if (
          next === null ||
          next === undefined ||
          (next === '' && !this.hasEmptyChoice())
        )
          this.removeValue.emit();
        else this.setValue.emit(next);
        afterNextRender(
          () => {
            if (Object.is(this.model(), next))
              this.model.set(this.value() ?? this.empty());
          },
          { injector },
        );
      });
    });
    // A control may report touch without a bubbling focusout. Validation
    // visibility is independent of interaction and must never synthesize blur.
    effect(() => {
      if (this.formField().touched()) untracked(() => this.leave());
    });
  }

  private hasEmptyChoice(): boolean {
    const field = this.field();
    return (
      (field.kind === 'string' ||
        (field.kind === 'structured-value' && field.shape.kind === 'union')) &&
      !!field.choices?.some((choice) => choice.value === '')
    );
  }

  protected leave(): void {
    const field = currentFieldSnapshot(
      this.formDirective,
      this.context,
      this.snapshot(),
    );
    if (field?.focused && fieldInteractive(field) && this.formField().touched())
      this.fieldBlur.emit();
  }
}

@Directive({ selector: '[schemaControl]' })
export class SchemaControlOutlet {
  constructor() {
    const state = inject(SCHEMA_CONTROL) as SchemaGenericField;
    const container = inject(ViewContainerRef);
    effect(() => {
      const { use, directives = [], inputs } = state.definition();
      untracked(() => {
        container.clear();
        if (!use) return;
        const type =
          use === 'input'
            ? SchemaNativeInput
            : use === 'textarea'
              ? SchemaNativeTextarea
              : use;
        const known = new Set(
          reflectComponentType(type)?.inputs.map((item) => item.templateName),
        );
        const values = computed(() => ({
          ...standardInputs(state),
          ...inputs?.(state),
        }));
        const names = Object.keys(values()).filter(
          (name) => known.has(name) || inputs?.(state)[name] !== undefined,
        );
        container.createComponent(type, {
          bindings: bind(names, values),
          directives: [
            {
              type: FormField,
              bindings: [inputBinding('formField', signal(state.formField))],
            },
            ...directives.map((directive) => {
              const own = computed(() => directive.inputs?.(state) ?? {});
              return {
                type: directive.type,
                bindings: bind(Object.keys(own()), own),
              };
            }),
          ],
        });
      });
    });
  }
}

const bind = (
  names: string[],
  values: () => Record<string, unknown>,
): Binding[] => names.map((name) => inputBinding(name, () => values()[name]));

function standardInputs(state: SchemaControlState): Record<string, unknown> {
  const field = state.field();
  const number = field.kind === 'number' ? field : undefined;
  return {
    id: state.id,
    inputId: state.id,
    placeholder: state.placeholder() ?? ' ',
    options: state.options(),
    'aria-describedby': state.describedBy(),
    'aria-invalid': state.invalid() || null,
    min: number?.constraints.minimum,
    max: number?.constraints.maximum,
    step: number?.constraints.multipleOf ?? 1,
    decimals:
      number?.numericType === 'integer' ? 0 : (number?.ui.decimalPlaces ?? 2),
    maxLength:
      field.kind === 'string' ? field.constraints.maxLength : undefined,
  };
}
