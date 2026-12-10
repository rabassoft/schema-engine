// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only
import type { FormDefinition } from '../contracts.js';

/** Memoized, descriptor-only view. A descriptor on the borrowed source is read at most once. */
export function createDefinitionView(definition: FormDefinition): {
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
