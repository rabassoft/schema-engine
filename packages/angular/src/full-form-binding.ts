// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { createControlledFormRuntime } from '@rabassoft/schema-engine/runtime';
import { computed, Directive, output } from '@angular/core';
import type {
  FormRuntime,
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
import { FormBinding, unavailableResult } from './form-binding.js';

// Kept outside the application-control entry with the corresponding views.
@Directive()
export abstract class FullFormBinding<
  TData extends object,
> extends FormBinding<TData> {
  declare protected runtime: FormRuntime<TData> | undefined;
  protected override readonly createRuntime =
    createControlledFormRuntime<TData>;
  readonly schemaWizardIntention = output<WizardIntention>();
  readonly schemaWizardSelectionCorrected =
    output<NonNullable<WizardRuntimeSnapshot['initialSelectionCorrection']>>();
  private lastCorrection: WizardRuntimeSnapshot['initialSelectionCorrection'];
  protected override onSnapshotInstalled(
    snapshot: FormRuntimeSnapshot<TData>,
  ): void {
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

  private runWizardAction(
    action: 'previous' | 'next' | 'complete',
  ): WizardActionResult {
    if (this.runtime === undefined)
      return unavailableWizardResult(`requestWizard${action}`);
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
