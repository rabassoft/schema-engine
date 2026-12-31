// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  afterNextRender,
  type Binding,
  Component,
  computed,
  Directive,
  DestroyRef,
  effect,
  forwardRef,
  inject,
  Injector,
  input,
  inputBinding,
  linkedSignal,
  type OnInit,
  output,
  reflectComponentType,
  signal,
  untracked,
  ViewContainerRef,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  disabled,
  form,
  FormField,
  required,
  validate,
} from '@angular/forms/signals';
import type {
  Diagnostic,
  FieldRuntimeSnapshot,
} from '@rabassoft/schema-engine';
import { getFieldChange } from '@rabassoft/schema-engine/selection';
import { FormBinding } from '../form-binding.js';
import {
  bindParser,
  currentFieldSnapshot,
  FIELD_INSTANCE_CONTEXT,
  fieldInteractive,
} from '../native/common.js';
import { adapterDiagnostic, type AngularFieldRenderer } from '../renderer.js';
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
  host: {
    '[attr.inert]': "enabled()?null:''",
    '(focusin)': 'enter()',
    '(focusout)': 'leave(true)',
  },
  template: `<ng-template #frameHost />`,
})
export class SchemaGenericField
  implements AngularFieldRenderer, SchemaControlState
{
  private static count = 0;
  readonly #formDirective = inject(FormBinding, {
    optional: true,
  });
  readonly #context = inject(FIELD_INSTANCE_CONTEXT, { optional: true });
  readonly #registry = inject(SCHEMA_CONTROLS);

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

  readonly #choice = computed(() => controlName(this.#registry, this.field()));
  readonly control = computed(() => this.#choice().name);
  readonly config = computed(() => this.field().control?.config);
  readonly definition = computed(() =>
    controlFor(this.#registry, this.control())!,
  );
  protected readonly frame = computed(
    () => this.definition().frame ?? this.#registry.frame,
  );

  // A synchronous confirmation can advance the owner before the renderer
  // receives its next inputs. Rebase the buffer and the inspector together.
  readonly #current = computed(() =>
    currentFieldSnapshot(this.#formDirective, this.#context, this.snapshot()),
  );
  readonly value = computed(() => {
    const { presence } = this.#current() ?? this.snapshot();
    return presence.kind === 'value' ? presence.value : undefined;
  });
  readonly #lifetime = inject(DestroyRef);
  readonly #change = computed(() => {
    const current = this.#current();
    return current && getFieldChange(current);
  });
  readonly path = computed(() => (this.#current() ?? this.snapshot()).path);
  readonly visible = computed(
    () => (this.#current() ?? this.snapshot()).visible,
  );
  readonly dirty = computed(() => this.#change()?.dirty ?? false);
  readonly baselinePresence = computed(() => this.#change()?.baselinePresence);
  readonly canRestore = computed(() => this.#change()?.canRestore ?? false);

  // The mapped control is reused across selection changes. Bind a retained
  // command to the specific leaf the frame saw, not the next selected row.
  get restore(): () => void {
    const change = this.#change();
    return () =>
      untracked(() => {
        if (this.#lifetime.destroyed || change !== this.#change()) return;
        this.#parseIssues.clear();
        const saved = change?.baselinePresence;
        if (this.enabled() && this.#parseIssues().length)
          this.formField().reset();
        if (!change?.canRestore || !saved) return;
        // Supersede any buffered input without turning a literal null or '' into remove.
        this.#syncBuffer();
        if (saved.kind === 'value') this.setValue.emit(saved.value);
        else this.removeValue.emit();
        if (!this.#lifetime.destroyed && this.#current()) this.#syncBuffer();
      });
  }

  readonly label = computed(() => this.texts().label);
  readonly help = computed(() => this.texts().hint ?? this.texts().description);
  readonly placeholder = computed(() => this.texts().placeholder);
  readonly required = computed(() => this.field().required);
  readonly #schemaErrors = computed(() =>
    this.snapshot().showIssues ? this.texts().issueMessages : [],
  );
  readonly invalid = computed(
    () =>
      this.#parseIssues().length > 0 ||
      (this.snapshot().showIssues && !this.snapshot().valid),
  );
  readonly errors = computed(() => [
    ...this.#parseIssues().map((i) => i.message),
    ...this.#schemaErrors(),
  ]);
  readonly describedBy = computed(
    () =>
      [this.help() && this.helpId, this.invalid() && this.errorId]
        .filter(Boolean)
        .join(' ') || null,
  );
  #choices() {
    const field = this.field();
    return 'choices' in field ? (field.choices ?? []) : [];
  }
  readonly options = computed(() => {
    const labels = this.texts().choiceLabels;
    return this.#choices().map(({ value }, index) => ({
      value,
      label: labels[index] ?? value,
    }));
  });

  readonly jsonValues = computed(() => {
    const field = this.field();
    return (
      field.kind === 'structured-value' &&
      field.shape.kind === 'json' &&
      this.definition().jsonValues === true
    );
  });

  #bufferValue(value: unknown) {
    if (this.jsonValues() || value != null) return value;
    const field = this.field();
    if (field.kind === 'boolean') return false;
    return field.kind === 'string' && !field.choices?.length ? '' : null;
  }

  readonly #ownerKey = computed(() => this.snapshot().key);
  #editing = false;
  #renderPending = false;
  // Let FormField observe the emitted model before returning it to the
  // accepted value. Otherwise Angular can skip the unchanged binding and
  // the transformed control will suppress an identical retry.
  #syncBuffer() {
    this.#editing = false;
    if (!this.#renderPending)
      this.#resetBuffer(this.#bufferValue(this.value()));
  }
  #acknowledge() {
    if (!this.#editing && !this.#parseIssues().length) this.#syncBuffer();
  }
  // Numeric owners may acknowledge older inputs. Synchronize those in
  // bindParser after classifying the echo and reading any new parse error.
  readonly #model = linkedSignal<unknown>(() => {
    if (this.field().kind === 'number')
      return this.#bufferValue(untracked(this.value));
    this.#ownerKey();
    return this.#bufferValue(this.value());
  });
  readonly #resetBuffer = this.#model.set.bind(this.#model);
  // JSON and selected items must deliver each write before another signal
  // change can coalesce it. Only the owner can advance the strict expectation.
  readonly #immediate = computed(
    () => this.jsonValues() || !!this.#formDirective?.selectedItemMode(),
  );
  #bindModel() {
    const buffer = this.#model;
    buffer.set = (next) => this.#write(() => next);
    buffer.update = (update) => this.#write(update);
    return buffer;
  }

  #write(update: (value: unknown) => unknown) {
    untracked(() => {
      if (!this.enabled()) return;
      if (!this.#immediate() && this.field().kind !== 'number') {
        this.#resetBuffer(update(this.#model()));
        return;
      }
      const field = this.#current();
      if (!field || !fieldInteractive(field)) return;
      const current =
        field.presence.kind === 'value' ? field.presence.value : undefined;
      const next = update(
        this.#immediate() ? this.#bufferValue(current) : this.#model(),
      );
      this.#resetBuffer(next);
      this.#propose(next, current);
    });
  }
  readonly enabled = computed(() => fieldInteractive(this.snapshot()));
  sibling(name: string): unknown {
    let value: unknown = this.#formDirective?.snapshot()?.value;
    for (const key of [...this.snapshot().path.slice(0, -1), name]) {
      if (!value || typeof value !== 'object') return;
      value = Object.getOwnPropertyDescriptor(value, key)?.value;
    }
    return value;
  }
  readonly formField = form(this.#bindModel(), (path) => {
    disabled(path, () => !this.enabled());
    required(path, { when: () => this.required(), error: () => [] });
    validate(path, () =>
      this.#schemaErrors().map((message) => ({ kind: 'schema', message })),
    );
  });

  readonly #parseIssues = bindParser(
    this.field,
    this.snapshot,
    this.formId,
    this.locale,
    () =>
      this.formField()
        .errors()
        .filter((e) => e.kind !== 'schema'),
    () => {
      this.#syncBuffer();
      this.formField().reset();
    },
    (value) =>
      value === undefined ? this.removeValue.emit() : this.setValue.emit(value),
    () => this.#acknowledge(),
  );
  private readonly frameHost = viewChild.required('frameHost', {
    read: ViewContainerRef,
  });
  constructor() {
    effect(() => {
      const name = this.#choice().missing;
      if (name)
        untracked(() =>
          this.rendererDiagnostics.emit(
            Object.freeze([
              adapterDiagnostic(
                'UNKNOWN_SCHEMA_CONTROL',
                'warning',
                { name },
                'Unknown control. Using the field type.',
                this.snapshot().path,
              ),
            ]),
          ),
        );
      const frame = this.frame();
      const host = this.frameHost();
      untracked(() => {
        host.clear();
        host.createComponent(frame);
      });
    });

    effect(() => {
      if (this.#immediate() || this.field().kind === 'number') return;
      const next = this.#model();
      untracked(() => this.#propose(next, this.value()));
    });
    let previous: string | undefined;
    effect(() => {
      const key = this.#ownerKey();
      if (previous !== undefined && previous !== key)
        untracked(() => this.formField().reset());
      previous = key;
    });
    // A control may report touch without a bubbling focusout. Validation
    // visibility is independent of interaction and must never synthesize blur.
    effect(() => {
      if (this.formField().touched()) untracked(() => this.leave());
    });
  }

  readonly #injector = inject(Injector);
  #propose(next: unknown, current: unknown) {
    if (!this.enabled()) return;
    if (this.field().kind === 'number') {
      this.#editing = true;
      this.#renderPending = true;
      this.#parseIssues.propose(next ?? undefined);
      // A selected owner decides now. An older echo can arrive before paint.
      if (this.#immediate())
        this.#editing = Object.is(next, this.#bufferValue(this.value()));
    } else if (Object.is(next, this.#bufferValue(current))) return;
    else if (
      next === undefined ||
      (!this.jsonValues() &&
        (next === null || (next === '' && !this.#hasEmptyChoice())))
    )
      this.removeValue.emit();
    else this.setValue.emit(next);
    afterNextRender(
      () => {
        this.#renderPending = false;
        if (Object.is(this.#model(), next)) this.#acknowledge();
      },
      { injector: this.#injector },
    );
  }

  #hasEmptyChoice(): boolean {
    const field = this.field();
    return (
      (field.kind === 'string' ||
        (field.kind === 'structured-value' && field.shape.kind === 'union')) &&
      this.#choices().some(({ value }) => value === '')
    );
  }

  protected enter() {
    // A transformed control suppresses equal writes. Resume the last intent
    // so returning to the displayed owner value still counts as a new edit.
    if (
      this.field().kind === 'number' &&
      this.#parseIssues.resume &&
      !this.#parseIssues().length
    ) {
      const resume = this.#bufferValue(this.#parseIssues.resume(this.value()));
      if (!this.#renderPending) this.#resetBuffer(resume);
      this.#editing = Object.is(this.#model(), resume);
    }
    this.fieldFocus.emit();
  }
  protected leave(blur = false): void {
    // When the owner ignores a valid edit, do not leave a different value
    // displayed after blur. Keep incomplete text and blur-only writes intact.
    if (blur && this.field().kind === 'number') {
      this.#parseIssues.blur();
      if (!this.#parseIssues().length) this.#syncBuffer();
    }
    const field = this.#current();
    if (field?.focused && fieldInteractive(field) && this.formField().touched())
      this.fieldBlur.emit();
  }
}

// Signal Forms may skip an initial undefined. Let FormField initialize
// the selected classic accessor after its field input has been bound.
@Directive()
class InitializeMissingValue implements OnInit {
  readonly #binding = inject(FormField);
  readonly #accessors = inject(NG_VALUE_ACCESSOR, {
    self: true,
    optional: true,
  });
  ngOnInit() {
    if (this.#accessors?.length) this.#binding.reset();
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
        const bindings = bind(names, values);
        const missing = state.jsonValues() && state.value() === undefined;
        // A constant binding seeds even a required model before its first read.
        // Subsequent input changes belong to FormField.
        if (missing && known.has('value') && !names.includes('value'))
          bindings.push(inputBinding('value', () => undefined));
        container.createComponent(type, {
          bindings,
          directives: [
            {
              type: FormField,
              bindings: [inputBinding('formField', signal(state.formField))],
            },
            ...(missing ? [InitializeMissingValue] : []),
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
