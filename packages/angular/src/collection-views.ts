// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { FullFormTextProjector } from './full-form-text.js';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EnvironmentInjector,
  Injectable,
  ViewContainerRef,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  inputBinding,
  signal,
  untracked,
  viewChild,
  type ComponentRef,
} from '@angular/core';
import {
  SCHEMA_CONTROLS,
  type SchemaCollectionModel,
  type SchemaItemModel,
} from './controls/config.js';
import { DOCUMENT, NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import type {
  FormNodeDefinition,
  FormNodeTemplate,
  NodeRuntimeSnapshot,
  ArrayNodeDefinition,
  ArrayNodeTemplate,
  ArrayRuntimeSnapshot,
  ChildArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
  ChildNodeAddress,
  ItemRuntimeSnapshot,
} from '@rabassoft/schema-engine';
import { FullFormBinding } from './full-form-binding.js';
import { readRuntimeContext } from './form-binding.js';
import {
  itemNodeIdBase,
  childItemNodeIdBase,
  nodeIdBase,
} from './native/common.js';
import { adapterDiagnostic } from './renderer.js';
import type { PresentationProjectionOwner } from './presentation-context.js';
import {
  emptyCollectionTextSnapshot,
  emptyItemTextSnapshot,
  type AngularCollectionTextSnapshot,
  type AngularItemTextSnapshot,
} from './text.js';

import {
  SchemaPresentationOutletComponent,
  sameIdentity,
} from './node-outlet.js';
function sameItemTexts(a: AngularItemTextSnapshot, b: AngularItemTextSnapshot) {
  return (
    a.label === b.label &&
    a.remove === b.remove &&
    a.moveEarlier === b.moveEarlier &&
    a.moveLater === b.moveLater &&
    sameIdentity(a.issueMessages, b.issueMessages)
  );
}

function sameCollectionTexts(
  a: AngularCollectionTextSnapshot,
  b: AngularCollectionTextSnapshot,
) {
  return (
    a.label === b.label &&
    a.description === b.description &&
    a.hint === b.hint &&
    a.tooltip === b.tooltip &&
    a.identityError === b.identityError &&
    sameIdentity(a.issueMessages, b.issueMessages)
  );
}

interface ProjectedItem {
  readonly snapshot: ItemRuntimeSnapshot;
  readonly previousItemId?: string;
  readonly nextItemId?: string;
}

/** @internal */
@Injectable({ providedIn: 'root' })
export class CollectionHostFactory {
  create(
    container: ViewContainerRef,
    environmentInjector: EnvironmentInjector,
    definition: () => ArrayNodeDefinition,
    snapshot: () => ArrayRuntimeSnapshot,
  ): ComponentRef<unknown> {
    return container.createComponent(CollectionHostComponent, {
      environmentInjector,
      bindings: [
        inputBinding('definition', definition),
        inputBinding('snapshot', snapshot),
      ],
    });
  }
}

@Component({
  selector: 'schema-collection-host',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    NgComponentOutlet,
    forwardRef(() => ItemOutletComponent),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content>
      @for (item of items(); track item.snapshot.key) {
        <schema-item-outlet
          [collection]="definition()"
          [snapshot]="item.snapshot"
          [previousItemId]="item.previousItemId"
          [nextItemId]="item.nextItemId"
        />
      }
    </ng-template>
    @if (custom) {
      <ng-container
        *ngComponentOutlet="
          custom;
          inputs: { model: model(), content: content }
        "
      />
    } @else {
      @let hideLabel = definition().showLabel === false;
      <fieldset
        [attr.aria-describedby]="describedBy()"
        [attr.aria-label]="hideLabel ? texts().label : null"
        [attr.id]="hideLabel ? ids().legend : null"
        [attr.tabindex]="hideLabel ? -1 : null"
      >
        @if (!hideLabel) {
          <legend [id]="ids().legend" tabindex="-1">{{ texts().label }}</legend>
        }
        @if (texts().description; as description) {
          <p [id]="ids().description">{{ description }}</p>
        }
        @if (texts().hint; as hint) {
          <p [id]="ids().hint">{{ hint }}</p>
        }
        @if (texts().tooltip; as tooltip) {
          <details>
            <summary [attr.aria-label]="tooltip">ⓘ</summary>
            <p [id]="ids().tooltip">{{ tooltip }}</p>
          </details>
        }
        @if (texts().identityError; as identityError) {
          <p [id]="ids().identity" role="alert">{{ identityError }}</p>
        }
        @if (snapshot().showIssues && texts().issueMessages.length > 0) {
          <ul [id]="ids().issues" aria-live="polite">
            @for (message of texts().issueMessages; track $index) {
              <li>{{ message }}</li>
            }
          </ul>
        }
        <ng-container *ngTemplateOutlet="content" />
      </fieldset>
    }
  `,
})
class CollectionHostComponent {
  protected readonly custom = inject(SCHEMA_CONTROLS, { optional: true })
    ?.collection;
  protected readonly model = computed<SchemaCollectionModel>(() => ({
    snapshot: this.snapshot(),
    texts: this.texts(),
    definition: this.definition(),
    insert: (id: string, item: unknown) =>
      this.form.requestInsertItem(this.snapshot().path, id, item, {
        kind: 'end',
      }),
  }));
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly definition = input.required<ArrayNodeDefinition>();
  readonly snapshot = input.required<ArrayRuntimeSnapshot>();

  private readonly form = inject(FullFormBinding);
  private readonly projector = inject(FullFormTextProjector);
  private readonly document = inject(DOCUMENT);
  private readonly nodeTextsState = signal<AngularCollectionTextSnapshot>(
    emptyCollectionTextSnapshot(),
    { equal: sameCollectionTexts },
  );
  private readonly identityTextState = signal<string | undefined>(undefined);
  private readonly issueTextsState = signal<readonly string[]>(
    Object.freeze([]),
    { equal: sameIdentity },
  );
  private readonly locale = computed(() => this.form.snapshot()?.locale);
  private lastItems: readonly ItemRuntimeSnapshot[] | undefined;

  protected readonly texts = computed<AngularCollectionTextSnapshot>(() => {
    const identityError = this.identityTextState();
    return Object.freeze({
      ...this.nodeTextsState(),
      ...(identityError === undefined ? {} : { identityError }),
      issueMessages: this.issueTextsState(),
    });
  });
  protected readonly ids = computed(() => {
    const context = readRuntimeContext(this.form);
    const base = nodeIdBase(context?.formId ?? '', this.definition().path);
    return Object.freeze({
      legend: `${base}--legend`,
      description: `${base}--description`,
      hint: `${base}--hint`,
      tooltip: `${base}--tooltip`,
      identity: `${base}--identity`,
      issues: `${base}--issues`,
    });
  });
  protected readonly describedBy = computed(() => {
    const texts = this.texts();
    const ids = this.ids();
    const values = [
      ...(texts.description === undefined ? [] : [ids.description]),
      ...(texts.hint === undefined ? [] : [ids.hint]),
      ...(texts.identityError === undefined ? [] : [ids.identity]),
      ...(this.snapshot().showIssues && texts.issueMessages.length > 0
        ? [ids.issues]
        : []),
    ];
    return values.length === 0 ? null : values.join(' ');
  });
  protected readonly items = computed<readonly ProjectedItem[]>(() => {
    const items = this.snapshot().items;
    return Object.freeze(
      items.map((snapshot, index) =>
        Object.freeze({
          snapshot,
          ...(index === 0
            ? {}
            : {
                previousItemId: (items[index - 1] as ItemRuntimeSnapshot)
                  .address.itemId,
              }),
          ...(index === items.length - 1
            ? {}
            : {
                nextItemId: (items[index + 1] as ItemRuntimeSnapshot).address
                  .itemId,
              }),
        }),
      ),
    );
  });

  constructor() {
    effect(() => {
      const definition = this.definition();
      const context = readRuntimeContext(this.form);
      const locale = this.locale();
      if (context === undefined || locale === undefined) return;
      this.projector.revision();
      const projection = this.projector.projectCollectionNode(
        definition,
        context.formId,
        locale,
      );
      this.nodeTextsState.set(projection.texts);
      this.form.reportDiagnostics(projection.diagnostics);
    });
    effect(() => {
      const definition = this.definition();
      const snapshot = this.snapshot();
      const context = readRuntimeContext(this.form);
      const locale = this.locale();
      if (context === undefined || locale === undefined) return;
      this.projector.revision();
      const projection = this.projector.projectCollectionIdentity(
        definition,
        snapshot,
        context.formId,
        locale,
      );
      this.identityTextState.set(projection.text);
      this.form.reportDiagnostics(projection.diagnostics);
    });
    effect(() => {
      const definition = this.definition();
      const snapshot = this.snapshot();
      const context = readRuntimeContext(this.form);
      const locale = this.locale();
      if (context === undefined || locale === undefined) return;
      this.projector.revision();
      const projection = this.projector.projectCollectionIssues(
        definition,
        snapshot,
        context.formId,
        locale,
      );
      this.issueTextsState.set(projection.messages);
      this.form.reportDiagnostics(projection.diagnostics);
    });
    effect(() => this.restoreFocus(this.snapshot().items));
  }

  private restoreFocus(items: readonly ItemRuntimeSnapshot[]): void {
    const previous = this.lastItems;
    this.lastItems = items;
    if (previous === undefined) return;
    const active = this.document.activeElement;
    if (
      !(active instanceof HTMLElement) ||
      !this.host.nativeElement.contains(active)
    )
      return;
    const activeKey = owningItemKey(active, previous);
    if (activeKey === undefined) return;
    const previousIndex = previous.findIndex((item) => item.key === activeKey);
    if (previousIndex < 0) return;
    const currentIndex = items.findIndex((item) => item.key === activeKey);
    const activeId = active.id;
    queueMicrotask(() => {
      if (currentIndex >= 0) {
        const candidate = active.isConnected
          ? active
          : activeId.length > 0
            ? this.document.getElementById(activeId)
            : null;
        candidate?.focus();
        if (this.document.activeElement !== candidate || candidate === null) {
          const context = readRuntimeContext(this.form);
          const retained = items[currentIndex];
          if (context && retained)
            this.document
              .getElementById(
                `${itemNodeIdBase(context.formId, this.definition().path, retained.address.itemId, [])}--legend`,
              )
              ?.focus();
        }
        return;
      }
      const target =
        items[previousIndex] ??
        items[Math.min(previousIndex - 1, items.length - 1)];
      const context = readRuntimeContext(this.form);
      const targetId =
        target === undefined || context === undefined
          ? this.ids().legend
          : `${itemNodeIdBase(
              context.formId,
              this.definition().path,
              target.address.itemId,
              [],
            )}--legend`;
      this.document.getElementById(targetId)?.focus();
    });
  }
}

/** @internal */
@Injectable({ providedIn: 'root' })
export class ItemHostFactory {
  create(
    container: ViewContainerRef,
    environmentInjector: EnvironmentInjector,
    collection: () => ArrayNodeDefinition,
    snapshot: () => ItemRuntimeSnapshot,
    previousItemId: () => string | undefined,
    nextItemId: () => string | undefined,
  ): ComponentRef<unknown> {
    return container.createComponent(ItemHostComponent, {
      environmentInjector,
      bindings: [
        inputBinding('collection', collection),
        inputBinding('snapshot', snapshot),
        inputBinding('previousItemId', previousItemId),
        inputBinding('nextItemId', nextItemId),
      ],
    });
  }
}

@Component({
  selector: 'schema-item-outlet',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template #container />`,
})
class ItemOutletComponent {
  readonly collection = input.required<ArrayNodeDefinition>();
  readonly snapshot = input.required<ItemRuntimeSnapshot>();
  readonly previousItemId = input<string>();
  readonly nextItemId = input<string>();

  private readonly form = inject(FullFormBinding);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly factory = inject(ItemHostFactory);
  private readonly container = viewChild.required('container', {
    read: ViewContainerRef,
  });
  private readonly destroyRef = inject(DestroyRef);
  private componentRef: ComponentRef<unknown> | undefined;
  private lastIdentity: readonly unknown[] | undefined;

  constructor() {
    effect(() => {
      const collection = this.collection();
      const snapshot = this.snapshot();
      const context = readRuntimeContext(this.form);
      const container = this.container();
      if (context === undefined) return;
      const identity = [collection, context, snapshot.address.itemId] as const;
      if (sameIdentity(this.lastIdentity, identity)) return;
      this.lastIdentity = identity;
      this.destroyComponent(container);
      try {
        this.componentRef = this.factory.create(
          container,
          this.environmentInjector,
          () => this.collection(),
          () => this.snapshot(),
          () => this.previousItemId(),
          () => this.nextItemId(),
        );
      } catch {
        this.destroyComponent(container);
        this.form.reportDiagnostics([
          adapterDiagnostic(
            'ITEM_HOST_INSTANTIATION_FAILED',
            'error',
            { node: collection.name, itemId: snapshot.address.itemId },
            'Item host could not be instantiated.',
            collection.path,
          ),
        ]);
      }
    });
    this.destroyRef.onDestroy(() => this.destroyComponent(this.container()));
  }

  private destroyComponent(container: ViewContainerRef): void {
    const ref = this.componentRef;
    this.componentRef = undefined;
    if (ref === undefined) {
      container.clear();
      return;
    }
    const index = container.indexOf(ref.hostView);
    if (index >= 0) container.remove(index);
    else if (!ref.hostView.destroyed) ref.destroy();
  }
}

@Component({
  selector: 'schema-item-host',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    NgComponentOutlet,
    SchemaPresentationOutletComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content>
      @for (
        entry of collection().item.presentation;
        track entry.kind === 'form-node' ? entry.node.key : entry.key
      ) {
        <schema-presentation-outlet
          [entry]="entry"
          [owner]="owner()"
          [definition]="collection().item"
          [snapshot]="snapshot()"
          [locale]="locale()"
        />
      }
    </ng-template>
    @if (custom) {
      <ng-container
        *ngComponentOutlet="
          custom;
          inputs: { model: model(), content: content }
        "
      />
    } @else {
      @let hideLabel = collection().showItemLabel === false;
      <fieldset
        [attr.data-schema-item-key]="snapshot().key"
        [attr.aria-label]="hideLabel ? texts().label : null"
        [attr.id]="hideLabel ? ids().legend : null"
        [attr.tabindex]="hideLabel ? -1 : null"
      >
        @if (!hideLabel) {
          <legend [id]="ids().legend" tabindex="-1">{{ texts().label }}</legend>
        }
        @if (
          collection().showMove !== false || collection().showRemove !== false
        ) {
          <div>
            @if (collection().showRemove !== false) {
              <button
                type="button"
                [id]="ids().remove"
                [attr.aria-label]="texts().remove"
                (click)="remove()"
              >
                {{ texts().remove }}
              </button>
            }
            @if (collection().showMove !== false) {
              <button
                type="button"
                [id]="ids().moveEarlier"
                [attr.aria-label]="texts().moveEarlier"
                [disabled]="previousItemId() === undefined"
                (click)="moveEarlier()"
              >
                {{ texts().moveEarlier }}
              </button>
              <button
                type="button"
                [id]="ids().moveLater"
                [attr.aria-label]="texts().moveLater"
                [disabled]="nextItemId() === undefined"
                (click)="moveLater()"
              >
                {{ texts().moveLater }}
              </button>
            }
          </div>
        }
        @if (snapshot().showIssues && texts().issueMessages.length > 0) {
          <ul [id]="ids().issues" aria-live="polite">
            @for (message of texts().issueMessages; track $index) {
              <li>{{ message }}</li>
            }
          </ul>
        }
        <ng-container *ngTemplateOutlet="content" />
      </fieldset>
    }
  `,
})
class ItemHostComponent {
  protected readonly custom = inject(SCHEMA_CONTROLS, { optional: true })?.item;
  protected readonly model = computed<SchemaItemModel>(() => ({
    snapshot: this.snapshot(),
    texts: this.texts(),
    definition: this.collection(),
    previousItemId: this.previousItemId(),
    nextItemId: this.nextItemId(),
    remove: () => this.remove(),
    moveEarlier: () => this.moveEarlier(),
    moveLater: () => this.moveLater(),
  }));
  readonly collection = input.required<ArrayNodeDefinition>();
  readonly snapshot = input.required<ItemRuntimeSnapshot>();
  readonly previousItemId = input<string>();
  readonly nextItemId = input<string>();

  private readonly form = inject(FullFormBinding);
  private readonly projector = inject(FullFormTextProjector);
  private readonly textState = signal<AngularItemTextSnapshot>(
    emptyItemTextSnapshot(),
    { equal: sameItemTexts },
  );
  protected readonly texts = this.textState.asReadonly();
  protected readonly locale = computed(
    () => this.form.snapshot()?.locale ?? '',
  );
  protected readonly owner = computed<PresentationProjectionOwner>(() => {
    const collection = this.collection();
    const snapshot = this.snapshot();
    const path = collection.path as readonly string[];
    const itemId = snapshot.address.itemId;
    return Object.freeze({
      kind: 'item',
      ownerPath: path,
      templatePath: Object.freeze([] as const),
      itemId,
      address: Object.freeze({ collectionPath: path, itemId }),
      staticOwner: Object.freeze(['item-template', path] as const),
      ownerInstance: Object.freeze(['item', path, itemId] as const),
    });
  });
  protected readonly ids = computed(() => {
    const context = readRuntimeContext(this.form);
    const snapshot = this.snapshot();
    const base = itemNodeIdBase(
      context?.formId ?? '',
      this.collection().path,
      snapshot.address.itemId,
      [],
    );
    return Object.freeze({
      legend: `${base}--legend`,
      remove: `${base}--remove`,
      moveEarlier: `${base}--move-earlier`,
      moveLater: `${base}--move-later`,
      issues: `${base}--issues`,
    });
  });

  constructor() {
    effect(() => {
      const collection = this.collection();
      const snapshot = this.snapshot();
      const context = readRuntimeContext(this.form);
      const locale = this.locale();
      if (!context || !locale) return;
      this.projector.revision();
      const actions = this.projector.projectItemActions(
        collection,
        snapshot,
        context.formId,
        locale,
      );
      const issues = this.projector.projectItemIssues(
        collection,
        snapshot,
        context.formId,
        locale,
      );
      this.textState.set(
        Object.freeze({
          ...actions.texts,
          issueMessages: issues.messages,
        }),
      );
      this.form.reportDiagnostics(actions.diagnostics);
      this.form.reportDiagnostics(issues.diagnostics);
    });
  }

  protected remove(): void {
    this.form.requestRemoveItem(this.snapshot().address);
  }

  protected moveEarlier(): void {
    const itemId = this.previousItemId();
    if (itemId === undefined) return;
    this.form.requestMoveItem(this.snapshot().address, {
      kind: 'before',
      itemId,
    });
  }

  protected moveLater(): void {
    const itemId = this.nextItemId();
    if (itemId === undefined) return;
    this.form.requestMoveItem(this.snapshot().address, {
      kind: 'after',
      itemId,
    });
  }
}

@Component({
  selector: 'schema-child-collection-host',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    NgComponentOutlet,
    forwardRef(() => ChildItemOutletComponent),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content>
      @for (item of items(); track item.snapshot.key) {
        <schema-child-item-outlet
          [collection]="definition()"
          [instance]="snapshot()"
          [snapshot]="item.snapshot"
          [previousItemId]="item.previousItemId"
          [nextItemId]="item.nextItemId"
        />
      }
    </ng-template>
    @if (custom) {
      <ng-container
        *ngComponentOutlet="
          custom;
          inputs: { model: model(), content: content }
        "
      />
    } @else {
      <fieldset [attr.aria-describedby]="describedBy()">
        <legend [id]="ids().legend" tabindex="-1">{{ texts().label }}</legend>
        @if (texts().description; as description) {
          <p [id]="ids().description">{{ description }}</p>
        }
        @if (texts().hint; as hint) {
          <p [id]="ids().hint">{{ hint }}</p>
        }
        @if (texts().tooltip; as tooltip) {
          <details>
            <summary [attr.aria-label]="tooltip">ⓘ</summary>
            <p [id]="ids().tooltip">{{ tooltip }}</p>
          </details>
        }
        @if (texts().identityError; as identityError) {
          <p [id]="ids().identity" role="alert">{{ identityError }}</p>
        }
        @if (snapshot().showIssues && texts().issueMessages.length) {
          <ul [id]="ids().issues" aria-live="polite">
            @for (message of texts().issueMessages; track $index) {
              <li>{{ message }}</li>
            }
          </ul>
        }
        <ng-container *ngTemplateOutlet="content" />
      </fieldset>
    }
  `,
})
export class ChildCollectionHostComponent {
  protected readonly custom = inject(SCHEMA_CONTROLS, { optional: true })
    ?.collection;
  protected readonly model = computed<SchemaCollectionModel>(() => ({
    snapshot: this.snapshot(),
    texts: this.texts(),
    definition: this.definition(),
    insert: (id: string, item: unknown) =>
      this.form.requestInsertChildItem(this.snapshot().address, id, item, {
        kind: 'end',
      }),
  }));
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly definition = input.required<ArrayNodeTemplate>();
  readonly snapshot = input.required<ChildArrayRuntimeSnapshot>();
  private readonly form = inject(FullFormBinding);
  private readonly projector = inject(FullFormTextProjector);
  private readonly document = inject(DOCUMENT);
  private readonly textState = signal<AngularCollectionTextSnapshot>(
    emptyCollectionTextSnapshot(),
  );
  private lastIdentity: readonly unknown[] | undefined;
  private previous: readonly ChildItemRuntimeSnapshot[] | undefined;
  protected readonly texts = this.textState.asReadonly();
  protected readonly ids = computed(() => {
    const address = this.snapshot().address;
    const base = `se-${encodeURIComponent(JSON.stringify([readRuntimeContext(this.form)?.formId ?? '', 'child-collection', address.parentCollectionPath, address.parentItemId, address.relativePath]))}`;
    return {
      legend: `${base}--legend`,
      description: `${base}--description`,
      hint: `${base}--hint`,
      tooltip: `${base}--tooltip`,
      identity: `${base}--identity`,
      issues: `${base}--issues`,
    };
  });
  protected readonly describedBy = computed(() => {
    const ids = this.ids();
    const texts = this.texts();
    const values = [
      ...(texts.description === undefined ? [] : [ids.description]),
      ...(texts.hint === undefined ? [] : [ids.hint]),
      ...(texts.identityError === undefined ? [] : [ids.identity]),
      ...(this.snapshot().showIssues && texts.issueMessages.length
        ? [ids.issues]
        : []),
    ];
    return values.length ? values.join(' ') : null;
  });
  protected readonly items = computed(() => {
    const items = this.snapshot().items;
    return items.map((snapshot, i) => ({
      snapshot,
      previousItemId: items[i - 1]?.address.itemId,
      nextItemId: items[i + 1]?.address.itemId,
    }));
  });
  constructor() {
    effect(() => {
      const definition = this.definition();
      const snapshot = this.snapshot();
      const context = readRuntimeContext(this.form);
      const locale = this.form.snapshot()?.locale;
      if (!context || locale === undefined) return;
      const identity = [
        definition,
        snapshot,
        context.formId,
        locale,
        this.projector.revision(),
      ];
      if (sameIdentity(this.lastIdentity, identity)) return;
      this.lastIdentity = identity;
      const result = this.projector.projectChildCollection(
        definition,
        snapshot,
        context.formId,
        locale,
      );
      this.textState.set(result.texts);
      this.form.reportDiagnostics(result.diagnostics);
    });
    effect(() => {
      const items = this.snapshot().items;
      const previous = this.previous;
      this.previous = items;
      if (!previous) return;
      const active = this.document.activeElement;
      if (
        !(active instanceof HTMLElement) ||
        !this.host.nativeElement.contains(active)
      )
        return;
      const key = owningItemKey(active, previous);
      const previousIndex = previous.findIndex((item) => item.key === key);
      if (previousIndex < 0) return;
      const retained = items.some((item) => item.key === key);
      const activeId = active.id;
      queueMicrotask(() => {
        if (retained) {
          const candidate = active.isConnected
            ? active
            : activeId
              ? this.document.getElementById(activeId)
              : null;
          candidate?.focus();
          if (this.document.activeElement !== candidate || candidate === null) {
            const context = readRuntimeContext(this.form);
            const item = items.find((entry) => entry.key === key);
            if (context && item)
              this.document
                .getElementById(
                  `${childItemNodeIdBase(context.formId, { kind: 'child-node', item: item.address, relativePath: [] })}--legend`,
                )
                ?.focus();
          }
          return;
        }
        const target =
          items[previousIndex] ??
          items[Math.min(previousIndex - 1, items.length - 1)];
        const context = readRuntimeContext(this.form);
        const id =
          !target || !context
            ? this.ids().legend
            : `${childItemNodeIdBase(context.formId, { kind: 'child-node', item: target.address, relativePath: [] })}--legend`;
        this.document.getElementById(id)?.focus();
      });
    });
  }
}

@Component({
  selector: 'schema-child-item-outlet',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template #container />`,
})
export class ChildItemOutletComponent {
  readonly collection = input.required<ArrayNodeTemplate>();
  readonly instance = input.required<ChildArrayRuntimeSnapshot>();
  readonly snapshot = input.required<ChildItemRuntimeSnapshot>();
  readonly previousItemId = input<string>();
  readonly nextItemId = input<string>();
  private readonly form = inject(FullFormBinding);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly container = viewChild.required('container', {
    read: ViewContainerRef,
  });
  private ref: ComponentRef<unknown> | undefined;
  private identity: readonly unknown[] | undefined;

  constructor() {
    effect(() => {
      const collection = this.collection();
      const snapshot = this.snapshot();
      const context = readRuntimeContext(this.form);
      const container = this.container();
      if (!context) return;
      const identity = [collection, context, snapshot.key];
      if (sameIdentity(this.identity, identity)) return;
      this.identity = identity;
      this.destroy(container);
      try {
        this.ref = container.createComponent(ChildItemHostComponent, {
          environmentInjector: this.environmentInjector,
          bindings: [
            inputBinding('collection', () => this.collection()),
            inputBinding('instance', () => this.instance()),
            inputBinding('snapshot', () => this.snapshot()),
            inputBinding('previousItemId', () => this.previousItemId()),
            inputBinding('nextItemId', () => this.nextItemId()),
          ],
        });
      } catch {
        this.destroy(container);
        this.form.reportDiagnostics([
          adapterDiagnostic(
            'ITEM_HOST_INSTANTIATION_FAILED',
            'error',
            { node: collection.name, itemId: snapshot.address.itemId },
            'Item host could not be instantiated.',
            this.instance().path,
          ),
        ]);
      }
    });
    this.destroyRef.onDestroy(() => this.destroy(this.container()));
  }
  private destroy(container: ViewContainerRef): void {
    const ref = this.ref;
    this.ref = undefined;
    if (!ref) {
      container.clear();
      return;
    }
    const index = container.indexOf(ref.hostView);
    if (index >= 0) container.remove(index);
    else if (!ref.hostView.destroyed) ref.destroy();
  }
}

@Component({
  selector: 'schema-child-item-host',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    NgComponentOutlet,
    SchemaPresentationOutletComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content>
      @for (
        entry of collection().item.presentation;
        track entry.kind === 'form-node' ? entry.node.key : entry.key
      ) {
        <schema-presentation-outlet
          [entry]="entry"
          [owner]="owner()"
          [definition]="collection().item"
          [snapshot]="snapshot()"
          [locale]="locale()"
        />
      }
    </ng-template>
    @if (custom) {
      <ng-container
        *ngComponentOutlet="
          custom;
          inputs: { model: model(), content: content }
        "
      />
    } @else {
      <fieldset [attr.data-schema-item-key]="snapshot().key">
        <legend [id]="ids().legend" tabindex="-1">{{ texts().label }}</legend>
        <div>
          <button
            type="button"
            [id]="ids().remove"
            [attr.aria-label]="texts().remove"
            (click)="remove()"
          >
            {{ texts().remove }}
          </button>
          <button
            type="button"
            [id]="ids().moveEarlier"
            [attr.aria-label]="texts().moveEarlier"
            [disabled]="previousItemId() === undefined"
            (click)="moveEarlier()"
          >
            {{ texts().moveEarlier }}
          </button>
          <button
            type="button"
            [id]="ids().moveLater"
            [attr.aria-label]="texts().moveLater"
            [disabled]="nextItemId() === undefined"
            (click)="moveLater()"
          >
            {{ texts().moveLater }}
          </button>
        </div>
        @if (snapshot().showIssues && texts().issueMessages.length) {
          <ul [id]="ids().issues" aria-live="polite">
            @for (message of texts().issueMessages; track $index) {
              <li>{{ message }}</li>
            }
          </ul>
        }
        <ng-container *ngTemplateOutlet="content" />
      </fieldset>
    }
  `,
})
class ChildItemHostComponent {
  protected readonly custom = inject(SCHEMA_CONTROLS, { optional: true })?.item;
  protected readonly model = computed<SchemaItemModel>(() => ({
    snapshot: this.snapshot(),
    texts: this.texts(),
    definition: this.collection(),
    previousItemId: this.previousItemId(),
    nextItemId: this.nextItemId(),
    remove: () => this.remove(),
    moveEarlier: () => this.moveEarlier(),
    moveLater: () => this.moveLater(),
  }));
  readonly collection = input.required<ArrayNodeTemplate>();
  readonly instance = input.required<ChildArrayRuntimeSnapshot>();
  readonly snapshot = input.required<ChildItemRuntimeSnapshot>();
  readonly previousItemId = input<string>();
  readonly nextItemId = input<string>();
  private readonly form = inject(FullFormBinding);
  private readonly projector = inject(FullFormTextProjector);
  private readonly textState = signal<AngularItemTextSnapshot>(
    emptyItemTextSnapshot(),
    { equal: sameItemTexts },
  );
  protected readonly texts = this.textState.asReadonly();
  protected readonly locale = computed(
    () => this.form.snapshot()?.locale ?? '',
  );
  protected readonly owner = computed<PresentationProjectionOwner>(() => {
    const item = this.snapshot().address;
    const collection = item.collection;
    return Object.freeze({
      kind: 'child-item',
      ownerPath: collection.parentCollectionPath,
      templatePath: Object.freeze([]),
      itemId: item.itemId,
      address: item,
      staticOwner: Object.freeze([
        'child-template',
        collection.parentCollectionPath,
        collection.relativePath,
      ]),
      ownerInstance: Object.freeze([
        'child-item',
        collection.parentCollectionPath,
        collection.parentItemId,
        collection.relativePath,
        item.itemId,
      ]),
    });
  });
  protected readonly ids = computed(() => {
    const base = childItemNodeIdBase(
      readRuntimeContext(this.form)?.formId ?? '',
      { kind: 'child-node', item: this.snapshot().address, relativePath: [] },
    );
    return {
      legend: `${base}--legend`,
      remove: `${base}--remove`,
      moveEarlier: `${base}--move-earlier`,
      moveLater: `${base}--move-later`,
      issues: `${base}--issues`,
    };
  });
  constructor() {
    effect(() => {
      const collection = this.collection();
      const item = this.snapshot();
      const context = readRuntimeContext(this.form);
      const locale = this.locale();
      if (!context || !locale) return;
      this.projector.revision();
      const instance = this.projector.usesChildInstance
        ? this.instance()
        : untracked(this.instance);
      const result = this.projector.projectChildItem(
        collection,
        instance,
        item,
        context.formId,
        locale,
      );
      this.textState.set(result.texts);
      this.form.reportDiagnostics(result.diagnostics);
    });
  }
  protected remove(): void {
    this.form.requestRemoveChildItem(this.snapshot().address);
  }
  protected moveEarlier(): void {
    const itemId = this.previousItemId();
    if (itemId !== undefined)
      this.form.requestMoveChildItem(this.snapshot().address, {
        kind: 'before',
        itemId,
      });
  }
  protected moveLater(): void {
    const itemId = this.nextItemId();
    if (itemId !== undefined)
      this.form.requestMoveChildItem(this.snapshot().address, {
        kind: 'after',
        itemId,
      });
  }
}

function owningItemKey(
  active: HTMLElement,
  items: readonly { readonly key: string }[],
): string | undefined {
  let owner = active.closest<HTMLElement>('[data-schema-item-key]');
  while (owner !== null) {
    const key = owner.dataset['schemaItemKey'];
    if (key !== undefined && items.some((item) => item.key === key)) return key;
    owner =
      owner.parentElement?.closest<HTMLElement>('[data-schema-item-key]') ??
      null;
  }
  return undefined;
}

// Keep collection creation and its diagnostics in the full-form provider.
// The selected-item entry never installs this provider.
export function collectionViews() {
  const factory = inject(CollectionHostFactory);
  const owner = inject(FullFormBinding);
  const create = (
    container: ViewContainerRef,
    environmentInjector: EnvironmentInjector,
    readDefinition: () => FormNodeDefinition | FormNodeTemplate,
    readSnapshot: () => NodeRuntimeSnapshot,
    definition: ArrayNodeDefinition | ArrayNodeTemplate,
    snapshot: NodeRuntimeSnapshot,
  ): ComponentRef<unknown> | undefined => {
    try {
      if ('path' in definition && snapshot.nodeKind === 'array') {
        return factory.create(
          container,
          environmentInjector,
          () => {
            const candidate = readDefinition();
            return candidate.kind === 'array' && 'path' in candidate
              ? candidate
              : definition;
          },
          () => {
            const candidate = readSnapshot();
            return candidate.nodeKind === 'array' ? candidate : snapshot;
          },
        );
      }
      if (snapshot.nodeKind === 'child-array') {
        return container.createComponent(ChildCollectionHostComponent, {
          environmentInjector,
          bindings: [
            inputBinding('definition', readDefinition),
            inputBinding('snapshot', readSnapshot),
          ],
        });
      }
    } catch {
      container.clear();
      owner.reportDiagnostics([
        adapterDiagnostic(
          'COLLECTION_HOST_INSTANTIATION_FAILED',
          'error',
          { node: definition.name },
          'Collection host could not be instantiated.',
          'path' in definition ? definition.path : snapshot.path,
        ),
      ]);
    }
    return undefined;
  };
  return { create, childId: childItemNodeIdBase, childOwner };
}

function childOwner(
  address: ChildNodeAddress,
  templatePath: readonly string[],
): PresentationProjectionOwner {
  const collection = address.item.collection;
  return Object.freeze({
    kind: 'child-template-object',
    ownerPath: collection.parentCollectionPath,
    templatePath: templatePath,
    itemId: address.item.itemId,
    address: address.item,
    staticOwner: Object.freeze([
      'child-template-object',
      collection.parentCollectionPath,
      collection.relativePath,
      templatePath,
    ]),
    ownerInstance: Object.freeze([
      'child-item-object',
      collection.parentCollectionPath,
      collection.parentItemId,
      collection.relativePath,
      address.item.itemId,
      templatePath,
    ]),
  });
}
