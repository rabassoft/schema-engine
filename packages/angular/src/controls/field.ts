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
    '(focusin)': 'enter($event)',
    '(focusout)': 'leave(true)',
  },
  template: `<ng-template #frameHost />`,
})
export class SchemaGenericField
  implements AngularFieldRenderer, SchemaControlState, OnInit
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
        this.#markInput?.(false);
        const saved = change?.baselinePresence;
        if (this.enabled() && this.#parseIssues().length)
          this.formField().reset();
        if (!change?.canRestore || !saved) return;
        // Supersede any buffered input without turning a literal null or '' into remove.
        this.#syncBuffer();
        if (saved.kind === 'value') this.setValue.emit(saved.value);
        else this.removeValue.emit();
        // Text follows the live owner through the linked signal. A second
        // write can already have replaced it inside the restore callback.
        if (this.#numeric() && !this.#lifetime.destroyed && this.#current())
          this.#resetBuffer(this.#acceptedBuffer());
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

  #json() {
    const field = this.field();
    return field.kind === 'structured-value' && field.shape.kind === 'json';
  }
  readonly jsonValues = computed(
    () => this.#json() && this.definition().jsonValues === true,
  );

  #numeric() {
    return this.field().kind === 'number';
  }

  #acceptedBuffer() {
    return this.#bufferValue(this.value());
  }

  #bufferValue(value: unknown) {
    if (this.jsonValues() || value != null) return value;
    const field = this.field();
    if (field.kind === 'boolean') return false;
    return field.kind === 'string' && !field.choices?.length ? '' : null;
  }

  #editing = false;
  #syncBuffer(value = this.#acceptedBuffer(), discard?: boolean) {
    this.#editing = false;
    // A discarded draft may still be unpainted. Its text can differ even
    // when the next row has the same number (for example 5,0 and 5).
    if (!discard && Object.is(this.#model(), value)) return;
    // FormField must observe the proposal before rollback, even when both
    // happen in one turn. Finish focus transitions before a new selection.
    const frame = this.#numeric() ? this.frameHost().get(0) : null;
    frame?.detectChanges();
    this.#resetBuffer(value);
    // Reset transformed parse state before the last paint, including an
    // unrendered invalid draft whose underlying value never changed.
    if (discard) this.formField().reset();
    frame?.detectChanges();
  }
  #acknowledge() {
    if (this.#editing || this.#parseIssues().length) return;
    const input = this.#input;
    const selected =
      input?.selectionStart === 0 &&
      input.value &&
      input.selectionEnd === input.value.length;
    this.#syncBuffer();
    if (
      selected &&
      input.matches(':focus') &&
      input.selectionStart === input.value.length
    )
      input.select();
  }
  // Numeric owners may acknowledge older inputs. Synchronize those in
  // bindParser after classifying the echo and reading any new parse error.
  readonly #model = linkedSignal<unknown>(() => {
    if (this.#numeric()) return this.#bufferValue(untracked(this.value));
    return this.#acceptedBuffer();
  });
  readonly #resetBuffer = this.#model.set.bind(this.#model);
  // JSON and selected items must deliver each write before another signal
  // change can coalesce it. Only the owner can advance the strict expectation.
  #immediate() {
    return this.jsonValues() || this.#formDirective?.selectedItemMode();
  }
  readonly #markInput = this.#formDirective?.bindBuffer?.(
    this.#current,
    () => this.#propose(this.#model()),
    () => this.#syncBuffer(undefined, true),
  );
  #bindModel() {
    const buffer = this.#model;
    buffer.set = (next) => this.#write(() => next);
    buffer.update = (update) => this.#write(update);
    return buffer;
  }

  #write(update: (value: unknown) => unknown) {
    untracked(() => {
      if (this.#lifetime.destroyed || !this.enabled()) return;
      const field = this.#current();
      if (!field || !fieldInteractive(field)) return;
      const immediate = this.#immediate();
      const next = update(immediate ? this.#acceptedBuffer() : this.#model());
      this.#resetBuffer(next);
      if (!immediate && !this.#numeric() && this.#markInput)
        this.#markInput(true);
      else this.#propose(next);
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
  formField!: SchemaControlState['formField'];

  ngOnInit() {
    const value = this.#bindModel();
    const json = this.#json();
    // Signal Forms materializes object keys as children and annotates array
    // entries. JSON editors expose a single leaf, even for frozen documents.
    const tree = form(
      json ? signal<unknown>(undefined) : value,
      (path) => {
        disabled(path, () => !this.enabled());
        required(path, { when: () => this.required(), error: () => [] });
        validate(path, () =>
          this.#schemaErrors().map((message) => ({
            kind: 'schema',
            message,
          })),
        );
      },
      { injector: this.#injector },
    );
    this.formField = tree;
    if (!json) return;
    // Delegate interaction and validation to Angular. Expose the existing
    // guarded buffer to both direct writers and FormField bindings. A control
    // write marks the field dirty just as Angular's controlValue does.
    const field = tree();
    const controlValue = linkedSignal(value);
    controlValue.set = (next) => {
      field.markAsDirty();
      value.set(next);
    };
    controlValue.update = (update) => {
      field.markAsDirty();
      value.update(update);
    };
    const leaf = Object.create(field, {
      value: { value },
      controlValue: { value: controlValue },
      fieldTree: { value: (): typeof field => leaf },
      reset: {
        value: (next?: unknown) => {
          if (next !== undefined) value.set(next);
          field.reset();
        },
      },
    }) as typeof field;
    // References carried by validation and disabled reasons must lead back
    // to the same public leaf, never to the structural placeholder.
    for (const key of ['errors', 'errorSummary', 'disabledReasons'] as const) {
      Object.defineProperty(leaf, key, {
        value: computed(() =>
          field[key]().map((reason) => ({
            ...reason,
            fieldTree: leaf.fieldTree,
          })),
        ),
      });
    }
    this.formField = leaf.fieldTree;
  }

  readonly #parseIssues = bindParser(
    this.field,
    this.snapshot,
    this.formId,
    this.locale,
    () =>
      this.formField()
        .errors()
        .filter((e) => e.kind !== 'schema'),
    () => this.#syncBuffer(undefined, true),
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

    // A control may report touch without a bubbling focusout. Validation
    // visibility is independent of interaction and must never synthesize blur.
    effect(() => {
      if (this.formField().touched()) untracked(() => this.leave());
    });
  }

  readonly #injector = inject(Injector);
  #propose(next: unknown) {
    if (!this.enabled()) return;
    if (this.#numeric()) {
      this.#editing = true;
      this.#parseIssues.propose(next ?? undefined);
      // A selected owner decides now. An older echo can arrive before paint.
      if (!this.#immediate() || Object.is(next, this.#acceptedBuffer())) return;
      this.#editing = false;
    } else if (Object.is(next, this.#acceptedBuffer())) return;
    else if (
      next === undefined ||
      (!this.jsonValues() &&
        (next === null || (next === '' && !this.#hasEmptyChoice())))
    )
      this.removeValue.emit();
    else this.setValue.emit(next);
    if (this.#lifetime.destroyed) return;
    afterNextRender(
      () => {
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

  #input?: HTMLInputElement;
  protected enter(event: FocusEvent) {
    if (this.#numeric()) this.#input = event.target as HTMLInputElement;
    // A transformed control suppresses equal writes. Resume the last intent
    // so returning to the displayed owner value still counts as a new edit.
    if (
      this.#numeric() &&
      this.#parseIssues.resume &&
      !this.#parseIssues().length
    ) {
      this.#parseIssues.resume(event.target, (value) =>
        this.#syncBuffer(this.#bufferValue(value)),
      );
      this.#editing = true;
    }
    this.fieldFocus.emit();
  }
  protected leave(blur = false): void {
    // When the owner ignores a valid edit, do not leave a different value
    // displayed after blur. Keep incomplete text and blur-only writes intact.
    if (blur && this.#numeric()) {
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
