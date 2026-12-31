// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
  type Provider,
} from '@angular/core';
import type {
  AngularPresentationContainerDefinition,
  AngularPresentationContainerRegistration,
  AngularPresentationContainerRenderer,
  AngularPresentationContainerRenderModel,
} from '../presentation-container.js';
import { provideSchemaPresentationContainer } from '../presentation-container.js';
import { SchemaPresentationPanelOutletComponent } from '../presentation-outlets.js';

import { sectionRegistration, gridRegistration } from './basic-containers.js';
@Component({
  selector: 'schema-native-presentation-tabs',
  standalone: true,
  imports: [SchemaPresentationPanelOutletComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (tabs(); as model) {
      <div
        role="tablist"
        [id]="model.tablistId"
        [attr.aria-label]="model.label"
      >
        @for (
          panel of model.panels;
          track panel.definition.key;
          let index = $index
        ) {
          <button
            type="button"
            role="tab"
            [id]="panel.tabId"
            [attr.aria-selected]="activeIndex() === index"
            [attr.aria-controls]="panel.tabpanelId"
            [tabIndex]="activeIndex() === index ? 0 : -1"
            (click)="activate(index, panel.tabId)"
            (keydown)="onKeydown($event, index)"
          >
            {{ panel.label }}
          </button>
        }
      </div>
      @for (
        panel of model.panels;
        track panel.definition.key;
        let index = $index
      ) {
        <div
          role="tabpanel"
          [id]="panel.tabpanelId"
          [attr.aria-labelledby]="panel.tabId"
          [hidden]="activeIndex() !== index"
          [attr.inert]="activeIndex() !== index ? '' : null"
        >
          <schema-presentation-panel-outlet
            [panel]="panel.definition"
            [openPanel]="openPanel"
          />
        </div>
      }
    }
  `,
})
export class NativePresentationTabsComponent implements AngularPresentationContainerRenderer {
  readonly presentation =
    input.required<AngularPresentationContainerRenderModel>();
  protected readonly activeIndex = signal(0);
  private readonly document = inject(DOCUMENT);
  protected readonly tabs = () => {
    const model = this.presentation();
    return model.kind === 'tabs' ? model : undefined;
  };

  protected readonly openPanel = (id: string) => {
    const index =
      this.tabs()?.panels.findIndex((p) => p.definition.id === id) ?? -1;
    if (index >= 0) this.activeIndex.set(index);
  };
  protected activate(index: number, tabId: string): void {
    this.activeIndex.set(index);
    this.document.getElementById(tabId)?.focus();
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    const model = this.tabs();
    if (model === undefined) return;
    let next: number | undefined;
    if (event.key === 'ArrowLeft')
      next = (index - 1 + model.panels.length) % model.panels.length;
    else if (event.key === 'ArrowRight')
      next = (index + 1) % model.panels.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = model.panels.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    const panel = model.panels[next];
    if (panel !== undefined) this.activate(next, panel.tabId);
  }
}

@Component({
  selector: 'schema-native-presentation-accordion',
  standalone: true,
  imports: [SchemaPresentationPanelOutletComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (accordion(); as model) {
      <div
        role="group"
        [id]="model.accordionId"
        [attr.aria-label]="model.label"
      >
        @for (
          panel of model.panels;
          track panel.definition.key;
          let index = $index
        ) {
          <button
            type="button"
            data-schema-presentation-accordion-trigger
            [id]="panel.triggerId"
            [attr.aria-expanded]="expanded().has(index)"
            [attr.aria-controls]="panel.regionId"
            (click)="toggle(index)"
          >
            <span>{{ panel.label }}</span>
            <span
              class="schema-presentation-accordion-indicator"
              aria-hidden="true"
              >{{ expanded().has(index) ? '−' : '+' }}</span
            >
          </button>
          <div
            role="region"
            [id]="panel.regionId"
            [attr.aria-labelledby]="panel.triggerId"
            [hidden]="!expanded().has(index)"
            [attr.inert]="!expanded().has(index) ? '' : null"
          >
            <schema-presentation-panel-outlet
              [panel]="panel.definition"
              [openPanel]="openPanel"
            />
          </div>
        }
      </div>
    }
  `,
})
export class NativePresentationAccordionComponent implements AngularPresentationContainerRenderer {
  readonly presentation =
    input.required<AngularPresentationContainerRenderModel>();
  protected readonly expanded = signal<ReadonlySet<number>>(new Set());
  protected readonly accordion = () => {
    const model = this.presentation();
    return model.kind === 'accordion' ? model : undefined;
  };

  protected readonly openPanel = (id: string) => {
    const index =
      this.accordion()?.panels.findIndex((p) => p.definition.id === id) ?? -1;
    if (index >= 0 && !this.expanded().has(index)) this.toggle(index);
  };
  protected toggle(index: number): void {
    const next = new Set(this.expanded());
    if (next.has(index)) next.delete(index);
    else next.add(index);
    this.expanded.set(next);
  }
}

const nativePresentationRegistrations: readonly AngularPresentationContainerRegistration[] =
  Object.freeze([
    sectionRegistration,
    Object.freeze({
      id: 'native-tabs',
      renderer: NativePresentationTabsComponent,
      tester: (definition: AngularPresentationContainerDefinition) =>
        definition.kind === 'tabs' ? 0 : null,
    }),
    Object.freeze({
      id: 'native-accordion',
      renderer: NativePresentationAccordionComponent,
      tester: (definition: AngularPresentationContainerDefinition) =>
        definition.kind === 'accordion' ? 0 : null,
    }),
    gridRegistration,
  ]);

/** @internal */
export function nativePresentationContainerProviders(): readonly Provider[] {
  return nativePresentationRegistrations.map((registration) =>
    provideSchemaPresentationContainer(registration),
  );
}
