// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  ChangeDetectionStrategy,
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
  FIELD_INSTANCE_CONTEXT,
  currentFieldSnapshot,
  describedBy,
  fieldDisabled,
  fieldInteractive,
  fieldUnavailable,
  fieldIds,
} from './common.js';
import { FormBinding } from '../form-binding.js';
import { injectSelectedField } from './field-decision.js';

@Component({
  selector: 'schema-string-renderer',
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
        [type]="inputType()"
        [id]="ids().control"
        [formField]="controlField"
        [placeholder]="texts().placeholder ?? ''"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="ariaInvalid()"
        [attr.aria-required]="field().required ? 'true' : null"
        (input)="onInput($event)"
        (focus)="onFocus()"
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
      @if (snapshot().showIssues && texts().issueMessages.length > 0) {
        <ul [id]="ids().errors" aria-live="polite">
          @for (message of texts().issueMessages; track $index) {
            <li>{{ message }}</li>
          }
        </ul>
      }
    </div>
  `,
})
export class SchemaStringRendererComponent implements AngularFieldRenderer {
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
  readonly #owner = inject(FormBinding, { optional: true });
  readonly #live = () =>
    currentFieldSnapshot(this.#owner, this.instanceContext, this.snapshot());
  readonly #refusal = this.#owner?.bindRefusal?.(this.#live, () =>
    this.controlField().reset(this.textOf(this.#live() ?? this.snapshot())),
  );
  protected readonly controlField = form(this.controlModel, (path) =>
    disabled(path, { when: () => fieldDisabled(this.snapshot()) }),
  );
  protected readonly disabled = computed(() => fieldDisabled(this.snapshot()));
  protected readonly ids = computed(() =>
    fieldIds(this.formId(), this.field(), this.instanceContext?.address()),
  );
  protected readonly describedBy = computed(() =>
    describedBy(this.ids(), this.texts(), this.snapshot(), this.field()),
  );
  protected readonly ariaInvalid = computed(() =>
    this.snapshot().showIssues && !this.snapshot().valid ? 'true' : null,
  );
  protected readonly inputType = computed(() => {
    const field = this.field();
    if (field.kind !== 'string') return 'text';
    if (field.format === 'email') return 'email';
    if (field.format === 'date') return 'date';
    return 'text';
  });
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
  private readonly confirmedText = computed(() => this.textOf(this.snapshot()));
  private textOf(snapshot: FieldRuntimeSnapshot) {
    const { presence } = snapshot;
    return presence.kind === 'value' && typeof presence.value === 'string'
      ? presence.value
      : '';
  }

  constructor() {
    effect(() => {
      // A previous acceptance can render after the owner refused the next key.
      const text = this.confirmedText();
      if (!this.#refusal?.active()) this.controlField().reset(text);
    });
  }

  #revision = 0;
  protected onInput(event: Event): void {
    if (!fieldInteractive(this.snapshot())) return;
    const value = (event.target as HTMLInputElement).value;
    // Blur or a return to the accepted value may emit no new operation.
    const revision = ++this.#revision;
    this.#refusal?.clear();
    const selected = this.selectedField(
      () => this.setValue.emit(value),
      () => revision === this.#revision && !!this.#refusal?.retain(),
    );
    if (
      selected &&
      revision === this.#revision &&
      !this.#refusal?.active() &&
      (selected.presence.kind !== 'value' || selected.presence.value !== value)
    )
      this.controlField().reset(this.textOf(selected));
  }

  protected onBlur(): void {
    this.#revision++;
    this.#refusal?.clear();
    // The local row may have accepted the last key before the first paint.
    this.controlField().reset(this.textOf(this.#live() ?? this.snapshot()));
    if (!fieldInteractive(this.snapshot())) return;
    this.fieldBlur.emit();
  }

  protected onFocus(): void {
    if (fieldInteractive(this.snapshot())) this.fieldFocus.emit();
  }

  protected onClear(): void {
    if (!fieldInteractive(this.snapshot())) return;
    this.controlField().focusBoundControl();
    this.removeValue.emit();
  }

  protected onSetNull(): void {
    if (!fieldInteractive(this.snapshot())) return;
    try {
      this.controlField().focusBoundControl();
    } finally {
      this.setValue.emit(null);
    }
  }

  focus(options?: FocusOptions): void {
    this.controlField().focusBoundControl(options);
  }
}
