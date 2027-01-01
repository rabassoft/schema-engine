// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  afterNextRender,
  ElementRef,
  Injector,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormField, disabled, form } from '@angular/forms/signals';
import type {
  Diagnostic,
  FieldDefinition,
  FieldTemplate,
  FieldRuntimeSnapshot,
} from '@rabassoft/schema-engine';
import type { AngularFieldRenderer } from '../renderer.js';
import type { AngularFieldTextSnapshot } from '../text.js';
import {
  bindParser,
  FIELD_INSTANCE_CONTEXT,
  describedBy,
  fieldDisabled,
  fieldInteractive,
  fieldUnavailable,
  fieldIds,
} from './common.js';
import { injectSelectedField } from './field-decision.js';
import { createNumberCodec } from './number-codec.js';

@Component({
  selector: 'schema-number-renderer',
  standalone: true,
  imports: [FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <label [id]="ids().label" [for]="ids().control">{{
        texts().label
      }}</label>
      @if (texts().description; as description) {
        <p [id]="ids().description">{{ description }}</p>
      }
      @if (texts().hint; as hint) {
        <p [id]="ids().hint">{{ hint }}</p>
      }
      @if (texts().tooltip; as tooltip) {
        <details>
          <summary [attr.aria-label]="tooltip">ⓘ</summary>
          <p [id]="ids().tooltip">{{ tooltip }}</p>
        </details>
      }
      <input
        type="text"
        inputmode="decimal"
        [id]="ids().control"
        [formField]="controlField"
        [placeholder]="texts().placeholder ?? ''"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="ariaInvalid()"
        [attr.aria-required]="field().required ? 'true' : null"
        (input)="onInput($event)"
        (focus)="onFocus($event)"
        (blur)="onBlur()"
      />
      @if (canSetNull()) {
        <button
          type="button"
          [id]="ids().setNull"
          [disabled]="disabled()"
          [attr.aria-labelledby]="ids().setNull + ' ' + ids().label"
          (click)="onSetNull()"
        >
          {{ texts().setNullLabel }}
        </button>
      }
      @if (confirmedNull()) {
        <span [id]="ids().nullValue">{{ texts().nullValueLabel }}</span>
      }
      @if (snapshot().presence.kind === 'value') {
        <button
          type="button"
          [id]="ids().clear"
          [disabled]="disabled()"
          [attr.aria-labelledby]="ids().clear + ' ' + ids().label"
          (click)="onClear()"
        >
          {{ texts().clearLabel }}
        </button>
      }
      @if (
        parseIssues().length ||
        (snapshot().showIssues && texts().issueMessages.length > 0)
      ) {
        <ul [id]="ids().errors" aria-live="polite">
          @for (issue of parseIssues(); track $index) {
            <li>{{ issue.message }}</li>
          }
          @for (
            message of snapshot().showIssues ? texts().issueMessages : [];
            track $index
          ) {
            <li>{{ message }}</li>
          }
        </ul>
      }
    </div>
  `,
})
export class SchemaNumberRendererComponent implements AngularFieldRenderer {
  readonly field = input.required<FieldDefinition | FieldTemplate>();
  readonly snapshot = input.required<FieldRuntimeSnapshot>();
  readonly formId = input.required<string>();
  readonly locale = input.required<string>();
  readonly texts = input.required<AngularFieldTextSnapshot>();
  readonly setValue = output<unknown>();
  readonly removeValue = output<void>();
  readonly fieldFocus = output<void>();
  readonly fieldBlur = output<void>();
  readonly rendererDiagnostics = output<readonly Diagnostic[]>();

  private readonly controlModel = signal('');
  private readonly instanceContext = inject(FIELD_INSTANCE_CONTEXT, {
    optional: true,
  });
  private readonly selectedField = injectSelectedField(this.instanceContext);
  protected readonly controlField = form(this.controlModel, (path) =>
    disabled(path, { when: () => fieldDisabled(this.snapshot()) }),
  );
  protected readonly disabled = computed(() => fieldDisabled(this.snapshot()));
  protected readonly ids = computed(() =>
    fieldIds(this.formId(), this.field(), this.instanceContext?.address()),
  );
  private readonly draft = signal<'invalid' | 'incomplete' | undefined>(
    undefined,
  );
  protected readonly parseIssues: ReturnType<typeof bindParser> = bindParser(
    this.field,
    this.snapshot,
    this.formId,
    this.locale,
    () => {
      const kind = this.draft();
      return kind
        ? [
            {
              kind,
              message:
                kind === 'incomplete' ? 'Incomplete number' : 'Invalid number',
            },
          ]
        : [];
    },
    (lateRejection) => {
      this.#editing = false;
      this.draft.set(undefined);
      const selected = this.selectedField();
      const value = this.readNumber(selected ?? this.snapshot());
      // A selected owner may already have accepted the typed number. Keep
      // its editing format while the renderer inputs catch up.
      const advancing =
        selected?.focused && !Object.is(value, this.confirmedValue());
      this.controlField().reset(
        (advancing || (lateRejection && this.focused())) && value !== undefined
          ? this.codec().formatEditing(value, this.numberField()).text
          : this.formatConfirmed(selected ?? this.snapshot(), this.codec())
              .text,
      );
      if (lateRejection && this.focused()) this.changeDetector.detectChanges();
    },
    (value) =>
      value === undefined ? this.removeValue.emit() : this.setValue.emit(value),
  );
  protected readonly describedBy = computed(() =>
    describedBy(
      this.ids(),
      this.texts(),
      this.snapshot(),
      this.field(),
      this.parseIssues().length > 0,
    ),
  );
  protected readonly ariaInvalid = computed(() =>
    this.parseIssues().length ||
    (this.snapshot().showIssues && !this.snapshot().valid)
      ? 'true'
      : null,
  );
  protected readonly confirmedNull = computed(() => {
    const presence = this.snapshot().presence;
    return (
      this.field().nullable &&
      presence.kind === 'value' &&
      presence.value === null
    );
  });
  protected readonly canSetNull = computed(
    () =>
      this.field().nullable &&
      !fieldUnavailable(this.snapshot()) &&
      !this.confirmedNull(),
  );
  private readonly numberField = computed(() => {
    const field = this.field();
    if (field.kind !== 'number')
      throw new Error('Number renderer requires a number field.');
    return field;
  });
  private readonly codec = computed(() =>
    createNumberCodec(this.locale(), this.numberField(), this.snapshot().path),
  );
  private readonly confirmedValue = computed(() =>
    this.readNumber(this.snapshot()),
  );
  private readNumber(snapshot: FieldRuntimeSnapshot) {
    const presence = snapshot.presence;
    return this.numberValue(
      presence.kind === 'value' ? presence.value : undefined,
    );
  }
  private numberValue(value: unknown) {
    return typeof value === 'number' &&
      Number.isFinite(value) &&
      (this.numberField().numericType !== 'integer' || Number.isInteger(value))
      ? value
      : undefined;
  }
  private readonly focused = computed(() => this.snapshot().focused);
  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #injector = inject(Injector);
  // Each rejection requests reconciliation, even when the owner value is
  // unchanged. A later keystroke (including an incomplete draft) supersedes it.
  #revision = 0;
  private readonly rejected = signal<string | undefined>(undefined);
  #editing = false;
  private lastDiagnosticKey: string | undefined;

  constructor() {
    effect(() => {
      const codec = this.codec();
      const value = this.confirmedValue();
      const formatted =
        value === undefined
          ? Object.freeze({ text: '', diagnostics: Object.freeze([]) })
          : codec.format(value, this.numberField());
      const diagnostics = [...codec.diagnostics, ...formatted.diagnostics];
      const diagnosticKey = diagnostics
        .map(({ code, parameters }) => `${code}:${JSON.stringify(parameters)}`)
        .join('|');
      if (diagnostics.length > 0 && diagnosticKey !== this.lastDiagnosticKey)
        this.rendererDiagnostics.emit(Object.freeze(diagnostics));
      this.lastDiagnosticKey = diagnosticKey;
      const rejected = this.rejected();
      if (rejected !== undefined) this.rejected.set(undefined);
      if (rejected === this.snapshot().key) this.#preserveReplacement();
      if (this.draft()) return;
      if (!this.focused()) this.controlField().reset(formatted.text);
      else if (!this.#editing || rejected === this.snapshot().key)
        this.controlField().reset(
          value === undefined
            ? ''
            : codec.formatEditing(value, this.numberField()).text,
        );
    });
  }

  // The selected owner can decide before the number control repaints.
  // Keep a deliberate replacement across rejection and grouping changes.
  #preserveReplacement() {
    const input =
      this.#element.nativeElement.querySelector<HTMLInputElement>(
        'input:focus',
      );
    if (
      input?.selectionStart !== 0 ||
      !input.value ||
      input.selectionEnd !== input.value.length
    )
      return;
    const key = this.snapshot().key;
    const revision = this.#revision;
    const value = input.value;
    afterNextRender(
      () => {
        if (
          input.value !== value &&
          revision === this.#revision &&
          input.matches(':focus') &&
          key === this.snapshot().key &&
          input.selectionStart === input.value.length
        )
          input.select();
      },
      { injector: this.#injector },
    );
  }

  protected onInput(event: Event): void {
    this.#revision++;
    if (!fieldInteractive(this.snapshot())) return;
    this.#editing = true;
    this.rejected.set(undefined);
    const text = (event.target as HTMLInputElement).value;
    const parsed = this.codec().parse(
      text,
      this.numberField().numericType === 'integer',
    );
    this.draft.set(
      parsed.kind === 'invalid' || parsed.kind === 'incomplete'
        ? parsed.kind
        : undefined,
    );
    if (parsed.kind !== 'empty' && parsed.kind !== 'value') return;
    this.propose(parsed.kind === 'empty' ? undefined : parsed.value);
  }

  private propose(value: number | null | undefined): void {
    if (!this.parseIssues.propose(value, this.#editing)) return;
    const latest = this.selectedField();
    if (!latest) return;
    const presence = latest.presence;
    if (
      value === undefined
        ? presence.kind === 'value'
        : presence.kind !== 'value' || !Object.is(presence.value, value)
    ) {
      this.rejected.set(latest.key);
    }
  }

  protected onBlur(): void {
    this.#editing = false;
    this.parseIssues.blur();
    const formatted = this.formatConfirmed(
      this.selectedField() ?? this.snapshot(),
      this.codec(),
    );
    if (!this.draft()) this.controlField().reset(formatted.text);
    if (!fieldInteractive(this.snapshot())) return;
    this.fieldBlur.emit();
  }

  private readonly changeDetector = inject(ChangeDetectorRef);
  protected onFocus(event: FocusEvent): void {
    if (!fieldInteractive(this.snapshot())) return;
    this.fieldFocus.emit();
    if (this.draft()) return;
    const edit = (value: number | undefined) => {
      this.controlField().reset(
        value === undefined
          ? ''
          : this.codec().formatEditing(value, this.numberField()).text,
      );
    };
    if (this.parseIssues.resume) {
      this.parseIssues.resume(event.target, (value, pending) => {
        // Finish restoring the pending text before the next keystroke.
        // Its echo must leave the editing selection intact.
        this.#editing = pending;
        edit(this.numberValue(value));
        this.changeDetector.detectChanges();
      });
    } else edit(this.readNumber(this.selectedField() ?? this.snapshot()));
  }

  protected onClear(): void {
    if (!fieldInteractive(this.snapshot())) return;
    this.draft.set(undefined);
    this.controlField().focusBoundControl();
    this.#editing = false;
    this.propose(undefined);
  }

  protected onSetNull(): void {
    if (!fieldInteractive(this.snapshot())) return;
    this.draft.set(undefined);
    try {
      this.controlField().focusBoundControl();
    } finally {
      this.#editing = false;
      this.propose(null);
    }
  }

  focus(options?: FocusOptions): void {
    this.controlField().focusBoundControl(options);
  }

  private formatConfirmed(
    snapshot: FieldRuntimeSnapshot,
    codec: ReturnType<typeof createNumberCodec>,
  ) {
    const value = this.readNumber(snapshot);
    return value !== undefined
      ? codec.format(value, this.numberField())
      : Object.freeze({ text: '', diagnostics: Object.freeze([]) });
  }
}
