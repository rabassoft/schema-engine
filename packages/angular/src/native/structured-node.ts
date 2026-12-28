// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  type Signal,
} from '@angular/core';
import type {
  DataPath,
  FieldDefinition,
  FieldPresence,
  FieldTemplate,
  StructuredDraft,
  StructuredDraftAction,
} from '@rabassoft/schema-engine';
import {
  DraftControlOutlet,
  STRUCTURED_CONTROLS,
  type StructuredControlContext,
  type StructuredControlPresentation,
} from './structured-controls.js';

export class DraftSession {
  readonly current;
  private readonly pending = signal<ReadonlySet<object>>(new Set());
  readonly busy = computed(() => this.pending().size > 0);
  constructor(
    draft: StructuredDraft,
    readonly original: FieldPresence,
    readonly field: FieldDefinition | FieldTemplate,
    readonly locale: Signal<string>,
    readonly labels: Signal<readonly string[]>,
  ) {
    this.current = signal(draft);
  }
  block(owner: object, blocked: boolean) {
    if (this.pending().has(owner) === blocked) return;
    this.pending.update((old) => {
      const next = new Set(old);
      if (blocked) next.add(owner);
      else next.delete(owner);
      return next;
    });
  }
}

@Component({
  selector: 'schema-draft-node',
  standalone: true,
  imports: [DraftControlOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        display: block;
        min-inline-size: 0;
      }
      fieldset {
        min-inline-size: 0;
        margin-block: 0.5rem;
        padding: 0.65rem;
        border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
        border-radius: 0.4rem;
      }
      legend {
        padding-inline: 0.25rem;
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        flex-wrap: wrap;
        margin-block: 0.35rem;
      }
      label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        overflow-wrap: anywhere;
        flex-wrap: wrap;
      }
      summary {
        font-weight: 600;
        cursor: pointer;
        overflow-wrap: anywhere;
      }
      button {
        margin: 0.125rem;
      }
      input,
      textarea,
      select {
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      [role='alert'] {
        color: inherit;
        font-weight: 600;
      }
    `,
  ],
  template: `
    @if (node(); as n) {
      @let title = context().label;
      @let shape = n.selected;
      @let busy = session().busy();
      @if (n.alternatives.length) {
        <label
          >{{ title }} · Type
          <select [disabled]="busy" (change)="select($event)">
            @for (type of n.alternatives; track $index) {
              <option [value]="$index" [selected]="type === shape">
                {{ type.kind }}
              </option>
            }
          </select></label
        >
      }
      @if (
        shape.kind === 'map' || shape.kind === 'record' || shape.kind === 'list'
      ) {
        <fieldset>
          <legend>{{ title }}</legend>
          @if (path().length >= 5) {
            <button
              type="button"
              [attr.aria-expanded]="expanded()"
              [disabled]="busy"
              (click)="expanded.set(!expanded())"
            >
              {{ expanded() ? 'Collapse' : 'Expand' }}
            </button>
          }
          @if (path().length < 5 || expanded()) {
            @if (shape.kind === 'list') {
              @for (id of rows(); track id; let i = $index) {
                <fieldset [attr.aria-label]="rowLabel(i)">
                  <details open>
                    <summary>{{ rowLabel(i) }}</summary>
                    <schema-draft-node
                      [session]="session()"
                      [path]="childPath(i)"
                      [rowToken]="id"
                      [label]="rowLabel(i)"
                    />
                  </details>
                  <div class="row">
                    <button
                      type="button"
                      [disabled]="busy || $first"
                      (click)="rowAction(id, 'up')"
                    >
                      Move up
                    </button>
                    <button
                      type="button"
                      [disabled]="busy || $last"
                      (click)="rowAction(id, 'down')"
                    >
                      Move down
                    </button>
                    <button
                      type="button"
                      [disabled]="busy"
                      (click)="rowAction(id, 'duplicate')"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      [disabled]="busy"
                      (click)="rowAction(id, 'delete')"
                    >
                      Delete item
                    </button>
                  </div>
                </fieldset>
              }
              <button
                type="button"
                [disabled]="busy"
                (click)="list({ kind: 'append' })"
              >
                Add item
              </button>
            } @else {
              @if (shape.kind === 'record') {
                @for (child of shape.children; track child.name) {
                  @if (has(child.name)) {
                    <div class="row">
                      <schema-draft-node
                        [session]="session()"
                        [path]="childPath(child.name)"
                        [label]="
                          print(child.name) + (child.required ? ' *' : '')
                        "
                      />
                      @if (!child.required) {
                        <button
                          type="button"
                          [disabled]="busy"
                          (click)="edit({ kind: 'remove', key: child.name })"
                        >
                          Remove {{ print(child.name) }}
                        </button>
                      }
                    </div>
                  } @else {
                    <button
                      type="button"
                      [disabled]="busy"
                      (click)="edit({ kind: 'add', key: child.name })"
                    >
                      Add {{ print(child.name)
                      }}{{ child.required ? ' *' : '' }}
                    </button>
                  }
                }
              }
              @if (shape.kind === 'map' || shape.open) {
                @for (key of keys(); track key) {
                  <fieldset>
                    <legend>{{ keyLabel() }} · {{ print(key) }}</legend>
                    <schema-draft-node
                      [session]="session()"
                      [path]="childPath(key)"
                      [label]="print(key)"
                    />
                    <div class="row">
                      <button
                        type="button"
                        [disabled]="busy"
                        (click)="beginKey(key)"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        [disabled]="busy"
                        (click)="edit({ kind: 'remove', key: key })"
                      >
                        Remove key
                      </button>
                    </div>
                  </fieldset>
                }
                @if (keyEdit(); as k) {
                  <div class="row">
                    <label
                      >{{ keyLabel()
                      }}<input
                        [value]="k.text"
                        (input)="keyText($event)"
                        (keydown.enter)="$event.preventDefault(); saveKey()"
                    /></label>
                    <button type="button" (click)="saveKey()">
                      {{ k.from === undefined ? 'Create' : 'Apply name' }}
                    </button>
                    <button type="button" (click)="endKey()">Discard</button>
                    @if (k.collision) {
                      <span role="alert">Key already in use</span>
                    }
                  </div>
                } @else {
                  <button type="button" [disabled]="busy" (click)="beginKey()">
                    Add key
                  </button>
                }
              }
            }
          }
        </fieldset>
      } @else if (shape.kind === 'null') {
        <span>{{ title }} · null</span>
      } @else if (custom(); as component) {
        <ng-container
          [schemaDraftControl]="component"
          [context]="context()"
          [value]="scalar()"
          (valueChange)="set($event)"
          (failed)="failed.set(true)"
        />
      } @else if (shape.kind === 'string' && shape.choices) {
        <label
          >{{ title
          }}<select (change)="choice($event, shape.choices)">
            @if (!shape.choices.includes(text())) {
              <option disabled selected>{{ print(text()) }}</option>
            }
            @for (choice of shape.choices; track $index) {
              <option [value]="$index" [selected]="choice === n.value">
                {{ session().labels()[$index] ?? print(choice) }}
              </option>
            }
          </select></label
        >
      } @else if (shape.kind === 'boolean') {
        <label
          ><input
            type="checkbox"
            [checked]="n.value === true"
            (change)="set($any($event.target).checked)"
          />{{ title }}</label
        >
      } @else if (shape.kind === 'number') {
        <label
          >{{ title
          }}<input
            type="number"
            step="any"
            [value]="text()"
            [attr.aria-invalid]="invalid()"
            (input)="number($event)"
        /></label>
        @if (invalid()) {
          <span role="alert">Enter a finite number</span>
        }
      } @else if (multiline()) {
        <label
          >{{ title
          }}<textarea
            rows="3"
            [value]="text()"
            (input)="set($any($event.target).value)"
          ></textarea>
        </label>
      } @else {
        <label
          >{{ title
          }}<input
            type="text"
            [value]="text()"
            (input)="set($any($event.target).value)"
        /></label>
      }
    }
  `,
})
export class StructuredNodeComponent {
  readonly session = input.required<DraftSession>();
  readonly path = input.required<DataPath>();
  readonly rowToken = input<object>();
  private readonly parent: StructuredNodeComponent | null = inject(
    StructuredNodeComponent,
    { skipSelf: true, optional: true },
  );
  // Between an edit and the next render an event still carries the old view's
  // index. Resolve every enclosing row by its token at the time of the event.
  private livePath(): DataPath {
    if (!this.parent) return this.path();
    const token = this.rowToken();
    const key =
      token === undefined
        ? this.path().at(-1)!
        : this.parent.tokens.indexOf(token);
    return [...this.parent.livePath(), key];
  }
  readonly label = input.required<string>();
  protected readonly expanded = signal(false);
  protected readonly failed = signal(false);
  protected readonly invalid = signal(false);
  protected readonly keyEdit = signal<
    { from: string | undefined; text: string; collision: boolean } | undefined
  >(undefined);
  protected readonly node = computed(() =>
    this.session().current().node(this.path()),
  );
  private readonly resolve = inject(STRUCTURED_CONTROLS, { optional: true });
  private readonly base = computed<StructuredControlContext>(() =>
    Object.freeze({
      field: this.session().field,
      path: this.path(),
      shape: this.node()!.selected,
      label: this.label(),
      locale: this.session().locale(),
    }),
  );
  private readonly presentation = computed<
    StructuredControlPresentation | undefined
  >(() => {
    try {
      return this.resolve?.(this.base());
    } catch {
      return undefined;
    }
  });
  protected readonly context = computed(() =>
    Object.freeze({
      ...this.base(),
      label: this.presentation()?.label?.trim() || this.label(),
    }),
  );
  protected readonly keyLabel = computed(
    () => this.presentation()?.keyLabel?.trim() || 'Key',
  );
  protected readonly custom = computed(() =>
    this.failed() ? undefined : this.presentation()?.component,
  );
  protected readonly scalar = computed(
    () => this.node()!.value as string | number | boolean,
  );
  protected readonly multiline = computed(() =>
    /[\r\n]/.test(String(this.scalar())),
  );
  protected readonly text = computed(() =>
    Object.is(this.scalar(), -0) ? '-0' : String(this.scalar()),
  );
  protected readonly keys = computed(() => {
    const n = this.node()!;
    const shape = n.selected;
    const reserved =
      shape.kind === 'record' ? shape.children.map((c) => c.name) : [];
    return Object.keys(n.value as object).filter((k) => !reserved.includes(k));
  });
  // Indices are local paths. Stable tokens keep each component with its row on move.
  private tokens: object[] = [];
  protected readonly rows = computed(() => {
    const v = this.node()?.value;
    const length = Array.isArray(v) ? v.length : 0;
    if (this.tokens.length !== length)
      this.tokens = Array.from({ length }, () => ({}));
    return this.tokens;
  });
  protected rowLabel(index: number) {
    const property = this.presentation()?.labelProperty;
    const items = this.node()?.value;
    if (property !== undefined && Array.isArray(items)) {
      const item: unknown = items[index];
      if (item && typeof item === 'object' && Object.hasOwn(item, property)) {
        const value: unknown = (item as Record<string, unknown>)[property];
        if (
          (typeof value === 'string' && value.trim()) ||
          typeof value === 'number'
        )
          return String(value);
      }
    }
    return 'Item ' + (index + 1);
  }
  protected childPath(key: string | number) {
    return Object.freeze([...this.path(), key]);
  }
  protected has(name: string) {
    return Object.hasOwn(this.node()!.value as object, name);
  }
  protected print(name: string) {
    return name.trim() ? name : JSON.stringify(name);
  }
  protected edit(action: StructuredDraftAction) {
    const session = this.session();
    if (session.busy() && action.kind !== 'set' && !this.keyEdit())
      return false;
    const next = session.current().edit(this.livePath(), action);
    if (!next) return false;
    session.current.set(next);
    return true;
  }
  protected set(value: string | number | boolean) {
    this.edit({ kind: 'set', value });
  }
  protected number(e: Event) {
    if (
      this.session().current().node(this.livePath())?.selected.kind !== 'number'
    )
      return;
    const value = (e.target as HTMLInputElement).valueAsNumber;
    const invalid = !Number.isFinite(value);
    this.invalid.set(invalid);
    this.session().block(this, invalid);
    if (!invalid) this.set(value);
  }
  protected choice(e: Event, choices: readonly string[]) {
    if ((e.target as HTMLSelectElement).selectedIndex < 0) return;
    const choice = choices[Number((e.target as HTMLSelectElement).value)];
    if (choice !== undefined) this.set(choice);
  }
  protected select(e: Event) {
    if ((e.target as HTMLSelectElement).selectedIndex < 0) return;
    if (this.session().busy()) return;
    if (
      this.edit({
        kind: 'select',
        index: Number((e.target as HTMLSelectElement).value),
      })
    )
      this.tokens = [];
  }
  protected rowAction(
    token: object,
    kind: 'up' | 'down' | 'duplicate' | 'delete',
  ) {
    const index = this.tokens.indexOf(token);
    if (index < 0) return;
    if (kind === 'up' || kind === 'down')
      this.list({ kind: 'move', index, to: index + (kind === 'up' ? -1 : 1) });
    else this.list({ kind, index });
  }
  protected list(
    action: Extract<
      StructuredDraftAction,
      { kind: 'append' | 'delete' | 'move' | 'duplicate' }
    >,
  ) {
    if (this.session().busy()) return;
    const tokens = [...this.tokens];
    if (!this.edit(action)) return;
    if (action.kind === 'append') tokens.push({});
    if (action.kind === 'delete') tokens.splice(action.index, 1);
    if (action.kind === 'duplicate') tokens.splice(action.index + 1, 0, {});
    if (action.kind === 'move')
      tokens.splice(action.to, 0, tokens.splice(action.index, 1)[0]!);
    this.tokens = tokens;
  }
  protected beginKey(from?: string) {
    if (
      this.session().busy() ||
      !this.session().current().node(this.livePath())
    )
      return;
    this.session().block(this, true);
    this.keyEdit.set({ from, text: from ?? '', collision: false });
  }
  protected keyText(e: Event) {
    this.keyEdit.update(
      (k) =>
        k && {
          ...k,
          text: (e.target as HTMLInputElement).value,
          collision: false,
        },
    );
  }
  protected endKey() {
    this.keyEdit.set(undefined);
    this.session().block(this, false);
  }
  protected saveKey() {
    const k = this.keyEdit();
    if (!k) return;
    if (
      this.edit(
        k.from === undefined
          ? { kind: 'add', key: k.text }
          : { kind: 'rename', from: k.from, to: k.text },
      )
    )
      this.endKey();
    else this.keyEdit.set({ ...k, collision: true });
  }
}
