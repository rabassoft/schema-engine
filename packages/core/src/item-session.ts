// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import type {
  ArrayNodeDefinition,
  DataPath,
  Diagnostic,
  FormDefinition,
  FormOperation,
  SchemaValidator,
  ValidationIssue,
} from './contracts.js';
import { applyCollectionEdit } from './internal/collection-operation.js';
import {
  collectionDefinitions,
  inspectCollectionValue,
} from './internal/collection-runtime.js';
import { sourceDocuments } from './internal/editor-rules.js';
import { isCompiledDefinition } from './internal/definition-view.js';
import {
  canonicalDataPathKey,
  copyStringDataPath,
  isOrdinaryObject,
  readOwnDataMember,
  sameDataPath,
} from './internal/path.js';

export interface ItemIssue {
  readonly code: string;
  readonly path: DataPath;
  readonly keyword?: string;
  readonly parameters?: Readonly<Record<string, unknown>>;
  readonly params?: Readonly<Record<string, unknown>>;
  readonly message?: string;
  readonly fallbackMessage?: string;
}
export interface ItemSelection<TData extends object> {
  readonly definition: FormDefinition;
  readonly value: Readonly<TData>;
  readonly baselineValue?: Readonly<TData>;
  readonly collection: readonly string[];
  readonly itemId: string;
  readonly issues?: readonly ItemIssue[];
  readonly issuePaths?: 'item' | 'document';
}

export interface ItemProjection {
  readonly definition: FormDefinition;
  readonly node: ArrayNodeDefinition;
  readonly value: object;
  readonly baselineValue: object;
  readonly validator: SchemaValidator;
}

export type ItemApplication<TData extends object> =
  | {
      readonly success: true;
      readonly value: Readonly<TData>;
      readonly projection: object;
      readonly item: object;
    }
  | { readonly success: false; readonly diagnostics: readonly Diagnostic[] };

export interface ItemSession<TData extends object> {
  project(input: ItemSelection<TData>): ItemProjection | undefined;
  apply(
    operation: FormOperation,
    confirm?: (projection: object) => boolean,
  ): ItemApplication<TData>;
}

const templates = new WeakMap<
  FormDefinition,
  ReadonlyMap<string, ArrayNodeDefinition>
>();
function findTemplate(definition: FormDefinition, path: readonly string[]) {
  if (!isCompiledDefinition(definition)) return;
  let index = templates.get(definition);
  if (!index) {
    index = new Map(
      collectionDefinitions(definition.nodes).map((node) => [
        canonicalDataPathKey(node.path),
        node,
      ]),
    );
    templates.set(definition, index);
  }
  return index.get(canonicalDataPathKey(path));
}

function locate(
  root: object,
  path: readonly string[],
  property: string,
  id: string,
) {
  if (!isOrdinaryObject(root)) return;
  const data = inspectCollectionValue(root, path, property);
  if (!data.success || data.identity.state.kind !== 'valid') return;
  const index = data.identity.ids.indexOf(id);
  const item = data.identity.items[index];
  return item && { index, item };
}

function documentFor(path: readonly string[], item?: object): object {
  return path.reduceRight<object>(
    (child, name) => Object.freeze({ [name]: child }),
    Object.freeze(item ? [item] : []),
  );
}

function selectedIssues(
  issues: readonly ItemIssue[],
  path: readonly string[],
  index: number,
  absolute: boolean,
): readonly ValidationIssue[] {
  const result: ValidationIssue[] = [];
  for (const issue of issues) {
    if (
      absolute &&
      (issue.path[path.length] !== index ||
        !path.every((part, i) => part === issue.path[i]))
    )
      continue;
    const message = issue.message ?? issue.fallbackMessage;
    result.push(
      Object.freeze({
        code: issue.code,
        path: Object.freeze([
          ...path,
          0,
          ...issue.path.slice(absolute ? path.length + 1 : 0),
        ]),
        parameters: issue.parameters ?? issue.params ?? {},
        ...(message === undefined ? {} : { fallbackMessage: message }),
        ...(issue.keyword === undefined ? {} : { keyword: issue.keyword }),
      }),
    );
  }
  return Object.freeze(result);
}

function targetsSelection(
  operation: FormOperation,
  path: readonly string[],
  id: string,
): boolean {
  const type = readOwnDataMember(operation, 'type');
  const target = readOwnDataMember(operation, 'target');
  if (
    type.kind !== 'value' ||
    (type.value !== 'set-item-value' && type.value !== 'remove-item-value') ||
    target.kind !== 'value' ||
    !isOrdinaryObject(target.value)
  )
    return false;
  const itemId = readOwnDataMember(target.value, 'itemId');
  const collection = readOwnDataMember(target.value, 'collectionPath');
  const copied =
    collection.kind === 'value'
      ? copyStringDataPath(collection.value)
      : undefined;
  return (
    itemId.kind === 'value' &&
    itemId.value === id &&
    copied !== undefined &&
    sameDataPath(copied, path)
  );
}

// Projection belongs to this editor. No document or issues enter the flyweight.
export function createItemSession<TData extends object>(): ItemSession<TData> {
  let active:
    | {
        definition: FormDefinition;
        path: readonly string[];
        id: string;
        value: Readonly<TData>;
        index: number;
        issues: readonly ValidationIssue[];
      }
    | undefined;
  const errors = new WeakMap<object, readonly ValidationIssue[]>();
  const validator: SchemaValidator = Object.freeze({
    validate(_schema: unknown, value: unknown) {
      const issues = errors.get(value as object) ?? [];
      return { valid: !issues.length, issues };
    },
  });
  const rejected = Object.freeze({
    success: false,
    diagnostics: Object.freeze([]),
  } as const);
  return {
    project(input) {
      active = undefined;
      const path = copyStringDataPath(input.collection);
      if (!path) return;
      const { definition, value, baselineValue, itemId: id } = input;
      const node = findTemplate(definition, path);
      if (!node) return;
      const match = locate(value, path, node.identity.property, id);
      if (!match) return;
      const local = documentFor(path, match.item);
      const baseline =
        baselineValue === undefined || baselineValue === value
          ? local
          : documentFor(
              path,
              locate(baselineValue, path, node.identity.property, id)?.item,
            );
      const issues = selectedIssues(
        input.issues ?? [],
        path,
        match.index,
        input.issuePaths === 'document',
      );
      sourceDocuments.set(local, value);
      errors.set(local, issues);
      active = { definition, path, id, value, index: match.index, issues };
      return Object.freeze({
        definition,
        node,
        value: local,
        baselineValue: baseline,
        validator,
      });
    },
    apply(operation, confirm) {
      const state = active;
      if (!state || !targetsSelection(operation, state.path, state.id))
        return rejected;
      const applied = applyCollectionEdit<TData>(
        state.definition,
        state.value,
        operation,
        undefined,
      );
      if (!applied.success)
        return Object.freeze({
          success: false as const,
          diagnostics: applied.diagnostics,
        });
      if (!applied.changed) return rejected;
      // A strict leaf operation preserves the verified position and identity.
      let item: object = applied.value;
      for (const key of [...state.path, state.index]) {
        const entry = readOwnDataMember(item, key);
        if (
          entry.kind !== 'value' ||
          typeof entry.value !== 'object' ||
          entry.value === null
        )
          return rejected;
        item = entry.value;
      }
      const projection = documentFor(state.path, item);
      sourceDocuments.set(projection, applied.value);
      errors.set(projection, state.issues);
      if (confirm && !confirm(projection)) return rejected;
      if (state !== active) return rejected;
      active = { ...state, value: applied.value };
      return Object.freeze({
        success: true,
        value: applied.value,
        item,
        projection,
      });
    },
  };
}
