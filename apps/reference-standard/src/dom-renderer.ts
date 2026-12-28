// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type {
  ArrayNodeDefinition,
  ArrayNodeTemplate,
  ChildArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
  ChildCollectionAddress,
  ChildNodeAddress,
  ArrayRuntimeSnapshot,
  CollectionNodeAddress,
  DiscriminatedObjectFieldDefinition,
  DiscriminatedObjectRuntimeSnapshot,
  Diagnostic,
  FieldDefinition,
  FieldRuntimeSnapshot,
  FieldTemplate,
  FormDefinition,
  FormNodeDefinition,
  FormNodeTemplate,
  FormRuntime,
  FormRuntimeSnapshot,
  ItemRuntimeSnapshot,
  NodeRuntimeSnapshot,
  PresentationEntryDefinition,
  PresentationAccordionDefinition,
  PresentationGridDefinition,
  PresentationPanelDefinition,
  PresentationSectionDefinition,
  PresentationTabsDefinition,
  TextResolutionContext,
  TextResolver,
  AdvancedPresentationLabelDefinition,
  WizardDefinition,
  WizardRuntimeSnapshot,
  WizardStepDefinition,
  WizardTextMember,
} from '@rabassoft/schema-engine';

import { resolveFieldText } from './field-text.js';
import { createPrimitiveArrayField } from './primitive-array-field.js';

interface FieldBinding {
  readonly element: HTMLElement;
  reconcile(snapshot: FieldRuntimeSnapshot, locale: string): void;
  dispose(): void;
}

interface AlternativeBinding {
  readonly element: HTMLElement;
  reconcile(snapshot: DiscriminatedObjectRuntimeSnapshot): void;
  dispose(): void;
}

function collectCollections(
  nodes: readonly NodeRuntimeSnapshot[],
  target: Map<string, ArrayRuntimeSnapshot>,
): void {
  for (const node of nodes) {
    if (node.nodeKind === 'array') {
      target.set(node.key, node);
    } else if (
      node.nodeKind === 'object' ||
      node.nodeKind === 'discriminated-object'
    ) {
      collectCollections(node.children, target);
    }
  }
}

function collectAlternativeSnapshots(
  nodes: readonly NodeRuntimeSnapshot[],
  target: Map<string, DiscriminatedObjectRuntimeSnapshot>,
): void {
  for (const node of nodes) {
    if (node.nodeKind === 'discriminated-object') {
      target.set(node.key, node);
      collectAlternativeSnapshots(node.children, target);
    } else if (node.nodeKind === 'object') {
      collectAlternativeSnapshots(node.children, target);
    }
  }
}

function setMountedHidden(element: HTMLElement, hidden: boolean): void {
  element.hidden = hidden;
  if (hidden) element.setAttribute('inert', '');
  else element.removeAttribute('inert');
}

function sectionIdBase(
  formId: string,
  sectionId: string,
  ownerInstance?: readonly unknown[],
): string {
  return `se-${encodeURIComponent(
    JSON.stringify(
      ownerInstance === undefined
        ? [formId, 'section', sectionId]
        : [formId, 'presentation', ownerInstance, 'section', sectionId],
    ),
  )}`;
}

function containerIdBase(
  formId: string,
  kind: 'tabs' | 'accordion' | 'grid',
  id: string,
  ownerInstance?: readonly unknown[],
): string {
  return `se-${encodeURIComponent(
    JSON.stringify(
      ownerInstance === undefined
        ? [formId, 'presentation', kind, id]
        : [formId, 'presentation', ownerInstance, kind, id],
    ),
  )}`;
}

function panelIdBase(
  formId: string,
  ownerKind: 'tabs' | 'accordion',
  ownerId: string,
  panelId: string,
  ownerInstance?: readonly unknown[],
): string {
  return `se-${encodeURIComponent(
    JSON.stringify(
      ownerInstance === undefined
        ? [formId, 'presentation', ownerKind, ownerId, 'panel', panelId]
        : [
            formId,
            'presentation',
            ownerInstance,
            ownerKind,
            ownerId,
            'panel',
            panelId,
          ],
    ),
  )}`;
}

function gridItemIdBase(
  formId: string,
  gridId: string,
  index: number,
  ownerInstance?: readonly unknown[],
): string {
  return `se-${encodeURIComponent(
    JSON.stringify(
      ownerInstance === undefined
        ? [formId, 'presentation', 'grid', gridId, 'item', index]
        : [
            formId,
            'presentation',
            ownerInstance,
            'grid',
            gridId,
            'item',
            index,
          ],
    ),
  )}`;
}

interface FieldIntentions {
  focus(): void;
  blur(): void;
  set(value: unknown): void;
  remove(): void;
  locale(): string;
}

interface CollectionBinding {
  readonly element: HTMLElement;
  reconcile(snapshot: ArrayRuntimeSnapshot, locale: string): void;
  dispose(): void;
}

type StandardPresentationNode = FormNodeDefinition | FormNodeTemplate;

export interface StandardDomRendererOptions {
  readonly embeddedCollectionControls?: boolean;
  readonly formId?: string;
  readonly resolvePresentationLabel?: (
    label: string,
    context: Readonly<{
      formId: string;
      locale: string;
      presentation:
        | PresentationSectionDefinition<StandardPresentationNode>
        | AdvancedPresentationLabelDefinition;
    }>,
  ) => unknown;
  readonly resolveText?: TextResolver['resolve'];
  readonly reportDiagnostics?: (diagnostics: readonly Diagnostic[]) => void;
  readonly createChildItem?: (
    address: ChildCollectionAddress,
    itemId: string,
  ) => unknown;
}

interface PresentationLabelBinding {
  reconcile(locale: string): void;
}

interface WizardBinding {
  readonly element: HTMLElement;
  reconcile(
    snapshot: WizardRuntimeSnapshot,
    form: FormRuntimeSnapshot<object>,
  ): void;
  dispose(): void;
}

class WizardStepCreationFailure extends Error {
  constructor(readonly step: WizardStepDefinition) {
    super('Wizard step creation failed.');
    this.name = 'WizardStepCreationFailure';
  }
}

export class StandardDomRenderer {
  private readonly form = document.createElement('form');
  private readonly bindings = new Map<string, FieldBinding>();
  private readonly collections = new Map<string, CollectionBinding>();
  private readonly alternatives = new Map<string, AlternativeBinding>();
  private readonly cleanups: Array<() => void> = [];
  private readonly presentationLabels: PresentationLabelBinding[] = [];
  private readonly presentationLabelCache = new WeakMap<
    object,
    Map<string, string>
  >();
  private wizardBinding: WizardBinding | undefined;
  private disposed = false;

  constructor(
    private readonly host: HTMLElement,
    definition: FormDefinition,
    private readonly runtime: FormRuntime<object>,
    private readonly options: StandardDomRendererOptions = {},
  ) {
    this.form.noValidate = true;
    this.form.className = 'standard-form';
    this.form.setAttribute('aria-label', 'Schema Engine form preview');
    this.listen(this.form, 'submit', (event) => event.preventDefault());
    const root = definition.presentation[0];
    if (definition.presentation.length === 1 && root?.kind === 'wizard') {
      try {
        this.wizardBinding = this.renderWizard(root);
        this.form.append(this.wizardBinding.element);
      } catch (failure) {
        this.clearProjectionResources();
        this.options.reportDiagnostics?.([
          Object.freeze({
            code:
              failure instanceof WizardStepCreationFailure
                ? 'WIZARD_STEP_HOST_INSTANTIATION_FAILED'
                : 'WIZARD_HOST_INSTANTIATION_FAILED',
            severity: 'error',
            source: 'runtime',
            parameters: Object.freeze({
              wizardId: root.id,
              ...(failure instanceof WizardStepCreationFailure
                ? { stepId: failure.step.id }
                : {}),
            }),
            fallbackMessage:
              failure instanceof WizardStepCreationFailure
                ? 'Wizard step host could not be instantiated.'
                : 'Wizard host could not be instantiated.',
          }),
        ]);
      }
    } else
      for (const entry of definition.presentation) {
        if (entry.kind === 'wizard') continue;
        this.form.append(
          this.renderPresentation(
            entry,
            undefined,
            (node) => this.renderNode(node as FormNodeDefinition),
            this.cleanups,
          ),
        );
      }
    this.host.replaceChildren(this.form);
  }

  reconcile(snapshot: FormRuntimeSnapshot<object>): void {
    if (this.disposed) return;
    if (snapshot.wizard !== undefined)
      this.wizardBinding?.reconcile(snapshot.wizard, snapshot);
    const alternativeSnapshots = new Map<
      string,
      DiscriminatedObjectRuntimeSnapshot
    >();
    collectAlternativeSnapshots(snapshot.nodes, alternativeSnapshots);
    for (const [key, binding] of this.alternatives) {
      const alternative = alternativeSnapshots.get(key);
      if (alternative !== undefined) binding.reconcile(alternative);
    }
    const fields = new Map(snapshot.fields.map((field) => [field.key, field]));
    for (const [key, binding] of this.bindings) {
      const field = fields.get(key);
      if (field !== undefined) binding.reconcile(field, snapshot.locale);
    }
    const collections = new Map<string, ArrayRuntimeSnapshot>();
    collectCollections(snapshot.nodes, collections);
    for (const [key, binding] of this.collections) {
      const collection = collections.get(key);
      if (collection !== undefined)
        binding.reconcile(collection, snapshot.locale);
    }
    for (const binding of this.presentationLabels)
      binding.reconcile(snapshot.locale);
  }

  getBindingElement(key: string): HTMLElement | undefined {
    return this.bindings.get(key)?.element;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.clearProjectionResources();
    this.host.replaceChildren();
  }

  private clearProjectionResources(): void {
    for (const binding of this.bindings.values()) binding.dispose();
    this.bindings.clear();
    for (const binding of this.collections.values()) binding.dispose();
    this.collections.clear();
    for (const binding of this.alternatives.values()) binding.dispose();
    this.alternatives.clear();
    this.presentationLabels.length = 0;
    this.wizardBinding?.dispose();
    this.wizardBinding = undefined;
    for (const cleanup of this.cleanups.splice(0)) cleanup();
  }

  private renderPresentation(
    entry: PresentationEntryDefinition<StandardPresentationNode>,
    ownerInstance: readonly unknown[] | undefined,
    renderNode: (node: StandardPresentationNode) => HTMLElement,
    cleanups: Array<() => void>,
  ): HTMLElement {
    if (entry.kind === 'form-node') return renderNode(entry.node);
    if (entry.kind === 'section')
      return this.renderSection(entry, ownerInstance, renderNode, cleanups);
    if (entry.kind === 'tabs')
      return this.renderTabs(entry, ownerInstance, renderNode, cleanups);
    if (entry.kind === 'accordion')
      return this.renderAccordion(entry, ownerInstance, renderNode, cleanups);
    return this.renderGrid(entry, ownerInstance, renderNode, cleanups);
  }

  private renderWizard(wizard: WizardDefinition): WizardBinding {
    const base = `se-${encodeURIComponent(
      JSON.stringify([this.formId, 'presentation', 'wizard', wizard.id]),
    )}`;
    const wrapper = document.createElement('section');
    wrapper.className = 'schema-wizard';
    wrapper.id = `${base}--wizard`;
    const title = document.createElement('h2');
    title.id = `${base}--heading`;
    title.textContent = wizard.label;
    wrapper.setAttribute('aria-labelledby', title.id);
    const indicators = document.createElement('ol');
    indicators.id = `${base}--steps`;
    indicators.className = 'schema-wizard-steps';
    const records = wizard.steps.map((step, index) => {
      try {
        const stepBase = `se-${encodeURIComponent(
          JSON.stringify([
            this.formId,
            'presentation',
            'wizard',
            wizard.id,
            'step',
            step.id,
          ]),
        )}`;
        const indicator = document.createElement('li');
        indicator.id = `${stepBase}--indicator`;
        const position = document.createElement('span');
        position.textContent = `Step ${index + 1} of ${wizard.steps.length}`;
        const label = document.createElement('span');
        label.textContent = step.label;
        const status = document.createElement('span');
        status.id = `${stepBase}--status`;
        indicator.append(position, label, status);
        indicators.append(indicator);

        const region = document.createElement('section');
        region.className = 'schema-wizard-step';
        region.id = `${stepBase}--region`;
        region.setAttribute('role', 'region');
        region.setAttribute('aria-describedby', status.id);
        const heading = document.createElement('h3');
        heading.id = `${stepBase}--heading`;
        heading.tabIndex = -1;
        heading.textContent = step.label;
        region.setAttribute('aria-labelledby', heading.id);
        region.append(heading);
        for (const entry of step.children)
          region.append(
            this.renderPresentation(
              entry,
              undefined,
              (node) => this.renderNode(node as FormNodeDefinition),
              this.cleanups,
            ),
          );
        return {
          definition: step,
          indicator,
          position,
          label,
          status,
          region,
          heading,
        };
      } catch {
        throw new WizardStepCreationFailure(step);
      }
    });
    const globalIssues = document.createElement('div');
    globalIssues.className = 'schema-wizard-global-issues';
    globalIssues.setAttribute('role', 'alert');
    globalIssues.tabIndex = -1;
    const controls = document.createElement('div');
    controls.className = 'schema-wizard-controls';
    const previous = button('Previous');
    const next = button('Next');
    const complete = button('Complete');
    previous.id = `${base}--previous`;
    next.id = `${base}--next`;
    complete.id = `${base}--complete`;
    controls.append(previous, next, complete);
    wrapper.append(
      title,
      indicators,
      ...records.map(({ region }) => region),
      globalIssues,
      controls,
    );

    const previousHandler = (): void => {
      this.runtime.requestWizardPrevious();
    };
    const nextHandler = (): void => {
      this.runtime.requestWizardNext();
    };
    const completeHandler = (): void => {
      this.runtime.requestWizardComplete();
    };
    previous.addEventListener('click', previousHandler);
    next.addEventListener('click', nextHandler);
    complete.addEventListener('click', completeHandler);
    let selected: string | undefined;
    const textCache = new Map<string, string>();
    const resolve = (
      source: string,
      locale: string,
      member: WizardTextMember,
      step?: WizardStepDefinition,
      positionValue?: number,
      count?: number,
    ): string => {
      const identity = JSON.stringify([
        locale,
        member,
        step?.key,
        positionValue,
        count,
      ]);
      const cached = textCache.get(identity);
      if (cached !== undefined) return cached;
      const common = { formId: this.formId, locale, wizard } as const;
      const context: TextResolutionContext =
        member === 'position' && step !== undefined
          ? {
              ...common,
              step,
              member,
              position: positionValue!,
              count: count!,
            }
          : step === undefined
            ? {
                ...common,
                member: member as 'label' | 'previous' | 'next' | 'complete',
              }
            : {
                ...common,
                step,
                member: member as Exclude<
                  WizardTextMember,
                  'previous' | 'next' | 'complete' | 'position'
                >,
              };
      let value: unknown;
      let reason:
        'exception' | 'non-string-result' | 'blank-string-result' | undefined;
      try {
        value =
          this.options.resolveText === undefined
            ? source
            : this.options.resolveText(source, context);
      } catch {
        reason = 'exception';
      }
      if (reason === undefined && typeof value !== 'string')
        reason = 'non-string-result';
      if (
        reason === undefined &&
        typeof value === 'string' &&
        value.trim().length === 0
      )
        reason = 'blank-string-result';
      if (reason !== undefined) {
        this.options.reportDiagnostics?.([
          Object.freeze({
            code: 'TEXT_RESOLUTION_FAILED',
            severity: 'warning',
            source: 'runtime',
            parameters: Object.freeze({
              wizardKey: wizard.key,
              ...(step === undefined ? {} : { stepKey: step.key }),
              member,
              reason,
            }),
            fallbackMessage: 'Wizard text resolution failed.',
          }),
        ]);
        value = source;
      }
      textCache.set(identity, value as string);
      return value as string;
    };
    return {
      element: wrapper,
      reconcile(snapshot, formSnapshot) {
        const locale = formSnapshot.locale;
        title.textContent = resolve(wizard.label, locale, 'label');
        previous.textContent = resolve('Previous', locale, 'previous');
        next.textContent = resolve('Next', locale, 'next');
        complete.textContent = resolve('Complete', locale, 'complete');
        records.forEach((record, index) => {
          const step = snapshot.steps[index];
          if (step === undefined) return;
          record.position.textContent = resolve(
            `Step ${step.position} of ${wizard.steps.length}`,
            locale,
            'position',
            record.definition,
            step.position,
            wizard.steps.length,
          );
          record.label.textContent = resolve(
            record.definition.label,
            locale,
            'label',
            record.definition,
          );
          record.heading.textContent = record.label.textContent;
          record.indicator.toggleAttribute('aria-current', step.current);
          if (step.current)
            record.indicator.setAttribute('aria-current', 'step');
          const progressSources = {
            unvisited: 'Not visited',
            visited: 'Visited',
            error: 'Contains errors',
            completed: 'Completed',
          } as const;
          const progress = resolve(
            progressSources[step.progress],
            locale,
            step.progress,
            record.definition,
          );
          const validation =
            step.validation.state === 'provisional'
              ? resolve(
                  'Additional validation not yet available',
                  locale,
                  'provisional-validation',
                  record.definition,
                )
              : step.validation.state === 'pending'
                ? resolve(
                    'Additional validation in progress',
                    locale,
                    'pending-validation',
                    record.definition,
                  )
                : step.validation.state === 'failed'
                  ? resolve(
                      'Additional validation failed',
                      locale,
                      'failed-validation',
                      record.definition,
                    )
                  : '';
          record.status.textContent =
            validation.length === 0 ? progress : `${progress}. ${validation}`;
          setMountedHidden(record.region, !step.current);
          if (step.current) record.region.removeAttribute('aria-hidden');
          else record.region.setAttribute('aria-hidden', 'true');
        });
        previous.disabled = !snapshot.controls.previous;
        next.disabled = !snapshot.controls.next;
        complete.disabled = !snapshot.controls.complete;
        globalIssues.hidden = !snapshot.showGlobalIssues;
        globalIssues.replaceChildren(
          ...formSnapshot.globalIssues.map((issue) => {
            const message = document.createElement('p');
            message.textContent = issue.code;
            return message;
          }),
        );
        if (selected !== undefined && selected !== snapshot.selectedStepId) {
          records
            .find((_, index) => snapshot.steps[index]?.current)
            ?.heading.focus();
        }
        selected = snapshot.selectedStepId;
      },
      dispose() {
        previous.removeEventListener('click', previousHandler);
        next.removeEventListener('click', nextHandler);
        complete.removeEventListener('click', completeHandler);
      },
    };
  }

  private renderSection(
    entry: PresentationSectionDefinition<StandardPresentationNode>,
    ownerInstance: readonly unknown[] | undefined,
    renderNode: (node: StandardPresentationNode) => HTMLElement,
    cleanups: Array<() => void>,
  ): HTMLElement {
    const section = document.createElement('fieldset');
    section.className = 'form-section';
    const legend = document.createElement('legend');
    legend.id = `${childPresentationBase(this.formId, ownerInstance, 'section', entry.key, null) ?? sectionIdBase(this.formId, entry.id, ownerInstance)}--legend`;
    this.bindPresentationLabel(entry, legend, cleanups);
    section.append(legend);
    for (const child of entry.children)
      section.append(
        this.renderPresentation(child, ownerInstance, renderNode, cleanups),
      );
    return section;
  }

  private renderTabs(
    entry: PresentationTabsDefinition<StandardPresentationNode>,
    ownerInstance: readonly unknown[] | undefined,
    renderNode: (node: StandardPresentationNode) => HTMLElement,
    cleanups: Array<() => void>,
  ): HTMLElement {
    const wrapper = document.createElement('section');
    wrapper.className = 'presentation-tabs';
    const tablist = document.createElement('div');
    tablist.id = `${
      childPresentationBase(
        this.formId,
        ownerInstance,
        'tabs',
        entry.key,
        null,
      ) ?? containerIdBase(this.formId, 'tabs', entry.id, ownerInstance)
    }--tablist`;
    tablist.setAttribute('role', 'tablist');
    this.bindPresentationLabel(entry, tablist, cleanups, 'aria-label');
    const tabs: HTMLButtonElement[] = [];
    const panels: HTMLElement[] = [];
    let activeIndex = 0;
    const update = (): void => {
      tabs.forEach((tab, index) => {
        tab.setAttribute('aria-selected', String(index === activeIndex));
        tab.tabIndex = index === activeIndex ? 0 : -1;
      });
      panels.forEach((panel, index) =>
        setMountedHidden(panel, index !== activeIndex),
      );
    };
    entry.panels.forEach((panel, index) => {
      const base =
        childPresentationBase(
          this.formId,
          ownerInstance,
          'tabs',
          entry.key,
          panel.id,
        ) ??
        panelIdBase(this.formId, 'tabs', entry.id, panel.id, ownerInstance);
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = `${base}--tab`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', `${base}--tabpanel`);
      this.bindPresentationLabel(panel, tab, cleanups);
      const region = this.renderPanel(
        panel,
        ownerInstance,
        renderNode,
        cleanups,
      );
      region.id = `${base}--tabpanel`;
      region.setAttribute('role', 'tabpanel');
      region.setAttribute('aria-labelledby', tab.id);
      const activate = (): void => {
        activeIndex = index;
        update();
        tab.focus();
      };
      this.listen(tab, 'click', activate, cleanups);
      this.listen(
        tab,
        'keydown',
        (event) => {
          const keyboard = event as KeyboardEvent;
          let next: number | undefined;
          if (keyboard.key === 'ArrowLeft')
            next = (index - 1 + entry.panels.length) % entry.panels.length;
          else if (keyboard.key === 'ArrowRight')
            next = (index + 1) % entry.panels.length;
          else if (keyboard.key === 'Home') next = 0;
          else if (keyboard.key === 'End') next = entry.panels.length - 1;
          if (next === undefined) return;
          keyboard.preventDefault();
          tabs[next]?.click();
        },
        cleanups,
      );
      tabs.push(tab);
      panels.push(region);
      tablist.append(tab);
    });
    update();
    wrapper.append(tablist, ...panels);
    return wrapper;
  }

  private renderAccordion(
    entry: PresentationAccordionDefinition<StandardPresentationNode>,
    ownerInstance: readonly unknown[] | undefined,
    renderNode: (node: StandardPresentationNode) => HTMLElement,
    cleanups: Array<() => void>,
  ): HTMLElement {
    const group = document.createElement('section');
    group.className = 'presentation-accordion';
    group.id = `${
      childPresentationBase(
        this.formId,
        ownerInstance,
        'accordion',
        entry.key,
        null,
      ) ?? containerIdBase(this.formId, 'accordion', entry.id, ownerInstance)
    }--accordion`;
    group.setAttribute('role', 'group');
    this.bindPresentationLabel(entry, group, cleanups, 'aria-label');
    entry.panels.forEach((panel) => {
      const base =
        childPresentationBase(
          this.formId,
          ownerInstance,
          'accordion',
          entry.key,
          panel.id,
        ) ??
        panelIdBase(
          this.formId,
          'accordion',
          entry.id,
          panel.id,
          ownerInstance,
        );
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = `${base}--trigger`;
      trigger.dataset['presentationAccordionTrigger'] = '';
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', `${base}--region`);
      const triggerLabel = document.createElement('span');
      const triggerIndicator = document.createElement('span');
      triggerIndicator.className = 'presentation-accordion-indicator';
      triggerIndicator.setAttribute('aria-hidden', 'true');
      triggerIndicator.textContent = '+';
      this.bindPresentationLabel(panel, triggerLabel, cleanups);
      trigger.append(triggerLabel, triggerIndicator);
      const region = this.renderPanel(
        panel,
        ownerInstance,
        renderNode,
        cleanups,
      );
      region.id = `${base}--region`;
      region.setAttribute('role', 'region');
      region.setAttribute('aria-labelledby', trigger.id);
      setMountedHidden(region, true);
      this.listen(
        trigger,
        'click',
        () => {
          const expanded = trigger.getAttribute('aria-expanded') !== 'true';
          trigger.setAttribute('aria-expanded', String(expanded));
          triggerIndicator.textContent = expanded ? '−' : '+';
          setMountedHidden(region, !expanded);
        },
        cleanups,
      );
      group.append(trigger, region);
    });
    return group;
  }

  private renderGrid(
    entry: PresentationGridDefinition<StandardPresentationNode>,
    ownerInstance: readonly unknown[] | undefined,
    renderNode: (node: StandardPresentationNode) => HTMLElement,
    cleanups: Array<() => void>,
  ): HTMLElement {
    const grid = document.createElement('section');
    grid.className = 'presentation-grid';
    grid.id = `${
      childPresentationBase(
        this.formId,
        ownerInstance,
        'grid',
        entry.key,
        null,
      ) ?? containerIdBase(this.formId, 'grid', entry.id, ownerInstance)
    }--grid`;
    grid.setAttribute('role', 'group');
    grid.style.setProperty('--standard-grid-columns', String(entry.columns));
    this.bindPresentationLabel(entry, grid, cleanups, 'aria-label');
    entry.items.forEach((item, index) => {
      const cell = document.createElement('div');
      cell.className = 'presentation-grid-cell';
      cell.id = `${
        childPresentationBase(
          this.formId,
          ownerInstance,
          'grid',
          entry.key,
          index,
        ) ?? gridItemIdBase(this.formId, entry.id, index, ownerInstance)
      }--cell`;
      cell.style.setProperty('--standard-grid-span', String(item.span));
      cell.append(
        this.renderPresentation(
          item.child,
          ownerInstance,
          renderNode,
          cleanups,
        ),
      );
      grid.append(cell);
    });
    return grid;
  }

  private renderPanel(
    panel: PresentationPanelDefinition<StandardPresentationNode>,
    ownerInstance: readonly unknown[] | undefined,
    renderNode: (node: StandardPresentationNode) => HTMLElement,
    cleanups: Array<() => void>,
  ): HTMLElement {
    const region = document.createElement('div');
    region.className = 'presentation-panel';
    for (const child of panel.children)
      region.append(
        this.renderPresentation(child, ownerInstance, renderNode, cleanups),
      );
    return region;
  }

  private bindPresentationLabel(
    presentation:
      | PresentationSectionDefinition<StandardPresentationNode>
      | AdvancedPresentationLabelDefinition,
    element: HTMLElement,
    cleanups: Array<() => void>,
    attribute?: 'aria-label',
  ): void {
    const source = presentation.label;
    let lastLocale: string | undefined;
    const apply = (locale: string): void => {
      if (locale === lastLocale) return;
      lastLocale = locale;
      let cache = this.presentationLabelCache.get(presentation);
      if (cache === undefined) {
        cache = new Map();
        this.presentationLabelCache.set(presentation, cache);
      }
      let text = cache.get(locale);
      if (text === undefined) {
        let result: unknown;
        try {
          result =
            this.options.resolvePresentationLabel?.(
              source,
              Object.freeze({ formId: this.formId, locale, presentation }),
            ) ?? source;
        } catch {
          result = source;
        }
        text =
          typeof result === 'string' && result.trim().length > 0
            ? result
            : source;
        cache.set(locale, text);
      }
      if (attribute === undefined) element.textContent = text;
      else element.setAttribute(attribute, text);
    };
    const binding = { reconcile: apply };
    this.presentationLabels.push(binding);
    cleanups.push(() => {
      const index = this.presentationLabels.indexOf(binding);
      if (index >= 0) this.presentationLabels.splice(index, 1);
    });
    apply(this.runtime.getSnapshot().locale);
  }

  private get formId(): string {
    return this.options.formId ?? 'reference-standard';
  }

  private renderNode(
    node: FormNodeDefinition,
    cleanups = this.cleanups,
  ): HTMLElement {
    if (node.kind === 'discriminated-object') {
      const binding = this.createAlternativeBinding(node);
      this.alternatives.set(node.key, binding);
      cleanups.push(() => {
        if (this.alternatives.get(node.key) === binding) {
          this.alternatives.delete(node.key);
        }
        binding.dispose();
      });
      return binding.element;
    }
    if (node.kind === 'object') {
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'object-group';
      const legend = document.createElement('legend');
      legend.textContent = node.label;
      fieldset.append(legend);
      appendSupportingText(fieldset, node.description, node.hint);
      const ownerInstance = ['object', stringPath(node.path)] as const;
      for (const entry of node.presentation) {
        fieldset.append(
          this.renderPresentation(
            entry,
            ownerInstance,
            (child) => this.renderNode(child as FormNodeDefinition, cleanups),
            cleanups,
          ),
        );
      }
      return fieldset;
    }
    if (node.kind === 'array') {
      const binding = createCollectionBinding(
        node,
        this.runtime,
        this.options.embeddedCollectionControls !== false,
        this.options,
        (entry, ownerInstance, renderNode, cleanups) =>
          this.renderPresentation(entry, ownerInstance, renderNode, cleanups),
      );
      this.collections.set(node.key, binding);
      cleanups.push(() => {
        if (this.collections.get(node.key) === binding) {
          this.collections.delete(node.key);
        }
        binding.dispose();
      });
      return binding.element;
    }
    const intentions: FieldIntentions = {
      focus: () => this.runtime.focus(node.path),
      blur: () => this.runtime.blur(node.path),
      set: (value) => this.runtime.requestSetValue(node.path, value),
      remove: () => this.runtime.requestRemoveValue(node.path),
      locale: () => this.runtime.getSnapshot().locale,
    };
    const binding =
      node.kind === 'primitive-array'
        ? createPrimitiveArrayField(node, intentions, this.options)
        : createFieldBinding(node, intentions, this.options);
    this.bindings.set(node.key, binding);
    cleanups.push(() => {
      if (this.bindings.get(node.key) === binding)
        this.bindings.delete(node.key);
      binding.dispose();
    });
    return binding.element;
  }

  private createAlternativeBinding(
    definition: DiscriminatedObjectFieldDefinition,
  ): AlternativeBinding {
    const fieldset = document.createElement('fieldset');
    fieldset.className = 'object-group';
    const legend = document.createElement('legend');
    legend.textContent = definition.label;
    fieldset.append(legend);
    appendSupportingText(fieldset, definition.description, definition.hint);
    const mounted = new Map<
      string,
      { readonly element: HTMLElement; readonly cleanups: Array<() => void> }
    >();
    const definitions = new Map(
      definition.children.map((child) => [child.key, child] as const),
    );
    const reconcile = (snapshot: DiscriminatedObjectRuntimeSnapshot): void => {
      const active = new Set(snapshot.children.map(({ key }) => key));
      for (const [key, record] of [...mounted]) {
        if (active.has(key)) continue;
        for (const cleanup of record.cleanups.splice(0)) cleanup();
        record.element.remove();
        mounted.delete(key);
      }
      for (const childSnapshot of snapshot.children) {
        if (mounted.has(childSnapshot.key)) continue;
        const child = definitions.get(childSnapshot.key);
        if (child === undefined) continue;
        const childCleanups: Array<() => void> = [];
        const element = this.renderNode(child, childCleanups);
        mounted.set(child.key, { element, cleanups: childCleanups });
      }
      for (const childSnapshot of snapshot.children) {
        const element = mounted.get(childSnapshot.key)?.element;
        if (element !== undefined) fieldset.append(element);
      }
    };
    const initial = this.runtime.getNodeSnapshot(definition.path);
    if (initial?.nodeKind === 'discriminated-object') reconcile(initial);
    return {
      element: fieldset,
      reconcile,
      dispose: () => {
        for (const record of mounted.values()) {
          for (const cleanup of record.cleanups.splice(0)) cleanup();
        }
        mounted.clear();
      },
    };
  }

  private listen(
    target: EventTarget,
    type: string,
    listener: EventListener,
    cleanups = this.cleanups,
  ): void {
    target.addEventListener(type, listener);
    cleanups.push(() => target.removeEventListener(type, listener));
  }
}

type RenderStandardPresentation = (
  entry: PresentationEntryDefinition<StandardPresentationNode>,
  ownerInstance: readonly unknown[],
  renderNode: (node: StandardPresentationNode) => HTMLElement,
  cleanups: Array<() => void>,
) => HTMLElement;

function createFieldBinding(
  definition:
    Exclude<FieldDefinition, { kind: 'primitive-array' }> | FieldTemplate,
  intentions: FieldIntentions,
  options: StandardDomRendererOptions,
  idScope = '',
  controlIdOverride?: string,
): FieldBinding {
  if (hasOwnFixedValue(definition))
    return createFixedFieldBinding(
      definition,
      idScope,
      controlIdOverride?.replace(/--control$/u, '--group'),
    );
  if (definition.kind === 'string-enum-array') {
    return createStringEnumArrayFieldBinding(
      definition,
      intentions,
      idScope,
      controlIdOverride,
    );
  }
  const container = document.createElement('div');
  container.className = 'form-field';
  if (definition.kind === 'boolean') container.classList.add('boolean-field');
  container.dataset['fieldKey'] = definition.key;
  container.dataset['fieldName'] = definition.name;
  const controlId =
    controlIdOverride ?? domId(`field-${idScope}-${definition.key}`);
  const descriptionId = fieldRelatedId(controlId, 'description');
  const hintId = fieldRelatedId(controlId, 'hint');
  const issuesId = fieldRelatedId(controlId, 'issues');
  const describedBy: string[] = [];
  const cleanups: Array<() => void> = [];
  let focused = false;
  let currentSnapshot: FieldRuntimeSnapshot | undefined;

  const label = document.createElement('label');
  label.htmlFor = controlId;
  label.textContent = definition.label;
  container.append(label);

  if (definition.description !== undefined) {
    const description = supportingText(descriptionId, definition.description);
    describedBy.push(descriptionId);
    container.append(description);
  }
  if (definition.hint !== undefined) {
    const hint = supportingText(hintId, definition.hint);
    describedBy.push(hintId);
    container.append(hint);
  }

  const nullableChoices =
    definition.kind === 'string' && definition.nullable
      ? definition.choices
      : undefined;
  function nullableToken(value: unknown): string {
    const index = nullableChoices!.findIndex(
      (choice) => choice.value === value,
    );
    return index === -1 ? '' : choiceToken(index);
  }
  const control = createControl(definition);
  control.id = controlId;
  control.required = definition.required;
  if (definition.tooltip !== undefined) control.title = definition.tooltip;
  container.append(control);

  const actions = document.createElement('div');
  actions.className = 'field-actions';
  const clear = button('Clear');
  actions.append(clear);
  const setNull = definition.nullable ? button('Set null') : undefined;
  if (setNull !== undefined) actions.append(setNull);
  if (controlIdOverride !== undefined) {
    label.id = fieldRelatedId(controlId, 'label');
    clear.id = fieldRelatedId(controlId, 'clear');
    if (setNull !== undefined)
      setNull.id = fieldRelatedId(controlId, 'set-null');
  }
  if (nullableChoices !== undefined && setNull !== undefined) {
    label.id = fieldRelatedId(controlId, 'label');
    setNull.id = fieldRelatedId(controlId, 'set-null');
    clear.id = fieldRelatedId(controlId, 'clear');
    for (const element of [clear, setNull])
      element.setAttribute('aria-labelledby', element.id + ' ' + label.id);
  }
  container.append(actions);

  const presence =
    nullableChoices === undefined
      ? document.createElement('output')
      : document.createElement('span');
  presence.className = 'presence-state';
  if (nullableChoices === undefined)
    presence.setAttribute('aria-live', 'polite');
  else presence.id = fieldRelatedId(controlId, 'null-value');
  if (nullableChoices === undefined && controlIdOverride !== undefined)
    presence.id = fieldRelatedId(controlId, 'status');
  container.append(presence);

  const issues = document.createElement('ul');
  issues.id = issuesId;
  issues.className = 'field-issues';
  issues.hidden = true;
  describedBy.push(issuesId);
  container.append(issues);
  control.setAttribute('aria-describedby', describedBy.join(' '));

  listen(control, 'focus', () => {
    if (!fieldInteractive(currentSnapshot)) return;
    focused = true;
    intentions.focus();
  });
  listen(control, 'blur', () => {
    focused = false;
    if (!fieldInteractive(currentSnapshot)) return;
    intentions.blur();
  });
  listen(clear, 'click', () => {
    if (
      fieldInteractive(currentSnapshot) &&
      currentSnapshot?.presence.kind === 'value'
    ) {
      if (nullableChoices !== undefined) control.focus();
      intentions.remove();
    }
  });
  if (setNull !== undefined) {
    listen(setNull, 'click', () => {
      if (fieldInteractive(currentSnapshot)) {
        if (nullableChoices !== undefined) control.focus();
        intentions.set(null);
      }
    });
  }

  if (definition.kind === 'string') {
    const eventType = control instanceof HTMLSelectElement ? 'change' : 'input';
    listen(control, eventType, () => {
      if (
        nullableChoices !== undefined &&
        control instanceof HTMLSelectElement
      ) {
        const index = choiceIndex(control.value, nullableChoices.length);
        if (fieldInteractive(currentSnapshot) && index !== undefined)
          intentions.set(nullableChoices[index]!.value);
        const confirmed = currentSnapshot?.presence;
        control.value = nullableToken(
          confirmed?.kind === 'value' ? confirmed.value : undefined,
        );
        return;
      }
      if (!fieldInteractive(currentSnapshot)) return;
      if (control instanceof HTMLSelectElement && control.value === MISSING) {
        if (currentSnapshot?.presence.kind === 'value') {
          intentions.remove();
        }
        return;
      }
      const requested = control.value;
      intentions.set(requested);
      const confirmed = currentSnapshot?.presence;
      if (
        confirmed?.kind !== 'value' ||
        !Object.is(confirmed.value, requested)
      ) {
        control.value =
          confirmed?.kind === 'value' && typeof confirmed.value === 'string'
            ? confirmed.value
            : control instanceof HTMLSelectElement
              ? MISSING
              : '';
      }
    });
  } else if (definition.kind === 'number') {
    control.addEventListener('input', handleNumberInput);
    cleanups.push(() =>
      control.removeEventListener('input', handleNumberInput),
    );
  } else {
    listen(control, 'change', () => {
      if (
        fieldInteractive(currentSnapshot) &&
        control instanceof HTMLInputElement
      ) {
        intentions.set(control.checked);
      }
    });
  }

  function handleNumberInput(): void {
    if (
      !fieldInteractive(currentSnapshot) ||
      !(control instanceof HTMLInputElement)
    )
      return;
    const parsed = parseNumber(control.value, intentions.locale());
    if (
      parsed !== undefined &&
      (definition.kind !== 'number' ||
        definition.numericType !== 'integer' ||
        Number.isInteger(parsed))
    ) {
      intentions.set(parsed);
    }
  }

  let textLocale: string | undefined;
  let nullStatus = 'Null value';
  function reconcileNullableTexts(locale: string) {
    if (
      textLocale === locale ||
      !setNull ||
      !nullableChoices ||
      !(control instanceof HTMLSelectElement)
    )
      return;
    textLocale = locale;
    const common = {
      formId: options.formId ?? 'reference-standard',
      locale,
      field: definition,
    };
    const resolve = (
      source: string,
      context: Extract<TextResolutionContext, { field: unknown }>,
    ) => resolveFieldText(source, context, currentSnapshot!.path, options);
    setNull.textContent = resolve('Set null', {
      ...common,
      member: 'set-null',
    });
    clear.textContent = resolve('Clear', { ...common, member: 'clear' });
    nullStatus = resolve('Null value', { ...common, member: 'null-value' });
    nullableChoices.forEach((choice, index) => {
      control.options[index + 1]!.textContent = resolve(choice.label, {
        ...common,
        member: 'choice',
        choice,
      });
    });
  }
  function reconcile(snapshot: FieldRuntimeSnapshot, locale: string): void {
    const previousPresence = currentSnapshot?.presence;
    currentSnapshot = snapshot;
    const unavailable = fieldUnavailable(snapshot);
    const disabled = !snapshot.enabled || unavailable;
    if (!snapshot.visible || disabled) focused = false;
    setFieldMountedState(container, snapshot.visible);
    control.disabled = disabled;
    const value =
      snapshot.presence.kind === 'value' ? snapshot.presence.value : undefined;
    const isPresent = snapshot.presence.kind === 'value';
    const isNull = isPresent && value === null;
    reconcileNullableTexts(locale);
    if (presence instanceof HTMLOutputElement)
      presence.value = presenceLabel(snapshot);
    else {
      presence.hidden = !isNull;
      presence.textContent = isNull ? nullStatus : '';
      control.setAttribute(
        'aria-describedby',
        (isNull
          ? [...describedBy.slice(0, -1), presence.id, issuesId]
          : describedBy
        ).join(' '),
      );
      if (setNull !== undefined) setNull.hidden = isNull || unavailable;
    }
    clear.hidden = !isPresent;
    clear.disabled = disabled;
    if (setNull !== undefined) setNull.disabled = disabled || isNull;
    control.setAttribute('aria-invalid', String(!snapshot.valid));

    if (definition.kind === 'boolean') {
      if (control instanceof HTMLInputElement) {
        control.checked = value === true;
        control.indeterminate = isNull;
      }
    } else if (definition.kind === 'number') {
      if (control instanceof HTMLInputElement && !focused) {
        control.value =
          typeof value === 'number'
            ? formatNumber(value, locale, definition)
            : '';
      }
    } else if (control instanceof HTMLSelectElement) {
      if (!focused || presenceChanged(previousPresence, snapshot.presence))
        control.value =
          nullableChoices === undefined
            ? typeof value === 'string'
              ? value
              : MISSING
            : nullableToken(value);
    } else if (control instanceof HTMLInputElement) {
      if (!focused || presenceChanged(previousPresence, snapshot.presence))
        control.value = typeof value === 'string' ? value : '';
    }

    issues.replaceChildren(
      ...snapshot.issues.map((issue) => {
        const item = document.createElement('li');
        item.textContent = issue.code;
        return item;
      }),
    );
    issues.hidden = !snapshot.showIssues || snapshot.issues.length === 0;
    if (controlIdOverride !== undefined) {
      const ids = [
        ...describedBy.slice(0, -1),
        ...(isNull && nullableChoices !== undefined ? [presence.id] : []),
        ...(issues.hidden ? [] : [issuesId]),
      ];
      if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
      else control.removeAttribute('aria-describedby');
    }
  }

  function listen(
    target: EventTarget,
    type: string,
    handler: EventListener,
  ): void {
    target.addEventListener(type, handler);
    cleanups.push(() => target.removeEventListener(type, handler));
  }

  return {
    element: container,
    reconcile,
    dispose() {
      for (const cleanup of cleanups.splice(0)) cleanup();
    },
  };
}

function createStringEnumArrayFieldBinding(
  definition: Extract<FieldDefinition, { kind: 'string-enum-array' }>,
  intentions: FieldIntentions,
  idScope: string,
  controlIdOverride?: string,
): FieldBinding {
  const container = document.createElement('div');
  container.className = 'form-field string-enum-array-field';
  container.dataset['fieldKey'] = definition.key;
  container.dataset['fieldName'] = definition.name;
  const controlId =
    controlIdOverride ?? domId(`field-${idScope}-${definition.key}`);
  const labelId = fieldRelatedId(controlId, 'label');
  const descriptionId = fieldRelatedId(controlId, 'description');
  const hintId = fieldRelatedId(controlId, 'hint');
  const statusId = fieldRelatedId(controlId, 'status');
  const issuesId = fieldRelatedId(controlId, 'issues');
  const describedBy: string[] = [];
  const cleanups: Array<() => void> = [];
  let currentSnapshot: FieldRuntimeSnapshot | undefined;
  let currentPresentation: StringEnumArrayPresentation = {
    representable: true,
    values: [],
    tokens: [],
  };

  const label = document.createElement('label');
  label.id = labelId;
  label.htmlFor = controlId;
  label.textContent = definition.label;
  container.append(label);
  container.setAttribute('aria-labelledby', labelId);

  if (definition.description !== undefined) {
    container.append(supportingText(descriptionId, definition.description));
    describedBy.push(descriptionId);
  }
  if (definition.hint !== undefined) {
    container.append(supportingText(hintId, definition.hint));
    describedBy.push(hintId);
  }

  const control = document.createElement('select');
  control.id = controlId;
  control.multiple = true;
  control.required = definition.required;
  if (definition.tooltip !== undefined) control.title = definition.tooltip;
  definition.choices.forEach((choice, index) => {
    control.append(option(choiceToken(index), choice.label));
  });
  container.append(control);

  const actions = document.createElement('div');
  actions.className = 'field-actions';
  const clear = button('Clear');
  clear.id = fieldRelatedId(controlId, 'clear');
  clear.setAttribute('aria-labelledby', `${clear.id} ${labelId}`);
  actions.append(clear);
  container.append(actions);

  const status = document.createElement('p');
  status.id = statusId;
  status.className = 'presence-state';
  describedBy.push(statusId);
  container.append(status);

  const issues = document.createElement('ul');
  issues.id = issuesId;
  issues.className = 'field-issues';
  issues.hidden = true;
  describedBy.push(issuesId);
  container.append(issues);
  control.setAttribute('aria-describedby', describedBy.join(' '));

  listen(control, 'focus', () => {
    if (fieldInteractive(currentSnapshot)) intentions.focus();
  });
  listen(control, 'blur', () => {
    reconcileSelection();
    if (fieldInteractive(currentSnapshot)) intentions.blur();
  });
  listen(container, 'focus', (event) => {
    if (event.target === container && fieldInteractive(currentSnapshot)) {
      intentions.focus();
    }
  });
  listen(container, 'blur', (event) => {
    if (event.target === container && fieldInteractive(currentSnapshot)) {
      intentions.blur();
    }
  });
  listen(clear, 'focus', () => {
    if (fieldInteractive(currentSnapshot)) intentions.focus();
  });
  listen(clear, 'blur', () => {
    if (fieldInteractive(currentSnapshot)) intentions.blur();
  });
  listen(clear, 'click', () => {
    if (
      !fieldInteractive(currentSnapshot) ||
      currentSnapshot?.presence.kind !== 'value'
    ) {
      return;
    }
    if (currentPresentation.representable) control.focus();
    else container.focus();
    intentions.remove();
  });
  listen(control, 'change', () => {
    if (
      !fieldInteractive(currentSnapshot) ||
      !currentPresentation.representable
    ) {
      return;
    }
    const selected = new Set<number>();
    for (const candidate of Array.from(control.options)) {
      if (!candidate.selected) continue;
      const index = choiceIndex(candidate.value, definition.choices.length);
      if (index === undefined) {
        reconcileSelection();
        return;
      }
      selected.add(index);
    }
    const retained = currentPresentation.values.filter((value) => {
      const index = definition.choices.findIndex(
        (choice) => choice.value === value,
      );
      return index >= 0 && selected.has(index);
    });
    const confirmed = new Set(currentPresentation.values);
    const candidate = [...retained];
    definition.choices.forEach((choice, index) => {
      if (selected.has(index) && !confirmed.has(choice.value)) {
        candidate.push(choice.value);
      }
    });
    reconcileSelection();
    if (!orderedStringsEqual(candidate, currentPresentation.values)) {
      intentions.set(candidate);
    }
  });

  function reconcileSelection(): void {
    const selected = new Set(currentPresentation.tokens);
    for (const candidate of Array.from(control.options)) {
      candidate.selected = selected.has(candidate.value);
    }
  }

  function reconcile(snapshot: FieldRuntimeSnapshot, locale: string): void {
    currentSnapshot = snapshot;
    currentPresentation = inspectStringEnumArrayPresentation(
      snapshot,
      definition,
    );
    const unavailable = fieldUnavailable(snapshot);
    const actionDisabled = !snapshot.enabled || unavailable;
    setFieldMountedState(container, snapshot.visible);
    control.disabled = actionDisabled || !currentPresentation.representable;
    if (
      snapshot.visible &&
      !actionDisabled &&
      !currentPresentation.representable
    ) {
      container.tabIndex = 0;
    } else {
      container.removeAttribute('tabindex');
    }
    clear.hidden = snapshot.presence.kind !== 'value';
    clear.disabled = actionDisabled;
    clear.textContent = selectionText('Clear', locale);
    control.setAttribute('aria-invalid', String(!snapshot.valid));
    status.textContent = selectionStatus(
      snapshot,
      currentPresentation,
      definition,
      locale,
    );
    reconcileSelection();
    issues.replaceChildren(
      ...snapshot.issues.map((validationIssue) => {
        const item = document.createElement('li');
        item.textContent =
          validationIssue.fallbackMessage ?? validationIssue.code;
        return item;
      }),
    );
    issues.hidden = !snapshot.showIssues || snapshot.issues.length === 0;
  }

  function listen(
    target: EventTarget,
    type: string,
    handler: EventListener,
  ): void {
    target.addEventListener(type, handler);
    cleanups.push(() => target.removeEventListener(type, handler));
  }

  return {
    element: container,
    reconcile,
    dispose() {
      for (const cleanup of cleanups.splice(0)) cleanup();
    },
  };
}

interface StringEnumArrayPresentation {
  readonly representable: boolean;
  readonly values: readonly string[];
  readonly tokens: readonly string[];
}

function inspectStringEnumArrayPresentation(
  snapshot: FieldRuntimeSnapshot,
  definition: Extract<FieldDefinition, { kind: 'string-enum-array' }>,
): StringEnumArrayPresentation {
  if (snapshot.presence.kind === 'missing') {
    return { representable: true, values: [], tokens: [] };
  }
  if (
    snapshot.presence.kind !== 'value' ||
    !Array.isArray(snapshot.presence.value)
  ) {
    return { representable: false, values: [], tokens: [] };
  }
  const values: string[] = [];
  const tokens: string[] = [];
  const seen = new Set<string>();
  for (let index = 0; index < snapshot.presence.value.length; index += 1) {
    const member = Object.getOwnPropertyDescriptor(
      snapshot.presence.value,
      index,
    );
    if (
      member === undefined ||
      !('value' in member) ||
      typeof member.value !== 'string' ||
      seen.has(member.value)
    ) {
      return { representable: false, values: [], tokens: [] };
    }
    const choiceIndex = definition.choices.findIndex(
      (choice) => choice.value === member.value,
    );
    if (choiceIndex < 0) {
      return { representable: false, values: [], tokens: [] };
    }
    seen.add(member.value);
    values.push(member.value);
    tokens.push(choiceToken(choiceIndex));
  }
  return {
    representable: true,
    values: Object.freeze(values),
    tokens: Object.freeze(tokens),
  };
}

const selectionTextByLocale = Object.freeze({
  en: Object.freeze({
    Clear: 'Clear',
    Missing: 'No value provided.',
    Empty: 'No values selected.',
    Incompatible: 'Incompatible selection.',
    Unavailable: 'Selection unavailable.',
    Selected: 'Selected',
  }),
  es: Object.freeze({
    Clear: 'Limpiar',
    Missing: 'No se ha proporcionado ningún valor.',
    Empty: 'No hay valores seleccionados.',
    Incompatible: 'Selección incompatible.',
    Unavailable: 'Selección no disponible.',
    Selected: 'Seleccionados',
  }),
});

type SelectionTextSource = keyof (typeof selectionTextByLocale)['en'];

function selectionText(source: SelectionTextSource, locale: string): string {
  return selectionTextByLocale[locale === 'es' ? 'es' : 'en'][source];
}

function selectionStatus(
  snapshot: FieldRuntimeSnapshot,
  presentation: StringEnumArrayPresentation,
  definition: Extract<FieldDefinition, { kind: 'string-enum-array' }>,
  locale: string,
): string {
  if (snapshot.presence.kind === 'missing') {
    return selectionText('Missing', locale);
  }
  if (snapshot.presence.kind === 'blocked') {
    return selectionText('Unavailable', locale);
  }
  if (!presentation.representable) {
    return selectionText('Incompatible', locale);
  }
  if (presentation.values.length === 0) {
    return selectionText('Empty', locale);
  }
  const labels = presentation.values.map(
    (value) =>
      definition.choices.find((choice) => choice.value === value)?.label ??
      value,
  );
  return `${selectionText('Selected', locale)}: ${labels.join(', ')}`;
}

function choiceToken(index: number): string {
  return `choice:${index}`;
}

function choiceIndex(token: string, choiceCount: number): number | undefined {
  const match = /^choice:(0|[1-9]\d*)$/u.exec(token);
  if (match === null) return undefined;
  const index = Number(match[1]);
  return Number.isSafeInteger(index) && index < choiceCount ? index : undefined;
}

function orderedStringsEqual(
  left: readonly string[],
  right: readonly string[],
): boolean {
  return (
    left.length === right.length &&
    left.every((value, index) => Object.is(value, right[index]))
  );
}

function createFixedFieldBinding(
  definition: FieldDefinition | FieldTemplate,
  idScope: string,
  controlIdOverride?: string,
): FieldBinding {
  const group = document.createElement('div');
  group.className = 'form-field fixed-field';
  group.dataset['fieldKey'] = definition.key;
  group.dataset['fieldName'] = definition.name;
  const baseId =
    controlIdOverride ?? domId(`field-${idScope}-${definition.key}`);
  const labelId = fieldRelatedId(baseId, 'label');
  const descriptionId = fieldRelatedId(baseId, 'description');
  const hintId = fieldRelatedId(baseId, 'hint');
  const issuesId = fieldRelatedId(baseId, 'issues');
  group.id = baseId;
  group.setAttribute('role', 'group');
  group.setAttribute('aria-labelledby', labelId);
  if (definition.tooltip !== undefined) group.title = definition.tooltip;

  const label = document.createElement('span');
  label.id = labelId;
  label.className = 'field-label';
  label.textContent = definition.label;
  group.append(label);

  const describedBy: string[] = [];
  if (definition.description !== undefined) {
    group.append(supportingText(descriptionId, definition.description));
    describedBy.push(descriptionId);
  }
  if (definition.hint !== undefined) {
    group.append(supportingText(hintId, definition.hint));
    describedBy.push(hintId);
  }

  const value = document.createElement('span');
  value.id = fieldRelatedId(baseId, 'fixed-value');
  value.className = 'fixed-value';
  group.append(value);

  const issues = document.createElement('ul');
  issues.id = issuesId;
  issues.className = 'field-issues';
  issues.hidden = true;
  group.append(issues);

  return {
    element: group,
    reconcile(snapshot, locale) {
      setFieldMountedState(group, snapshot.visible);
      const display = fixedDisplay(definition, snapshot, locale);
      value.textContent = display.text;
      value.dataset['fixedValueState'] = display.state;
      if (snapshot.valid) group.removeAttribute('aria-invalid');
      else group.setAttribute('aria-invalid', 'true');
      issues.replaceChildren(
        ...snapshot.issues.map((issue) => {
          const item = document.createElement('li');
          item.textContent = issue.code;
          return item;
        }),
      );
      const issuesVisible = snapshot.showIssues && snapshot.issues.length > 0;
      issues.hidden = !issuesVisible;
      const ids = issuesVisible ? [...describedBy, issuesId] : describedBy;
      if (ids.length === 0) group.removeAttribute('aria-describedby');
      else group.setAttribute('aria-describedby', ids.join(' '));
    },
    dispose() {},
  };
}

function hasOwnFixedValue(
  definition: FieldDefinition | FieldTemplate,
): boolean {
  const descriptor = Object.getOwnPropertyDescriptor(definition, 'fixedValue');
  return descriptor !== undefined && 'value' in descriptor;
}

type FixedTextSource =
  'Missing value' | 'Unavailable value' | 'Incompatible value' | 'Null value';

const fixedTextByLocale: Readonly<
  Record<'en' | 'es', Readonly<Record<FixedTextSource, string>>>
> = Object.freeze({
  en: Object.freeze({
    'Missing value': 'Missing value',
    'Unavailable value': 'Unavailable value',
    'Incompatible value': 'Incompatible value',
    'Null value': 'Null value',
  }),
  es: Object.freeze({
    'Missing value': 'Valor ausente',
    'Unavailable value': 'Valor no disponible',
    'Incompatible value': 'Valor incompatible',
    'Null value': 'Valor nulo',
  }),
});

function fixedText(source: FixedTextSource, locale: string): string {
  return fixedTextByLocale[locale === 'es' ? 'es' : 'en'][source];
}

function fixedDisplay(
  definition: FieldDefinition | FieldTemplate,
  snapshot: FieldRuntimeSnapshot,
  locale: string,
): { readonly state: string; readonly text: string } {
  const presence = snapshot.presence;
  if (presence.kind === 'blocked')
    return {
      state: 'unavailable',
      text: fixedText('Unavailable value', locale),
    };
  if (presence.kind === 'missing')
    return { state: 'missing', text: fixedText('Missing value', locale) };
  const value = presence.value;
  if (value === null)
    return definition.nullable
      ? { state: 'value', text: fixedText('Null value', locale) }
      : {
          state: 'incompatible',
          text: fixedText('Incompatible value', locale),
        };
  if (definition.kind === 'string' && typeof value === 'string')
    return { state: 'value', text: value === '' ? '""' : value };
  if (
    definition.kind === 'number' &&
    typeof value === 'number' &&
    Number.isFinite(value) &&
    (definition.numericType !== 'integer' || Number.isInteger(value))
  )
    return {
      state: 'value',
      text: Object.is(value, -0) ? '-0' : String(value),
    };
  if (definition.kind === 'boolean' && typeof value === 'boolean')
    return { state: 'value', text: String(value) };
  return {
    state: 'incompatible',
    text: fixedText('Incompatible value', locale),
  };
}

function presenceChanged(
  previous: FieldRuntimeSnapshot['presence'] | undefined,
  current: FieldRuntimeSnapshot['presence'],
): boolean {
  if (previous === undefined || previous.kind !== current.kind) return true;
  return (
    previous.kind === 'value' &&
    current.kind === 'value' &&
    !Object.is(previous.value, current.value)
  );
}

function fieldUnavailable(snapshot: FieldRuntimeSnapshot): boolean {
  return (
    snapshot.presence.kind === 'blocked' &&
    snapshot.presence.reason === 'incompatible-ancestor'
  );
}

function fieldInteractive(snapshot: FieldRuntimeSnapshot | undefined): boolean {
  return (
    snapshot !== undefined &&
    snapshot.visible &&
    snapshot.enabled &&
    !fieldUnavailable(snapshot)
  );
}

function setFieldMountedState(element: HTMLElement, visible: boolean): void {
  element.hidden = !visible;
  if (visible) {
    element.removeAttribute('inert');
    element.removeAttribute('aria-hidden');
  } else {
    element.setAttribute('inert', '');
    element.setAttribute('aria-hidden', 'true');
  }
}

function hasChildCollection(templates: readonly FormNodeTemplate[]): boolean {
  return templates.some(
    (template) =>
      template.kind === 'array' ||
      (template.kind === 'object' && hasChildCollection(template.children)),
  );
}

function insertionUnavailable(
  snapshot: ArrayRuntimeSnapshot | ChildArrayRuntimeSnapshot,
): boolean {
  return (
    snapshot.identityState.kind === 'invalid' ||
    snapshot.presence.kind === 'incompatible' ||
    (snapshot.presence.kind === 'blocked' &&
      snapshot.presence.reason === 'incompatible-ancestor')
  );
}

function bindCollectionIssues(
  owner: HTMLElement,
  baseId: string,
  descriptions: readonly HTMLElement[] = [],
) {
  const list = document.createElement('ul');
  list.id = `${baseId}--issues`;
  list.setAttribute('aria-live', 'polite');
  owner.append(list);
  return (snapshot: ArrayRuntimeSnapshot | ItemRuntimeSnapshot): void => {
    list.hidden = !snapshot.showIssues || snapshot.issues.length === 0;
    list.replaceChildren(
      ...(list.hidden
        ? []
        : snapshot.issues.map((issue) => {
            const row = document.createElement('li');
            row.textContent = issue.fallbackMessage ?? issue.code;
            return row;
          })),
    );
    const ids = [...descriptions, list]
      .filter((element) => !element.hidden)
      .map((element) => element.id);
    if (ids.length) owner.setAttribute('aria-describedby', ids.join(' '));
    else owner.removeAttribute('aria-describedby');
    if (snapshot.valid) owner.removeAttribute('aria-invalid');
    else owner.setAttribute('aria-invalid', 'true');
  };
}

function createCollectionBinding(
  definition: ArrayNodeDefinition,
  runtime: FormRuntime<object>,
  embeddedControls: boolean,
  options: StandardDomRendererOptions,
  renderPresentation: RenderStandardPresentation,
): CollectionBinding {
  const collectionPath = stringPath(definition.path);
  const parentScope = hasChildCollection(definition.item.children)
    ? `se-${utf16(options.formId ?? 'reference-standard')}--${utf16(definition.key)}`
    : undefined;
  const section = document.createElement(parentScope ? 'fieldset' : 'section');
  section.className = 'collection-group';
  section.dataset['collectionName'] = definition.name;
  const heading = document.createElement(parentScope ? 'legend' : 'h2');
  heading.textContent = definition.label;
  heading.tabIndex = -1;
  section.append(heading);
  const descriptions = appendSupportingText(
    section,
    definition.description,
    definition.hint,
    parentScope,
  );

  const insert = document.createElement('div');
  insert.className = 'collection-insert';
  insert.hidden = !embeddedControls;
  const inputScope = parentScope ?? domId(definition.key);
  const idInput = labelledInput(`${inputScope}-new-id`, 'New item id');
  const drafts = definition.item.fields.map((field) => ({
    field,
    control: labelledInput(
      parentScope
        ? `${parentScope}-new-field-${utf16(JSON.stringify(field.relativePath))}`
        : `${inputScope}-new-${domId(field.relativePath.join('-'))}`,
      `New ${field.label.toLocaleLowerCase()}`,
    ),
  }));
  const add = button('Add item');
  insert.append(idInput.label, idInput.input);
  for (const { control } of drafts) insert.append(control.label, control.input);
  insert.append(add);
  section.append(insert);
  const identity = document.createElement('p');
  identity.className = 'field-issues';
  identity.hidden = true;
  section.append(identity);
  if (parentScope) {
    identity.id = `${parentScope}--identity`;
    identity.setAttribute('role', 'alert');
  }
  const updateIssues = parentScope
    ? bindCollectionIssues(section, parentScope, [...descriptions, identity])
    : undefined;

  const itemsHost = document.createElement('div');
  itemsHost.className = 'collection-items';
  section.append(itemsHost);

  const items = new Map<string, ReturnType<typeof createItemBinding>>();
  let current: ArrayRuntimeSnapshot | undefined;
  const addHandler = (): void => {
    const itemId = idInput.input.value.trim();
    if (add.disabled || itemId.length === 0) return;
    const item: Record<string, unknown> = {
      [definition.identity.property]: itemId,
    };
    for (const { field, control } of drafts) {
      const text = control.input.value.trim();
      if (text.length === 0 && !field.required) continue;
      setNestedValue(
        item,
        field.relativePath,
        draftFieldValue(field, text, itemId, runtime.getSnapshot().locale),
      );
    }
    runtime.requestInsertItem(collectionPath, itemId, item, { kind: 'end' });
    items.get(itemId)?.focusFirst();
  };
  add.addEventListener('click', addHandler);

  return {
    element: section,
    reconcile(snapshot, locale) {
      const oldItems = current?.items ?? [];
      const active =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : undefined;
      const focusedIndex = oldItems.findIndex((entry) =>
        items.get(entry.address.itemId)?.element.contains(active ?? null),
      );
      current = snapshot;
      if (parentScope) {
        add.disabled = !embeddedControls || insertionUnavailable(snapshot);
        insert.hidden = add.disabled;
      }
      identity.hidden = snapshot.identityState.kind === 'valid';
      identity.textContent =
        snapshot.identityState.kind === 'valid'
          ? ''
          : `Collection identity: ${snapshot.identityState.reason}`;
      updateIssues?.(snapshot);
      const present = new Set(
        snapshot.items.map(({ address }) => address.itemId),
      );
      for (const [itemId, binding] of items) {
        if (!present.has(itemId)) {
          binding.dispose();
          items.delete(itemId);
        }
      }
      for (const itemSnapshot of snapshot.items) {
        let binding = items.get(itemSnapshot.address.itemId);
        if (binding === undefined) {
          binding = createItemBinding(
            definition,
            collectionPath,
            itemSnapshot.address.itemId,
            parentScope,
            runtime,
            () => current,
            embeddedControls,
            options,
            renderPresentation,
          );
          items.set(itemSnapshot.address.itemId, binding);
        }
        binding.reconcile(itemSnapshot, locale);
        if (itemsHost.children.item(itemSnapshot.index) !== binding.element)
          itemsHost.insertBefore(
            binding.element,
            itemsHost.children.item(itemSnapshot.index),
          );
      }
      if (active && focusedIndex >= 0) {
        if (active.isConnected) {
          active.focus();
          if (document.activeElement !== active) {
            const retained = oldItems[focusedIndex];
            if (retained)
              items
                .get(retained.address.itemId)
                ?.element.querySelector<HTMLElement>('legend')
                ?.focus();
          }
        } else {
          const removed = oldItems[focusedIndex];
          if (removed && !present.has(removed.address.itemId)) {
            const replacement =
              snapshot.items[focusedIndex] ?? snapshot.items[focusedIndex - 1];
            (replacement
              ? items
                  .get(replacement.address.itemId)
                  ?.element.querySelector<HTMLElement>('legend')
              : heading
            )?.focus();
          }
        }
      }
    },
    dispose() {
      add.removeEventListener('click', addHandler);
      for (const binding of items.values()) binding.dispose();
      items.clear();
    },
  };
}

function createItemBinding(
  collection: ArrayNodeDefinition,
  collectionPath: readonly string[],
  itemId: string,
  parentScope: string | undefined,
  runtime: FormRuntime<object>,
  getCollection: () => ArrayRuntimeSnapshot | undefined,
  embeddedControls: boolean,
  options: StandardDomRendererOptions,
  renderPresentation: RenderStandardPresentation,
) {
  const fieldset = document.createElement('fieldset');
  fieldset.className = 'collection-item';
  fieldset.dataset['itemId'] = itemId;
  const legend = document.createElement('legend');
  legend.textContent = `Item ${itemId}`;
  legend.tabIndex = -1;
  fieldset.append(legend);
  const updateIssues = parentScope
    ? bindCollectionIssues(
        fieldset,
        `${parentScope}--${utf16(JSON.stringify([itemId]))}`,
      )
    : undefined;
  const fieldBindings: Array<{
    readonly relativePath: readonly string[];
    readonly binding: FieldBinding;
  }> = [];
  const presentationCleanups: Array<() => void> = [];
  const childBindings: Array<{ key: string; binding: ChildCollectionBinding }> =
    [];
  const itemOwner = ['item', collectionPath, itemId] as const;
  for (const entry of collection.item.presentation) {
    fieldset.append(
      renderPresentation(
        entry,
        itemOwner,
        (template) => renderItemTemplate(template as FormNodeTemplate),
        presentationCleanups,
      ),
    );
  }
  const actions = document.createElement('div');
  actions.className = 'field-actions';
  actions.hidden = !embeddedControls;
  const earlier = button('Move earlier');
  const later = button('Move later');
  const remove = button('Remove item');
  actions.append(earlier, later, remove);
  fieldset.append(actions);

  const address = { collectionPath, itemId } as const;
  const moveEarlier = (): void => {
    const snapshot = getCollection();
    const index =
      snapshot?.items.findIndex((item) => item.address.itemId === itemId) ?? -1;
    const previous = snapshot?.items[index - 1];
    if (previous !== undefined) {
      runtime.requestMoveItem(address, {
        kind: 'before',
        itemId: previous.address.itemId,
      });
    }
  };
  const moveLater = (): void => {
    const snapshot = getCollection();
    const index =
      snapshot?.items.findIndex((item) => item.address.itemId === itemId) ?? -1;
    const next = snapshot?.items[index + 1];
    if (next !== undefined) {
      runtime.requestMoveItem(address, {
        kind: 'after',
        itemId: next.address.itemId,
      });
    }
  };
  const removeItem = (): void => {
    runtime.requestRemoveItem(address);
  };
  earlier.addEventListener('click', moveEarlier);
  later.addEventListener('click', moveLater);
  remove.addEventListener('click', removeItem);
  const releaseEarlier = preserveBoundaryButton(earlier);
  const releaseLater = preserveBoundaryButton(later);

  function renderItemTemplate(template: FormNodeTemplate): HTMLElement {
    if (template.kind === 'array') {
      const address: ChildCollectionAddress = {
        kind: 'child-collection',
        parentCollectionPath: collectionPath,
        parentItemId: itemId,
        relativePath: template.relativePath,
      };
      const key = JSON.stringify([
        'child-collection',
        collectionPath,
        itemId,
        template.relativePath,
      ]);
      try {
        const binding = createChildCollectionBinding(
          template,
          address,
          runtime,
          embeddedControls,
          options,
          renderPresentation,
        );
        childBindings.push({ key, binding });
        return binding.element;
      } catch {
        const path = runtime.getChildCollectionSnapshot(address)?.path;
        options.reportDiagnostics?.([
          Object.freeze({
            code: 'COLLECTION_HOST_INSTANTIATION_FAILED',
            severity: 'error',
            source: 'runtime',
            ...(path === undefined
              ? {}
              : { dataPath: Object.freeze([...path]) }),
            parameters: Object.freeze({ node: template.name }),
            fallbackMessage: 'Collection host could not be instantiated.',
          }),
        ]);
        return document.createElement('span');
      }
    }
    if (template.kind === 'object') {
      const group = document.createElement('fieldset');
      const groupLegend = document.createElement('legend');
      groupLegend.textContent = template.label;
      group.append(groupLegend);
      appendSupportingText(group, template.description, template.hint);
      const owner = [
        'item-object',
        collectionPath,
        itemId,
        template.relativePath,
      ] as const;
      for (const entry of template.presentation) {
        group.append(
          renderPresentation(
            entry,
            owner,
            (child) => renderItemTemplate(child as FormNodeTemplate),
            presentationCleanups,
          ),
        );
      }
      return group;
    }
    const target: CollectionNodeAddress = {
      collectionPath,
      itemId,
      relativePath: template.relativePath,
    };
    const binding = createFieldBinding(
      template,
      {
        focus: () => runtime.focus(target),
        blur: () => runtime.blur(target),
        set: (value) => runtime.requestSetItemValue(target, value),
        remove: () => runtime.requestRemoveItemValue(target),
        locale: () => runtime.getSnapshot().locale,
      },
      options,
      `${domId(collection.key)}-${itemId}`,
      parentScope
        ? `${parentScope}--${utf16(JSON.stringify([itemId, template.relativePath]))}--control`
        : undefined,
    );
    fieldBindings.push({ relativePath: template.relativePath, binding });
    return binding.element;
  }

  return {
    element: fieldset,
    reconcile(snapshot: ItemRuntimeSnapshot, locale: string) {
      if (parentScope) legend.textContent = `Item ${snapshot.index + 1}`;
      updateIssues?.(snapshot);
      setMoveUnavailable(earlier, snapshot.index === 0);
      const collectionSnapshot = getCollection();
      setMoveUnavailable(
        later,
        snapshot.index === (collectionSnapshot?.items.length ?? 0) - 1,
      );
      for (const child of childBindings) {
        const found = findChildCollection(snapshot.children, child.key);
        if (found !== undefined) child.binding.reconcile(found, locale);
      }
      for (const record of fieldBindings) {
        const key = JSON.stringify([
          'item-node',
          collectionPath,
          itemId,
          record.relativePath,
        ]);
        const field = snapshot.fields.find(
          (candidate) => candidate.key === key,
        );
        if (field !== undefined) record.binding.reconcile(field, locale);
      }
    },
    focusFirst() {
      fieldset.querySelector<HTMLElement>('input, select, button')?.focus();
    },
    dispose() {
      earlier.removeEventListener('click', moveEarlier);
      later.removeEventListener('click', moveLater);
      remove.removeEventListener('click', removeItem);
      releaseEarlier();
      releaseLater();
      for (const cleanup of presentationCleanups.splice(0)) cleanup();
      for (const child of childBindings) child.binding.dispose();
      for (const { binding } of fieldBindings) binding.dispose();
      fieldset.remove();
    },
  };
}

interface ChildCollectionBinding {
  readonly element: HTMLElement;
  reconcile(snapshot: ChildArrayRuntimeSnapshot, locale: string): void;
  dispose(): void;
}

function findChildCollection(
  nodes: readonly NodeRuntimeSnapshot[],
  key: string,
): ChildArrayRuntimeSnapshot | undefined {
  const pending = [...nodes].reverse();
  while (pending.length) {
    const node = pending.pop()!;
    if (node.nodeKind === 'child-array' && node.key === key) return node;
    if (
      node.nodeKind === 'object' ||
      node.nodeKind === 'discriminated-object'
    ) {
      for (let i = node.children.length - 1; i >= 0; i--)
        pending.push(node.children[i]!);
    }
  }
  return undefined;
}

function utf16(value: string): string {
  let encoded = '';
  for (let index = 0; index < value.length; index += 1)
    encoded += value.charCodeAt(index).toString(16).padStart(4, '0');
  return encoded;
}

function childPresentationBase(
  formId: string,
  owner: readonly unknown[] | undefined,
  kind: 'section' | 'tabs' | 'accordion' | 'grid',
  entryId: string,
  memberId: string | number | null,
): string | undefined {
  if (owner?.[0] !== 'child-presentation-owner' || typeof owner[1] !== 'string')
    return undefined;
  const key = JSON.stringify([
    'child-presentation',
    owner[1],
    kind,
    entryId,
    memberId,
  ]);
  return `se-${utf16(formId)}--${utf16(key)}`;
}

function resolveChildText(
  source: string,
  context: TextResolutionContext,
  definition: ArrayNodeTemplate,
  snapshot: ChildArrayRuntimeSnapshot,
  options: StandardDomRendererOptions,
  allowBlank = false,
): string {
  let value: unknown;
  let reason:
    'exception' | 'non-string-result' | 'blank-string-result' | undefined;
  try {
    value =
      options.resolveText === undefined
        ? source
        : options.resolveText(source, context);
  } catch {
    reason = 'exception';
  }
  if (reason === undefined && typeof value !== 'string')
    reason = 'non-string-result';
  if (
    reason === undefined &&
    !allowBlank &&
    typeof value === 'string' &&
    value.trim().length === 0
  )
    reason = 'blank-string-result';
  if (reason !== undefined) {
    options.reportDiagnostics?.([
      Object.freeze({
        code: 'TEXT_RESOLUTION_FAILED',
        severity: 'warning',
        source: 'runtime',
        dataPath: snapshot.path,
        parameters: Object.freeze({
          node: definition.name,
          nodeKind: 'array',
          member: context.member,
          ...('item' in context && context.item !== undefined
            ? { itemId: context.item.address.itemId }
            : {}),
          ...(context.member === 'issue' &&
          'issue' in context &&
          context.issue !== undefined
            ? { issueCode: context.issue.code }
            : {}),
          reason,
        }),
        fallbackMessage: `Text resolution failed for collection "${definition.name}".`,
      }),
    ]);
    return source;
  }
  return value as string;
}

function createChildCollectionBinding(
  definition: ArrayNodeTemplate,
  address: ChildCollectionAddress,
  runtime: FormRuntime<object>,
  embeddedControls: boolean,
  options: StandardDomRendererOptions,
  renderPresentation: RenderStandardPresentation,
): ChildCollectionBinding {
  const ownerKey = JSON.stringify([
    'child-collection',
    address.parentCollectionPath,
    address.parentItemId,
    address.relativePath,
  ]);
  const section = document.createElement('fieldset');
  section.className = 'collection-group';
  const baseId = `se-${utf16(options.formId ?? 'reference-standard')}--${utf16(ownerKey)}`;
  section.id = `${baseId}--group`;
  const legend = document.createElement('legend');
  legend.textContent = definition.label;
  legend.tabIndex = -1;
  legend.id = `${baseId}--label`;
  section.append(legend);
  const description =
    definition.description === undefined
      ? undefined
      : supportingText(`${baseId}--description`, definition.description);
  const hint =
    definition.hint === undefined
      ? undefined
      : supportingText(`${baseId}--hint`, definition.hint);
  if (description) section.append(description);
  if (hint) section.append(hint);
  if (definition.tooltip !== undefined) section.title = definition.tooltip;
  const issueList = document.createElement('ul');
  issueList.id = `${baseId}--issues`;
  issueList.hidden = true;
  section.append(issueList);
  const insert = document.createElement('div');
  insert.className = 'collection-insert';
  insert.hidden = !embeddedControls || options.createChildItem === undefined;
  const idInput = document.createElement('input');
  idInput.setAttribute('aria-label', 'New child id');
  const add = button('Add child');
  insert.append(idInput, add);
  section.append(insert);
  const addChild = (): void => {
    const itemId = idInput.value.trim();
    if (itemId.length === 0) return;
    if (add.disabled || options.createChildItem === undefined) return;
    let item: unknown;
    try {
      item = options.createChildItem(address, itemId);
    } catch {
      return;
    }
    if (item === undefined) return;
    runtime.requestInsertChildItem(address, itemId, item, { kind: 'end' });
  };
  add.addEventListener('click', addChild);
  const identity = document.createElement('p');
  identity.setAttribute('role', 'alert');
  identity.hidden = true;
  section.append(identity);
  const host = document.createElement('div');
  host.className = 'collection-items';
  section.append(host);
  const items = new Map<string, ReturnType<typeof createChildItemBinding>>();
  const failedItems = new Set<string>();
  let current: ChildArrayRuntimeSnapshot | undefined;
  let lastTextSnapshot: ChildArrayRuntimeSnapshot | undefined;
  let lastTextLocale: string | undefined;
  return {
    element: section,
    reconcile(snapshot, locale) {
      const oldItems = current?.items ?? [];
      current = snapshot;
      const common = {
        formId: options.formId ?? 'reference-standard',
        locale,
        node: definition,
        instance: snapshot,
        contextKind: 'child-collection-node' as const,
      };
      const needsText =
        lastTextSnapshot !== snapshot || lastTextLocale !== locale;
      lastTextSnapshot = snapshot;
      lastTextLocale = locale;
      const diagnostics: Diagnostic[] = [];
      const batchOptions = {
        ...options,
        reportDiagnostics: (batch: readonly Diagnostic[]) =>
          diagnostics.push(...batch),
      };
      if (needsText) {
        legend.textContent = resolveChildText(
          definition.label,
          { ...common, member: 'label' },
          definition,
          snapshot,
          batchOptions,
        );
        if (description && definition.description !== undefined)
          description.textContent = resolveChildText(
            definition.description,
            { ...common, member: 'description' },
            definition,
            snapshot,
            batchOptions,
            true,
          );
        if (hint && definition.hint !== undefined)
          hint.textContent = resolveChildText(
            definition.hint,
            { ...common, member: 'hint' },
            definition,
            snapshot,
            batchOptions,
            true,
          );
        if (definition.tooltip !== undefined)
          section.title = resolveChildText(
            definition.tooltip,
            { ...common, member: 'tooltip' },
            definition,
            snapshot,
            batchOptions,
            true,
          );
      }
      issueList.hidden = !snapshot.showIssues || snapshot.issues.length === 0;
      const describedBy = [
        description?.id,
        hint?.id,
        issueList.hidden ? undefined : issueList.id,
      ].filter((id): id is string => id !== undefined);
      if (describedBy.length)
        section.setAttribute('aria-describedby', describedBy.join(' '));
      else section.removeAttribute('aria-describedby');
      identity.hidden = snapshot.identityState.kind === 'valid';
      add.disabled =
        !embeddedControls ||
        options.createChildItem === undefined ||
        insertionUnavailable(snapshot);
      insert.hidden = add.disabled;
      if (needsText)
        identity.textContent =
          snapshot.identityState.kind === 'valid'
            ? ''
            : resolveChildText(
                'Collection items have invalid identity.',
                {
                  formId: common.formId,
                  locale,
                  collection: definition,
                  instance: snapshot,
                  contextKind: 'child-collection',
                  member: 'identity-error',
                },
                definition,
                snapshot,
                batchOptions,
              );
      if (needsText) {
        issueList.replaceChildren(
          ...snapshot.issues.map((issue) => {
            const element = document.createElement('li');
            element.textContent = resolveChildText(
              issue.fallbackMessage ?? issue.code,
              { ...common, member: 'issue', issue },
              definition,
              snapshot,
              batchOptions,
              true,
            );
            return element;
          }),
        );
      }
      if (diagnostics.length)
        options.reportDiagnostics?.(Object.freeze(diagnostics));
      const keys = new Set(snapshot.items.map((item) => item.key));
      const active =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : undefined;
      const focusedIndex =
        oldItems.findIndex((entry) =>
          items.get(entry.key)?.element.contains(active ?? null),
        ) ?? -1;
      for (const [key, binding] of items)
        if (!keys.has(key)) {
          binding.dispose();
          items.delete(key);
        }
      for (const key of failedItems)
        if (!keys.has(key)) failedItems.delete(key);
      for (const item of snapshot.items) {
        if (failedItems.has(item.key)) continue;
        let binding = items.get(item.key);
        if (binding === undefined) {
          try {
            binding = createChildItemBinding(
              definition,
              item,
              runtime,
              () => current,
              embeddedControls,
              options,
              renderPresentation,
            );
          } catch {
            failedItems.add(item.key);
            options.reportDiagnostics?.([
              Object.freeze({
                code: 'ITEM_HOST_INSTANTIATION_FAILED',
                severity: 'error',
                source: 'runtime',
                dataPath: snapshot.path,
                parameters: Object.freeze({
                  node: definition.name,
                  itemId: item.address.itemId,
                }),
                fallbackMessage: 'Item host could not be instantiated.',
              }),
            ]);
            continue;
          }
          items.set(item.key, binding);
        }
        binding.reconcile(item, locale);
        if (host.children.item(item.index) !== binding.element)
          host.insertBefore(binding.element, host.children.item(item.index));
      }
      if (active && focusedIndex >= 0) {
        if (active.isConnected) active.focus();
        else {
          const removed = oldItems[focusedIndex];
          if (removed && !keys.has(removed.key)) {
            const replacement =
              snapshot.items[focusedIndex] ?? snapshot.items[focusedIndex - 1];
            (replacement
              ? items
                  .get(replacement.key)
                  ?.element.querySelector<HTMLElement>('legend')
              : legend
            )?.focus();
          }
        }
      }
    },
    dispose() {
      add.removeEventListener('click', addChild);
      for (const binding of items.values()) binding.dispose();
      items.clear();
    },
  };
}

function createChildItemBinding(
  collection: ArrayNodeTemplate,
  initial: ChildItemRuntimeSnapshot,
  runtime: FormRuntime<object>,
  getCollection: () => ChildArrayRuntimeSnapshot | undefined,
  embeddedControls: boolean,
  options: StandardDomRendererOptions,
  renderPresentation: RenderStandardPresentation,
) {
  const fieldset = document.createElement('fieldset');
  fieldset.className = 'collection-item';
  fieldset.dataset['itemId'] = initial.address.itemId;
  const baseId = `se-${utf16(options.formId ?? 'reference-standard')}--${utf16(initial.key)}`;
  fieldset.id = `${baseId}--group`;
  const legend = document.createElement('legend');
  legend.textContent = `Item ${initial.index + 1}`;
  legend.tabIndex = -1;
  legend.id = `${baseId}--legend`;
  fieldset.append(legend);
  const issues = document.createElement('ul');
  issues.id = `${baseId}--issues`;
  issues.hidden = true;
  fieldset.append(issues);
  const fieldBindings: Array<{
    path: readonly string[];
    binding: FieldBinding;
  }> = [];
  const objectBindings: Array<{
    key: string;
    group: HTMLFieldSetElement;
    issues: HTMLUListElement;
  }> = [];
  const cleanups: Array<() => void> = [];
  const render = (node: FormNodeTemplate): HTMLElement => {
    if (node.kind === 'object') {
      const group = document.createElement('fieldset');
      const title = document.createElement('legend');
      title.textContent = node.label;
      group.append(title);
      appendSupportingText(group, node.description, node.hint);
      if (node.tooltip !== undefined) group.title = node.tooltip;
      const objectIssues = document.createElement('ul');
      objectIssues.hidden = true;
      group.append(objectIssues);
      const a = initial.address;
      const key = JSON.stringify([
        'child-node',
        a.collection.parentCollectionPath,
        a.collection.parentItemId,
        a.collection.relativePath,
        a.itemId,
        node.relativePath,
      ]);
      objectBindings.push({ key, group, issues: objectIssues });
      for (const entry of node.presentation)
        group.append(
          renderPresentation(
            entry,
            ['child-presentation-owner', initial.key],
            (child) => render(child as FormNodeTemplate),
            cleanups,
          ),
        );
      return group;
    }
    if (node.kind === 'array')
      throw new Error('Unsupported third collection level');
    const target: ChildNodeAddress = {
      kind: 'child-node',
      item: initial.address,
      relativePath: node.relativePath,
    };
    const binding = createFieldBinding(
      node,
      {
        focus: () => runtime.focusChild(target),
        blur: () => runtime.blurChild(target),
        set: (value) => runtime.requestSetChildItemValue(target, value),
        remove: () => runtime.requestRemoveChildItemValue(target),
        locale: () => runtime.getSnapshot().locale,
      },
      options,
      '',
      `se-${utf16(options.formId ?? 'reference-standard')}--${utf16(JSON.stringify(['child-node', initial.address.collection.parentCollectionPath, initial.address.collection.parentItemId, initial.address.collection.relativePath, initial.address.itemId, node.relativePath]))}--control`,
    );
    fieldBindings.push({ path: node.relativePath, binding });
    return binding.element;
  };
  for (const entry of collection.item.presentation)
    fieldset.append(
      renderPresentation(
        entry,
        ['child-presentation-owner', initial.key],
        (node) => render(node as FormNodeTemplate),
        cleanups,
      ),
    );
  const actions = document.createElement('div');
  actions.className = 'field-actions';
  actions.hidden = !embeddedControls;
  const earlier = button('Move earlier');
  const later = button('Move later');
  const remove = button('Remove item');
  earlier.id = `${baseId}--move-earlier`;
  later.id = `${baseId}--move-later`;
  remove.id = `${baseId}--remove`;
  actions.append(earlier, later, remove);
  fieldset.append(actions);
  const move = (offset: number) => {
    const items = getCollection()?.items ?? [];
    const index = items.findIndex((item) => item.key === initial.key);
    const anchor = items[index + offset];
    if (anchor !== undefined)
      runtime.requestMoveChildItem(initial.address, {
        kind: offset < 0 ? 'before' : 'after',
        itemId: anchor.address.itemId,
      });
  };
  const onEarlier = () => move(-1);
  const onLater = () => move(1);
  const onRemove = () => {
    runtime.requestRemoveChildItem(initial.address);
  };
  earlier.addEventListener('click', onEarlier);
  later.addEventListener('click', onLater);
  remove.addEventListener('click', onRemove);
  const releaseEarlier = preserveBoundaryButton(earlier);
  const releaseLater = preserveBoundaryButton(later);
  let lastSnapshot: ChildItemRuntimeSnapshot | undefined;
  let lastInstance: ChildArrayRuntimeSnapshot | undefined;
  let lastLocale: string | undefined;
  return {
    element: fieldset,
    reconcile(snapshot: ChildItemRuntimeSnapshot, locale: string) {
      const instance = getCollection();
      if (
        instance &&
        (lastSnapshot !== snapshot ||
          lastInstance !== instance ||
          lastLocale !== locale)
      ) {
        lastSnapshot = snapshot;
        lastInstance = instance;
        lastLocale = locale;
        const diagnostics: Diagnostic[] = [];
        const batchOptions = {
          ...options,
          reportDiagnostics: (batch: readonly Diagnostic[]) =>
            diagnostics.push(...batch),
        };
        const common = {
          contextKind: 'child-collection' as const,
          formId: options.formId ?? 'reference-standard',
          locale,
          collection,
          instance,
          item: snapshot,
        };
        const text = (
          source: string,
          member:
            | 'item-label'
            | 'remove-item'
            | 'move-item-earlier'
            | 'move-item-later',
        ) =>
          resolveChildText(
            source,
            { ...common, member },
            collection,
            instance,
            batchOptions,
          );
        const position = snapshot.index + 1;
        legend.textContent = text(`Item ${position}`, 'item-label');
        remove.textContent = text(`Remove item ${position}`, 'remove-item');
        earlier.textContent = text(
          `Move item ${position} earlier`,
          'move-item-earlier',
        );
        later.textContent = text(
          `Move item ${position} later`,
          'move-item-later',
        );
        issues.replaceChildren(
          ...snapshot.issues.map((issue) => {
            const element = document.createElement('li');
            element.textContent = resolveChildText(
              issue.fallbackMessage ?? issue.code,
              { ...common, member: 'issue', issue },
              collection,
              instance,
              batchOptions,
              true,
            );
            return element;
          }),
        );
        if (diagnostics.length)
          options.reportDiagnostics?.(Object.freeze(diagnostics));
      }
      issues.hidden = !snapshot.showIssues || snapshot.issues.length === 0;
      if (issues.hidden) fieldset.removeAttribute('aria-describedby');
      else fieldset.setAttribute('aria-describedby', issues.id);
      setMoveUnavailable(earlier, snapshot.index === 0);
      setMoveUnavailable(
        later,
        snapshot.index === (getCollection()?.items.length ?? 0) - 1,
      );
      for (const record of fieldBindings) {
        const address = snapshot.address;
        const key = JSON.stringify([
          'child-node',
          address.collection.parentCollectionPath,
          address.collection.parentItemId,
          address.collection.relativePath,
          address.itemId,
          record.path,
        ]);
        const field = snapshot.fields.find(
          (candidate) => candidate.key === key,
        );
        if (field !== undefined) record.binding.reconcile(field, locale);
      }
      const pending = [...snapshot.children];
      while (pending.length) {
        const node = pending.pop()!;
        if (node.nodeKind !== 'object') continue;
        const record = objectBindings.find(
          (candidate) => candidate.key === node.key,
        );
        if (record) {
          record.group.disabled =
            node.presence.kind === 'incompatible' ||
            (node.presence.kind === 'blocked' &&
              node.presence.reason === 'incompatible-ancestor');
          record.issues.replaceChildren(
            ...node.issues.map((issue) => {
              const li = document.createElement('li');
              li.textContent = issue.fallbackMessage ?? issue.code;
              return li;
            }),
          );
          record.issues.hidden = !node.showIssues || node.issues.length === 0;
        }
        pending.push(...node.children);
      }
    },
    dispose() {
      earlier.removeEventListener('click', onEarlier);
      later.removeEventListener('click', onLater);
      remove.removeEventListener('click', onRemove);
      releaseEarlier();
      releaseLater();
      for (const cleanup of cleanups) cleanup();
      for (const record of fieldBindings) record.binding.dispose();
      fieldset.remove();
    },
  };
}

function stringPath(path: readonly (string | number)[]): readonly string[] {
  if (
    !path.every((segment): segment is string => typeof segment === 'string')
  ) {
    throw new Error('Collection paths must contain only string segments.');
  }
  return path;
}

function draftFieldValue(
  field: FieldTemplate,
  text: string,
  fallback: string,
  locale: string,
): unknown {
  if (field.kind === 'boolean') return text === 'true';
  if (field.kind === 'number') return parseNumber(text, locale) ?? 0;
  return text || fallback;
}

function setNestedValue(
  target: Record<string, unknown>,
  path: readonly string[],
  value: unknown,
): void {
  let cursor = target;
  for (let index = 0; index < path.length - 1; index += 1) {
    const segment = path[index];
    if (segment === undefined) return;
    const descriptor = Object.getOwnPropertyDescriptor(cursor, segment);
    const existing: unknown =
      descriptor && 'value' in descriptor ? descriptor.value : undefined;
    const child =
      typeof existing === 'object' &&
      existing !== null &&
      !Array.isArray(existing)
        ? (existing as Record<string, unknown>)
        : {};
    if (existing !== child)
      Object.defineProperty(cursor, segment, {
        value: child,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    cursor = child;
  }
  const leaf = path.at(-1);
  if (leaf !== undefined)
    Object.defineProperty(cursor, leaf, {
      value,
      writable: true,
      enumerable: true,
      configurable: true,
    });
}

function labelledInput(id: string, text: string) {
  const label = document.createElement('label');
  label.htmlFor = id;
  label.textContent = text;
  const input = document.createElement('input');
  input.id = id;
  input.type = 'text';
  return { label, input };
}

const MISSING = '__schema_engine_missing__';

function createControl(
  definition:
    Exclude<FieldDefinition, { kind: 'primitive-array' }> | FieldTemplate,
): HTMLInputElement | HTMLSelectElement {
  if (definition.kind === 'structured-value')
    throw new Error('Structured value renderer is not registered.');
  if (definition.kind === 'string-enum-array') {
    throw new Error('String-enum array renderer is not registered.');
  }
  if (definition.kind === 'string' && definition.choices !== undefined) {
    const select = document.createElement('select');
    const placeholder = option(
      definition.nullable ? '' : MISSING,
      definition.nullable ? (definition.placeholder ?? 'Missing') : 'Missing',
    );
    placeholder.disabled = definition.nullable;
    select.append(placeholder);
    definition.choices.forEach((choice, index) => {
      select.append(
        option(
          definition.nullable ? choiceToken(index) : choice.value,
          choice.label,
        ),
      );
    });
    return select;
  }
  const input = document.createElement('input');
  if (definition.kind === 'boolean') {
    input.type = 'checkbox';
  } else {
    input.type =
      definition.kind === 'string'
        ? semanticStringInputType(definition.format)
        : 'text';
    if (definition.kind === 'number') {
      input.inputMode =
        definition.numericType === 'integer' ? 'numeric' : 'decimal';
    } else if (definition.placeholder !== undefined) {
      input.placeholder = definition.placeholder;
    }
  }
  return input;
}

function semanticStringInputType(
  format: 'email' | 'date' | 'date-time' | undefined,
): 'email' | 'date' | 'text' {
  if (format === 'email') return 'email';
  if (format === 'date') return 'date';
  return 'text';
}

function presenceLabel(snapshot: FieldRuntimeSnapshot): string {
  if (snapshot.presence.kind !== 'value') {
    return snapshot.presence.kind === 'missing' ? 'Missing' : 'Blocked';
  }
  if (snapshot.presence.value === null) return 'Null';
  if (snapshot.presence.value === '') return 'Empty string';
  if (snapshot.presence.value === false) return 'False';
  if (snapshot.presence.value === 0) return 'Zero';
  return 'Value present';
}

function parseNumber(text: string, locale: string): number | undefined {
  const trimmed = text.trim();
  if (trimmed.length === 0) return undefined;
  const decimal = new Intl.NumberFormat(locale)
    .formatToParts(1.1)
    .find(({ type }) => type === 'decimal')?.value;
  const normalized =
    decimal === undefined ? trimmed : trimmed.replace(decimal, '.');
  if (!/^[+-]?(?:\d+|\d+\.\d+|\.\d+)(?:[eE][+-]?\d+)?$/.test(normalized)) {
    return undefined;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : undefined;
}

function formatNumber(
  value: number,
  locale: string,
  definition: Extract<FieldDefinition | FieldTemplate, { kind: 'number' }>,
): string {
  return new Intl.NumberFormat(locale, {
    useGrouping: false,
    ...(definition.ui.decimalPlaces === undefined
      ? { maximumFractionDigits: 20 }
      : {
          minimumFractionDigits: definition.ui.showTrailingZeros
            ? definition.ui.decimalPlaces
            : 0,
          maximumFractionDigits: definition.ui.decimalPlaces,
        }),
  }).format(value);
}

function option(value: string, label: string): HTMLOptionElement {
  const element = document.createElement('option');
  element.value = value;
  element.textContent = label;
  return element;
}

function button(label: string): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  return element;
}

function supportingText(id: string, text: string): HTMLParagraphElement {
  const element = document.createElement('p');
  element.id = id;
  element.className = 'supporting-text';
  element.textContent = text;
  return element;
}

function appendSupportingText(
  container: HTMLElement,
  description?: string,
  hint?: string,
  baseId?: string,
): readonly HTMLElement[] {
  const elements: HTMLElement[] = [];
  if (description !== undefined)
    elements.push(
      supportingText(baseId ? `${baseId}--description` : '', description),
    );
  if (hint !== undefined)
    elements.push(supportingText(baseId ? `${baseId}--hint` : '', hint));
  container.append(...elements);
  return elements;
}

function fieldRelatedId(base: string, suffix: string): string {
  return /--(?:control|group)$/u.test(base)
    ? base.replace(/--(?:control|group)$/u, `--${suffix}`)
    : `${base}-${suffix}`;
}

function domId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, '-');
}

function setMoveUnavailable(
  control: HTMLButtonElement,
  unavailable: boolean,
): void {
  control.setAttribute('aria-disabled', String(unavailable));
  control.disabled = unavailable && document.activeElement !== control;
}

function preserveBoundaryButton(control: HTMLButtonElement): () => void {
  const onBlur = (): void => {
    control.disabled = control.getAttribute('aria-disabled') === 'true';
  };
  control.addEventListener('blur', onBlur);
  return () => control.removeEventListener('blur', onBlur);
}
