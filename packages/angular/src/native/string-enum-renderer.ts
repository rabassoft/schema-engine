// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  ChangeDetectionStrategy,
  Component,
  afterRenderEffect,
  computed,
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
  StringChoiceDefinition,
} from '@rabassoft/schema-engine';
import type { AngularFieldRenderer } from '../renderer.js';
import type { AngularFieldTextSnapshot } from '../text.js';
import {
  FIELD_INSTANCE_CONTEXT,
  describedBy,
  fieldDisabled,
  fieldInteractive,
  fieldUnavailable,
  fieldIds,
} from './common.js';

const sentinelToken = '';
const choiceTokenPrefix = 'choice:';

@Component({
  selector: 'schema-string-enum-renderer',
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
      <select
        [id]="ids().control"
        [formField]="controlField"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="ariaInvalid()"
        [attr.aria-required]="field().required ? 'true' : null"
        (change)="onChange($event)"
        (focus)="onFocus()"
        (blur)="onBlur()"
      >
        <option value="" disabled>
          {{ texts().placeholder ?? '' }}
        </option>
        @for (choice of choices(); track $index; let index = $index) {
          <option [value]="'choice:' + index">
            {{ texts().choiceLabels[index] }}
          </option>
        }
      </select>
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
export class SchemaStringEnumRendererComponent implements AngularFieldRenderer {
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

  private readonly controlModel = signal(sentinelToken);
  private readonly instanceContext = inject(FIELD_INSTANCE_CONTEXT, {
    optional: true,
  });
  protected readonly controlField = form(this.controlModel, (path) =>
    disabled(path, { when: () => fieldDisabled(this.snapshot()) }),
  );
  protected readonly disabled = computed(() => fieldDisabled(this.snapshot()));
  protected readonly choices = computed(() => ownChoices(this.field()));
  protected readonly ids = computed(() =>
    fieldIds(this.formId(), this.field(), this.instanceContext?.address()),
  );
  protected readonly describedBy = computed(() =>
    describedBy(this.ids(), this.texts(), this.snapshot(), this.field()),
  );
  protected readonly ariaInvalid = computed(() =>
    this.snapshot().showIssues && !this.snapshot().valid ? 'true' : null,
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
  private readonly confirmedToken = computed(() => {
    const presence = this.snapshot().presence;
    if (presence.kind !== 'value' || typeof presence.value !== 'string')
      return sentinelToken;
    const index = this.choices().findIndex(
      ({ value }) => value === presence.value,
    );
    return index < 0 ? sentinelToken : choiceToken(index);
  });

  constructor() {
    afterRenderEffect({
      write: () => this.controlField().reset(this.confirmedToken()),
    });
  }

  protected onChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const confirmed = this.confirmedToken();
    try {
      if (!fieldInteractive(this.snapshot())) return;
      const index = choiceIndex(select.value, this.choices().length);
      if (index !== undefined) this.setValue.emit(this.choices()[index]!.value);
    } finally {
      this.controlField().reset(confirmed);
      select.value = confirmed;
    }
  }

  protected onBlur(): void {
    this.controlField().reset(this.confirmedToken());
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

function ownChoices(
  field: FieldDefinition | FieldTemplate,
): readonly StringChoiceDefinition[] {
  if (field.kind !== 'string') return [];
  const descriptor = Object.getOwnPropertyDescriptor(field, 'choices');
  return descriptor !== undefined &&
    'value' in descriptor &&
    Array.isArray(descriptor.value) &&
    descriptor.value.length > 0
    ? (descriptor.value as readonly StringChoiceDefinition[])
    : [];
}

function choiceToken(index: number): string {
  return `${choiceTokenPrefix}${index}`;
}

function choiceIndex(token: string, choiceCount: number): number | undefined {
  if (!token.startsWith(choiceTokenPrefix)) return undefined;
  const indexText = token.slice(choiceTokenPrefix.length);
  if (!/^(0|[1-9]\d*)$/.test(indexText)) return undefined;
  const index = Number(indexText);
  return Number.isSafeInteger(index) && index < choiceCount ? index : undefined;
}
