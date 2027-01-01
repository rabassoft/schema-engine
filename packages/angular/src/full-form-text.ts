// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Injectable } from '@angular/core';
import type {
  ArrayNodeDefinition,
  ArrayNodeTemplate,
  ArrayRuntimeSnapshot,
  ChildArrayRuntimeSnapshot,
  ChildItemRuntimeSnapshot,
  ItemRuntimeSnapshot,
  CollectionTextMember,
  ObjectTextMember,
  ObjectNodeDefinition,
  ObjectRuntimeSnapshot,
  DiscriminatedObjectRuntimeSnapshot,
  Diagnostic,
  WizardTextResolutionContext,
} from '@rabassoft/schema-engine';
import { adapterDiagnostic } from './renderer.js';
import {
  AngularTextProjector,
  identityResolver,
  resolveText,
  type SchemaText,
  type ObjectTextProjectionResult,
  type CollectionNodeTextProjectionResult,
  type IssueTextProjectionResult,
  type OptionalTextProjectionResult,
  type ItemActionTextProjectionResult,
  type SectionTextProjectionResult,
  type WizardTextProjectionResult,
  type AngularItemTextSnapshot,
} from './text.js';

// One projector per full form. Mapped fields and full-only views share the
// resolver and revision, while selected editors never load these methods.
@Injectable()
export class FullFormTextProjector extends AngularTextProjector {
  override configure(text: SchemaText | undefined): void {
    if (this.callback === text) return;
    this.wizardTexts = new WeakMap();
    super.configure(text);
  }
  private wizardTexts = new WeakMap<
    object,
    Map<string, WizardTextProjectionResult>
  >();

  override projectObject(
    node: ObjectNodeDefinition,
    snapshot: ObjectRuntimeSnapshot | DiscriminatedObjectRuntimeSnapshot,
    formId: string,
    locale: string,
  ): ObjectTextProjectionResult {
    const diagnostics: Diagnostic[] = [...this.parsed.diagnostics];
    const common = { formId, locale, node } as const;
    const resolve = (
      source: string,
      member: Exclude<ObjectTextMember, 'issue'>,
      rejectBlank = false,
    ): string =>
      resolveText(
        this.parsed.resolver,
        source,
        { ...common, member },
        diagnostics,
        snapshot.path,
        rejectBlank,
      );
    const label = resolve(node.label, 'label', true);
    const description =
      node.description === undefined
        ? undefined
        : resolve(node.description, 'description');
    const hint =
      node.hint === undefined ? undefined : resolve(node.hint, 'hint');
    const tooltip =
      node.tooltip === undefined ? undefined : resolve(node.tooltip, 'tooltip');
    const issueMessages = snapshot.issues.map((issue) =>
      resolveText(
        this.parsed.resolver,
        issue.fallbackMessage ?? issue.code,
        { ...common, member: 'issue', issue },
        diagnostics,
        snapshot.path,
      ),
    );
    return Object.freeze({
      texts: Object.freeze({
        label,
        ...(description === undefined ? {} : { description }),
        ...(hint === undefined ? {} : { hint }),
        ...(tooltip === undefined ? {} : { tooltip }),
        issueMessages: Object.freeze(issueMessages),
      }),
      diagnostics: Object.freeze(diagnostics),
    });
  }

  /** @internal */
  projectGlobalIssue(
    code: string,
    fallbackMessage: string | undefined,
  ): SectionTextProjectionResult {
    this.revision();
    const source = fallbackMessage?.trim() ? fallbackMessage : code;
    try {
      const localized = this.callback?.('issue.' + code, source);
      return {
        text:
          typeof localized === 'string' && localized.trim()
            ? localized
            : source,
        diagnostics: [],
      };
    } catch {
      return {
        text: source,
        diagnostics: [
          adapterDiagnostic(
            'TEXT_RESOLUTION_FAILED',
            'warning',
            { member: 'issue', issueCode: code, reason: 'exception' },
            'Wizard issue resolution failed.',
          ),
        ],
      };
    }
  }

  /** @internal */
  projectWizard(
    source: string,
    context: WizardTextResolutionContext,
  ): WizardTextProjectionResult {
    const identity = JSON.stringify([
      this.revision(),
      context.formId,
      context.locale,
      context.member,
      context.step?.key,
      context.position,
      context.count,
    ]);
    const cached = this.wizardTexts.get(context.wizard)?.get(identity);
    if (cached !== undefined) return cached;
    const diagnostics: Diagnostic[] = [...this.parsed.diagnostics];
    let result: unknown;
    let reason:
      'exception' | 'non-string-result' | 'blank-string-result' | undefined;
    try {
      result = this.parsed.resolver(source, context);
    } catch {
      reason = 'exception';
    }
    if (reason === undefined && typeof result !== 'string')
      reason = 'non-string-result';
    if (
      reason === undefined &&
      typeof result === 'string' &&
      result.trim().length === 0
    )
      reason = 'blank-string-result';
    if (reason !== undefined) {
      diagnostics.push(
        adapterDiagnostic(
          'TEXT_RESOLUTION_FAILED',
          'warning',
          {
            wizardKey: context.wizard.key,
            ...(context.step === undefined
              ? {}
              : { stepKey: context.step.key }),
            member: context.member,
            reason,
          },
          'Wizard text resolution failed.',
        ),
      );
      result = source;
    }
    const projection = Object.freeze({
      text: result as string,
      diagnostics: Object.freeze(diagnostics),
      identity,
    });
    let texts = this.wizardTexts.get(context.wizard);
    if (texts === undefined) {
      texts = new Map();
      this.wizardTexts.set(context.wizard, texts);
    }
    texts.set(identity, projection);
    return projection;
  }

  /** @internal */
  projectCollectionNode(
    collection: ArrayNodeDefinition,
    formId: string,
    locale: string,
  ): CollectionNodeTextProjectionResult {
    const diagnostics: Diagnostic[] = [...this.parsed.diagnostics];
    const nodeCommon = { formId, locale, node: collection } as const;
    const resolveNode = (
      source: string,
      member: Exclude<ObjectTextMember, 'issue'>,
      rejectBlank = false,
    ): string =>
      resolveText(
        this.parsed.resolver,
        source,
        { ...nodeCommon, member },
        diagnostics,
        collection.path,
        rejectBlank,
      );
    const label = resolveNode(collection.label, 'label', true);
    const description =
      collection.description === undefined
        ? undefined
        : resolveNode(collection.description, 'description');
    const hint =
      collection.hint === undefined
        ? undefined
        : resolveNode(collection.hint, 'hint');
    const tooltip =
      collection.tooltip === undefined
        ? undefined
        : resolveNode(collection.tooltip, 'tooltip');
    return Object.freeze({
      texts: Object.freeze({
        label,
        ...(description === undefined ? {} : { description }),
        ...(hint === undefined ? {} : { hint }),
        ...(tooltip === undefined ? {} : { tooltip }),
        issueMessages: Object.freeze([]),
      }),
      diagnostics: Object.freeze(diagnostics),
    });
  }

  /** @internal */
  projectCollectionIdentity(
    collection: ArrayNodeDefinition,
    snapshot: ArrayRuntimeSnapshot,
    formId: string,
    locale: string,
  ): OptionalTextProjectionResult {
    if (snapshot.identityState.kind !== 'invalid')
      return Object.freeze({ diagnostics: Object.freeze([]) });
    const diagnostics: Diagnostic[] = [];
    const text = resolveText(
      this.parsed.resolver,
      'Collection items have invalid identity.',
      { formId, locale, collection, member: 'identity-error' },
      diagnostics,
      collection.path,
      true,
    );
    return Object.freeze({ text, diagnostics: Object.freeze(diagnostics) });
  }

  /** @internal */
  projectCollectionIssues(
    collection: ArrayNodeDefinition,
    snapshot: ArrayRuntimeSnapshot,
    formId: string,
    locale: string,
  ): IssueTextProjectionResult {
    const diagnostics: Diagnostic[] = [];
    const common = { formId, locale, node: collection } as const;
    const messages = snapshot.issues.map((issue) =>
      resolveText(
        this.parsed.resolver,
        issue.fallbackMessage ?? issue.code,
        { ...common, member: 'issue', issue },
        diagnostics,
        collection.path,
      ),
    );
    return Object.freeze({
      messages: Object.freeze(messages),
      diagnostics: Object.freeze(diagnostics),
    });
  }

  /** @internal */
  projectItemActions(
    collection: ArrayNodeDefinition,
    item: ItemRuntimeSnapshot,
    formId: string,
    locale: string,
  ): ItemActionTextProjectionResult {
    const diagnostics: Diagnostic[] = [...this.parsed.diagnostics];
    const common = { formId, locale, collection, item } as const;
    const resolve = (
      source: string,
      member: Exclude<CollectionTextMember, 'identity-error' | 'issue'>,
    ): string =>
      resolveText(
        this.parsed.resolver,
        source,
        { ...common, member },
        diagnostics,
        collection.path,
        true,
      );
    const position = item.index + 1;
    const label = resolve(`Item ${position}`, 'item-label');
    const remove = resolve(`Remove item ${position}`, 'remove-item');
    const moveEarlier = resolve(
      `Move item ${position} earlier`,
      'move-item-earlier',
    );
    const moveLater = resolve(`Move item ${position} later`, 'move-item-later');
    return Object.freeze({
      texts: Object.freeze({
        label,
        remove,
        moveEarlier,
        moveLater,
      }),
      diagnostics: Object.freeze(diagnostics),
    });
  }

  /** @internal */
  projectItemIssues(
    collection: ArrayNodeDefinition,
    item: ItemRuntimeSnapshot,
    formId: string,
    locale: string,
  ): IssueTextProjectionResult {
    const diagnostics: Diagnostic[] = [];
    const common = { formId, locale, collection, item } as const;
    const messages = item.issues.map((issue) =>
      resolveText(
        this.parsed.resolver,
        issue.fallbackMessage ?? issue.code,
        { ...common, member: 'issue', issue },
        diagnostics,
        collection.path,
      ),
    );
    return Object.freeze({
      messages: Object.freeze(messages),
      diagnostics: Object.freeze(diagnostics),
    });
  }

  /** @internal */
  projectChildCollection(
    collection: ArrayNodeTemplate,
    instance: ChildArrayRuntimeSnapshot,
    formId: string,
    locale: string,
  ): CollectionNodeTextProjectionResult {
    const diagnostics: Diagnostic[] = [...this.parsed.diagnostics];
    const common = {
      contextKind: 'child-collection-node' as const,
      formId,
      locale,
      node: collection,
      instance,
    };
    const text = (
      source: string,
      member: Exclude<ObjectTextMember, 'issue'>,
      rejectBlank = false,
    ) =>
      resolveText(
        this.parsed.resolver,
        source,
        { ...common, member },
        diagnostics,
        instance.path,
        rejectBlank,
      );
    const label = text(collection.label, 'label', true);
    const description =
      collection.description === undefined
        ? undefined
        : text(collection.description, 'description');
    const hint =
      collection.hint === undefined ? undefined : text(collection.hint, 'hint');
    const tooltip =
      collection.tooltip === undefined
        ? undefined
        : text(collection.tooltip, 'tooltip');
    const identityError =
      instance.identityState.kind === 'invalid'
        ? resolveText(
            this.parsed.resolver,
            'Collection items have invalid identity.',
            {
              contextKind: 'child-collection',
              formId,
              locale,
              collection,
              instance,
              member: 'identity-error',
            },
            diagnostics,
            instance.path,
            true,
          )
        : undefined;
    const issueMessages = instance.issues.map((issue) =>
      resolveText(
        this.parsed.resolver,
        issue.fallbackMessage ?? issue.code,
        { ...common, member: 'issue', issue },
        diagnostics,
        instance.path,
      ),
    );
    return Object.freeze({
      texts: Object.freeze({
        label,
        ...(description === undefined ? {} : { description }),
        ...(hint === undefined ? {} : { hint }),
        ...(tooltip === undefined ? {} : { tooltip }),
        ...(identityError === undefined ? {} : { identityError }),
        issueMessages: Object.freeze(issueMessages),
      }),
      diagnostics: Object.freeze(diagnostics),
    });
  }

  /** @internal Only the full resolver receives the collection instance. */
  get usesChildInstance(): boolean {
    return !this.callback && this.candidate !== identityResolver;
  }

  /** @internal */
  projectChildItem(
    collection: ArrayNodeTemplate,
    instance: ChildArrayRuntimeSnapshot,
    item: ChildItemRuntimeSnapshot,
    formId: string,
    locale: string,
  ): {
    readonly texts: AngularItemTextSnapshot;
    readonly diagnostics: readonly Diagnostic[];
  } {
    const diagnostics: Diagnostic[] = [...this.parsed.diagnostics];
    const common = {
      contextKind: 'child-collection' as const,
      formId,
      locale,
      collection,
      instance,
      item,
    };
    const text = (
      source: string,
      member: Exclude<CollectionTextMember, 'identity-error' | 'issue'>,
    ) =>
      resolveText(
        this.parsed.resolver,
        source,
        { ...common, member },
        diagnostics,
        instance.path,
        true,
      );
    const position = item.index + 1;
    const label = text(`Item ${position}`, 'item-label');
    const remove = text(`Remove item ${position}`, 'remove-item');
    const moveEarlier = text(
      `Move item ${position} earlier`,
      'move-item-earlier',
    );
    const moveLater = text(`Move item ${position} later`, 'move-item-later');
    const issueMessages = item.issues.map((issue) =>
      resolveText(
        this.parsed.resolver,
        issue.fallbackMessage ?? issue.code,
        { ...common, member: 'issue', issue },
        diagnostics,
        instance.path,
      ),
    );
    return Object.freeze({
      texts: Object.freeze({
        label,
        remove,
        moveEarlier,
        moveLater,
        issueMessages: Object.freeze(issueMessages),
      }),
      diagnostics: Object.freeze(diagnostics),
    });
  }
}
