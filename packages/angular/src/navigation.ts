// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { afterNextRender, DestroyRef, type ComponentRef } from '@angular/core';
import {
  locateField,
  type FieldLocation,
  type FormRuntimeSnapshot,
  type FieldRuntimeSnapshot,
} from '@rabassoft/schema-engine/selection';
import type { AngularFieldRenderer } from './renderer.js';
import type { SchemaPresentationPanelOutletComponent } from './presentation-outlets.js';

type Editor = {
  readonly snapshot: () => FormRuntimeSnapshot<object> | undefined;
};
type View = ComponentRef<AngularFieldRenderer>;
export const views = new WeakMap<object, Set<View>>();
export const items = new WeakMap<object, () => Editor | undefined>();
export const panels = new WeakMap<
  Element,
  SchemaPresentationPanelOutletComponent
>();

export interface RevealFieldOptions {
  readonly prepare?: (
    location: FieldLocation,
    signal: AbortSignal,
  ) => void | Promise<void>;
  readonly control?: (
    host: HTMLElement,
    location: FieldLocation,
  ) => HTMLElement | null;
}
export interface RevealFieldResult {
  readonly status:
    | 'focused'
    | 'unavailable'
    | 'hidden'
    | 'disabled'
    | 'omitted'
    | 'inactive-step'
    | 'not-rendered'
    | 'not-focusable'
    | 'cancelled'
    | 'failed';
  readonly location?: FieldLocation;
}

export const requests = new WeakMap<object, AbortController>();
function blocked(
  snapshot: FormRuntimeSnapshot<object>,
  location: FieldLocation,
): RevealFieldResult['status'] | undefined {
  if (!location.presented) return 'omitted';
  if (!location.visible) return 'hidden';
  if (!location.enabled) return 'disabled';
  const step = location.containers.find((c) => c.kind === 'wizard');
  return step && step.stepId !== snapshot.wizard?.selectedStepId
    ? 'inactive-step'
    : undefined;
}
function findView(editor: Editor, location: FieldLocation) {
  const set = views.get(editor);
  if (!set) return;
  for (const ref of set) {
    const field = ref.instance.snapshot();
    if (
      field.path.length === location.path.length &&
      field.path.every((part, i) => part === location.path[i])
    ) {
      return ref;
    }
  }
  return undefined;
}

function rendered(ref: View, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const render = afterNextRender(
      () => {
        signal.removeEventListener('abort', cancel);
        resolve();
      },
      { injector: ref.injector },
    );
    function cancel() {
      render.destroy();
      resolve();
    }
    signal.addEventListener('abort', cancel, { once: true });
    ref.changeDetectorRef.markForCheck();
  });
}

function openPanels(host: HTMLElement, location: FieldLocation) {
  const route = location.containers.filter((c) => 'panelId' in c);
  const chain: SchemaPresentationPanelOutletComponent[] = [];
  for (
    let parent = host.parentElement;
    parent && chain.length < route.length;
    parent = parent.parentElement
  ) {
    const outlet = panels.get(parent);
    if (outlet) chain.unshift(outlet);
  }
  if (route.some((step, i) => chain[i]?.panel().id !== step.panelId))
    return false;
  for (const panel of chain) panel.openPanel()?.(panel.panel().id);
  return true;
}

function focusable(
  host: HTMLElement,
  element: HTMLElement | null,
): element is HTMLElement {
  return (
    !!element &&
    host.contains(element) &&
    !element.closest(
      '[hidden],[inert],[aria-hidden=true],[aria-disabled=true]',
    ) &&
    !element.matches(':disabled')
  );
}

function defaultControl(host: HTMLElement) {
  return (
    host.querySelector<HTMLElement>('[data-schema-focus]') ??
    host.querySelector<HTMLElement>(
      'input:not([type=hidden]),textarea,select,[contenteditable=true],[role=combobox],[role=switch]',
    )
  );
}

/** Explicit, cancellable navigation. The application still owns filters and wizard selection. */
export async function revealField(
  editor: Editor,
  target: FieldRuntimeSnapshot | FieldLocation | undefined,
  options: RevealFieldOptions = {},
): Promise<RevealFieldResult> {
  const binding = items.get(editor)?.() ?? editor;
  const previous = requests.get(binding);
  const request = new AbortController();
  // Reserve the slot first. An abort handler can start a newer request.
  requests.set(binding, request);
  try {
    previous?.abort();
    if (request.signal.aborted) return { status: 'cancelled' };
    return await navigate(binding, target, options, request);
  } finally {
    if (requests.get(binding) === request) requests.delete(binding);
  }
}

async function navigate(
  binding: Editor,
  target: FieldRuntimeSnapshot | FieldLocation | undefined,
  options: RevealFieldOptions,
  request: AbortController,
): Promise<RevealFieldResult> {
  const snapshot = binding.snapshot();
  let location =
    snapshot && !Array.isArray(target)
      ? locateField(snapshot, target)
      : undefined;
  if (!snapshot || !location) return { status: 'unavailable' };
  const reason = blocked(snapshot, location);
  if (reason) return { status: reason, location };
  const ref = findView(binding, location);
  if (!ref) return { status: 'not-rendered', location };
  const host = ref.location.nativeElement as HTMLElement;
  const document = host.ownerDocument;
  const { signal } = request;
  const cancel = () => request.abort();
  const stop = ref.injector.get(DestroyRef).onDestroy(cancel);
  document.addEventListener('focusin', cancel, true);
  function refresh(): RevealFieldResult | undefined {
    if (signal.aborted) return { status: 'cancelled' };
    const current = binding.snapshot();
    location = current && locateField(current, location);
    if (!current || !location) return { status: 'unavailable' };
    const status = blocked(current, location);
    if (status) return { status, location };
    if (!host.isConnected || findView(binding, location) !== ref)
      return { status: 'not-rendered', location };
    return undefined;
  }
  try {
    if (options.prepare) {
      const cancelled = new Promise<void>((resolve) => {
        signal.addEventListener('abort', () => resolve(), { once: true });
      });
      await Promise.race([cancelled, options.prepare(location, signal)]);
      const lost = refresh();
      if (lost) return lost;
    }
    // A blur or a reorder can have updated the runtime before the next input binding.
    if (!locateField(binding.snapshot()!, ref.instance.snapshot())) {
      await rendered(ref, signal);
      const lost = refresh();
      if (lost) return lost;
    }
    if (!openPanels(host, location))
      return { status: 'not-rendered', location };
    if (signal.aborted) return { status: 'cancelled' };
    await rendered(ref, signal);
    const lost = refresh();
    if (lost) return lost;
    if (!locateField(binding.snapshot()!, ref.instance.snapshot()))
      return { status: 'not-rendered', location };
    const element = (options.control ?? defaultControl)(host, location);
    if (!focusable(host, element)) return { status: 'not-focusable', location };
    const changed = refresh();
    if (changed) return changed;
    // Finish the previous control's blur before a reused input can receive focus.
    const active = document.activeElement as HTMLElement | null;
    if (active && active !== document.body && active !== element) {
      active.blur?.();
      if (signal.aborted) return { status: 'cancelled' };
      await rendered(ref, signal);
      const rebound = refresh();
      if (rebound) return rebound;
      if (!focusable(host, element))
        return { status: 'not-focusable', location };
    }
    document.removeEventListener('focusin', cancel, true);
    element.focus({ preventScroll: true });
    // A focus handler may itself change the selection.
    const moved = refresh();
    if (moved) {
      if (document.activeElement === element) element.blur();
      return moved;
    }
    if (document.activeElement !== element)
      return { status: 'not-focusable', location };
    element.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    return { status: 'focused', location };
  } catch {
    return { status: signal.aborted ? 'cancelled' : 'failed' };
  } finally {
    document.removeEventListener('focusin', cancel, true);
    if (!ref.hostView.destroyed) stop();
  }
}
