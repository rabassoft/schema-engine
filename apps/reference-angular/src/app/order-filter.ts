import { computed, signal, type DestroyRef, type Signal } from '@angular/core';
import type { DataPath } from '@rabassoft/schema-engine';
import type { SchemaControlState } from '@rabassoft/schema-engine-angular';

function fold(text: string) {
  return text.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

interface Row {
  key: Signal<string>;
  active: Signal<boolean>;
  found: Signal<boolean>;
  included: Signal<boolean>;
  match: Signal<boolean>;
  shown: Signal<boolean>;
}

export class OrderFilter {
  readonly modes = ['All', 'Own', 'Modified', 'Errors'] as const;
  readonly mode = signal<(typeof this.modes)[number]>('All');
  readonly query = signal('');
  private readonly term = computed(() => fold(this.query()));
  private readonly rows = signal<readonly Row[]>([]);
  private readonly held = signal<Signal<boolean> | undefined>(undefined);
  private gesture: AbortController | undefined;
  constructor(private readonly drafts: () => readonly { path: DataPath }[]) {}

  // A mounted frame follows its current binding, including selection changes.
  attach(
    state: SchemaControlState,
    active: Signal<boolean>,
    lifetime: DestroyRef,
    source?: Signal<{ own: boolean; modified: boolean } | undefined>,
  ) {
    const key = computed(() => JSON.stringify(state.path()));
    const name = computed(() => fold(state.label()));
    const path = computed(() => fold(state.path().slice(2).join('.')));
    const found = computed(
      () => name().includes(this.term()) || path().includes(this.term()),
    );
    const included = computed(() => {
      switch (this.mode()) {
        case 'All':
          return true;
        case 'Own':
          return source?.()?.own ?? false;
        case 'Modified':
          return source?.()?.modified ?? state.dirty();
        case 'Errors':
          return state.invalid();
      }
    });
    const match = computed(() => state.visible() && found() && included());
    const shown = computed(
      () =>
        match() ||
        (state.visible() &&
          (active() ||
            this.held() === active ||
            this.drafts().some(
              (error) => JSON.stringify(error.path) === key(),
            ))),
    );
    const row = { key, active, found, included, match, shown };
    this.rows.update((rows) => [...rows, row]);
    lifetime.onDestroy(() => {
      if (this.held() === active) this.release();
      this.rows.update((rows) => rows.filter((r) => r !== row));
    });
    return shown;
  }

  // Blur can remove a corrected row between pointerdown and click, moving
  // the next control away from the pointer. Retain it through activation.
  hold(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    this.release();
    const row = this.rows().find((r) => r.active() && !r.match());
    if (!row) return;
    this.held.set(row.active);
    const gesture = new AbortController();
    this.gesture = gesture;
    const options = { capture: true, signal: gesture.signal };
    window.addEventListener(
      'pointerup',
      (e) => {
        if (e.pointerId === event.pointerId) {
          setTimeout(() => {
            if (this.gesture === gesture) this.release();
          }, 0);
        }
      },
      options,
    );
    window.addEventListener(
      'pointercancel',
      (e) => {
        if (e.pointerId === event.pointerId) this.release();
      },
      options,
    );
    window.addEventListener('blur', () => this.release(), {
      signal: gesture.signal,
    });
  }

  private release() {
    this.gesture?.abort();
    this.gesture = undefined;
    this.held.set(undefined);
  }

  readonly counts = computed(() => {
    let matches = 0,
      kept = 0;
    for (const row of this.rows()) {
      if (row.match()) matches++;
      else if (row.shown()) kept++;
    }
    return { matches, kept };
  });

  clear() {
    this.query.set('');
    this.mode.set('All');
  }

  expose(path: DataPath) {
    const key = JSON.stringify(path);
    const target = this.rows().find((row) => row.key() === key);
    if (!target) return;
    if (!target.found()) this.query.set('');
    if (!target.included()) this.mode.set('All');
  }
}
