// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import {
  ElementRef,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  Injector,
  input,
  viewChild,
  ViewContainerRef,
  type ComponentRef,
  type AfterViewInit,
  type OnDestroy,
} from '@angular/core';
import { panels } from './navigation.js';
import type {
  FormNodeDefinition,
  FormNodeTemplate,
  PresentationEntryDefinition,
  PresentationPanelDefinition,
} from '@rabassoft/schema-engine';
import {
  ExactPresentationClaims,
  PRESENTATION_ENTRY_CLAIM_CONTEXT,
  PRESENTATION_PANEL_CLAIM_CONTEXT,
  type PresentationEntryClaimContext,
} from './presentation-context.js';

const panelEntryContexts = new WeakMap<
  SchemaPresentationPanelOutletComponent,
  PresentationEntryClaimContext
>();

@Component({
  selector: 'schema-presentation-entry-outlet',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template #container />`,
})
export class SchemaPresentationEntryOutletComponent {
  readonly entry =
    input.required<
      PresentationEntryDefinition<FormNodeDefinition | FormNodeTemplate>
    >();
  readonly #context = inject(PRESENTATION_ENTRY_CLAIM_CONTEXT);
  readonly #destroyRef = inject(DestroyRef);
  private readonly container = viewChild.required('container', {
    read: ViewContainerRef,
  });

  #claimed:
    | PresentationEntryDefinition<FormNodeDefinition | FormNodeTemplate>
    | undefined;
  #componentRef: ComponentRef<unknown> | undefined;

  constructor() {
    effect(() => {
      const value = this.entry();
      if (this.#claimed === value) return;
      this.#context.claim(value);
      this.#claimed = value;
      this.container().clear();
      this.#componentRef = this.#context.render(value, this.container());
      this.#componentRef.changeDetectorRef.detectChanges();
    });
    this.#destroyRef.onDestroy(() => {
      if (this.#claimed !== undefined) this.#context.release(this.#claimed);
      if (
        this.#componentRef !== undefined &&
        !this.#componentRef.hostView.destroyed
      )
        this.#componentRef.destroy();
    });
  }
}

@Component({
  selector: 'schema-presentation-panel-outlet',
  standalone: true,
  providers: [
    {
      provide: PRESENTATION_ENTRY_CLAIM_CONTEXT,
      useFactory: () => {
        const component = inject(SchemaPresentationPanelOutletComponent);
        const context = panelEntryContexts.get(component);
        if (context === undefined)
          throw new Error('Presentation panel context is unavailable.');
        return context;
      },
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template #container />`,
})
export class SchemaPresentationPanelOutletComponent
  implements AfterViewInit, OnDestroy
{
  readonly openPanel = input<(id: string) => void>();
  readonly panel =
    input.required<
      PresentationPanelDefinition<FormNodeDefinition | FormNodeTemplate>
    >();
  readonly #parent = inject(PRESENTATION_PANEL_CLAIM_CONTEXT);
  readonly #injector = inject(Injector);
  private readonly container = viewChild.required('container', {
    read: ViewContainerRef,
  });
  #claims:
    | ExactPresentationClaims<
        PresentationEntryDefinition<FormNodeDefinition | FormNodeTemplate>
      >
    | undefined;
  #claimedPanel:
    | PresentationPanelDefinition<FormNodeDefinition | FormNodeTemplate>
    | undefined;
  #failed = false;
  #destroying = false;

  constructor() {
    panels.set(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, this);
    panelEntryContexts.set(this, {
      owner: () => this.#parent.owner(),
      definition: () => this.#parent.definition(),
      snapshot: () => this.#parent.snapshot(),
      render: (entry, container) => this.#parent.render(entry, container),
      claim: (entry) => {
        this.#ensureClaims();
        try {
          this.#claims?.claim(entry);
        } catch (error) {
          this.#failPanel();
          throw error;
        }
      },
      release: (entry) => {
        if (
          !this.#destroying &&
          !this.#failed &&
          this.#claims?.release(entry) === true
        ) {
          // Angular destroys panel entries before the panel's ngOnDestroy.
          queueMicrotask(() => {
            if (!this.#destroying) this.#failPanel();
          });
        }
      },
      audit: () => this.#claims?.audit(),
    });
    effect(() => {
      const value = this.panel();
      if (this.#claimedPanel !== value) {
        this.#parent.claim(value);
        this.#claimedPanel = value;
      }
      this.#ensureClaims();
    });
  }

  ngAfterViewInit(): void {
    this.#ensureClaims();
    const panel = this.panel();
    try {
      for (const child of panel.children) {
        const ref = this.container().createComponent(
          SchemaPresentationEntryOutletComponent,
          { injector: this.#injector },
        );
        ref.setInput('entry', child);
        ref.changeDetectorRef.detectChanges();
      }
      this.#claims?.audit();
    } catch {
      this.#failPanel();
    }
  }

  ngOnDestroy(): void {
    this.#destroying = true;
    panelEntryContexts.delete(this);
    if (this.#claimedPanel !== undefined)
      this.#parent.release(this.#claimedPanel);
  }

  #ensureClaims(): void {
    if (this.#failed) return;
    const panel = this.panel();
    if (this.#claimedPanel !== panel) {
      this.#parent.claim(panel);
      this.#claimedPanel = panel;
    }
    if (this.#claims === undefined)
      this.#claims = new ExactPresentationClaims(panel.children);
  }

  #failPanel(): void {
    if (this.#failed) return;
    this.#failed = true;
    this.container().clear();
    this.#parent.fail(this.panel());
  }
}
