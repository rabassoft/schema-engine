// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
  type ElementRef,
} from '@angular/core';
import type {
  Diagnostic,
  FieldDefinition,
  FieldRuntimeSnapshot,
  FieldTemplate,
  PrimitiveArrayTextResolutionContext,
} from '@rabassoft/schema-engine';
import type { AngularFieldRenderer } from '../renderer.js';
import {
  AngularTextProjector,
  type AngularFieldTextSnapshot,
} from '../text.js';
import {
  FIELD_INSTANCE_CONTEXT,
  describedBy,
  fieldDisabled,
  fieldInteractive,
  fieldIds,
} from './common.js';

type Item = string | number;
@Component({
  selector: 'schema-primitive-array-renderer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset
      #host
      tabindex="-1"
      [disabled]="disabled()"
      [attr.aria-describedby]="descriptions()"
      [attr.aria-invalid]="
        snapshot().showIssues && !snapshot().valid ? 'true' : null
      "
      [attr.aria-required]="field().required ? 'true' : null"
    >
      <legend [id]="ids().label">{{ texts().label }}</legend>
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
      @if (isMissing()) {
        <p [id]="ids().status">{{ texts().missingSelectionLabel }}</p>
        <button
          type="button"
          (click)="initialize()"
          (focus)="onFocus()"
          (blur)="onBlur()"
        >
          {{ listText('list-initialize') }}
        </button>
      } @else if (!compatible()) {
        <p [id]="ids().status">{{ listText('list-unavailable') }}</p>
      } @else {
        @if (values().length === 0) {
          <p [id]="ids().status">{{ listText('list-empty') }}</p>
        }
        @for (value of values(); track $index; let i = $index) {
          <div>
            <label [for]="ids().control + '-' + i">{{
              listText('list-item', i + 1)
            }}</label>
            @if (itemType() === 'string') {
              <textarea
                [id]="ids().control + '-' + i"
                [value]="draft(i)"
                (input)="onInput(i, $event)"
                (change)="scheduleCommit(i)"
                (keydown)="enter(i, $event)"
                (focus)="onFocus()"
                (blur)="rowBlur(i, $event)"
              ></textarea>
            } @else {
              <input
                [id]="ids().control + '-' + i"
                type="text"
                inputmode="decimal"
                [value]="draft(i)"
                (input)="onInput(i, $event)"
                (change)="scheduleCommit(i)"
                (keydown)="enter(i, $event)"
                (focus)="onFocus()"
                (blur)="rowBlur(i, $event)"
              />
            }
            <button
              type="button"
              [disabled]="i === 0"
              (click)="move(i, -1)"
              (focus)="onFocus()"
              (blur)="onBlur()"
            >
              {{ listText('list-move-earlier', i + 1) }}
            </button>
            <button
              type="button"
              [disabled]="i === values().length - 1"
              (click)="move(i, 1)"
              (focus)="onFocus()"
              (blur)="onBlur()"
            >
              {{ listText('list-move-later', i + 1) }}
            </button>
            <button
              type="button"
              (click)="remove(i)"
              (focus)="onFocus()"
              (blur)="onBlur()"
            >
              {{ listText('list-remove', i + 1) }}
            </button>
          </div>
        }
        <button
          #addButton
          type="button"
          (click)="add()"
          (focus)="onFocus()"
          (blur)="onBlur()"
        >
          {{ listText('list-add') }}
        </button>
      }
      @if (snapshot().presence.kind === 'value') {
        <button
          type="button"
          (click)="clear()"
          (focus)="onFocus()"
          (blur)="onBlur()"
        >
          {{ texts().clearLabel }}
        </button>
      }
      @if (snapshot().showIssues && texts().issueMessages.length) {
        <ul [id]="ids().errors" aria-live="polite">
          @for (message of texts().issueMessages; track $index) {
            <li>{{ message }}</li>
          }
        </ul>
      }
    </fieldset>
  `,
})
export class SchemaPrimitiveArrayRendererComponent implements AngularFieldRenderer {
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
  private readonly host = viewChild<ElementRef<HTMLElement>>('host');
  private readonly addButton =
    viewChild<ElementRef<HTMLButtonElement>>('addButton');
  private readonly projector = inject(AngularTextProjector);
  private readonly context = inject(FIELD_INSTANCE_CONTEXT, { optional: true });
  private readonly drafts = signal<ReadonlyMap<number, string>>(new Map());
  private lastOwner: string | undefined;
  private lastValue: unknown = Symbol();
  private draftIdentity: unknown;
  private diagnosticKey = '';
  protected readonly isMissing = computed(() => {
    const p = this.snapshot().presence;
    return (
      p.kind === 'missing' ||
      (p.kind === 'blocked' && p.reason === 'missing-ancestor')
    );
  });
  protected readonly ids = computed(() =>
    fieldIds(this.formId(), this.field(), this.context?.address()),
  );
  protected readonly disabled = computed(() => fieldDisabled(this.snapshot()));
  protected readonly descriptions = computed(() =>
    [
      describedBy(this.ids(), this.texts(), this.snapshot(), this.field()),
      this.isMissing() || !this.compatible() || this.values().length === 0
        ? this.ids().status
        : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
  protected readonly itemType = computed(() => {
    const field = this.field();
    return field.kind === 'primitive-array' ? field.itemType : 'string';
  });
  private readonly inspected = computed(() => {
    const p = this.snapshot().presence;
    if (p.kind !== 'value' || !Array.isArray(p.value))
      return { compatible: false, values: [] as Item[] };
    const values: Item[] = [];
    for (let i = 0; i < p.value.length; i++) {
      const d = Object.getOwnPropertyDescriptor(p.value, i);
      if (
        !d ||
        !('value' in d) ||
        typeof d.value !== this.itemType() ||
        (typeof d.value === 'number' && !Number.isFinite(d.value))
      )
        return { compatible: false, values: [] as Item[] };
      values.push(d.value as Item);
    }
    return { compatible: true, values };
  });
  protected readonly values = computed<readonly Item[]>(
    () => this.inspected().values,
  );
  protected readonly compatible = computed(() => this.inspected().compatible);
  private readonly projections = computed(() => {
    const field = this.field();
    if (field.kind !== 'primitive-array')
      return new Map<
        string,
        { text: string; diagnostics: readonly Diagnostic[] }
      >();
    const result = new Map<
      string,
      { text: string; diagnostics: readonly Diagnostic[] }
    >();
    const resolve = (
      member: PrimitiveArrayTextResolutionContext['member'],
      source: string,
      position?: number,
    ) => {
      const context = {
        formId: this.formId(),
        locale: this.locale(),
        field,
        member,
        ...(position === undefined ? {} : { position }),
      } as PrimitiveArrayTextResolutionContext;
      result.set(
        `${member}:${position ?? ''}`,
        this.projector.projectPrimitiveArrayText(context, source),
      );
    };
    resolve('list-initialize', 'Initialize empty list');
    resolve('list-add', 'Add item');
    resolve('list-empty', 'No items');
    resolve('list-unavailable', 'List cannot be edited');
    for (let i = 1; i <= this.values().length; i++) {
      resolve('list-item', `Item ${i}`, i);
      resolve('list-remove', `Remove item ${i}`, i);
      resolve('list-move-earlier', `Move item ${i} earlier`, i);
      resolve('list-move-later', `Move item ${i} later`, i);
    }
    return result;
  });
  constructor() {
    effect(() => {
      const diagnostics = [...this.projections().values()].flatMap(
        (result) => result.diagnostics,
      );
      const key = JSON.stringify(diagnostics);
      if (key !== this.diagnosticKey) {
        this.diagnosticKey = key;
        this.rendererDiagnostics.emit(Object.freeze(diagnostics));
      }
    });
    effect(() => {
      const p = this.snapshot().presence;
      const identity = p.kind === 'value' ? p.value : p.kind;
      if (
        this.lastOwner !== this.snapshot().key ||
        !Object.is(identity, this.lastValue)
      ) {
        this.lastOwner = this.snapshot().key;
        this.lastValue = identity;
        this.drafts.set(new Map());
      }
    });
  }
  protected draft(i: number): string {
    const value = this.values()[i];
    return (
      this.drafts().get(i) ??
      (typeof value === 'number' && Object.is(value, -0)
        ? '-0'
        : String(value ?? ''))
    );
  }
  protected onInput(i: number, event: Event): void {
    if (!fieldInteractive(this.snapshot()) || !this.compatible()) return;
    const presence = this.snapshot().presence;
    this.draftIdentity = presence.kind === 'value' ? presence.value : undefined;
    const next = new Map(this.drafts());
    next.set(i, (event.target as HTMLInputElement).value);
    this.drafts.set(next);
  }
  protected commit(i: number): void {
    const text = this.drafts().get(i);
    if (
      text === undefined ||
      !fieldInteractive(this.snapshot()) ||
      !this.compatible()
    )
      return;
    const presence = this.snapshot().presence;
    if (
      presence.kind !== 'value' ||
      !Object.is(presence.value, this.draftIdentity)
    ) {
      this.drafts.set(new Map());
      return;
    }
    let value: Item = text;
    if (this.itemType() === 'number') {
      if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) return;
      value = Number(text);
      if (!Number.isFinite(value)) return;
    }
    const next = [...this.values()];
    next[i] = value;
    this.drafts.set(new Map());
    this.resetRow(i);
    if (!Object.is(value, this.values()[i])) this.setValue.emit(next);
  }
  protected enter(i: number, event: Event): void {
    if ((event as KeyboardEvent).key !== 'Enter') return;
    if (this.itemType() === 'string' && !(event as KeyboardEvent).ctrlKey)
      return;
    event.preventDefault();
    this.commit(i);
  }
  protected scheduleCommit(i: number): void {
    queueMicrotask(() => this.commit(i));
  }
  protected rowBlur(i: number, event: FocusEvent): void {
    const next = event.relatedTarget;
    if (!(
      next instanceof HTMLButtonElement &&
      this.host()?.nativeElement.contains(next)
    ))
      this.commit(i);
    this.drafts.set(new Map());
    this.resetRow(i);
    this.onBlur();
  }
  private resetRow(i: number): void {
    const control = this.host()?.nativeElement.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement
    >('textarea, input')[i];
    if (control) control.value = this.draft(i);
  }
  protected initialize(): void {
    if (fieldInteractive(this.snapshot())) this.setValue.emit([]);
  }
  protected add(): void {
    if (fieldInteractive(this.snapshot()) && this.compatible())
      this.setValue.emit([
        ...this.values(),
        this.itemType() === 'string' ? '' : 0,
      ]);
  }
  protected remove(i: number): void {
    if (fieldInteractive(this.snapshot()) && this.compatible()) {
      this.addButton()?.nativeElement.focus();
      this.setValue.emit(this.values().filter((_, index) => index !== i));
    }
  }
  protected move(i: number, offset: number): void {
    if (!fieldInteractive(this.snapshot()) || !this.compatible()) return;
    const next = [...this.values()];
    const j = i + offset;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    this.setValue.emit(next);
  }
  protected clear(): void {
    if (fieldInteractive(this.snapshot())) this.removeValue.emit();
  }
  protected onFocus(): void {
    if (fieldInteractive(this.snapshot())) this.fieldFocus.emit();
  }
  protected onBlur(): void {
    if (fieldInteractive(this.snapshot())) this.fieldBlur.emit();
  }
  protected listText(
    member: PrimitiveArrayTextResolutionContext['member'],
    position?: number,
  ): string {
    return this.projections().get(`${member}:${position ?? ''}`)?.text ?? '';
  }
  focus(options?: FocusOptions): void {
    const host = this.host()?.nativeElement;
    (
      host?.querySelector<HTMLElement>(
        'textarea, input, button:not(:disabled)',
      ) ?? host
    )?.focus(options);
  }
}
