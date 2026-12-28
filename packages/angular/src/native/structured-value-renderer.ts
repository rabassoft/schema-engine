// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  linkedSignal,
} from '@angular/core';
import {
  createStructuredDraft,
  type Diagnostic,
  type FieldDefinition,
  type FieldRuntimeSnapshot,
  type FieldTemplate,
} from '@rabassoft/schema-engine';
import { FormBinding } from '../form-binding.js';
import type { AngularFieldRenderer } from '../renderer.js';
import type { AngularFieldTextSnapshot } from '../text.js';
import {
  FIELD_INSTANCE_CONTEXT,
  currentFieldSnapshot,
  fieldIds,
  fieldInteractive,
  describedBy,
} from './common.js';

import { DraftSession, StructuredNodeComponent } from './structured-node.js';

@Component({
  selector: 'schema-structured-value-renderer',
  standalone: true,
  imports: [StructuredNodeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset
      [disabled]="!interactive()"
      [attr.aria-describedby]="description()"
    >
      <legend [id]="ids().label">{{ texts().label }}</legend>
      @if (texts().description; as text) {
        <p [id]="ids().description">{{ text }}</p>
      }
      @if (texts().hint; as text) {
        <p [id]="ids().hint">{{ text }}</p>
      }
      @if (texts().tooltip; as text) {
        <details>
          <summary>ⓘ</summary>
          {{ text }}
        </details>
      }
      @if (draft(); as edit) {
        <schema-draft-node
          [session]="edit"
          [path]="root"
          [label]="texts().label"
        />
        @if (conflict()) {
          <p role="alert">Value changed externally. Cancel and reopen.</p>
        }
        <button
          type="button"
          [disabled]="conflict() || edit.busy()"
          (click)="confirm()"
        >
          Confirm
        </button>
        <button type="button" (click)="cancel()">Cancel</button>
      } @else {
        <button
          type="button"
          [id]="ids().control"
          [disabled]="!available()"
          (click)="start()"
          [attr.aria-labelledby]="ids().control + ' ' + ids().label"
        >
          Edit
        </button>
        @if (snapshot().presence.kind === 'value') {
          <output>{{ display() }}</output>
          <button
            type="button"
            [id]="ids().clear"
            [attr.aria-labelledby]="ids().clear + ' ' + ids().label"
            (click)="clear()"
          >
            {{ texts().clearLabel }}
          </button>
        }
      }
      @if (snapshot().showIssues && texts().issueMessages.length) {
        <ul [id]="ids().errors">
          @for (issue of texts().issueMessages; track $index) {
            <li>{{ issueLocation($index) }}{{ issue }}</li>
          }
        </ul>
      }
    </fieldset>
  `,
})
export class SchemaStructuredValueRendererComponent implements AngularFieldRenderer {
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
  private readonly form = inject(FormBinding, { optional: true });
  private readonly context = inject(FIELD_INSTANCE_CONTEXT, { optional: true });
  protected readonly interactive = computed(() =>
    fieldInteractive(this.snapshot()),
  );
  protected readonly ids = computed(() =>
    fieldIds(this.formId(), this.field(), this.context?.address()),
  );
  protected readonly description = computed(() =>
    describedBy(this.ids(), this.texts(), this.snapshot(), this.field()),
  );

  protected readonly root = Object.freeze([]);
  private readonly ownerKey = computed(() => this.snapshot().key);
  protected readonly draft = linkedSignal<string, DraftSession | undefined>({
    source: this.ownerKey,
    computation: () => undefined,
  });
  private readonly initial = computed(() => {
    const f = this.field(),
      p = this.snapshot().presence;
    if (f.kind !== 'structured-value') return;
    return p.kind === 'value'
      ? createStructuredDraft(f.shape, p.value)
      : createStructuredDraft(f.shape);
  });
  protected readonly available = computed(
    () => this.snapshot().presence.kind !== 'value' || !!this.initial(),
  );
  protected readonly display = computed(() => {
    const initial = this.initial();
    if (!initial) return 'Incompatible value';
    const v = initial.value;
    if (Array.isArray(v)) return v.length + ' items';
    if (v !== null && typeof v === 'object')
      return Object.keys(v).length + ' entries';
    return typeof v === 'string' ? '“' + v + '”' : String(v);
  });
  private readonly latest = computed(() =>
    currentFieldSnapshot(this.form, this.context, this.snapshot()),
  );
  protected readonly conflict = computed(() => {
    const session = this.draft();
    if (!session) return false;
    const presence = this.latest()?.presence;
    return (
      !presence ||
      session.original.kind !== presence.kind ||
      session.current().conflictsWith(presence)
    );
  });
  protected issueLocation(index: number) {
    const snapshot = this.snapshot();
    const relative = snapshot.issues[index]?.path.slice(snapshot.path.length);
    return relative?.length
      ? relative
          .map((key) => (typeof key === 'number' ? 'Item ' + (key + 1) : key))
          .join(' › ') + ' — '
      : '';
  }
  protected start() {
    const initial = this.initial();
    if (!initial || !this.interactive() || this.draft()) return;
    this.draft.set(
      new DraftSession(
        initial,
        this.snapshot().presence,
        this.field(),
        this.locale,
        computed(() => this.texts().choiceLabels ?? []),
      ),
    );
    this.fieldFocus.emit();
  }
  protected cancel() {
    this.draft.set(undefined);
    this.fieldBlur.emit();
  }
  protected confirm() {
    const session = this.draft();
    const latest = this.latest();
    if (
      !session ||
      session.busy() ||
      !latest ||
      !fieldInteractive(latest) ||
      this.conflict()
    )
      return;
    const draft = session.current();
    if (draft.changed) this.setValue.emit(draft.value);
    this.cancel();
  }
  protected clear() {
    const latest = this.latest();
    const rendered = this.snapshot().presence;
    if (
      !this.draft() &&
      latest &&
      fieldInteractive(latest) &&
      rendered.kind === 'value' &&
      latest.presence.kind === 'value' &&
      Object.is(rendered.value, latest.presence.value)
    )
      this.removeValue.emit();
  }
}
