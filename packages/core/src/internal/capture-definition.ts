// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import { sharedPreparation } from './definition-view.js';
import { readRules } from './editor-rules.js';
import { readStructuredShape } from './structured-fields.js';
import { inspectStructuredValueJson } from './structured-value-json.js';
import type {
  FormDefinition,
  FieldDefinition,
  StructuredJsonValue,
} from '../contracts.js';
import { readOwnArrayLength } from './path.js';

export function isControl(
  value: StructuredJsonValue,
): value is NonNullable<FieldDefinition['control']> {
  return (
    !!value &&
    typeof value === 'object' &&
    'name' in value &&
    typeof value.name === 'string' &&
    !!value.name.trim() &&
    Object.keys(value).every((key) => key === 'name' || key === 'config')
  );
}
function metadata(key: string, value: unknown) {
  const result = inspectStructuredValueJson(
    value,
    Infinity,
    undefined,
    new Map(),
  );
  if (
    !result.success ||
    (key === 'control' && !isControl(result.value)) ||
    (key === 'itemConfigs' && !Array.isArray(result.value))
  )
    throw new Error();
  return result.value;
}
type Role =
  | 'definition'
  | 'node'
  | 'template-node'
  | 'item'
  | 'identity'
  | 'presentation'
  | 'scope'
  | 'condition'
  | 'string-constraints'
  | 'number-constraints'
  | 'ui'
  | 'choice'
  | 'alternative'
  | 'plain-array'
  | 'node-array'
  | 'template-node-array'
  | 'presentation-array'
  | 'choice-array'
  | 'alternative-array'
  | 'condition-array'
  | 'path-array';
type Job = {
  source: object;
  target: Record<string, unknown> | unknown[];
  role: Role;
  presentationIndexPath?: readonly number[];
};
export class DefinitionCaptureError extends Error {
  constructor(readonly presentationIndexPath?: readonly number[]) {
    super('definition inspection failed');
  }
}
/** Capture validated managed members without enumerating ignored extras. */
export function captureDefinition(
  source: FormDefinition,
  viewSources?: WeakMap<object, object>,
): { definition: FormDefinition; sources: WeakMap<object, object> } {
  const copies = new WeakMap<object, object>();
  const sources = new WeakMap<object, object>();
  const jobs: Job[] = [];
  let currentPresentationPath: readonly number[] | undefined;
  const capture = (value: unknown, role: Role): unknown => {
    if (typeof value !== 'object' || value === null) return value;
    const prior = copies.get(value);
    if (prior) return prior;
    const sourceIsArray = Array.isArray(value);
    if (sourceIsArray !== role.endsWith('-array')) return value;
    const target: Record<string, unknown> | unknown[] = sourceIsArray
      ? []
      : (Object.create(Reflect.getPrototypeOf(value)) as Record<
          string,
          unknown
        >);
    copies.set(value, target);
    sources.set(target, viewSources?.get(value) ?? value);
    jobs.push({
      source: value,
      target,
      role,
      ...(currentPresentationPath === undefined
        ? {}
        : { presentationIndexPath: currentPresentationPath }),
    });
    return target;
  };
  const definition = capture(source, 'definition') as FormDefinition;
  while (jobs.length) {
    const { source: src, target, role, presentationIndexPath } = jobs.pop()!;
    currentPresentationPath = presentationIndexPath;
    try {
      const queuedBefore = jobs.length;
      const reverseNewJobs = () => {
        const added = jobs.splice(queuedBefore);
        jobs.push(...added.reverse());
      };
      if (Array.isArray(target)) {
        const length = readOwnArrayLength(src as readonly unknown[]);
        if (length === undefined)
          throw new Error('definition inspection failed');
        target.length = length;
        const elementRole: Role =
          role === 'node-array'
            ? 'node'
            : role === 'template-node-array'
              ? 'template-node'
              : role === 'presentation-array'
                ? 'presentation'
                : role === 'choice-array'
                  ? 'choice'
                  : role === 'alternative-array'
                    ? 'alternative'
                    : role === 'condition-array'
                      ? 'condition'
                      : role === 'path-array'
                        ? 'plain-array'
                        : 'plain-array';
        for (let i = 0; i < length; i++) {
          if (
            role === 'presentation-array' &&
            presentationIndexPath === undefined
          )
            currentPresentationPath = Object.freeze([i]);
          const descriptor = Object.getOwnPropertyDescriptor(src, String(i));
          if (descriptor && 'value' in descriptor)
            target[i] =
              typeof descriptor.value === 'object' && descriptor.value !== null
                ? capture(descriptor.value, elementRole)
                : descriptor.value;
          else if (descriptor)
            Object.defineProperty(target, String(i), descriptor);
        }
        reverseNewJobs();
        continue;
      }
      const descriptors = new Map<string, PropertyDescriptor | undefined>();
      const descriptorOf = (key: string): PropertyDescriptor | undefined => {
        if (!descriptors.has(key))
          descriptors.set(key, Object.getOwnPropertyDescriptor(src, key));
        return descriptors.get(key);
      };
      const conditionKeys =
        role === 'condition'
          ? Reflect.ownKeys(src)
              .filter((key): key is string => typeof key === 'string')
              .filter((key) => descriptorOf(key)?.enumerable === true)
          : [];
      const operator =
        role === 'condition' && conditionKeys.includes('operator')
          ? descriptorOf('operator')
          : undefined;
      const rawKind =
        role === 'node' || role === 'template-node' || role === 'presentation'
          ? descriptorOf('kind')
          : operator;
      const kindMember =
        rawKind &&
        'value' in rawKind &&
        (role !== 'condition' || rawKind.enumerable === true)
          ? { kind: 'value' as const, value: rawKind.value as unknown }
          : undefined;
      const kind = kindMember?.kind === 'value' ? kindMember.value : undefined;
      const props: Record<string, Role | undefined> = {};
      const add = (keys: string[], child?: Role) => {
        for (const key of keys) props[key] = child;
      };
      if (role === 'definition') {
        add(['nodes', 'fields'], 'node-array');
        add(['presentation'], 'presentation-array');
        add(['unlisted', 'editorRules']);
      } else if (role === 'node' || role === 'template-node') {
        add([
          'kind',
          'key',
          'name',
          'required',
          'label',
          'description',
          'hint',
          'tooltip',
        ]);
        add([role === 'node' ? 'path' : 'relativePath'], 'plain-array');
        if (kind === 'array') {
          add(['showLabel', 'showItemLabel', 'showRemove', 'showMove']);
          add(['identity'], 'identity');
          add(['item'], 'item');
        } else if (kind === 'object' || kind === 'discriminated-object') {
          add(
            ['children'],
            role === 'node' ? 'node-array' : 'template-node-array',
          );
          if (kind === 'object') {
            add(['presentation'], 'presentation-array');
            add(['unlisted']);
          } else {
            add(['discriminator']);
            add(['alternatives'], 'alternative-array');
          }
        } else {
          add(['nullable', 'placeholder', 'fixedValue', 'control']);
          if (kind === 'string') {
            add(['format']);
            add(['constraints']);
          }
          if (kind === 'string' || kind === 'string-enum-array')
            add(['choices'], 'choice-array');
          if (kind === 'number' || kind === 'integer') {
            add(['numericType']);
            add(['constraints']);
            add(['ui']);
          }
          if (kind === 'structured-value') {
            add(['shape']);
            add(['choices'], 'choice-array');
          }
          if (kind === 'primitive-array') add(['itemType']);
          add(['visibleWhen', 'enabledWhen'], 'condition');
        }
      } else if (role === 'item') {
        add(['kind']);
        add(['children', 'fields'], 'template-node-array');
        add(['presentation'], 'presentation-array');
        add(['unlisted']);
      } else if (role === 'identity') add(['property']);
      else if (role === 'presentation') {
        add(['kind']);
        if (kind === 'form-node') add(['node'], 'node');
        else {
          if (kind !== 'wizard' && kind !== 'wizard-step') add(['config']);
          if (kind === 'section') add(['itemConfigs']);
          if (kind === 'grid-item') add(['key', 'span']);
          else add(['id', 'key', 'label']);
          if (kind === 'grid' || kind === 'section') add(['columns']);
          if (kind === 'section') add(['spans'], 'plain-array');
          if (kind === 'wizard') {
            add(['steps'], 'presentation-array');
            add(['completionScope'], 'scope');
          } else if (kind === 'wizard-step') {
            add(['children'], 'presentation-array');
            add(['scope'], 'scope');
          } else if (kind === 'section' || kind === 'panel')
            add(['children'], 'presentation-array');
          else if (kind === 'tabs' || kind === 'accordion')
            add(['panels'], 'presentation-array');
          else if (kind === 'grid') add(['items'], 'presentation-array');
          else if (kind === 'grid-item') add(['child'], 'presentation');
        }
      } else if (role === 'scope') {
        add(['id', 'includeGlobalIssues']);
        add(['paths'], 'path-array');
      } else if (role === 'condition') {
        if (
          conditionKeys.includes('operator') ||
          conditionKeys.includes('conditions')
        ) {
          add(['operator']);
          add(['conditions'], 'condition-array');
        } else {
          add(['sourcePath'], 'plain-array');
          add(['sourceScope', 'equals']);
        }
        for (const key of conditionKeys)
          if (!Object.hasOwn(props, key)) props[key] = undefined;
      } else if (role === 'string-constraints')
        add(['minLength', 'maxLength', 'pattern']);
      else if (role === 'number-constraints')
        add(['minimum', 'maximum', 'multipleOf']);
      else if (role === 'ui') add(['decimalPlaces', 'showTrailingZeros']);
      else if (role === 'choice') add(['value', 'label']);
      else if (role === 'alternative') {
        add(['discriminatorValue']);
        add(['children'], 'plain-array');
      }
      for (const [key, childRole] of Object.entries(props)) {
        const descriptor = descriptorOf(key);
        if (
          !descriptor ||
          (role === 'condition' && descriptor.enumerable !== true)
        )
          continue;
        const custom =
          key === 'control' || key === 'config' || key === 'itemConfigs';
        if (custom && !('value' in descriptor)) throw new Error();
        if ('value' in descriptor) {
          const capturedValue: unknown = custom
            ? metadata(key, descriptor.value)
            : key === 'editorRules'
              ? readRules(descriptor.value)
              : key === 'shape' && kind === 'structured-value'
                ? readStructuredShape(src)
                : childRole === undefined
                  ? descriptor.value
                  : capture(descriptor.value, childRole);
          Object.defineProperty(target, key, {
            value: capturedValue,
            enumerable: descriptor.enumerable === true,
            configurable: true,
            writable: true,
          });
        } else
          Object.defineProperty(target, key, {
            ...descriptor,
            configurable: true,
          });
      }
      reverseNewJobs();
    } catch {
      throw new DefinitionCaptureError(currentPresentationPath);
    }
  }
  return { definition, sources };
}

// The execution copy is internal. Only baseline helpers need source tracking.
export const executionDefinition = sharedPreparation(
  (view) => captureDefinition(view).definition,
);
