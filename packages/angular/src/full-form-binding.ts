// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  applyFormOperation,
  createControlledFormRuntime,
} from '@rabassoft/schema-engine/runtime';
import { fieldInteractive } from './native/common.js';
import { adapterDiagnostic } from './renderer.js';
import {
  afterNextRender,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  type EffectRef,
  inject,
  Injector,
  isWritableSignal,
  type WritableSignal,
  Directive,
  output,
  signal,
  untracked,
} from '@angular/core';
import type {
  FormRuntime,
  Diagnostic,
  FormOperation,
  DataPath,
  FieldRuntimeSnapshot,
  ChildNodeAddress,
  RuntimeTreeSnapshot,
  FormDefinition,
  ValidationVisibility,
  ValidationSnapshot,
  ItemRuntimeSnapshot,
  FormScope,
  LineageFormScope,
  ChildItemRuntimeSnapshot,
  ChildArrayRuntimeSnapshot,
  FormRuntimeSnapshot,
  WizardRuntimeSnapshot,
  RuntimeActionResult,
  CollectionPlacement,
  CollectionItemAddress,
  ChildCollectionAddress,
  ChildItemAddress,
  WizardActionResult,
  WizardIntention,
  WizardSelectionConfirmation,
} from '@rabassoft/schema-engine';
import {
  FormBinding,
  type FieldAction,
  type NumericDraft,
  type FieldTarget,
  unavailableResult,
  type ProjectedPresentation,
} from './form-binding.js';

type TextInput = HTMLInputElement | HTMLTextAreaElement;
type Selection = {
  start: number;
  end: number;
  direction: TextInput['selectionDirection'];
};
type DisplayEdit = {
  value: string | number;
  interim?: { value: string; range: Selection; original: Selection };
};
function readRange(input: TextInput) {
  const {
    selectionStart: start,
    selectionEnd: end,
    selectionDirection: direction,
  } = input;
  if (start !== null && end !== null) return { start, end, direction };
  return undefined;
}

function focusedElement(host: HTMLElement | undefined) {
  const el = (host?.getRootNode() as Document | ShadowRoot | undefined)
    ?.activeElement;
  return el && host?.contains(el) ? el : undefined;
}

function activeInput(host: HTMLElement | undefined) {
  const el = focusedElement(host);
  return el?.matches('input,textarea') ? (el as TextInput) : undefined;
}

// A reset may repaint synchronously. Finish that repair inside the call,
// before another input (even an invalid draft) can supersede it.
function replaceDisplay(host: HTMLElement | undefined, reset: () => void) {
  const input = activeInput(host);
  const selected =
    input?.selectionStart === 0 &&
    input.value &&
    input.selectionEnd === input.value.length;
  reset();
  if (
    selected &&
    input === activeInput(host) &&
    input.selectionStart === input.value.length
  )
    input.select();
}

function supersededDraft(
  source: FieldRuntimeSnapshot | undefined,
  current: FieldRuntimeSnapshot | undefined,
) {
  return (
    !current ||
    current.key !== source?.key ||
    !fieldInteractive(current) ||
    current.presence.kind !== source.presence.kind ||
    (current.presence.kind === 'value' &&
      source.presence.kind === 'value' &&
      !Object.is(current.presence.value, source.presence.value))
  );
}

interface NumericDispatch {
  operation?: FormOperation;
  rejected?: boolean | 'local' | 'unfocused';
  refuse(): void;
  live(): boolean;
  observe(): void;
  reject(this: void): boolean;
}

const ROOT_PRESENTATION_OWNER = Object.freeze({
  kind: 'root' as const,
});

// Kept outside the application-control entry with the corresponding views.
@Directive()
export abstract class FullFormBinding<
  TData extends object,
> extends FormBinding<TData> {
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef, {
    optional: true,
  });
  readonly #injector = inject(Injector);
  // The field outlet keeps its dispatch target for the renderer lifetime.
  // An emission can arrive after blur or while another field has focus.
  readonly #inputs = new WeakMap<FieldTarget, WeakRef<TextInput>>();
  readonly #edits = new WeakMap<TextInput, DisplayEdit>();

  constructor() {
    super();
    effect(() => {
      if (this.documentSnapshot())
        this.#preserveSelection(this.#host?.nativeElement);
    });
  }

  override discardPendingInput() {
    const text = this.#nativeDispatch;
    if (
      text?.refuseText &&
      text.operation &&
      this.consumeOperation(text.operation)
    )
      text.refused = true;
    replaceDisplay(this.#host?.nativeElement, () => {
      untracked(() => {
        for (const entry of this.#buffered()) entry.discard();
        for (const entry of this.#refused()) entry.discard();
      });
      super.discardPendingInput();
    });
  }

  #preserveSelection(host?: HTMLElement) {
    const input = activeInput(host);
    if (!input) return;
    const edit = this.#edits.get(input);
    if (!edit) return;
    const { value } = input;
    const range = readRange(input);
    if (!range) return;
    const { start, end, direction } = range;
    const interim = edit.interim;
    const original =
      interim?.value === value &&
      interim.range.start === start &&
      interim.range.end === end &&
      interim.range.direction === direction
        ? interim.original
        : undefined;
    const all = value.length > 0 && start === 0 && end === value.length;
    if (typeof edit.value !== 'string' && !all) return;
    afterNextRender(
      () => {
        if (this.#edits.get(input) !== edit || input.value === value) return;
        // A mapped control can briefly paint the old owner value on blur
        // before the delayed echo. Keep the edit for the actual reply.
        if (typeof edit.value !== 'string' || input.value === edit.value)
          this.#edits.delete(input);
        else if (value !== edit.value) return;
        if (
          input !== activeInput(host) ||
          input.selectionStart !== input.value.length ||
          input.selectionEnd !== input.value.length
        )
          return;
        // A caret or range ending at the displayed boundary follows the
        // acknowledgement. An intact pre-rollback range already refers to
        // the confirmed text, even when it looked complete while clipped.
        const next = original ?? {
          start: start === value.length ? input.value.length : start,
          end: end === value.length ? input.value.length : end,
          direction,
        };
        input.setSelectionRange(next.start, next.end, next.direction ?? 'none');
        // A rollback may turn a prefix into a full selection or even hide
        // the whole text. Recover the exact range only if the interim
        // selection is still intact.
        if (typeof edit.value === 'string' && input.value !== edit.value) {
          const visible = readRange(input);
          if (visible)
            edit.interim = {
              value: input.value,
              range: visible,
              original: range,
            };
        }
      },
      { injector: this.#injector },
    );
  }

  readonly #pending = signal<readonly (() => DataPath | undefined)[]>([]);
  /** Concrete paths of live numeric inputs awaiting owner confirmation. */
  readonly pendingEdits = computed(() =>
    Object.freeze(
      this.#pending()
        .map((path) => path())
        .filter((path) => path !== undefined),
    ),
  );

  readonly #refused = signal<
    readonly { path(): DataPath | undefined; discard(): void }[]
  >([]);
  /** Active refused drafts that still need reconciliation before save or close. */
  readonly unresolvedRefusals = computed(() =>
    Object.freeze(
      this.#refused()
        .map((entry) => entry.path())
        .filter((path) => path !== undefined),
    ),
  );

  /** @internal Retain only the field identity and its accepted presence. */
  override bindRefusal(
    field: () => FieldRuntimeSnapshot | undefined,
    reset: () => void,
  ) {
    const life = inject(DestroyRef);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let source: FieldRuntimeSnapshot | undefined;
    const clear = () => {
      if (!source) return;
      source = undefined;
      this.#settling.delete(observe);
      this.#refused.update((all) => all.filter((item) => item !== entry));
    };
    const entry = {
      path: () => field()?.path,
      discard: () => {
        clear();
        reset();
      },
    };
    const observe = () => {
      if (supersededDraft(source, field())) entry.discard();
    };
    life.onDestroy(clear);
    return {
      clear,
      active: () => !!source,
      retain: () => {
        const current = field();
        if (
          life.destroyed ||
          !current?.focused ||
          !fieldInteractive(current) ||
          !focusedElement(host)
        )
          return false;
        if (!source) this.#refused.update((all) => [...all, entry]);
        source = current;
        this.#settling.add(observe);
        return true;
      },
    };
  }

  readonly #buffered = signal<
    readonly { path(): DataPath | undefined; discard(): void }[]
  >([]);

  /** @internal Keep mapped writes coalesced without exposing an idle render gap. */
  override bindBuffer(
    field: () => FieldRuntimeSnapshot | undefined,
    deliver: () => void,
    reset: () => void,
  ) {
    const revision = signal(0);
    let source: FieldRuntimeSnapshot | undefined;
    const finish = () => {
      if (!source) return;
      this.#settling.delete(observe);
      source = undefined;
      this.#buffered.update((all) => all.filter((entry) => entry !== buffer));
    };
    const buffer = {
      path: () => {
        const current = field();
        return current && fieldInteractive(current) ? current.path : undefined;
      },
      discard: () => {
        finish();
        reset();
      },
    };
    // A row or condition can disappear and return between paints. Observe
    // every installed snapshot until delivery, even if the last one matches.
    const observe = () => {
      if (supersededDraft(source, field())) buffer.discard();
    };
    inject(DestroyRef).onDestroy(finish);
    effect(() => {
      const current = revision();
      if (!source) return;
      untracked(() => {
        this.#settling.delete(observe);
        try {
          if (buffer.path()) deliver();
          else reset();
        } finally {
          // A write during the output belongs to the next dispatch.
          if (current === revision()) finish();
        }
      });
    });
    return (pending: boolean) => {
      if (!pending) {
        if (source) buffer.discard();
        return;
      }
      const current = field();
      if (!current) return;
      if (!source) this.#buffered.update((all) => [...all, buffer]);
      source = current;
      this.#settling.add(observe);
      revision.update((n) => n + 1);
    };
  }

  readonly #pendingInputPaths = computed(() => [
    ...this.pendingEdits(),
    ...this.#buffered()
      .map((entry) => entry.path())
      .filter((path) => path !== undefined),
  ]);

  /** Check again before save or close, together with validity and owner work. */
  readonly hasPendingInput = computed(
    () => this.#pendingInputPaths().length > 0,
  );

  #dispatching: NumericDispatch | undefined;
  #emitting: { operation: FormOperation; decided: boolean } | undefined;

  protected override consumeOperation(operation: FormOperation): boolean {
    if (!super.consumeOperation(operation)) return false;
    if (this.#emitting) this.#emitting.decided = true;
    return true;
  }

  #refuseLocal(operation: FormOperation) {
    const current = this.#dispatching;
    if (current?.operation === operation) current.rejected = 'local';
    if (this.#nativeDispatch?.operation === operation)
      this.#nativeDispatch.refused = true;
  }

  #nativeDispatch:
    | {
        operation?: FormOperation;
        refused: boolean;
        refuseText: (() => boolean) | undefined;
      }
    | undefined;

  /** @internal An unanswered or manually handled edit keeps its normal display policy. */
  override dispatchRefused(send: () => void, refuseText?: () => boolean) {
    const outer = this.#nativeDispatch;
    const dispatch = { refused: false, refuseText };
    this.#nativeDispatch = dispatch;
    try {
      send();
      return dispatch.refused;
    } finally {
      this.#nativeDispatch = outer;
    }
  }
  readonly #settling = new Set<() => void>();
  readonly #outstanding = new Map<FormOperation, NumericDispatch>();

  /** Accept the active schemaOperation into the owner's ordinary document signal. */
  applyOperation(
    operation: FormOperation,
    value: WritableSignal<Readonly<TData>>,
  ): RuntimeActionResult {
    return untracked(() => {
      const runtime = this.runtime;
      const definition = this.acceptedDefinitionState();
      if (!runtime || !definition || !this.consumeOperation(operation)) {
        // A nested edit may have superseded the still-running handler.
        // Only a local attempt on that exact undecided output settles it.
        if (
          this.#emitting &&
          this.#emitting.operation === operation &&
          !this.#emitting.decided
        ) {
          this.#emitting.decided = true;
          this.#refuseLocal(operation);
        }
        const stale = unavailableResult('applyOperation', 'STALE_CONFIRMATION');
        this.reportDiagnostics(stale.diagnostics);
        return stale;
      }

      // The token is already consumed. A failed decision must release only
      // its own numeric head, even when the owner has newer sibling data.
      const fail = (
        diagnostics: readonly Diagnostic[],
      ): RuntimeActionResult => {
        this.#refuseLocal(operation);
        this.reportDiagnostics(diagnostics);
        return Object.freeze({
          success: false,
          effects: Object.freeze({
            snapshotChanged: false,
            operationEmitted: false,
          }),
          diagnostics,
        });
      };
      if (!isWritableSignal(value)) {
        return fail(
          Object.freeze([
            adapterDiagnostic(
              'INVALID_OPERATION_SIGNAL',
              'error',
              { action: 'applyOperation' },
              'Local acceptance requires a writable document signal.',
            ),
          ]),
        );
      }
      const applied = applyFormOperation<TData>(definition, value(), operation);
      if (!applied.success) return fail(applied.diagnostics);
      const accepted = runtime.updateExternalState({ value: applied.value });
      if (!accepted.success) return fail(accepted.diagnostics);
      value.set(applied.value);
      this.reportDiagnostics(accepted.diagnostics);
      return accepted;
    });
  }

  /** Decline an unanswered numeric output after its synchronous callback. */
  rejectPendingOperation(operation: FormOperation): boolean {
    if (this.#emitting) return false;
    const current = this.#outstanding.get(operation);
    return current ? untracked(current.reject) : false;
  }

  protected override emitOperation(operation: FormOperation): void {
    if (this.#nativeDispatch) this.#nativeDispatch.operation ??= operation;
    // A nested programmatic request cannot take over a numeric dispatch.
    const current = this.#dispatching;
    if (current?.live() && !current.operation) {
      current.operation = operation;
      this.#outstanding.set(operation, current);
    }
    const previous = this.#emitting;
    this.#emitting = { operation, decided: false };
    try {
      super.emitOperation(operation);
    } finally {
      this.#emitting = previous;
    }
  }

  /** Refuse the active numeric proposal or opt in to native text input. */
  rejectOperation(
    operation: FormOperation,
    options?: { readonly nativeText?: boolean },
  ): boolean {
    const text = this.#nativeDispatch;
    if (
      options?.nativeText &&
      text?.operation === operation &&
      text.refuseText
    ) {
      if (!this.consumeOperation(operation)) return false;
      if (!text.refuseText()) text.refused = true;
      return true;
    }
    const current = this.#dispatching;
    if (
      !current ||
      current.operation !== operation ||
      !current.live() ||
      !this.consumeOperation(operation)
    )
      return false;
    current.refuse();
    return true;
  }

  /** @internal Only the head has been sent to the owner. Never guess its successor's expectation. */
  override numericDraft(
    field: () => FieldRuntimeSnapshot | undefined,
    read: () => unknown,
    send: (value: unknown) => void,
    errors: () => readonly unknown[],
    reset: (lateRejection?: boolean) => void,
  ): NumericDraft {
    const path = () => {
      const state = field();
      return state && fieldInteractive(state) ? state.path : undefined;
    };
    const refusal = this.bindRefusal(field, () => supersede());
    // Focus in the snapshot can outlive a mapped control's actual blur.
    // Native action buttons also emit proposals without editing a buffer.
    let editable = false;
    let queue: unknown[] = [];
    const injector = inject(Injector);
    const renderer = inject<ElementRef<HTMLElement>>(ElementRef, {
      optional: true,
    });
    const settling = this.#settling;
    let lastInput: unknown;
    let observed: unknown;
    let superseded = false;
    let correction: EffectRef | undefined;
    let rollback: EffectRef | undefined;
    const stopCorrection = () => {
      if (!correction) return;
      correction.destroy();
      correction = undefined;
      finish();
    };
    const stopWatching = () => {
      rollback?.destroy();
      rollback = undefined;
      settling.delete(observeOwner);
      stopCorrection();
      superseded = false;
    };
    // A renderer can see just the final value of multiple owner updates.
    // Drop an old error at each replacement, leaving newer input alone.
    const supersede = () => {
      observed = read();
      superseded = true;
      settling.add(observeOwner);
      if (errors().length) reset();
    };
    const observeOwner = () => {
      if (path() && Object.is(read(), observed)) return;
      stopCorrection();
      supersede();
    };
    const reconcile = () => {
      if (!errors().length) {
        return replaceDisplay(renderer?.nativeElement, () => reset(true));
      }
      // transformedValue can clear an error without another model write
      // when the user corrects "7," back to 7. A new model write cancels
      // this watch. A synchronous successor may have changed the number.
      observed = read();
      if (Object.is(observed, lastInput)) return;
      settling.add(observeOwner);
      correction = effect(
        () => {
          if (errors().length) return;
          untracked(() => {
            if (path()) draft.propose(lastInput);
            else clear();
          });
        },
        { injector },
      );
      start();
    };
    let confirmed: { value: unknown } | undefined;
    // The correction effect runs after the input event. Expose a pending
    // path as soon as the error clears so submit and navigation cannot slip
    // through before the model write is delivered.
    const pendingPath = () =>
      correction && errors().length ? undefined : path();
    const start = () =>
      this.#pending.update((active) => [...active, pendingPath]);
    const finish = () =>
      this.#pending.update((active) =>
        active.filter((entry) => entry !== pendingPath),
      );
    let active: NumericDispatch | undefined;
    const retire = () => {
      if (active?.operation) this.#outstanding.delete(active.operation);
      active = undefined;
    };
    const clear = () => {
      const restore = refusal.active();
      refusal.clear();
      if (restore) reset();
      retire();
      stopWatching();
      confirmed = undefined;
      if (queue.length) {
        queue = [];
        finish();
      }
    };
    const dispatch = (repair = false) => {
      while (queue.length) {
        const value = queue[0];
        const accepted = read();
        // A refusal can make a return to the previous value a no-op.
        if (Object.is(value, accepted)) {
          queue.shift();
          continue;
        }
        const previous = this.#dispatching;
        let echoed = false;
        const current: NumericDispatch = {
          live: () => active === current,
          refuse: () => {
            // A newer intent supersedes this draft. An unfocused field
            // has no future blur to restore its accepted value.
            current.rejected =
              queue.length > 1 || (editable && refusal.retain())
                ? true
                : editable
                  ? 'unfocused'
                  : 'local';
          },
          observe: () => {
            // Several owner updates can reach the runtime before one render.
            // A later return to the same value must not revive an old head.
            const actual = read();
            if (path()) {
              if (Object.is(actual, value)) {
                echoed = true;
                return;
              }
              if (!echoed && Object.is(actual, accepted)) return;
            }
            clear();
            supersede();
          },
          reject: () => {
            if (echoed || !path() || !Object.is(read(), accepted)) return false;
            retire();
            queue.shift();
            dispatch(true);
            return true;
          },
        };
        active = current;
        this.#dispatching = current;
        try {
          send(value);
        } finally {
          this.#dispatching = previous;
        }
        // Rendering inside the callback can advance the very same array.
        if (active !== current) return;
        if (current.operation && !current.rejected && !Object.is(read(), value))
          return;
        retire();
        queue.shift();
        if (current.rejected === 'local' && !queue.length) repair = true;
        if (current.rejected === 'unfocused' && !queue.length) {
          // A transformed control finishes writing its raw string after
          // emitting the model. Reconcile after that write, unless a newer
          // edit or draft reset cancels the repair first.
          repair = false;
          rollback = effect(
            () =>
              untracked(() => {
                rollback?.destroy();
                rollback = undefined;
                if (path()) reconcile();
              }),
            { injector },
          );
        }
        if (!current.operation || current.rejected) continue;
        confirmed = { value };
      }
      finish();
      // Reconciliation can start a fresh watch for a newer parse error.
      // Retire the drained queue first, and install the watch only once.
      if (repair && (!refusal.active() || errors().length)) reconcile();
    };
    const draft: NumericDraft = {
      clear,
      propose(value, editing = true) {
        editable = editing;
        refusal.clear();
        lastInput = value;
        if (superseded) confirmed = { value: read() };
        stopWatching();
        if (Object.is(value, queue.length ? queue.at(-1) : read()))
          return false;
        if (queue.length === 64) {
          queue.splice(1);
          if (Object.is(value, queue[0])) return true;
        }
        queue.push(value);
        if (queue.length === 1) {
          start();
          dispatch();
        }
        return true;
      },
      advance(value, changed) {
        if (superseded) {
          stopWatching();
          return errors().length > 0;
        }
        const sameTurn = confirmed && Object.is(value, confirmed.value);
        confirmed = undefined;
        if (!queue.length || !Object.is(queue[0], value))
          return !changed || !!sameTurn;
        retire();
        queue.shift();
        dispatch();
        return true;
      },
      resume(target, sync) {
        editable = true;
        // Keyboard entry can already have selected all the text. Replacing
        // the accepted display with the pending edit collapses that range.
        const input =
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement
            ? target
            : null;
        const selected =
          input?.selectionStart === 0 &&
          input.value.length > 0 &&
          input.selectionEnd === input.value.length;
        sync(queue.length ? queue.at(-1) : read(), queue.length > 0);
        if (selected && input.matches(':focus') && input.selectionStart !== 0)
          input.select();
      },
      blur: () => {
        editable = false;
        // An incomplete draft survives blur. Correcting it back to the
        // refused number can leave a transformed model unchanged.
        if (!errors().length) refusal.clear();
        if (queue.length > 2)
          queue.splice(
            1,
            queue.length - (Object.is(queue[0], queue.at(-1)) ? 1 : 2),
          );
        const field = queue.length > 1 && path();
        if (field)
          this.reportDiagnostics(
            Object.freeze([
              adapterDiagnostic(
                'PENDING_CONFIRMATION',
                'warning',
                { action: 'blur' },
                'Further numeric edits are waiting for confirmation.',
                field,
              ),
            ]),
          );
      },
    };
    return draft;
  }
  declare protected runtime: FormRuntime<TData> | undefined;
  protected override readonly createRuntime =
    createControlledFormRuntime<TData>;
  readonly schemaWizardIntention = output<WizardIntention>();
  readonly schemaWizardSelectionCorrected =
    output<NonNullable<WizardRuntimeSnapshot['initialSelectionCorrection']>>();
  private lastCorrection: WizardRuntimeSnapshot['initialSelectionCorrection'];
  protected override onSnapshotInstalled(
    snapshot: FormRuntimeSnapshot<TData>,
    reportCorrection = true,
  ): void {
    if (this.#outstanding.size || this.#settling.size) {
      untracked(() => {
        for (const observe of this.#settling) observe();
        for (const head of this.#outstanding.values()) head.observe();
      });
    }
    if (!reportCorrection) return;
    const correction = snapshot.wizard?.initialSelectionCorrection;
    if (correction === this.lastCorrection) return;
    this.lastCorrection = correction;
    if (correction) this.schemaWizardSelectionCorrected.emit(correction);
  }
  protected override subscribeNavigation(runtime: FormRuntime<TData>) {
    return runtime.subscribeWizardIntentions((intention) =>
      this.schemaWizardIntention.emit(intention),
    );
  }
  protected override projectRoot(
    definition: FormDefinition,
    snapshot: FormRuntimeSnapshot<TData>,
  ): readonly ProjectedPresentation[] {
    return Object.freeze(
      definition.presentation.flatMap((entry) =>
        entry.kind === 'wizard'
          ? []
          : [
              Object.freeze({
                entry,
                definition,
                snapshot,
                owner: ROOT_PRESENTATION_OWNER,
                locale: snapshot.locale,
              }),
            ],
      ),
    );
  }
  protected readonly wizardProjection = computed(() => {
    const definition = this.acceptedDefinitionState();
    const snapshot = this.snapshot();
    if (this.selectedItemMode()) return;
    const root = definition?.presentation[0];
    return definition !== undefined &&
      snapshot?.wizard !== undefined &&
      definition.presentation.length === 1 &&
      root?.kind === 'wizard'
      ? Object.freeze({ wizard: root, definition, snapshot })
      : undefined;
  });

  requestSetValue(path: DataPath, value: unknown): RuntimeActionResult {
    return this.finishAction(
      'requestSetValue',
      this.runtime?.requestSetValue(path, value),
    );
  }

  requestRemoveValue(path: DataPath): RuntimeActionResult {
    return this.finishAction(
      'requestRemoveValue',
      this.runtime?.requestRemoveValue(path),
    );
  }

  override getChildNodeSnapshot(
    address: ChildNodeAddress,
  ): RuntimeTreeSnapshot | undefined {
    return this.runtime?.getChildNodeSnapshot(address);
  }

  requestSetChildItemValue(
    target: ChildNodeAddress,
    value: unknown,
  ): RuntimeActionResult {
    return this.runBoundAction('requestSetChildItemValue', (runtime) =>
      runtime.requestSetChildItemValue(target, value),
    );
  }

  requestRemoveChildItemValue(target: ChildNodeAddress): RuntimeActionResult {
    return this.runBoundAction('requestRemoveChildItemValue', (runtime) =>
      runtime.requestRemoveChildItemValue(target),
    );
  }

  focusChild(target: ChildNodeAddress): RuntimeActionResult {
    return this.runBoundAction('focusChild', (runtime) =>
      runtime.focusChild(target),
    );
  }

  blurChild(target: ChildNodeAddress): RuntimeActionResult {
    return this.runBoundAction('blurChild', (runtime) =>
      runtime.blurChild(target),
    );
  }

  protected runBoundAction(
    action: string,
    run: (runtime: FormRuntime<TData>) => RuntimeActionResult,
  ): RuntimeActionResult {
    const runtime = this.runtime;
    return this.finishAction(action, runtime && run(runtime));
  }

  protected override finishAction(
    action: string,
    outcome: RuntimeActionResult | undefined,
  ): RuntimeActionResult {
    // A failed control request emits no operation. Its diagnostic listener
    // may immediately submit a programmatic correction, even on this field.
    if (!this.#dispatching?.operation) this.#dispatching = undefined;
    if (!this.#nativeDispatch?.operation) this.#nativeDispatch = undefined;
    return super.finishAction(action, outcome);
  }

  /** @internal */
  override dispatchField(
    action: FieldAction,
    target: FieldTarget,
    value?: unknown,
  ) {
    if (action === 'fieldFocus') {
      const input = activeInput(this.#host?.nativeElement);
      if (input) {
        this.#inputs.set(target, new WeakRef(input));
        const edit = this.#edits.get(input);
        if (edit) delete edit.interim;
      } else this.#inputs.delete(target);
    } else if (action === 'setValue' || action === 'removeValue') {
      const input = this.#inputs.get(target)?.deref();
      if (input) {
        if (typeof value === 'number' || typeof value === 'string')
          this.#edits.set(input, { value });
        else this.#edits.delete(input);
        // The mapped renderer can reconcile its model in an after-render
        // callback without changing the owner snapshot. Capture the range
        // just before that callback, including re-entry in the same turn.
        if (typeof value === 'string')
          afterNextRender(
            () => {
              const host = this.#host?.nativeElement;
              if (
                input === activeInput(host) &&
                input.value === value &&
                this.#edits.get(input)?.value === value
              )
                this.#preserveSelection(host);
            },
            { injector: this.#injector },
          );
      }
    }
    if ('collectionPath' in target)
      return super.dispatchField(action, target, value);
    if ('kind' in target) {
      if (action === 'setValue')
        return this.requestSetChildItemValue(target, value);
      else if (action === 'removeValue')
        return this.requestRemoveChildItemValue(target);
      else if (action === 'fieldFocus') return this.focusChild(target);
      else return this.blurChild(target);
    } else if (action === 'setValue')
      return this.requestSetValue(target, value);
    else if (action === 'removeValue') return this.requestRemoveValue(target);
    else if (action === 'fieldFocus') return this.focus(target);
    else return this.blur(target);
  }
  getItemSnapshot(
    address: CollectionItemAddress,
  ): ItemRuntimeSnapshot | undefined {
    return this.runtime?.getItemSnapshot(address);
  }

  getChildCollectionSnapshot(
    address: ChildCollectionAddress,
  ): ChildArrayRuntimeSnapshot | undefined {
    return this.runtime?.getChildCollectionSnapshot(address);
  }

  getChildItemSnapshot(
    address: ChildItemAddress,
  ): ChildItemRuntimeSnapshot | undefined {
    return this.runtime?.getChildItemSnapshot(address);
  }

  getLineageValidationSnapshot(
    scope: LineageFormScope,
  ): ValidationSnapshot | undefined {
    const result = this.runtime?.getLineageValidationSnapshot(scope);
    if (result !== undefined) this.reportDiagnostics(result.diagnostics);
    return result;
  }

  showLineageValidationErrors(scope: LineageFormScope): RuntimeActionResult {
    return this.runBoundAction('showLineageValidationErrors', (runtime) =>
      runtime.showLineageValidationErrors(scope),
    );
  }

  resetLineageTouched(scope: LineageFormScope): RuntimeActionResult {
    return this.runBoundAction('resetLineageTouched', (runtime) =>
      runtime.resetLineageTouched(scope),
    );
  }

  resetTouched(scope?: FormScope): RuntimeActionResult {
    return this.finishAction('resetTouched', this.runtime?.resetTouched(scope));
  }

  setValidationVisibility(
    visibility: ValidationVisibility,
  ): RuntimeActionResult {
    return this.finishAction(
      'setValidationVisibility',
      this.runtime?.setValidationVisibility(visibility),
    );
  }

  showValidationErrors(scope: FormScope): RuntimeActionResult {
    return this.finishAction(
      'showValidationErrors',
      this.runtime?.showValidationErrors(scope),
    );
  }

  hideValidationErrors(scopeId: string): RuntimeActionResult {
    return this.finishAction(
      'hideValidationErrors',
      this.runtime?.hideValidationErrors(scopeId),
    );
  }

  retryAsyncValidation(): RuntimeActionResult {
    return this.finishAction(
      'retryAsyncValidation',
      this.runtime?.retryAsyncValidation(),
    );
  }

  getValidationSnapshot(scope?: FormScope): ValidationSnapshot | undefined {
    const result = this.runtime?.getValidationSnapshot(scope);
    if (result !== undefined) this.reportDiagnostics(result.diagnostics);
    return result;
  }
  requestInsertChildItem(
    collection: ChildCollectionAddress,
    itemId: string,
    item: unknown,
    placement: CollectionPlacement,
  ): RuntimeActionResult {
    return this.runBoundAction('requestInsertChildItem', (runtime) =>
      runtime.requestInsertChildItem(collection, itemId, item, placement),
    );
  }

  requestRemoveChildItem(target: ChildItemAddress): RuntimeActionResult {
    return this.runBoundAction('requestRemoveChildItem', (runtime) =>
      runtime.requestRemoveChildItem(target),
    );
  }

  requestMoveChildItem(
    target: ChildItemAddress,
    placement: CollectionPlacement,
  ): RuntimeActionResult {
    return this.runBoundAction('requestMoveChildItem', (runtime) =>
      runtime.requestMoveChildItem(target, placement),
    );
  }

  requestInsertItem(
    collectionPath: readonly string[],
    itemId: string,
    item: unknown,
    placement: CollectionPlacement,
  ): RuntimeActionResult {
    return this.runBoundAction('requestInsertItem', (runtime) =>
      runtime.requestInsertItem(collectionPath, itemId, item, placement),
    );
  }

  requestRemoveItem(address: CollectionItemAddress): RuntimeActionResult {
    return this.runBoundAction('requestRemoveItem', (runtime) =>
      runtime.requestRemoveItem(address),
    );
  }

  requestMoveItem(
    address: CollectionItemAddress,
    placement: CollectionPlacement,
  ): RuntimeActionResult {
    return this.runBoundAction('requestMoveItem', (runtime) =>
      runtime.requestMoveItem(address, placement),
    );
  }

  requestWizardPrevious(): WizardActionResult {
    return this.runWizardAction('previous');
  }

  requestWizardNext(): WizardActionResult {
    return this.runWizardAction('next');
  }

  requestWizardComplete(): WizardActionResult {
    return this.runWizardAction('complete');
  }

  rejectWizardIntention(requestId: number): WizardActionResult {
    if (this.runtime === undefined)
      return unavailableWizardResult('rejectWizardIntention');
    const result = this.runtime.rejectWizardIntention(requestId);
    this.reportDiagnostics(result.diagnostics);
    return result;
  }

  confirmWizardSelection(
    confirmation: WizardSelectionConfirmation,
  ): RuntimeActionResult {
    if (this.runtime === undefined) {
      const result = unavailableResult('confirmWizardSelection');
      this.reportDiagnostics(result.diagnostics);
      return result;
    }
    const result = this.runtime.updateExternalState({
      wizardSelection: confirmation,
    });
    this.reportDiagnostics(result.diagnostics);
    return result;
  }

  #blockingPath(paths: readonly DataPath[], complete: boolean) {
    if (!paths.length || complete) return paths[0];
    const root = this.acceptedDefinitionState()?.presentation[0];
    if (root?.kind !== 'wizard') return;
    const id = this.documentSnapshot()?.wizard?.selectedStepId;
    const step = root.steps.find((s) => s.id === id);
    return paths.find((path) =>
      step?.scope.paths.some(
        (p) => Array.isArray(p) && p.every((segment, i) => path[i] === segment),
      ),
    );
  }
  #blockedByInput(complete: boolean) {
    const errors = this.parseErrors();
    const path = this.#blockingPath(
      errors.map((error) => error.path),
      complete,
    );
    return path && errors.find((error) => error.path === path);
  }
  #editBlocker(complete: boolean) {
    const refused =
      this.documentSnapshot()?.wizard &&
      this.#blockingPath(this.unresolvedRefusals(), complete);
    if (refused)
      return {
        path: refused,
        code: 'UNRESOLVED_REFUSAL',
        message:
          'Correct the refused edit or leave the field to restore the accepted value.',
      };
    const pending = this.#blockingPath(this.#pendingInputPaths(), complete);
    return (
      pending && {
        path: pending,
        code: 'PENDING_CONFIRMATION',
        message: 'Wait for pending input to settle.',
      }
    );
  }
  protected override projectInput(snapshot: FormRuntimeSnapshot<TData>) {
    if (!snapshot.wizard) return super.projectInput(snapshot);
    const invalidInput = this.parseErrors().length > 0;
    const blocked = this.#editBlocker(true);
    if (!invalidInput && !blocked) return snapshot;
    // The core projection restricts controls only. Keep the two causes distinct
    // in the adapter's readiness signals and action diagnostics.
    return this.runtime?.getSnapshot({
      invalidInput,
      invalidStepInput: !!this.#blockedByInput(false),
      ...(blocked
        ? { pendingConfirmation: this.#editBlocker(false) ? 'step' : 'other' }
        : {}),
    });
  }
  private runWizardAction(
    action: 'previous' | 'next' | 'complete',
  ): WizardActionResult {
    if (this.runtime === undefined)
      return unavailableWizardResult(`requestWizard${action}`);
    const complete = action === 'complete';
    const issue =
      action === 'previous' ? undefined : this.#blockedByInput(complete);
    const blocker = issue
      ? { path: issue.path, code: 'PENDING_INPUT', message: issue.message }
      : action === 'previous'
        ? undefined
        : this.#editBlocker(complete);
    if (blocker) {
      const diagnostics = Object.freeze([
        adapterDiagnostic(
          blocker.code,
          'error',
          issue ? { action, kind: issue.code } : { action },
          blocker.message,
          blocker.path,
        ),
      ]);
      this.reportDiagnostics(diagnostics);
      return {
        success: false,
        effects: { snapshotChanged: false, intentionEmitted: false },
        diagnostics,
      };
    }
    const result =
      action === 'previous'
        ? this.runtime.requestWizardPrevious()
        : action === 'next'
          ? this.runtime.requestWizardNext()
          : this.runtime.requestWizardComplete();
    this.reportDiagnostics(result.diagnostics);
    return result;
  }
}

function unavailableWizardResult(action: string): WizardActionResult {
  const base = unavailableResult(action);
  return Object.freeze({
    success: false,
    effects: Object.freeze({
      snapshotChanged: false,
      intentionEmitted: false,
    }),
    diagnostics: base.diagnostics,
  });
}
