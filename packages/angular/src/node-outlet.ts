// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import { SCHEMA_CONTROLS, type SchemaObjectModel } from './controls/config.js';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EnvironmentInjector,
  Injectable,
  Injector,
  InjectionToken,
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
import type {
  ChildNodeAddress,
  CollectionNodeAddress,
  DiscriminatedObjectRuntimeSnapshot,
  FieldDefinition,
  FieldTemplate,
  FieldRuntimeSnapshot,
  FormNodeDefinition,
  FormNodeTemplate,
  NodeRuntimeSnapshot,
  ObjectFieldDefinition,
  ObjectNodeDefinition,
  ObjectNodeTemplate,
  ObjectRuntimeSnapshot,
  PresentationEntryDefinition,
} from '@rabassoft/schema-engine';
import { SchemaFieldOutletDirective } from './field-outlet.directive.js';
import { FormBinding, readRuntimeContext } from './form-binding.js';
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
import { presentationNodeSnapshot } from './presentation-context.js';
import type {
  AngularPresentationNode,
  PresentationOwnerDefinition,
  PresentationOwnerSnapshot,
  PresentationProjectionOwner,
} from './presentation-context.js';
import {
  AngularTextProjector,
  emptyObjectTextSnapshot,
  type AngularObjectTextSnapshot,
} from './text.js';

import type { collectionViews } from './collection-views.js';
export const COLLECTION_VIEWS = new InjectionToken<
  ReturnType<typeof collectionViews>
>('schema.collection.views');
/** @internal */
@Component({
  selector: 'schema-node-outlet',
  host: {
    '[hidden]': 'snapshot().visible===false',
    '[attr.inert]': "snapshot().enabled===false?'':null",
  },
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-template #container />`,
})
export class SchemaNodeOutletComponent {
  readonly definition = input.required<FormNodeDefinition | FormNodeTemplate>();
  readonly snapshot = input.required<NodeRuntimeSnapshot>();
  readonly address = input<CollectionNodeAddress | ChildNodeAddress>();

  private readonly form = inject(FormBinding);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly objectHostFactory = inject(ObjectHostFactory);
  private readonly views = inject(COLLECTION_VIEWS, { optional: true });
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
        this.form.selectedItemMode() && address && !('kind' in address)
          ? definition.key
          : snapshot.key,
      ] as const;
      if (sameIdentity(this.lastIdentity, identity)) return;
      this.lastIdentity = identity;
      this.destroyComponent(container);

      try {
        if (definition.kind === 'array' && !this.views) {
          this.form.reportDiagnostics([
            adapterDiagnostic(
              'COLLECTION_VIEW_UNAVAILABLE',
              'error',
              { node: definition.name },
              'Use the full form entry for editable collections.',
              snapshot.path,
            ),
          ]);
          return;
        }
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
          this.componentRef = this.views!.factory.create(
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
          this.componentRef = container.createComponent(this.views!.child, {
            environmentInjector: this.environmentInjector,
            bindings: [
              inputBinding('definition', () => this.definition()),
              inputBinding('snapshot', () => this.snapshot()),
            ],
          });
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

  private readonly form = inject(FormBinding);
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
    return presentationNodeSnapshot(this.definition(), this.snapshot(), node);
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
  host: { '[hidden]': 'empty()' },
  standalone: true,
  imports: [
    NgComponentOutlet,
    NgTemplateOutlet,
    SchemaPresentationOutletComponent,
    forwardRef(() => SchemaNodeOutletComponent),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content>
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
    </ng-template>
    @if (custom) {
      <ng-container
        *ngComponentOutlet="
          custom;
          inputs: { model: model(), content: content }
        "
      />
    } @else {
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
        <ng-container *ngTemplateOutlet="content" />
      </fieldset>
    }
  `,
})
class ObjectHostComponent {
  protected readonly custom = inject(SCHEMA_CONTROLS, { optional: true })
    ?.object;
  protected readonly model = computed<SchemaObjectModel>(() => ({
    definition: this.definition(),
    snapshot: this.snapshot(),
    texts: this.texts(),
    disabled: this.disabled(),
  }));
  protected readonly empty = computed(() => {
    const node = this.snapshot();
    return (
      !node.showIssues &&
      node.children.length > 0 &&
      node.children.every((c) => c.visible === false)
    );
  });
  readonly definition = input.required<
    ObjectNodeDefinition | ObjectNodeTemplate
  >();
  readonly snapshot = input.required<
    ObjectRuntimeSnapshot | DiscriminatedObjectRuntimeSnapshot
  >();
  readonly address = input<CollectionNodeAddress | ChildNodeAddress>();

  private readonly form = inject(FormBinding);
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
      this.snapshot().enabled === false ||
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
        this.projector.revision(),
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

export function sameIdentity(
  left: readonly unknown[] | undefined,
  right: readonly unknown[],
): boolean {
  return (
    left !== undefined &&
    left.length === right.length &&
    left.every((value, index) => value === right[index])
  );
}
