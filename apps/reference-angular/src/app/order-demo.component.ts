import { DOCUMENT, JsonPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  Pipe,
  signal,
  viewChild,
  ViewEncapsulation,
  afterRenderEffect,
  type ElementRef,
} from '@angular/core';
import {
  getFormChanges,
  inspectFieldState,
  locateField,
  type Diagnostic,
  type FieldLocation,
} from '@rabassoft/schema-engine';
import {
  revealField,
  SchemaItemDirective,
  type SchemaItemConfig,
} from '@rabassoft/schema-engine-angular';
import { REFERENCE_SCHEMA_VALIDATOR } from './reference-validator.js';
import { History } from './order-history.js';
import { OrderTyping } from './order-controls.js';
import {
  columnEdit,
  configuration,
  issueText,
  createDocument,
  display,
  move,
  orders,
  replace,
  SaveQueue,
  sourceIndex,
  sameColumn,
  sameFormat,
  type Orders,
  type Column,
} from './order-columns.js';

type Config = SchemaItemConfig<Orders, readonly ['columns']>;

type PreviewPart = { c: Column; left: number | null; source: number };

@Pipe({ name: 'orderValue' })
export class OrderValue {
  transform(column: Column, value: string | number) {
    return display(column, value);
  }
}

// Column headings and widths are rendered by the table header. Keep the
// body stable on those edits, and reuse each tracked cell's formatted value.
@Component({
  selector: 'tbody[orderRows]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [OrderValue],
  template: `
    @for (record of records; track record[0]) {
      <tr>
        @for (part of parts(); track part.c.field) {
          <td
            [style.left.px]="part.left"
            [class.frozen]="part.c.pinned && sticky()"
            [class.selected]="active() === part.c.field"
            [attr.data-cell]="part.c.field"
            [attr.data-tone]="part.c.tone"
          >
            {{ part.c | orderValue: record[part.source]! }}
          </td>
        }
      </tr>
    }
  `,
})
export class OrderRows {
  readonly parts = input.required<readonly PreviewPart[]>();
  readonly active = input.required<string>();
  readonly sticky = input.required<boolean>();
  readonly records = orders;
}

@Component({
  selector: 'order-demo',
  providers: [OrderTyping],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  imports: [SchemaItemDirective, JsonPipe, OrderRows],
  templateUrl: './order-demo.component.html',
  styleUrl: './order-demo.component.css',
})
export class OrderDemoComponent {
  private readonly view = inject(ChangeDetectorRef);
  private readonly lifetime = inject(DestroyRef);
  private readonly typing = inject(OrderTyping);
  private readonly params = new URLSearchParams(
    inject(DOCUMENT).location.search,
  );
  private readonly validator = inject(REFERENCE_SCHEMA_VALIDATOR);
  readonly metadata = configuration();
  readonly records = orders;
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly viewport = viewChild<ElementRef<HTMLElement>>('viewport');
  private readonly available = signal(0);
  readonly pinnedWidth = computed(() => {
    const width = this.preview().reduce(
      (sum, p) => sum + (p.c.pinned ? p.width : 0),
      0,
    );
    // Keep at least half the viewport usable for the scrollable columns.
    return width <= this.available() / 2 ? width : 0;
  });
  constructor() {
    afterRenderEffect((onCleanup) => {
      const list = this.list().nativeElement;
      const active = list.children[this.index()];
      if (!(active instanceof HTMLElement)) return;
      const ensureVisible = () => {
        const bounds = list.getBoundingClientRect();
        const row = active.getBoundingClientRect();
        if (row.top < bounds.top) list.scrollTop += row.top - bounds.top;
        if (row.bottom > bounds.bottom)
          list.scrollTop += row.bottom - bounds.bottom;
      };
      ensureVisible();
      const observer = new ResizeObserver(ensureVisible);
      observer.observe(list);
      onCleanup(() => observer.disconnect());
    });
    afterRenderEffect((onCleanup) => {
      const viewport = this.viewport()?.nativeElement;
      if (!viewport) return;
      const observer = new ResizeObserver(() =>
        this.available.set(viewport.clientWidth),
      );
      observer.observe(viewport);
      onCleanup(() => observer.disconnect());
    });
  }
  heading(column: Column) {
    return column.title?.trim() || column.field;
  }
  private label(name: unknown) {
    return this.metadata.labels.get(String(name)) ?? 'Column';
  }

  readonly initial = createDocument(
    [50, 200, 1000].find((n) => String(n) === this.params.get('size')),
  );
  readonly compare = this.params.get('changes') !== 'off';
  readonly history = signal(new History(this.initial));
  readonly value = computed(() => this.history().current);
  readonly saves = new SaveQueue(this.initial);
  readonly active = signal('amount');
  readonly index = computed(() =>
    this.value().columns.findIndex((c) => c.field === this.active()),
  );
  readonly column = computed(() => this.value().columns[this.index()]!);
  readonly editor = viewChild(SchemaItemDirective);
  readonly parsing = computed(() => !!this.editor()?.parseErrors().length);
  readonly validation = computed(() =>
    this.validator.validate(this.metadata.schema, this.value()),
  );
  readonly invalid = computed(() => {
    const ids = new Set<string>();
    for (const issue of this.validation().issues) {
      const i = issue.path[1];
      if (typeof i === 'number') {
        const column = this.value().columns[i];
        if (column) ids.add(column.field);
      }
    }
    return ids;
  });
  readonly changes = computed(() =>
    this.compare
      ? getFormChanges({
          definition: this.metadata.definition,
          value: this.value(),
          baselineValue: this.saves.baseline(),
        })
      : undefined,
  );
  private readonly savedColumns = computed(
    () => new Map(this.saves.baseline().columns.map((c) => [c.field, c])),
  );
  readonly dirty = computed(() => {
    const base = this.savedColumns();
    return new Set(
      this.value()
        .columns.filter((c) => {
          const other = base.get(c.field);
          return !other || !sameColumn(c, other);
        })
        .map((c) => c.field),
    );
  });
  readonly reordered = computed(() => {
    const saved = this.saves.baseline().columns;
    return this.value().columns.some((c, i) => c.field !== saved[i]?.field);
  });
  readonly modified = computed(
    () =>
      this.changes()?.hasChanges ?? (this.dirty().size > 0 || this.reordered()),
  );
  readonly valid = computed(
    () =>
      this.validation().valid &&
      !this.parsing() &&
      this.editor()?.snapshot()?.valid === true &&
      this.changes()?.complete !== false,
  );
  readonly canSend = computed(
    () => this.valid() && this.saves.canSend(this.value(), this.modified()),
  );
  readonly activity = signal<readonly string[]>([]);
  readonly message = signal('');
  readonly inspecting = signal(false);
  readonly preview = computed(() => {
    let offset = 0;
    const visible = this.value().columns.filter((c) => c.visible);
    return [
      ...visible.filter((c) => c.pinned),
      ...visible.filter((c) => !c.pinned),
    ].map((c) => {
      const width = Math.min(400, Math.max(80, c.width ?? 120));
      const left = c.pinned ? offset : null;
      if (c.pinned) offset += width;
      return { c, width, left, source: sourceIndex(c) };
    });
  });
  readonly body = computed(() => this.preview(), {
    equal: (a, b) =>
      a.length === b.length &&
      a.every(({ c, left }, i) => {
        const next = b[i]!;
        return (
          left === next.left &&
          (c === next.c ||
            (c.field === next.c.field &&
              c.tone === next.c.tone &&
              sameFormat(c, next.c)))
        );
      }),
  });
  private readonly decide: NonNullable<Config['acceptItemChange']> = (op) =>
    !this.typing.switching && op.target.itemId === this.active();
  readonly config = computed<Config>(() => ({
    schema: this.metadata.schema,
    definition: this.metadata.definition,
    value: this.value(),
    baselineValue: this.saves.baseline(),
    collection: ['columns'],
    itemId: this.active(),
    issues: this.validation().issues.map((issue) => ({
      ...issue,
      message: issueText(issue),
    })),
    issuePaths: 'document',
    issueSummary: 'application',
    acceptItemChange: this.decide,
  }));
  readonly warnings = computed(() => {
    const editor = this.editor();
    const snapshot = editor?.snapshot();
    if (!editor || !snapshot) return [];
    return editor.unrepresentedIssues().map((issue) => {
      const rule =
        issue.field &&
        inspectFieldState(snapshot, issue.field)?.failures[0]?.conditions[0];
      const target = rule ? locateField(snapshot, rule.sourcePath) : undefined;
      return {
        label: this.label(issue.path.at(-1)),
        message: issueText(issue.issue),
        reason: issue.reason,
        source: rule ? this.label(rule.path.at(-1)) : undefined,
        expected: rule && 'equals' in rule ? rule.equals : undefined,
        target,
      };
    });
  });
  async reveal(target: FieldLocation) {
    const editor = this.editor();
    if (editor && (await revealField(editor, target)).status !== 'focused')
      this.message.set(
        'Could not focus the setting. Check the current column.',
      );
  }
  private log(text: string) {
    this.activity.update((list) => [text, ...list.slice(0, 11)]);
  }
  report(diagnostics: readonly Diagnostic[]) {
    for (const d of diagnostics) {
      this.message.set(d.fallbackMessage ?? d.code);
      this.log(d.code);
    }
  }
  edit(column: Column) {
    if (column.field !== this.active()) return;
    const change = columnEdit(this.column(), column);
    if (!change) return;
    const group =
      this.typing.path === JSON.stringify(change.path)
        ? JSON.stringify([column.field, ...change.path])
        : undefined;
    const index = this.index();
    const next = replace(this.value(), column);
    // Consecutive edits in one group only affect this column. A move
    // always starts its own step, so the index is stable within a group.
    this.history.update((h) =>
      h.record(next, group, (a, b) =>
        sameColumn(a.columns[index]!, b.columns[index]!),
      ),
    );
    this.log(
      (change.present ? 'set-item-value' : 'remove-item-value') +
        ' · ' +
        column.field +
        '.' +
        change.path.join('.') +
        (change.present ? ' → ' + String(change.value) : ''),
    );
    this.message.set('');
  }
  refreshControl(event: Event) {
    // Wait for the control to finish handling the event. In particular,
    // transformedValue updates its raw text *after* emitting the numeric edit.
    // Flush once per edit before another action can reset the same control.
    const text =
      event.target instanceof HTMLInputElement && event.target.type === 'text';
    if (event.type === (text ? 'input' : 'change')) this.refreshBoundView();
  }
  private refreshBoundView() {
    if (!this.typing.switching) this.view.detectChanges();
  }
  endTyping() {
    this.history.update((h) => h.close());
  }
  private rebind(next: History<Orders>) {
    this.history.set(next);
    // A second control can fire in this same turn. Project the replacement
    // first so its accepted row cannot bring back the previous document.
    this.refreshBoundView();
  }
  navigate(direction: 'undo' | 'redo') {
    if (this.parsing()) return;
    const previous = this.history();
    const next = previous[direction]();
    if (next === previous) return;
    this.rebind(next);
    const text = direction === 'undo' ? 'Change undone.' : 'Change redone.';
    this.message.set(
      text +
        ' ' +
        next.undoCount +
        ' available to undo, ' +
        next.redoCount +
        ' to redo.',
    );
    this.log(text);
  }
  select(id: string) {
    if (this.parsing() || !this.value().columns.some((c) => c.field === id))
      return;
    this.endTyping();
    this.message.set('');
    if (id === this.active()) return;
    this.active.set(id);
    // Let synchronous events from the previous binding finish before
    // reusing its inputs. The identity guard rejects those stale edits.
    if (this.typing.switching) return;
    this.typing.switching = true;
    queueMicrotask(() => {
      this.typing.switching = false;
      if (!this.lifetime.destroyed) this.view.detectChanges();
    });
  }
  shift(by: 1 | -1) {
    if (this.parsing()) return;
    const doc = move(this.value(), this.active(), by);
    if (doc === this.value()) return;
    this.history.update((h) => h.record(doc));
    this.message.set('');
    this.log('Move ' + this.active() + ' to position ' + (this.index() + 1));
    this.refreshBoundView();
  }
  send() {
    if (!this.canSend()) return;
    this.endTyping();
    const id = this.saves.send(this.value());
    this.message.set('Save #' + id + ' waiting for a simulated reply.');
    this.log('Send #' + id);
  }
  reply(id: number) {
    const accepted = this.saves.finish(id);
    const text = (accepted ? 'Saved #' : 'Ignored older save #') + id;
    this.message.set(text);
    this.log(text);
  }
  reset() {
    this.editor()?.discardPendingInput();
    this.saves.cancel();
    this.rebind(new History(this.saves.baseline()));
    this.message.set(
      'Restored the saved configuration and cancelled pending saves.',
    );
    this.log('Reset to saved');
  }
}
