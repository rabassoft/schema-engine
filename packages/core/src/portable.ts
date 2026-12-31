// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type {
  CompileFormResult,
  CompileFormDefinitionInput,
  FormDefinition,
  StructuredJsonValue,
} from './contracts.js';
import { knownRules, readRules } from './internal/editor-rules.js';
import { captureDefinition } from './internal/capture-definition.js';
import {
  isCompiledDefinition,
  registerCompiledDefinition,
} from './internal/definition-view.js';
import { deepFreeze } from './internal/immutable.js';
import { validateCollectionFormDefinition } from './internal/nested-definition.js';
import {
  arrayData,
  objectData,
  schemaFingerprint,
  metadataFor,
  producerVersion,
  configuredProducer,
  provenance,
  type ArtifactMetadata,
} from './internal/artifact-metadata.js';

export type FormDefinitionArtifact = {
  readonly format: 'schema-engine';
  readonly records: readonly StructuredJsonValue[];
} & ({ readonly version: 1 } | ({ readonly version: 2 } & ArtifactMetadata));

export type FormDefinitionExpectation =
  | { readonly schema: unknown; readonly input?: never }
  | { readonly input: CompileFormDefinitionInput; readonly schema?: never };

// Inspect emitted nodes, not application property names or opaque JSON Schema.
function configured(root: FormDefinition) {
  const stack: object[] = [root];
  const seen = new Set<object>();
  while (stack.length) {
    const node = stack.pop()!;
    if (seen.has(node)) continue;
    seen.add(node);
    for (const [key, value] of Object.entries(node)) {
      if (key === 'control' || key === 'config' || key === 'itemConfigs')
        return true;
      if (key !== 'shape' && value !== null && typeof value === 'object')
        stack.push(value as object);
    }
  }
  return false;
}

// A flat postorder table keeps even deep trees JSON-serializable. A single
// integer in an array is a backward reference. [] preserves negative zero.
export function serializeFormDefinition(
  definition: FormDefinition,
): FormDefinitionArtifact {
  if (!isCompiledDefinition(definition))
    throw new TypeError('Expected a compiled or loaded definition.');
  const ids = new Map<object, number>();
  const records: StructuredJsonValue[] = [];
  const pending: { source: object; exit: boolean }[] = [
    { source: definition, exit: false },
  ];
  function token(value: unknown): StructuredJsonValue {
    if (value !== null && typeof value === 'object') return [ids.get(value)!];
    if (Object.is(value, -0)) return [];
    if (
      value === null ||
      typeof value === 'string' ||
      typeof value === 'boolean' ||
      (typeof value === 'number' && Number.isFinite(value))
    )
      return value;
    throw new TypeError('Unsupported compiled member.');
  }
  while (pending.length) {
    const { source, exit } = pending.pop()!;
    if (ids.has(source)) continue;
    if (!exit) {
      pending.push({ source, exit: true });
      for (const child of Object.values(
        source as Record<string, unknown>,
      ).reverse()) {
        if (child !== null && typeof child === 'object')
          pending.push({ source: child, exit: false });
      }
      continue;
    }
    ids.set(source, records.length);
    records.push(
      Array.isArray(source)
        ? source.map(token)
        : Object.fromEntries(
            Object.entries(source).map(([key, value]) => [key, token(value)]),
          ),
    );
  }
  const source = provenance.get(definition);
  const usesConfig = configured(definition);
  if (!source && usesConfig)
    throw new TypeError('Configured definitions require JSON compiler input.');

  return deepFreeze(
    source
      ? ({
          format: 'schema-engine',
          version: 2,
          records,
          ...source,
          producerVersion: usesConfig ? configuredProducer : producerVersion,
        } as const)
      : ({ format: 'schema-engine', version: 1, records } as const),
  );
}

function invalid(reason: string, stale = false): CompileFormResult {
  return deepFreeze({
    success: false,
    diagnostics: [
      {
        code: stale
          ? 'STALE_DEFINITION_ARTIFACT'
          : 'INVALID_DEFINITION_ARTIFACT',
        source: 'runtime',
        severity: 'error',
        parameters: { reason },
        fallbackMessage: stale
          ? 'Metadata has changed or cannot be verified. Regenerate the compiled definition.'
          : 'Cannot load this compiled form definition.',
      },
    ],
  } as const);
}

function validOptions(node: Record<string, unknown>) {
  if ('unlisted' in node && node.unlisted !== 'omit') return false;
  for (const member of [
    'showLabel',
    'showItemLabel',
    'showRemove',
    'showMove',
  ]) {
    if (member in node && typeof node[member] !== 'boolean') return false;
  }
  return true;
}

// The manual-definition inspector permits application metadata. The portable format
// only transports members managed by the engine. Check that capturing the
// validated graph would not discard any of the supplied records.
function managedMembersOnly(
  definition: FormDefinition,
  revision: number,
): boolean {
  let configured = false;
  const pending: [object, object][] = [
    [definition, captureDefinition(definition).definition],
  ];
  const seen = new Set<object>();
  while (pending.length) {
    const [source, target] = pending.pop()!;
    if (seen.has(source)) continue;
    if (
      !Array.isArray(source) &&
      !validOptions(source as Record<string, unknown>)
    )
      return false;
    seen.add(source);
    if (Array.isArray(source) !== Array.isArray(target)) return false;
    const keys = Object.keys(source);
    if (keys.length !== Object.keys(target).length) return false;
    for (const key of keys) {
      if (!Object.hasOwn(target, key)) return false;
      // Capture checked this JSON. Application keys are independent of engine options.
      if (key === 'config' || key === 'control' || key === 'itemConfigs') {
        if (
          key === 'itemConfigs' &&
          (!('spans' in source) ||
            !Array.isArray(source.spans) ||
            !('itemConfigs' in source) ||
            !Array.isArray(source.itemConfigs) ||
            source.spans.length !== source.itemConfigs.length)
        )
          return false;
        configured = true;
        continue;
      }
      // The structured shape inspector already validated the detached JSON.
      // Its application keys (for example showLabel) are not engine options.
      if (
        key === 'opaqueSchema' &&
        (source as { kind?: string }).kind === 'json'
      )
        continue;
      const value = (source as Record<string, unknown>)[key];
      const copy = (target as Record<string, unknown>)[key];
      if (
        value !== null &&
        typeof value === 'object' &&
        copy !== null &&
        typeof copy === 'object'
      )
        pending.push([value, copy]);
      else if (!Object.is(value, copy)) return false;
    }
  }
  return configured === (revision === configuredProducer);
}

function validFingerprint(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{16}$/u.test(value);
}

function checkExpectation(
  expected: FormDefinitionExpectation,
  source: ArtifactMetadata | undefined,
): CompileFormResult | undefined {
  try {
    const options = objectData(expected);
    if (Object.keys(options).length !== 1)
      return invalid('invalid-expectation');
    if ('schema' in options) {
      const stamp = schemaFingerprint(options.schema);
      if (!source) return invalid('missing-fingerprint', true);
      if (stamp !== source.schemaFingerprint)
        return invalid('schema-mismatch', true);
    } else if ('input' in options) {
      const current = metadataFor(options.input);
      if (!source) return invalid('missing-fingerprint', true);
      if (current.schemaFingerprint !== source.schemaFingerprint)
        return invalid('schema-mismatch', true);
      if (current.inputFingerprint !== source.inputFingerprint)
        return invalid('input-mismatch', true);
    } else return invalid('invalid-expectation');
  } catch {
    return invalid('invalid-expectation');
  }
  return undefined;
}

export function loadFormDefinition(
  artifact: unknown,
  expected?: FormDefinitionExpectation,
): CompileFormResult {
  try {
    const envelope = objectData(artifact);
    if (envelope.format !== 'schema-engine') return invalid('invalid-envelope');
    let source: ArtifactMetadata | undefined;
    if (envelope.version === 2) {
      const {
        producerVersion: revision,
        schemaFingerprint,
        inputFingerprint,
      } = envelope;
      if (
        Object.keys(envelope).length !== 6 ||
        typeof revision !== 'number' ||
        !Number.isSafeInteger(revision) ||
        revision < 1 ||
        !validFingerprint(schemaFingerprint) ||
        !validFingerprint(inputFingerprint)
      )
        return invalid('invalid-envelope');
      if (revision !== producerVersion && revision !== configuredProducer)
        return invalid('producer-mismatch', true);
      source = {
        producerVersion: revision,
        schemaFingerprint,
        inputFingerprint,
      };
    } else if (envelope.version !== 1) return invalid('unsupported-version');
    else if (Object.keys(envelope).length !== 3)
      return invalid('invalid-envelope');
    if (expected !== undefined) {
      const failure = checkExpectation(expected, source);
      if (failure) return failure;
    }
    const records = arrayData(envelope.records);
    if (!records.length) return invalid('invalid-records');
    return restore(records, source);
  } catch {
    return invalid('invalid-envelope');
  }
}

function restore(
  records: unknown[],
  source: ArtifactMetadata | undefined,
): CompileFormResult {
  const decoded: object[] = [];
  const used = new Set<number>();
  // A compiled definition is a tree apart from its field projections,
  // presentation links and shared static metadata. Bound expansion of
  // malformed alias graphs before handing any shapes to the inspectors.
  const weights: number[] = [];
  let weight = 0;
  function decode(value: unknown): unknown {
    if (
      value === null ||
      typeof value === 'boolean' ||
      typeof value === 'string' ||
      (typeof value === 'number' && Number.isFinite(value))
    )
      return value;
    const token = arrayData(value);
    if (token.length > 1) throw new TypeError('Invalid reference.');
    if (!token.length) return -0;
    const id = token[0];
    if (
      typeof id !== 'number' ||
      !Number.isSafeInteger(id) ||
      id < 0 ||
      id >= decoded.length
    )
      throw new Error();
    used.add(id);
    weight += weights[id]!;
    return decoded[id];
  }
  try {
    for (const entry of records) {
      weight = 1;
      // Decode from own descriptors only. Backward references point at
      // already frozen objects, so no additional graph freeze is needed.
      if (Array.isArray(entry))
        decoded.push(Object.freeze(arrayData(entry).map(decode)));
      else {
        const data = objectData(entry);
        const node: Record<string, unknown> = {};
        for (const key of Object.keys(data)) {
          const before = weight;
          const member = decode(data[key]);
          if (key === 'node' && data.kind === 'form-node') weight = before;
          if (key === '__proto__')
            Object.defineProperty(node, key, {
              value: member,
              enumerable: true,
            });
          else node[key] = member;
        }

        decoded.push(Object.freeze(node));
      }
      if (weight > records.length * 32) return invalid('invalid-expansion');
      weights.push(weight);
    }
  } catch {
    return invalid('invalid-reference');
  }
  if (used.size !== records.length - 1) return invalid('unused-record');
  const definition = decoded.at(-1) as FormDefinition;
  const validation = validateCollectionFormDefinition(definition);
  if (!validation.success) return invalid(validation.defect.reason);
  try {
    if (
      definition.editorRules &&
      !knownRules(definition.nodes, readRules(definition.editorRules))
    )
      return invalid('invalid-options');
    if (
      !managedMembersOnly(
        definition,
        source?.producerVersion ?? producerVersion,
      )
    )
      return invalid('unexpected-members');
  } catch {
    return invalid('inspection-failed');
  }
  if (source) provenance.set(definition, source);
  registerCompiledDefinition(definition);
  return Object.freeze({
    success: true,
    definition,
    diagnostics: Object.freeze([]),
  });
}
