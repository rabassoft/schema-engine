// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type { FormDefinition } from '../contracts.js';
import { isOrdinaryObject, readOwnArrayLength } from './path.js';

// Bump on incompatible normalization or fingerprint changes, independently of wire versions.
export const producerVersion = 12;
export const configuredProducer = 13;
export interface ArtifactMetadata {
  readonly producerVersion: number;
  readonly schemaFingerprint: string;
  readonly inputFingerprint: string;
}
export const provenance = new WeakMap<FormDefinition, ArtifactMetadata>();

function member(source: object, key: string, optional = false): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(source, key);
  if (!descriptor && optional) return undefined;
  if (!descriptor?.enumerable || !('value' in descriptor))
    throw new TypeError('Expected JSON data.');
  return descriptor.value;
}

// Take only the current level. The caller decides which children to visit.
export function objectData(value: unknown): Record<string, unknown> {
  if (!isOrdinaryObject(value)) throw new TypeError('Expected a JSON object.');
  const result = Object.create(null) as Record<string, unknown>;
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string') throw new TypeError('Expected a string key.');
    result[key] = member(value, key);
  }
  return result;
}

export function arrayData(value: unknown): unknown[] {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype)
    throw new TypeError('Expected a JSON array.');
  const length = readOwnArrayLength(value);
  if (length === undefined || Reflect.ownKeys(value).length !== length + 1)
    throw new TypeError('Expected a dense array.');
  const values: unknown[] = [];
  for (let i = 0; i < length; i++) values.push(member(value, String(i)));
  return values;
}

// Two independent 32-bit accumulators for accidental change detection.
// Length-prefixed strings and typed tokens preserve boundaries and order.
function checksum(text: string): string {
  let a = 2166136261,
    b = 5381;
  for (let i = 0; i < text.length; i++) {
    const unit = text.charCodeAt(i);
    a = Math.imul(a ^ unit, 16777619);
    b = Math.imul(b, 33) ^ unit;
  }
  return (
    (a >>> 0).toString(16).padStart(8, '0') +
    (b >>> 0).toString(16).padStart(8, '0')
  );
}

interface Digests {
  ordered: string;
  canonical: string;
}

function textToken(text: string) {
  return 's' + text.length + ':' + text;
}

// Build both schema views bottom-up from one descriptor traversal. Cached
// subtrees produce the same tokens as independent copies of their contents.
function digests(value: unknown, compareKeys: boolean): Digests {
  type Visit =
    { value: unknown } | { source: object; keys?: string[]; start: number };
  const pending: Visit[] = [{ value }];
  const seen = new Map<object, Digests | null>();
  const parts: Digests[] = [];
  function primitive(token: string) {
    parts.push({ ordered: token, canonical: token });
  }
  while (pending.length) {
    const visit = pending.pop()!;
    if ('source' in visit) {
      const children = parts.splice(visit.start);
      const keys = visit.keys;
      const ordered = keys
        ? 'o' +
          children
            .map((child, i) => textToken(keys[i]!) + child.ordered)
            .join('')
        : 'a' + children.map((child) => child.ordered).join('');
      let canonical = ordered;
      if (compareKeys) {
        if (keys) {
          const entries = keys.map((key, i) => ({
            key,
            value: children[i]!.canonical,
          }));
          entries.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
          canonical =
            'o' +
            entries.map(({ key, value }) => textToken(key) + value).join('');
        } else
          canonical = 'a' + children.map((child) => child.canonical).join('');
      }
      const token = 'h' + checksum(ordered);
      const result = {
        ordered: token,
        canonical: canonical === ordered ? token : 'h' + checksum(canonical),
      };
      seen.set(visit.source, result);
      parts.push(result);
      continue;
    }
    const current = visit.value;
    if (current === null) primitive('z');
    else if (typeof current === 'string') primitive(textToken(current));
    else if (typeof current === 'number' && Number.isFinite(current))
      primitive(Object.is(current, -0) ? 'n-0;' : 'n' + String(current) + ';');
    else if (typeof current === 'boolean') primitive(current ? 't' : 'f');
    else if (typeof current === 'object') {
      const previous = seen.get(current);
      if (previous === null) throw new TypeError('Cyclic metadata.');
      if (previous) {
        parts.push(previous);
        continue;
      }
      seen.set(current, null);
      if (Array.isArray(current)) {
        const values = arrayData(current);
        pending.push({ source: current, start: parts.length });
        for (let i = values.length - 1; i >= 0; i--)
          pending.push({ value: values[i] });
      } else {
        const data = objectData(current);
        const keys = Object.keys(data);
        pending.push({ source: current, start: parts.length, keys });
        for (let i = keys.length - 1; i >= 0; i--)
          pending.push({ value: data[keys[i]!] });
      }
    } else throw new TypeError('Expected JSON metadata.');
  }
  return parts[0]!;
}

export function schemaFingerprint(value: unknown): string {
  return checksum(digests(value, true).canonical);
}

interface EffectiveOptions {
  readonly schemaPolicy: 'strict' | 'external';
  readonly structuredValues: boolean;
  readonly extendedConditions: boolean;
}

// Shared by the compiler and checked loading. Do not invoke accessors or
// distinguish equivalent spellings in an artifact fingerprint.
export function compilerOptions(
  input: object,
):
  | EffectiveOptions
  | 'schemaPolicy'
  | 'extendedConditions'
  | 'structuredValues' {
  const policy = Object.getOwnPropertyDescriptor(input, 'schemaPolicy');
  if (
    policy &&
    (!policy.enumerable ||
      !('value' in policy) ||
      (policy.value !== undefined &&
        policy.value !== 'strict' &&
        policy.value !== 'external'))
  )
    return 'schemaPolicy';
  const external = policy?.value !== 'strict';
  function flag(key: 'structuredValues' | 'extendedConditions') {
    const descriptor = Object.getOwnPropertyDescriptor(input, key);
    if (!descriptor) return external;
    if (!descriptor.enumerable || !('value' in descriptor)) return key;
    const value: unknown = descriptor.value;
    if (value === undefined) return external;
    return typeof value === 'boolean' ? value : key;
  }
  const structuredValues = flag('structuredValues');
  if (typeof structuredValues !== 'boolean' || (external && !structuredValues))
    return 'structuredValues';
  const extendedConditions = flag('extendedConditions');
  if (typeof extendedConditions !== 'boolean') return 'extendedConditions';
  return {
    schemaPolicy: external ? 'external' : 'strict',
    structuredValues,
    extendedConditions,
  };
}

export function metadataFor(
  input: unknown,
  resolved?: EffectiveOptions,
): ArtifactMetadata {
  if (!isOrdinaryObject(input)) throw new TypeError('Expected compiler input.');
  const schema = digests(member(input, 'schema'), true);
  const ui = member(input, 'uiSchema', true);
  const policies = member(input, 'collectionPolicies', true);
  const options = resolved ?? compilerOptions(input);
  if (
    typeof options === 'string' ||
    (policies !== undefined && !Array.isArray(policies))
  )
    throw new TypeError('Invalid compiler options.');
  const inputFingerprint = checksum(
    digests(
      [
        checksum(schema.ordered),
        ui === undefined ? {} : ui,
        policies === undefined ? [] : policies,
        options.schemaPolicy,
        options.structuredValues,
        options.extendedConditions,
      ],
      false,
    ).ordered,
  );
  return {
    producerVersion,
    schemaFingerprint: checksum(schema.canonical),
    inputFingerprint,
  };
}

export function rememberMetadata(
  definition: FormDefinition,
  input: unknown,
  options: EffectiveOptions,
): void {
  try {
    provenance.set(definition, metadataFor(input, options));
  } catch {
    // Existing dynamic compilation can accept ignored non-JSON members.
    // Such definitions remain v1 and cannot pass an explicit freshness check.
  }
}
