// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only
import type { FormDefinition } from '../contracts.js';

type View = { definition: FormDefinition; sources: WeakMap<object, object> };
const compiled = new WeakSet<FormDefinition>();
const viewsBySource = new WeakMap<FormDefinition, View>();
const trustedViews = new WeakSet<FormDefinition>();

// Admission happens only after compilation or validated artifact reconstruction. Object.isFrozen
// on an arbitrary caller-owned root says nothing about its descendants.
export function registerCompiledDefinition(definition: FormDefinition): void {
  compiled.add(definition);
}

export function isCompiledDefinition(definition: FormDefinition): boolean {
  return compiled.has(definition);
}

/** Memoize only static results, never a document or an operation diagnostic. */
export function sharedPreparation<T>(prepare: (view: FormDefinition) => T) {
  const values = new WeakMap<FormDefinition, T>();
  return (view: FormDefinition): T => {
    if (!trustedViews.has(view)) return prepare(view);
    const cached = values.get(view);
    if (cached !== undefined) return cached;
    const value = prepare(view);
    values.set(view, value);
    return value;
  };
}

export function createDefinitionView(definition: FormDefinition): View {
  if (!compiled.has(definition)) return inspectDefinition(definition);
  const cached = viewsBySource.get(definition);
  if (cached) return cached;
  const view = inspectDefinition(definition);
  trustedViews.add(view.definition);
  viewsBySource.set(definition, view);
  return view;
}

/** Memoized, descriptor-only view. A descriptor on the borrowed source is read at most once. */
function inspectDefinition(definition: FormDefinition): {
  definition: FormDefinition;
  sources: WeakMap<object, object>;
} {
  const views = new WeakMap<object, object>();
  const sources = new WeakMap<object, object>();
  const wrap = (value: unknown): unknown => {
    if (typeof value !== 'object' || value === null) return value;
    const existing = views.get(value);
    if (existing) return existing;
    const array = Array.isArray(value);
    const prototype = Reflect.getPrototypeOf(value);
    if (!array && prototype !== Object.prototype && prototype !== null)
      return value;
    const target: object = array ? [] : (Object.create(prototype) as object);
    const descriptors = new Map<PropertyKey, PropertyDescriptor | undefined>();
    const descriptorOf = (key: PropertyKey): PropertyDescriptor | undefined => {
      if (!descriptors.has(key)) {
        const descriptor = Reflect.getOwnPropertyDescriptor(value, key);
        if (descriptor && 'value' in descriptor)
          descriptor.value = wrap(descriptor.value);
        if (descriptor && !(array && key === 'length'))
          descriptor.configurable = true;
        if (array && key === 'length' && descriptor && 'value' in descriptor) {
          Reflect.set(target, 'length', descriptor.value);
          descriptors.set(
            key,
            Reflect.getOwnPropertyDescriptor(target, 'length'),
          );
        } else descriptors.set(key, descriptor);
      }
      return descriptors.get(key);
    };
    const view = new Proxy(target, {
      getOwnPropertyDescriptor(_target, key) {
        return descriptorOf(key);
      },
      get(_target, key) {
        const descriptor = descriptorOf(key);
        return descriptor && 'value' in descriptor
          ? (descriptor.value as unknown)
          : undefined;
      },
      ownKeys() {
        return Reflect.ownKeys(value);
      },
      has(_target, key) {
        return descriptorOf(key) !== undefined;
      },
    });
    views.set(value, view);
    sources.set(view, value);
    return view;
  };
  return { definition: wrap(definition) as FormDefinition, sources };
}
