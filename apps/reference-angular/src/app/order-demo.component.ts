import { DOCUMENT, JsonPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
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
import { orderIssues, orderLabel, type OrderIssue } from './order-issues.js';
import { OrderFilter } from './order-filter.js';
import {
  differences,
  initialRole,
  inspectSource,
  parents,
  project,
  roleWriter,
  same,
  type Role,
  type Source,
} from './order-sources.js';
import { ORDER_ROLE, OrderTyping } from './order-controls.js';
import {
  columnEdit,
  configuration,
  issueText,
  createDocument,
  display,
  move,
  orders,
  SaveQueue,
  sourceIndex,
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
  providers: [
    OrderTyping,
    { provide: ORDER_ROLE, useFactory: () => inject(OrderDemoComponent) },
    {
      provide: OrderFilter,
      useFactory: () => inject(OrderDemoComponent).filter,
    },
  ],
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
  private readonly put = roleWriter(this.metadata.labels);
  readonly records = orders;
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  readonly summaryPanel = viewChild<ElementRef<HTMLElement>>('summaryPanel');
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

  readonly initial = createDocument(
    [50, 200, 1000].find((n) => String(n) === this.params.get('size')),
  );
  readonly compare = this.params.get('changes') !== 'off';
  readonly alternate = signal(false);
  private readonly layers = computed(() =>
    parents(this.initial, this.alternate()),
  );
  private readonly original = initialRole(this.initial);
  readonly history = signal(new History(this.original));
  readonly role = computed(() => this.history().current);
  readonly value = computed(() => project(this.layers(), this.role()));
  readonly saves = new SaveQueue(this.original);
  readonly baseline = computed(() =>
    project(this.layers(), this.saves.baseline()),
  );
  readonly active = signal('amount');
  readonly index = computed(() =>
    this.value().columns.findIndex((c) => c.field === this.active()),
  );
  readonly column = computed(() => this.value().columns[this.index()]!);
  readonly editor = viewChild(SchemaItemDirective);
  readonly filter = new OrderFilter(() => this.editor()?.parseErrors() ?? []);
  readonly parsing = computed(() => !!this.editor()?.parseErrors().length);
  readonly validation = computed(() =>
    this.validator.validate(this.metadata.schema, this.value()),
  );
  readonly errors = computed(() =>
    orderIssues(this.value(), this.validation().issues, this.metadata.labels),
  );
  readonly invalid = computed(
    () => new Set(this.errors().groups.map((group) => group.column.field)),
  );
  readonly currentError = linkedSignal<
    readonly OrderIssue[],
    string | undefined
  >({
    source: () => this.errors().entries,
    computation: (entries, previous) =>
      entries.find((entry) => entry.key === previous?.value)?.key,
  });
  readonly errorIndex = computed(() =>
    this.errors().entries.findIndex(
      (entry) => entry.key === this.currentError(),
    ),
  );
  readonly changes = computed(() =>
    this.compare
      ? getFormChanges({
          definition: this.metadata.definition,
          value: this.value(),
          baselineValue: this.baseline(),
        })
      : undefined,
  );
  private readonly savedColumns = computed(() => this.saves.baseline().rows);
  readonly roleChanges = computed(() =>
    differences(this.role().rows, this.savedColumns()),
  );
  readonly dirty = computed(() => this.roleChanges().fields);
  readonly reordered = computed(() => {
    const saved = this.saves.baseline().order;
    return this.role().order.some((field, i) => field !== saved[i]);
  });
  readonly modified = computed(() => this.dirty().size > 0 || this.reordered());
  readonly valid = computed(
    () =>
      this.validation().valid &&
      !this.parsing() &&
      this.editor()?.snapshot()?.valid === true &&
      this.changes()?.complete !== false,
  );
  readonly canSend = computed(
    () => this.valid() && this.saves.canSend(this.role(), this.modified()),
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
    baselineValue: this.baseline(),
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
        path: issue.path,
        label: orderLabel(this.metadata.labels, issue.path.slice(2)),
        message: issueText(issue.issue),
        reason: issue.reason,
        source: rule ? orderLabel(this.metadata.labels, rule.path) : undefined,
        expected: rule && 'equals' in rule ? rule.equals : undefined,
        target,
      };
    });
  });
  stepError(by: 1 | -1) {
    const entries = this.errors().entries;
    if (!entries.length) return;
    const index = this.errorIndex();
    const start = index < 0 && by === -1 ? 0 : index;
    const next = entries[(start + by + entries.length) % entries.length];
    if (next) this.reviewError(next);
  }
  private navigation: object | undefined;
  private cancelNavigation() {
    if (!this.navigation) return;
    this.navigation = undefined;
    const editor = this.editor();
    // Supersede an active reveal without offering another focus target.
    if (editor) void revealField(editor, undefined);
  }
  reviewError(entry: OrderIssue) {
    if (this.parsing() || !this.errors().entries.includes(entry)) return;
    this.select(entry.field);
    this.currentError.set(entry.key);
    const request = (this.navigation = {});
    const doc = this.list().nativeElement.ownerDocument;
    const focus = doc.activeElement;
    // select() finishes binding the column after the old control's events.
    queueMicrotask(() => {
      if (this.lifetime.destroyed || this.navigation !== request) return;
      this.navigation = undefined;
      if (
        this.active() !== entry.field ||
        this.parsing() ||
        !this.errors().entries.includes(entry) ||
        (doc.activeElement !== focus && doc.activeElement !== doc.body)
      )
        return;
      const row = this.list().nativeElement.children[this.index()];
      row?.scrollIntoView({ block: 'nearest' });
      const snapshot = this.editor()?.snapshot();
      const field = snapshot && locateField(snapshot, entry.path);
      const warning =
        field && !field.visible
          ? this.warnings().find(
              (w) =>
                JSON.stringify(w.path) === JSON.stringify(field.stablePath),
            )
          : undefined;
      if (warning?.target) {
        this.message.set(
          entry.label + ' is hidden. Check ' + warning.source + '.',
        );
        void this.reveal(warning.target);
      } else if (field?.presented && field.visible && field.enabled) {
        void this.reveal(field);
      } else {
        this.message.set(
          entry.field + ' · ' + entry.label + ' has no editable control.',
        );
      }
    });
  }
  async reveal(target: FieldLocation) {
    this.cancelNavigation();
    const editor = this.editor();
    if (!editor || this.parsing()) return;
    const request = (this.navigation = {});
    const result = await revealField(editor, target, {
      prepare: (location) => this.filter.expose(location.path),
    });
    if (this.lifetime.destroyed || request !== this.navigation) return;
    this.navigation = undefined;
    if (result.status !== 'focused' && result.status !== 'cancelled')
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
  inspect(path: readonly string[]) {
    return inspectSource(
      this.layers(),
      this.role(),
      this.saves.baseline(),
      this.active(),
      path,
    );
  }
  changeParents() {
    if (this.parsing() || this.typing.switching) return;
    this.cancelNavigation();
    this.endTyping();
    this.alternate.update((v) => !v);
    this.message.set('Updated inherited values. Role settings are unchanged.');
    this.refreshBoundView();
  }
  changeSource(info: Source, restore: boolean) {
    if (
      this.typing.switching ||
      info.field !== this.active() ||
      (!restore && this.parsing())
    )
      return;
    const source = this.inspect(info.path);
    if (restore ? !source.modified : source.own) return;
    const next = this.put(
      this.role(),
      source.field,
      source.path,
      restore ? source.saved : { value: source.effective },
    );
    if (next === this.role()) return;
    this.cancelNavigation();
    this.history.update((h) => h.record(next));
    const text =
      (restore ? 'Restored saved source' : 'Customized for role') +
      ' · ' +
      source.field +
      '.' +
      source.path.join('.');
    this.log(text);
    this.message.set(text);
  }
  edit(column: Column) {
    if (column.field !== this.active()) return;
    const change = columnEdit(this.column(), column);
    if (!change) return;
    this.cancelNavigation();
    const group =
      this.typing.path === JSON.stringify(change.path)
        ? JSON.stringify([column.field, ...change.path])
        : undefined;
    const info = this.inspect(change.path);
    const key = JSON.stringify(change.path);
    const at = (role: Role) => role.rows.get(column.field)?.get(key);
    // Typing back to the inherited value cancels an unsaved edit. Preserve
    // an explicit equal-value pin that was there when typing started.
    const start = at(this.history().startOf(group));
    const original = start ? start.value : info.inherited;
    const entry = change.present
      ? { value: change.value }
      : { value: undefined };
    const returning = Object.is(entry.value, original);
    const cancel = !info.saved && Object.is(entry.value, info.inherited);
    const next = this.put(
      this.role(),
      column.field,
      change.path,
      this.typing.restoring
        ? info.saved
        : returning
          ? start
          : cancel
            ? undefined
            : entry,
    );
    this.history.update((h) =>
      h.record(next, group, (a, b) => same(at(a), at(b))),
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
  private rebind(next: History<Role>) {
    this.cancelNavigation();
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
    this.cancelNavigation();
    this.currentError.set(undefined);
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
    this.cancelNavigation();
    this.history.update((h) =>
      h.record({ ...this.role(), order: doc.columns.map((c) => c.field) }),
    );
    this.message.set('');
    this.log('Move ' + this.active() + ' to position ' + (this.index() + 1));
    this.refreshBoundView();
  }
  send() {
    if (!this.canSend()) return;
    this.endTyping();
    const id = this.saves.send(this.role());
    this.message.set('Save #' + id + ' waiting for a simulated reply.');
    this.log('Send #' + id);
  }
  reply(id: number) {
    const accepted = this.saves.finish(id);
    // A restore in the same turn must read the newly accepted baseline.
    if (accepted) this.refreshBoundView();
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
