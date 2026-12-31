// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { createControlledFormRuntime } from '@rabassoft/schema-engine/runtime';
import { adapterDiagnostic } from './renderer.js';
import { computed, Directive, output } from '@angular/core';
import type {
  FormRuntime,
  DataPath,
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
  type FieldTarget,
  unavailableResult,
  type ProjectedPresentation,
} from './form-binding.js';

const ROOT_PRESENTATION_OWNER = Object.freeze({
  kind: 'root' as const,
});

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

  /** @internal */
  override dispatchField(
    action: FieldAction,
    target: FieldTarget,
    value?: unknown,
  ) {
    if ('collectionPath' in target)
      return super.dispatchField(action, target, value);
    if ('kind' in target) {
      if (action === 'setValue') this.requestSetChildItemValue(target, value);
      else if (action === 'removeValue')
        this.requestRemoveChildItemValue(target);
      else if (action === 'fieldFocus') this.focusChild(target);
      else this.blurChild(target);
    } else if (action === 'setValue') this.requestSetValue(target, value);
    else if (action === 'removeValue') this.requestRemoveValue(target);
    else if (action === 'fieldFocus') this.focus(target);
    else this.blur(target);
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

  protected override blockedByInput(complete: boolean) {
    const errors = this.parseErrors();
    if (complete) return errors[0];
    const root = this.acceptedDefinitionState()?.presentation[0];
    if (root?.kind !== 'wizard') return;
    const id = this.documentSnapshot()?.wizard?.selectedStepId;
    const step = root.steps.find((s) => s.id === id);
    return errors.find((e) =>
      step?.scope.paths.some(
        (p) =>
          Array.isArray(p) && p.every((segment, i) => e.path[i] === segment),
      ),
    );
  }
  private runWizardAction(
    action: 'previous' | 'next' | 'complete',
  ): WizardActionResult {
    if (this.runtime === undefined)
      return unavailableWizardResult(`requestWizard${action}`);
    const issue =
      action !== 'previous' && this.blockedByInput(action === 'complete');
    if (issue) {
      const diagnostics = Object.freeze([
        adapterDiagnostic(
          'PENDING_INPUT',
          'error',
          { action, kind: issue.code },
          issue.message,
          issue.path,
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
