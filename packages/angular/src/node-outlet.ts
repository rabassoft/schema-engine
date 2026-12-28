// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EnvironmentInjector,
  Injectable,
  Injector,
  ViewContainerRef,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  inputBinding,
  signal,
  viewChild,
  type ComponentRef,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type {
  ArrayNodeDefinition,
  ArrayNodeTemplate,
  ArrayRuntimeSnapshot,
  ChildArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
  ChildNodeAddress,
  CollectionNodeAddress,
  DiscriminatedObjectRuntimeSnapshot,
  FieldDefinition,
  FieldTemplate,
  FieldRuntimeSnapshot,
  FormNodeDefinition,
  FormNodeTemplate,
  ItemRuntimeSnapshot,
  NodeRuntimeSnapshot,
  ObjectFieldDefinition,
  ObjectNodeDefinition,
  ObjectNodeTemplate,
  ObjectRuntimeSnapshot,
  PresentationEntryDefinition,
} from '@rabassoft/schema-engine';
import { SchemaFieldOutletDirective } from './field-outlet.directive.js';
import { SchemaFormDirective, readRuntimeContext } from './form.directive.js';
import {
  FIELD_INSTANCE_CONTEXT,
  itemNodeIdBase,
  childItemNodeIdBase,
  nodeIdBase,
} from './native/common.js';
import { adapterDiagnostic } from './renderer.js';
import {
  PresentationContainerHostFactory,
  presentationHostDiagnostic,
} from './presentation-host.js';
import type {
  AngularPresentationNode,
  PresentationOwnerDefinition,
  PresentationOwnerSnapshot,
  PresentationProjectionOwner,
} from './presentation-context.js';
import {
  AngularTextProjector,
  emptyCollectionTextSnapshot,
  emptyItemTextSnapshot,
  emptyObjectTextSnapshot,
  type AngularCollectionTextSnapshot,
  type AngularItemTextSnapshot,
  type AngularObjectTextSnapshot,
} from './text.js';

/** @internal */
@Component({
  selector: 'schema-node-outlet',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template #container />`,
})
export class SchemaNodeOutletComponent {
  readonly definition = input.required<FormNodeDefinition | FormNodeTemplate>();
  readonly snapshot = input.required<NodeRuntimeSnapshot>();
  readonly address = input<CollectionNodeAddress | ChildNodeAddress>();

  private readonly form = inject(SchemaFormDirective);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly objectHostFactory = inject(ObjectHostFactory);
  private readonly collectionHostFactory = inject(CollectionHostFactory);
  private readonly destroyRef = inject(DestroyRef);
  private readonly container = viewChild.required('container', {
    read: ViewContainerRef,
  });
  private componentRef: ComponentRef<unknown> | undefined;
  private lastIdentity: readonly unknown[] | undefined;

  constructor() {
    effect(() => {
      const definition = this.definition();
      const snapshot = this.snapshot();
      const runtimeContext = readRuntimeContext(this.form);
      const container = this.container();
      if (runtimeContext === undefined) return;
      const address = this.address();
      const identity = [
        definition,
        runtimeContext.formId,
        snapshot.nodeKind,
        snapshot.key,
      ] as const;
      if (sameIdentity(this.lastIdentity, identity)) return;
      this.lastIdentity = identity;
      this.destroyComponent(container);

      try {
        if (
          (definition.kind === 'object' ||
            definition.kind === 'discriminated-object') &&
          ((definition.kind === 'object' && snapshot.nodeKind === 'object') ||
            (definition.kind === 'discriminated-object' &&
              snapshot.nodeKind === 'discriminated-object'))
        ) {
          this.componentRef = this.objectHostFactory.create(
            container,
            this.environmentInjector,
            () => {
              const candidate = this.definition();
              return candidate.kind === 'object' ||
                candidate.kind === 'discriminated-object'
                ? candidate
                : definition;
            },
            () => {
              const candidate = this.snapshot();
              return candidate.nodeKind === 'object' ||
                candidate.nodeKind === 'discriminated-object'
                ? candidate
                : snapshot;
            },
            () => this.address() ?? address,
          );
          return;
        }
        if (
          definition.kind === 'array' &&
          'path' in definition &&
          snapshot.nodeKind === 'array'
        ) {
          this.componentRef = this.collectionHostFactory.create(
            container,
            this.environmentInjector,
            () => {
              const candidate = this.definition();
              return candidate.kind === 'array' && 'path' in candidate
                ? candidate
                : definition;
            },
            () => {
              const candidate = this.snapshot();
              return candidate.nodeKind === 'array' ? candidate : snapshot;
            },
          );
          return;
        }
        if (
          definition.kind === 'array' &&
          snapshot.nodeKind === 'child-array'
        ) {
          this.componentRef = container.createComponent(
            ChildCollectionHostComponent,
            {
              environmentInjector: this.environmentInjector,
              bindings: [
                inputBinding('definition', () => this.definition()),
                inputBinding('snapshot', () => this.snapshot()),
              ],
            },
          );
          return;
        }
        if (
          definition.kind !== 'object' &&
          definition.kind !== 'array' &&
          definition.kind !== 'discriminated-object' &&
          snapshot.nodeKind === 'field'
        ) {
          this.componentRef = container.createComponent(
            LeafOutletHostComponent,
            {
              environmentInjector: this.environmentInjector,
              bindings: [
                inputBinding('definition', () => {
                  const candidate = this.definition();
                  return candidate.kind !== 'object' &&
                    candidate.kind !== 'discriminated-object'
                    ? candidate
                    : definition;
                }),
                inputBinding('snapshot', () => {
                  const candidate = this.snapshot();
                  return candidate.nodeKind === 'field' ? candidate : snapshot;
                }),
                inputBinding('address', () => this.address() ?? address),
              ],
            },
          );
        }
      } catch {
        this.destroyComponent(container);
        if (definition.kind === 'array') {
          this.form.reportDiagnostics([
            adapterDiagnostic(
              'COLLECTION_HOST_INSTANTIATION_FAILED',
              'error',
              { node: definition.name },
              'Collection host could not be instantiated.',
              'path' in definition ? definition.path : snapshot.path,
            ),
          ]);
        } else if (
          definition.kind === 'object' ||
          definition.kind === 'discriminated-object'
        ) {
          this.form.reportDiagnostics([
            adapterDiagnostic(
              'OBJECT_HOST_INSTANTIATION_FAILED',
              'error',
              { node: definition.name },
              'Object host could not be instantiated.',
              'path' in definition ? definition.path : snapshot.path,
            ),
          ]);
        }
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

/** @internal */
@Component({
  selector: 'schema-presentation-outlet',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template #container />`,
})
export class SchemaPresentationOutletComponent {
  readonly entry =
    input.required<PresentationEntryDefinition<AngularPresentationNode>>();
  readonly owner = input.required<PresentationProjectionOwner>();
  readonly definition = input.required<PresentationOwnerDefinition>();
  readonly snapshot = input.required<PresentationOwnerSnapshot>();
  readonly locale = input.required<string>();

  private readonly form = inject(SchemaFormDirective);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);
  private readonly presentationHostFactory = inject(
    PresentationContainerHostFactory,
  );
  private readonly destroyRef = inject(DestroyRef);
  private readonly container = viewChild.required('container', {
    read: ViewContainerRef,
  });
  private componentRef: ComponentRef<unknown> | undefined;
  private lastEntry:
    PresentationEntryDefinition<AngularPresentationNode> | undefined;

  constructor() {
    effect(() => {
      const entry = this.entry();
      const container = this.container();
      if (entry === this.lastEntry) return;
      this.lastEntry = entry;
      this.destroyComponent(container);
      try {
        if (entry.kind === 'form-node') {
          this.componentRef = container.createComponent(
            SchemaNodeOutletComponent,
            {
              environmentInjector: this.environmentInjector,
              injector: this.injector,
              bindings: [
                inputBinding('definition', () => entry.node),
                inputBinding('snapshot', () => this.nodeSnapshot(entry.node)),
                inputBinding('address', () => this.nodeAddress(entry.node)),
              ],
            },
          );
          return;
        }
        this.componentRef = this.presentationHostFactory.create(
          container,
          this.environmentInjector,
          this.injector,
          () => entry,
          () => this.owner(),
          () => this.definition(),
          () => this.snapshot(),
          () => this.locale(),
          (child, childContainer) => this.renderEntry(child, childContainer),
        );
      } catch {
        this.destroyComponent(container);
        if (entry.kind !== 'form-node')
          this.form.reportDiagnostics([
            presentationHostDiagnostic(entry, this.owner()),
          ]);
      }
    });
    this.destroyRef.onDestroy(() => this.destroyComponent(this.container()));
  }

  private renderEntry(
    entry: PresentationEntryDefinition<AngularPresentationNode>,
    container: ViewContainerRef,
  ): ComponentRef<unknown> {
    if (entry.kind === 'form-node') {
      const node = entry.node;
      return container.createComponent(SchemaNodeOutletComponent, {
        environmentInjector: this.environmentInjector,
        injector: this.injector,
        bindings: [
          inputBinding('definition', () => node),
          inputBinding('snapshot', () => this.nodeSnapshot(node)),
          inputBinding('address', () => this.nodeAddress(node)),
        ],
      });
    }
    return this.presentationHostFactory.create(
      container,
      this.environmentInjector,
      this.injector,
      () => entry,
      () => this.owner(),
      () => this.definition(),
      () => this.snapshot(),
      () => this.locale(),
      (child, childContainer) => this.renderEntry(child, childContainer),
    );
  }

  private nodeSnapshot(node: AngularPresentationNode): NodeRuntimeSnapshot {
    const definition = this.definition();
    const definitions =
      'nodes' in definition ? definition.nodes : definition.children;
    const snapshots = this.snapshot();
    const children =
      'nodes' in snapshots ? snapshots.nodes : snapshots.children;
    const index = definitions.indexOf(node as never);
    const snapshot = children[index];
    if (snapshot === undefined)
      throw new Error('Presentation node snapshot is unavailable.');
    return snapshot;
  }

  private nodeAddress(
    node: AngularPresentationNode,
  ): CollectionNodeAddress | ChildNodeAddress | undefined {
    const owner = this.owner();
    if (
      owner.kind === 'root' ||
      owner.kind === 'object' ||
      !('relativePath' in node)
    )
      return undefined;
    if (owner.kind === 'child-item' || owner.kind === 'child-template-object')
      return Object.freeze({
        kind: 'child-node',
        item: owner.address,
        relativePath: node.relativePath,
      });
    return Object.freeze({
      collectionPath: owner.ownerPath,
      itemId: owner.itemId,
      relativePath: node.relativePath,
    });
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

/** @internal */
@Injectable({ providedIn: 'root' })
export class ObjectHostFactory {
  create(
    container: ViewContainerRef,
    environmentInjector: EnvironmentInjector,
    definition: () => ObjectNodeDefinition | ObjectNodeTemplate,
    snapshot: () => ObjectRuntimeSnapshot | DiscriminatedObjectRuntimeSnapshot,
    address: () => CollectionNodeAddress | ChildNodeAddress | undefined,
  ): ComponentRef<unknown> {
    return container.createComponent(ObjectHostComponent, {
      environmentInjector,
      bindings: [
        inputBinding('definition', definition),
        inputBinding('snapshot', snapshot),
        inputBinding('address', address),
      ],
    });
  }
}

@Component({
  selector: 'schema-leaf-outlet-host',
  standalone: true,
  imports: [SchemaFieldOutletDirective],
  providers: [
    {
      provide: FIELD_INSTANCE_CONTEXT,
      useExisting: forwardRef(() => LeafOutletHostComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[hidden]': '!snapshot().visible',
    '[attr.inert]': "snapshot().visible ? null : ''",
    '[attr.aria-hidden]': "snapshot().visible ? null : 'true'",
  },
  template: `<ng-container [schemaFieldOutlet]="definition()" />`,
})
class LeafOutletHostComponent {
  readonly definition = input.required<FieldDefinition | FieldTemplate>();
  readonly snapshot = input.required<FieldRuntimeSnapshot>();
  readonly address = input<CollectionNodeAddress | ChildNodeAddress>();
}

@Component({
  selector: 'schema-object-host',
  standalone: true,
  imports: [
    SchemaPresentationOutletComponent,
    forwardRef(() => SchemaNodeOutletComponent),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset [disabled]="disabled()" [attr.aria-describedby]="describedBy()">
      <legend [id]="ids().legend">{{ texts().label }}</legend>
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
      @if (snapshot().showIssues && texts().issueMessages.length > 0) {
        <ul [id]="ids().issues" aria-live="polite">
          @for (message of texts().issueMessages; track $index) {
            <li>{{ message }}</li>
          }
        </ul>
      }
      @if (definition().kind === 'discriminated-object') {
        @for (child of activeChildren(); track child.definition.key) {
          <schema-node-outlet
            [definition]="child.definition"
            [snapshot]="child.snapshot"
          />
        }
      } @else {
        @for (
          entry of ordinaryDefinition().presentation;
          track entry.kind === 'form-node' ? entry.node.key : entry.key
        ) {
          <schema-presentation-outlet
            [entry]="entry"
            [owner]="owner()"
            [definition]="ordinaryDefinition()"
            [snapshot]="ordinarySnapshot()"
            [locale]="locale()"
          />
        }
      }
    </fieldset>
  `,
})
class ObjectHostComponent {
  readonly definition = input.required<
    ObjectNodeDefinition | ObjectNodeTemplate
  >();
  readonly snapshot = input.required<
    ObjectRuntimeSnapshot | DiscriminatedObjectRuntimeSnapshot
  >();
  readonly address = input<CollectionNodeAddress | ChildNodeAddress>();

  private readonly form = inject(SchemaFormDirective);
  private readonly projector = inject(AngularTextProjector);
  private readonly textsState = signal<AngularObjectTextSnapshot>(
    emptyObjectTextSnapshot(),
  );
  private lastTextIdentity: readonly unknown[] | undefined;

  protected readonly texts = this.textsState.asReadonly();
  protected readonly ordinaryDefinition = computed(() => {
    const definition = this.definition();
    if (definition.kind === 'discriminated-object') {
      throw new Error('Discriminated object has no presentation forest.');
    }
    return definition;
  });
  protected readonly ordinarySnapshot = computed(() => {
    const snapshot = this.snapshot();
    if (snapshot.nodeKind === 'discriminated-object') {
      throw new Error('Discriminated object has no presentation forest.');
    }
    return snapshot;
  });
  protected readonly activeChildren = computed(() => {
    const definition = this.definition();
    const snapshot = this.snapshot();
    if (
      definition.kind !== 'discriminated-object' ||
      snapshot.nodeKind !== 'discriminated-object'
    ) {
      return Object.freeze([]);
    }
    const snapshots = new Map(
      snapshot.children.map((child) => [child.key, child] as const),
    );
    return Object.freeze(
      definition.children.flatMap((child) => {
        const childSnapshot = snapshots.get(child.key);
        return childSnapshot === undefined
          ? []
          : [Object.freeze({ definition: child, snapshot: childSnapshot })];
      }),
    );
  });
  protected readonly locale = computed(
    () => this.form.snapshot()?.locale ?? '',
  );
  protected readonly owner = computed<PresentationProjectionOwner>(() => {
    const definition = this.definition();
    if ('path' in definition) {
      const path = definition.path as readonly string[];
      return Object.freeze({
        kind: 'object',
        ownerPath: path,
        staticOwner: Object.freeze(['object', path] as const),
        ownerInstance: Object.freeze(['object', path] as const),
      });
    }
    const address = this.address();
    if (address === undefined)
      throw new Error('Template object owner address is unavailable.');
    if ('kind' in address && address.kind === 'child-node') {
      const collection = address.item.collection;
      return Object.freeze({
        kind: 'child-template-object',
        ownerPath: collection.parentCollectionPath,
        templatePath: definition.relativePath,
        itemId: address.item.itemId,
        address: address.item,
        staticOwner: Object.freeze([
          'child-template-object',
          collection.parentCollectionPath,
          collection.relativePath,
          definition.relativePath,
        ]),
        ownerInstance: Object.freeze([
          'child-item-object',
          collection.parentCollectionPath,
          collection.parentItemId,
          collection.relativePath,
          address.item.itemId,
          definition.relativePath,
        ]),
      });
    }
    const parentAddress = address as CollectionNodeAddress;
    const itemAddress = Object.freeze({
      collectionPath: parentAddress.collectionPath,
      itemId: parentAddress.itemId,
    });
    return Object.freeze({
      kind: 'template-object',
      ownerPath: parentAddress.collectionPath,
      templatePath: definition.relativePath,
      itemId: parentAddress.itemId,
      address: itemAddress,
      staticOwner: Object.freeze([
        'item-template-object',
        parentAddress.collectionPath,
        definition.relativePath,
      ] as const),
      ownerInstance: Object.freeze([
        'item-object',
        parentAddress.collectionPath,
        parentAddress.itemId,
        definition.relativePath,
      ] as const),
    });
  });
  protected readonly ids = computed(() => {
    const context = readRuntimeContext(this.form);
    const definition = this.definition();
    const address = this.address();
    const base =
      address === undefined
        ? nodeIdBase(
            context?.formId ?? '',
            (definition as ObjectFieldDefinition).path,
          )
        : 'kind' in address && address.kind === 'child-node'
          ? childItemNodeIdBase(context?.formId ?? '', address)
          : itemNodeIdBase(
              context?.formId ?? '',
              (address as CollectionNodeAddress).collectionPath,
              (address as CollectionNodeAddress).itemId,
              address.relativePath,
            );
    return Object.freeze({
      legend: `${base}--legend`,
      description: `${base}--description`,
      hint: `${base}--hint`,
      tooltip: `${base}--tooltip`,
      issues: `${base}--issues`,
    });
  });
  protected readonly disabled = computed(() => {
    const presence = this.snapshot().presence;
    return (
      presence.kind === 'incompatible' ||
      (presence.kind === 'blocked' &&
        presence.reason === 'incompatible-ancestor')
    );
  });
  protected readonly describedBy = computed(() => {
    const texts = this.texts();
    const ids = this.ids();
    const values = [
      ...(texts.description === undefined ? [] : [ids.description]),
      ...(texts.hint === undefined ? [] : [ids.hint]),
      ...(this.snapshot().showIssues && texts.issueMessages.length > 0
        ? [ids.issues]
        : []),
    ];
    return values.length === 0 ? null : values.join(' ');
  });

  constructor() {
    effect(() => {
      const definition = this.definition();
      const snapshot = this.snapshot();
      const context = readRuntimeContext(this.form);
      const locale = this.form.snapshot()?.locale;
      if (context === undefined || locale === undefined) return;
      if (!('path' in definition)) {
        this.textsState.set(
          Object.freeze({
            label: definition.label,
            ...(definition.description === undefined
              ? {}
              : { description: definition.description }),
            ...(definition.hint === undefined ? {} : { hint: definition.hint }),
            ...(definition.tooltip === undefined
              ? {}
              : { tooltip: definition.tooltip }),
            issueMessages: Object.freeze(
              snapshot.issues.map(
                (issue) => issue.fallbackMessage ?? issue.code,
              ),
            ),
          }),
        );
        return;
      }
      const identity = [
        definition,
        context.formId,
        locale,
        snapshot.issues,
      ] as const;
      if (sameIdentity(this.lastTextIdentity, identity)) return;
      this.lastTextIdentity = identity;
      const projection = this.projector.projectObject(
        definition,
        snapshot,
        context.formId,
        locale,
      );
      this.textsState.set(projection.texts);
      this.form.reportDiagnostics(projection.diagnostics);
    });
  }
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
  imports: [forwardRef(() => ItemOutletComponent)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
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
      @for (item of items(); track item.snapshot.key) {
        <schema-item-outlet
          [collection]="definition()"
          [snapshot]="item.snapshot"
          [previousItemId]="item.previousItemId"
          [nextItemId]="item.nextItemId"
        />
      }
    </fieldset>
  `,
})
class CollectionHostComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly definition = input.required<ArrayNodeDefinition>();
  readonly snapshot = input.required<ArrayRuntimeSnapshot>();

  private readonly form = inject(SchemaFormDirective);
  private readonly projector = inject(AngularTextProjector);
  private readonly document = inject(DOCUMENT);
  private readonly nodeTextsState = signal<AngularCollectionTextSnapshot>(
    emptyCollectionTextSnapshot(),
  );
  private readonly identityTextState = signal<string | undefined>(undefined);
  private readonly issueTextsState = signal<readonly string[]>(
    Object.freeze([]),
  );
  private lastNodeTextIdentity: readonly unknown[] | undefined;
  private lastIdentityTextIdentity: readonly unknown[] | undefined;
  private lastIssueTextIdentity: readonly unknown[] | undefined;
  private lastItems: readonly ItemRuntimeSnapshot[] | undefined;

  protected readonly texts = computed<AngularCollectionTextSnapshot>(() => {
    const node = this.nodeTextsState();
    const identityError = this.identityTextState();
    return Object.freeze({
      label: node.label,
      ...(node.description === undefined
        ? {}
        : { description: node.description }),
      ...(node.hint === undefined ? {} : { hint: node.hint }),
      ...(node.tooltip === undefined ? {} : { tooltip: node.tooltip }),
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
      const locale = this.form.snapshot()?.locale;
      if (context === undefined || locale === undefined) return;
      const identity = [definition, context.formId, locale] as const;
      if (sameIdentity(this.lastNodeTextIdentity, identity)) return;
      this.lastNodeTextIdentity = identity;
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
      const locale = this.form.snapshot()?.locale;
      if (context === undefined || locale === undefined) return;
      const identityState = snapshot.identityState;
      const identity = [
        definition,
        context.formId,
        locale,
        identityState.kind,
        identityState.kind === 'invalid' ? identityState.reason : undefined,
        identityState.kind === 'invalid' ? identityState.index : undefined,
      ] as const;
      if (sameIdentity(this.lastIdentityTextIdentity, identity)) return;
      this.lastIdentityTextIdentity = identity;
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
      const locale = this.form.snapshot()?.locale;
      if (context === undefined || locale === undefined) return;
      const identity = [
        definition,
        context.formId,
        locale,
        snapshot.issues,
      ] as const;
      if (sameIdentity(this.lastIssueTextIdentity, identity)) return;
      this.lastIssueTextIdentity = identity;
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

  private readonly form = inject(SchemaFormDirective);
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
  imports: [SchemaPresentationOutletComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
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
    </fieldset>
  `,
})
class ItemHostComponent {
  readonly collection = input.required<ArrayNodeDefinition>();
  readonly snapshot = input.required<ItemRuntimeSnapshot>();
  readonly previousItemId = input<string>();
  readonly nextItemId = input<string>();

  private readonly form = inject(SchemaFormDirective);
  private readonly projector = inject(AngularTextProjector);
  private readonly actionTextsState = signal<AngularItemTextSnapshot>(
    emptyItemTextSnapshot(),
  );
  private readonly issueTextsState = signal<readonly string[]>(
    Object.freeze([]),
  );
  private lastActionTextIdentity: readonly unknown[] | undefined;
  private lastIssueTextIdentity: readonly unknown[] | undefined;

  protected readonly texts = computed<AngularItemTextSnapshot>(() => {
    const actions = this.actionTextsState();
    return Object.freeze({
      label: actions.label,
      remove: actions.remove,
      moveEarlier: actions.moveEarlier,
      moveLater: actions.moveLater,
      issueMessages: this.issueTextsState(),
    });
  });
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
      const locale = this.form.snapshot()?.locale;
      if (context === undefined || locale === undefined) return;
      const identity = [
        collection,
        context.formId,
        locale,
        snapshot.address.itemId,
        snapshot.index,
      ] as const;
      if (sameIdentity(this.lastActionTextIdentity, identity)) return;
      this.lastActionTextIdentity = identity;
      const projection = this.projector.projectItemActions(
        collection,
        snapshot,
        context.formId,
        locale,
      );
      this.actionTextsState.set({
        ...projection.texts,
        issueMessages: Object.freeze([]),
      });
      this.form.reportDiagnostics(projection.diagnostics);
    });
    effect(() => {
      const collection = this.collection();
      const snapshot = this.snapshot();
      const context = readRuntimeContext(this.form);
      const locale = this.form.snapshot()?.locale;
      if (context === undefined || locale === undefined) return;
      const identity = [
        collection,
        context.formId,
        locale,
        snapshot.address.itemId,
        snapshot.index,
        snapshot.issues,
      ] as const;
      if (sameIdentity(this.lastIssueTextIdentity, identity)) return;
      this.lastIssueTextIdentity = identity;
      const projection = this.projector.projectItemIssues(
        collection,
        snapshot,
        context.formId,
        locale,
      );
      this.issueTextsState.set(projection.messages);
      this.form.reportDiagnostics(projection.diagnostics);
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

function sameIdentity(
  left: readonly unknown[] | undefined,
  right: readonly unknown[],
): boolean {
  return (
    left !== undefined &&
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
}

@Component({
  selector: 'schema-child-collection-host',
  standalone: true,
  imports: [forwardRef(() => ChildItemOutletComponent)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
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
      @for (item of items(); track item.snapshot.key) {
        <schema-child-item-outlet
          [collection]="definition()"
          [instance]="snapshot()"
          [snapshot]="item.snapshot"
          [previousItemId]="item.previousItemId"
          [nextItemId]="item.nextItemId"
        />
      }
    </fieldset>
  `,
})
class ChildCollectionHostComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly definition = input.required<ArrayNodeTemplate>();
  readonly snapshot = input.required<ChildArrayRuntimeSnapshot>();
  private readonly form = inject(SchemaFormDirective);
  private readonly projector = inject(AngularTextProjector);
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
      const identity = [definition, snapshot, context.formId, locale];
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
class ChildItemOutletComponent {
  readonly collection = input.required<ArrayNodeTemplate>();
  readonly instance = input.required<ChildArrayRuntimeSnapshot>();
  readonly snapshot = input.required<ChildItemRuntimeSnapshot>();
  readonly previousItemId = input<string>();
  readonly nextItemId = input<string>();
  private readonly form = inject(SchemaFormDirective);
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
      const instance = this.instance();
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
            instance.path,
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
  imports: [SchemaPresentationOutletComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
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
    </fieldset>
  `,
})
class ChildItemHostComponent {
  readonly collection = input.required<ArrayNodeTemplate>();
  readonly instance = input.required<ChildArrayRuntimeSnapshot>();
  readonly snapshot = input.required<ChildItemRuntimeSnapshot>();
  readonly previousItemId = input<string>();
  readonly nextItemId = input<string>();
  private readonly form = inject(SchemaFormDirective);
  private readonly projector = inject(AngularTextProjector);
  private readonly textState = signal<AngularItemTextSnapshot>(
    emptyItemTextSnapshot(),
  );
  private lastIdentity: readonly unknown[] | undefined;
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
      const instance = this.instance();
      const item = this.snapshot();
      const context = readRuntimeContext(this.form);
      const locale = this.form.snapshot()?.locale;
      if (!context || locale === undefined) return;
      const identity = [collection, instance, item, context.formId, locale];
      if (sameIdentity(this.lastIdentity, identity)) return;
      this.lastIdentity = identity;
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
