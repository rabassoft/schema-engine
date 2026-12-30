// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import { sharedPreparation } from './definition-view.js';
import {
  readStructuredShape,
  structuredChoiceValues,
} from './structured-fields.js';

import type { FieldDefinition, FormDefinition } from '../contracts.js';
import { canonicalTemplateKey } from './collection-address.js';
import {
  canonicalDataPathKey,
  copyStringDataPath,
  isOrdinaryObject,
  readOwnDataMember,
  readOwnArrayLength,
  copyOwnArray,
  sameDataPath,
} from './path.js';
import { actualType } from './value.js';

export type NestedDefinitionReason =
  | 'inspection-failed'
  | 'nodes-not-array'
  | 'invalid-node'
  | 'cyclic-node'
  | 'reused-node'
  | 'duplicate-node-path'
  | 'inconsistent-leaf-projection'
  | 'invalid-array-node'
  | 'invalid-item-identity'
  | 'invalid-item-template'
  | 'cyclic-template'
  | 'reused-template'
  | 'duplicate-template-path'
  | 'inconsistent-template-leaf-projection'
  | 'identity-template-overlap'
  | 'nested-array-template'
  | 'missing-presentation'
  | 'invalid-presentation-entry'
  | 'invalid-presentation-section'
  | 'invalid-presentation-section-key'
  | 'invalid-presentation-tabs'
  | 'invalid-presentation-accordion'
  | 'invalid-presentation-panel'
  | 'invalid-presentation-grid'
  | 'invalid-presentation-grid-item'
  | 'invalid-presentation-entry-key'
  | 'cyclic-presentation'
  | 'duplicate-presentation-section-id'
  | 'duplicate-presentation-container-id'
  | 'duplicate-presentation-panel-id'
  | 'unknown-presented-node'
  | 'duplicate-presented-node'
  | 'missing-presented-node'
  | 'invalid-string-enum-array-field'
  | 'invalid-primitive-array-field'
  | 'invalid-field-nullable'
  | 'invalid-field-fixed-value'
  | 'incompatible-field-capabilities'
  | 'invalid-field-condition'
  | 'invalid-field-condition-group'
  | 'nested-field-condition-group'
  | 'unsupported-field-condition-location'
  | 'field-condition-target-incompatible'
  | 'field-condition-source-not-managed'
  | 'field-condition-literal-incompatible'
  | 'invalid-discriminated-object'
  | 'invalid-object-alternative'
  | 'inconsistent-alternative-projection'
  | 'invalid-wizard'
  | 'invalid-wizard-step'
  | 'invalid-wizard-key'
  | 'invalid-wizard-scope'
  | 'invalid-wizard-membership';

export interface NestedDefinitionDefect {
  readonly reason: NestedDefinitionReason;
  readonly nodeIndexPath?: readonly number[];
  readonly firstNodeIndexPath?: readonly number[];
  readonly templateIndexPath?: readonly number[];
  readonly firstTemplateIndexPath?: readonly number[];
  readonly childTemplateIndexPath?: readonly number[];
  readonly firstChildTemplateIndexPath?: readonly number[];
  readonly childRelativePath?: readonly string[];
  readonly fieldIndex?: number;
  readonly alternativeIndex?: number;
  readonly childIndex?: number;
  readonly path?: readonly string[];
  readonly relativePath?: readonly string[];
  readonly presentationIndexPath?: readonly number[];
  readonly wizardStepIndex?: number;
  readonly wizardTargetIndex?: number;
  readonly presentationOwnerKind?: 'object' | 'item' | 'template-object';
  readonly presentationOwnerPath?: readonly string[];
  readonly presentationTemplatePath?: readonly string[];
  readonly member?:
    | 'itemType'
    | 'nullable'
    | 'placeholder'
    | 'fixedValue'
    | 'visibleWhen'
    | 'enabledWhen'
    | 'kind'
    | 'id'
    | 'key'
    | 'label'
    | 'discriminator'
    | 'children'
    | 'steps'
    | 'scope'
    | 'completionScope'
    | 'paths'
    | 'includeGlobalIssues'
    | 'alternatives'
    | 'discriminatorValue'
    | 'fields'
    | 'choices'
    | `choices.${number}`
    | `choices.${number}.value`
    | `choices.${number}.label`;
  readonly expected?: string;
  readonly actualType?: string;
  readonly actualValue?: unknown;
  readonly members?:
    readonly ['nullable', 'choices'] | readonly ['fixedValue', 'choices'];
  readonly conditionMember?: 'visibleWhen' | 'enabledWhen';
  readonly conditionReason?:
    'not-object' | 'member-missing' | 'member-accessor' | 'member-invalid';
  readonly conditionGroupReason?:
    | 'shape-mixed'
    | 'member-missing'
    | 'member-accessor'
    | 'member-invalid'
    | 'empty'
    | 'member-not-object';
  readonly conditionDetailMember?:
    'condition' | 'sourcePath' | 'equals' | 'operator' | 'conditions';
  readonly conditionExpected?: string;
  readonly conditionActualType?: string;
  readonly conditionActualLength?: number;
  readonly conditionActualOperator?: string;
  readonly conditionIndex?: number;
  readonly conditionPathKey?: string;
  readonly conditionGroupIndex?: number;
  readonly conditionGroupKey?: string;
  readonly sourcePath?: readonly string[];
  readonly sourceReason?: 'unmanaged' | 'object' | 'array' | 'below-collection';
  readonly sourceKind?: 'string' | 'number' | 'integer' | 'boolean';
  readonly sourceNullable?: boolean;
  readonly conditionTargetCapability?: 'fixed-value';
  readonly conditionLocation?: 'template-field';
}

// Keep each diagnostic's allowlist and aliases explicit. Definition inspection
// also produces private metadata that must not leak into public parameters.
export function definitionParameters(
  defect: NestedDefinitionDefect,
  context: 'runtime' | 'root' | 'collection',
): Record<string, unknown> {
  const parameters: Record<string, unknown> = {};
  const runtime = context === 'runtime';
  const collection = context === 'collection';

  function copy(key: keyof NestedDefinitionDefect, name: string = key) {
    const value = defect[key];
    if (value !== undefined) {
      parameters[name] = Array.isArray(value)
        ? Object.freeze([...(value as readonly unknown[])])
        : value;
    }
  }

  function location() {
    copy('nodeIndexPath');
    if (!collection) {
      copy('alternativeIndex');
      copy('childIndex');
    }
    copy('firstNodeIndexPath');
    copy('templateIndexPath');
    copy('firstTemplateIndexPath');
    copy('childTemplateIndexPath');
    copy('childRelativePath');
    copy('fieldIndex');
    copy('path');
    copy('relativePath');
    copy('presentationIndexPath');
    copy('presentationOwnerKind');
    copy('presentationOwnerPath');
    copy('presentationTemplatePath');
  }

  // Runtime option errors reserve unprefixed keys for the option itself.
  function detail(key: keyof NestedDefinitionDefect, alias: string = key) {
    copy(
      key,
      runtime
        ? 'definition' + key.charAt(0).toUpperCase() + key.slice(1)
        : alias,
    );
  }

  detail('reason');
  if (!runtime) location();
  detail('member');
  detail('expected');
  detail('actualType');
  if (Object.hasOwn(defect, 'actualValue')) {
    parameters[runtime ? 'definitionActualValue' : 'actualValue'] =
      defect.actualValue;
  }
  detail('members');
  detail('conditionMember');
  detail('conditionReason');
  if (!collection) detail('conditionGroupReason');
  detail('conditionDetailMember', 'member');
  const literal =
    runtime && defect.reason === 'field-condition-literal-incompatible';
  if (!literal) {
    detail('conditionExpected', 'expected');
    detail('conditionActualType', 'actualType');
  }
  detail('conditionActualLength', 'actualLength');
  if (!collection) detail('conditionActualOperator');
  detail('conditionIndex', 'index');
  detail('conditionPathKey', 'pathKey');
  if (!collection) {
    detail('conditionGroupIndex');
    detail('conditionGroupKey');
  }
  detail('sourcePath');
  detail('sourceReason');
  detail('sourceKind');
  detail('sourceNullable');
  if (literal) {
    copy('conditionExpected', 'definitionExpected');
    copy('conditionActualType', 'definitionActualType');
  }
  copy(
    'conditionTargetCapability',
    runtime ? 'definitionTargetCapability' : 'targetCapability',
  );
  copy('conditionLocation', runtime ? 'definitionLocation' : 'location');
  if (runtime) location();
  return parameters;
}

export type NestedDefinitionValidationResult =
  | {
      readonly success: true;
    }
  | {
      readonly success: false;
      readonly defect: NestedDefinitionDefect;
    };

interface EnterFrame {
  readonly phase: 'enter';
  readonly value: unknown;
  readonly indexPath: readonly number[];
  readonly parentPath?: readonly string[];
  readonly insideDiscriminatedObject?: boolean;
}

interface ExitFrame {
  readonly phase: 'exit';
  readonly value: object;
}

type Frame = EnterFrame | ExitFrame;

type DefinitionConditionMember = 'visibleWhen' | 'enabledWhen';

type CapturedDefinitionCondition =
  | { readonly kind: 'accessor' }
  | { readonly kind: 'value'; readonly value: unknown };

interface DefinitionFieldConditionTarget {
  readonly field: object;
  readonly nodeIndexPath: readonly number[];
  readonly path: readonly string[];
  readonly kind: 'string' | 'number' | 'integer' | 'boolean';
  readonly nullable: boolean;
  readonly fixed: boolean;
  readonly visibleWhen: CapturedDefinitionCondition | undefined;
  readonly enabledWhen: CapturedDefinitionCondition | undefined;
}

interface DefinitionTemplateConditionTarget {
  readonly siblings?: readonly object[];
  readonly field: object;
  readonly templateIndexPath: readonly number[];
  readonly relativePath: readonly string[];
  readonly visibleWhen: CapturedDefinitionCondition | undefined;
  readonly enabledWhen: CapturedDefinitionCondition | undefined;
}

export interface DetachedDefinitionConditionPredicate {
  readonly kind: 'predicate';
  readonly sourcePath: readonly string[];
  readonly equals: string | number | boolean | null;
}

interface DetachedDefinitionConditionGroup {
  readonly kind: 'group';
  readonly operator: 'all' | 'any';
  readonly conditions: readonly DetachedDefinitionConditionPredicate[];
}

export type DetachedDefinitionConditionValue =
  DetachedDefinitionConditionPredicate | DetachedDefinitionConditionGroup;

interface DetachedDefinitionCondition {
  readonly target: DefinitionFieldConditionTarget;
  readonly member: DefinitionConditionMember;
  readonly condition: DetachedDefinitionConditionValue;
}

export function validateNestedFormDefinition(
  value: unknown,
): NestedDefinitionValidationResult {
  const defects = collectFormDefinitionDefects(value, false);
  const first = defects[0];
  return first === undefined
    ? Object.freeze({ success: true })
    : { success: false, defect: first };
}

export function collectNestedFormDefinitionDefects(
  value: unknown,
): readonly NestedDefinitionDefect[] {
  return collectFormDefinitionDefects(value, false);
}

export function validateCollectionFormDefinition(
  value: unknown,
): NestedDefinitionValidationResult {
  const defects = collectFormDefinitionDefects(value, true);
  const first = defects[0];
  return first === undefined
    ? Object.freeze({ success: true })
    : { success: false, defect: first };
}

export type DetachedRuntimeFieldConditions = Readonly<
  Partial<Record<DefinitionConditionMember, DetachedDefinitionConditionValue>>
>;

// Reuse the validated, detached predicates. Never retain the inspection targets
// (they include the caller's field descriptors) in the execution map.
export const prepareCollectionDefinition = sharedPreparation((view) => {
  const detached: DetachedDefinitionCondition[] = [];
  const defects = collectFormDefinitionDefects(view, true, detached);
  const conditions = new Map<string, DetachedRuntimeFieldConditions>();
  if (!defects.length) {
    for (const { target, member, condition } of detached) {
      const key = canonicalDataPathKey(target.path);
      conditions.set(
        key,
        Object.freeze({ ...conditions.get(key), [member]: condition }),
      );
    }
  }
  return { defects, conditions };
});

export function inspectCollectionDefinition(view: FormDefinition) {
  return prepareCollectionDefinition(view).defects;
}

export function collectCollectionFormDefinitionDefects(
  value: unknown,
): readonly NestedDefinitionDefect[] {
  return collectFormDefinitionDefects(value, true);
}

function collectFormDefinitionDefects(
  value: unknown,
  allowCollections: boolean,
  detachedConditions: DetachedDefinitionCondition[] = [],
): readonly NestedDefinitionDefect[] {
  let reflectionLocators: Omit<NestedDefinitionDefect, 'reason'> = {};
  const defects: NestedDefinitionDefect[] = [];
  try {
    if (!isOrdinaryObject(value)) {
      return Object.freeze([makeDefect('nodes-not-array')]);
    }

    const nodesMember = readOwnDataMember(value, 'nodes');
    if (nodesMember.kind !== 'value' || !Array.isArray(nodesMember.value)) {
      return Object.freeze([makeDefect('nodes-not-array')]);
    }
    const fieldsMember = readOwnDataMember(value, 'fields');
    if (fieldsMember.kind !== 'value' || !Array.isArray(fieldsMember.value)) {
      return Object.freeze([
        makeDefect('inconsistent-leaf-projection', { fieldIndex: 0 }),
      ]);
    }

    const nodes = nodesMember.value;
    const fields = fieldsMember.value;
    const leaves: FieldDefinition[] = [];
    const firstIdentity = new Map<object, readonly number[]>();
    const active = new Map<object, readonly number[]>();
    const firstPath = new Map<string, readonly number[]>();
    const stack: Frame[] = [];
    const fieldConditionTargets: DefinitionFieldConditionTarget[] = [];
    const templateConditionTargets: DefinitionTemplateConditionTarget[] = [];
    const objectPaths = new Set<string>();
    const arrayPaths = new Set<string>();
    const collectionPaths: (readonly string[])[] = [];

    for (
      let index = (readOwnArrayLength(nodes) ?? 0) - 1;
      index >= 0;
      index -= 1
    ) {
      stack.push({
        phase: 'enter',
        get value() {
          const member = readOwnDataMember(nodes, String(index));
          return member.kind === 'value' ? member.value : undefined;
        },
        indexPath: Object.freeze([index]),
        insideDiscriminatedObject: false,
      });
    }

    while (stack.length > 0) {
      const frame = stack.pop();
      if (frame === undefined) break;
      if (frame.phase === 'exit') {
        active.delete(frame.value);
        continue;
      }

      reflectionLocators = { nodeIndexPath: frame.indexPath };
      const frameValue = frame.value;
      if (!isOrdinaryObject(frameValue)) {
        defects.push(
          makeDefect('invalid-node', { nodeIndexPath: frame.indexPath }),
        );
        continue;
      }
      const node = frameValue;
      const activeIndex = active.get(node);
      if (activeIndex !== undefined) {
        defects.push(
          makeDefect('cyclic-node', {
            nodeIndexPath: frame.indexPath,
            firstNodeIndexPath: activeIndex,
          }),
        );
        continue;
      }
      const firstIndex = firstIdentity.get(node);
      if (firstIndex !== undefined) {
        defects.push(
          makeDefect('reused-node', {
            nodeIndexPath: frame.indexPath,
            firstNodeIndexPath: firstIndex,
          }),
        );
        continue;
      }

      const inspected =
        readValue(node, 'kind') === 'discriminated-object'
          ? inspectDiscriminatedObjectNode(node, frame.parentPath)
          : inspectNode(node, frame.parentPath, allowCollections);
      if (!inspected.success) {
        defects.push(
          makeDefect(inspected.reason, {
            nodeIndexPath: frame.indexPath,
            ...(inspected.path === undefined ? {} : { path: inspected.path }),
            ...(inspected.alternativeIndex === undefined
              ? {}
              : { alternativeIndex: inspected.alternativeIndex }),
            ...(inspected.childIndex === undefined
              ? {}
              : { childIndex: inspected.childIndex }),
            ...(inspected.member === undefined
              ? {}
              : { member: inspected.member }),
            ...(inspected.expected === undefined
              ? {}
              : { expected: inspected.expected }),
            ...(inspected.actualType === undefined
              ? {}
              : { actualType: inspected.actualType }),
            ...(Object.hasOwn(inspected, 'actualValue')
              ? { actualValue: inspected.actualValue }
              : {}),
            ...(inspected.members === undefined
              ? {}
              : { members: inspected.members }),
          }),
        );
        if (
          inspected.reason === 'invalid-field-nullable' ||
          inspected.reason === 'invalid-field-fixed-value' ||
          inspected.reason === 'incompatible-field-capabilities' ||
          inspected.reason === 'invalid-string-enum-array-field' ||
          inspected.reason === 'invalid-primitive-array-field'
        ) {
          leaves.push(node as FieldDefinition);
        }
        continue;
      }
      const duplicateIndex = firstPath.get(inspected.key);
      if (duplicateIndex !== undefined) {
        defects.push(
          makeDefect('duplicate-node-path', {
            nodeIndexPath: frame.indexPath,
            firstNodeIndexPath: duplicateIndex,
            path: inspected.path,
          }),
        );
        continue;
      }

      firstIdentity.set(node, frame.indexPath);
      firstPath.set(inspected.key, frame.indexPath);
      active.set(node, frame.indexPath);
      stack.push({ phase: 'exit', value: node });

      if (inspected.kind === 'field') {
        leaves.push(node as FieldDefinition);
        if (
          readValue(node, 'kind') !== 'string-enum-array' &&
          readValue(node, 'kind') !== 'structured-value' &&
          readValue(node, 'kind') !== 'primitive-array' &&
          frame.insideDiscriminatedObject !== true
        ) {
          fieldConditionTargets.push(
            captureFieldConditionTarget(node, frame.indexPath, inspected.path),
          );
        }
        continue;
      }

      if (inspected.kind === 'array') {
        arrayPaths.add(canonicalDataPathKey(inspected.path));
        collectionPaths.push(inspected.path);
        const templateDefects = collectTemplateDefects(
          inspected.item.children,
          inspected.item.fields,
          inspected.path,
          inspected.identityProperty,
          templateConditionTargets,
        );
        defects.push(...templateDefects);
        if (
          templateDefects.some(
            (defect) => defect.reason === 'inspection-failed',
          )
        )
          return Object.freeze(defects);
        continue;
      }

      objectPaths.add(canonicalDataPathKey(inspected.path));

      for (
        let index = (readOwnArrayLength(inspected.children) ?? 0) - 1;
        index >= 0;
        index -= 1
      ) {
        stack.push({
          phase: 'enter',
          get value() {
            const member = readOwnDataMember(inspected.children, String(index));
            return member.kind === 'value' ? member.value : undefined;
          },
          indexPath: Object.freeze([...frame.indexPath, index]),
          parentPath: inspected.path,
          insideDiscriminatedObject:
            frame.insideDiscriminatedObject === true ||
            inspected.kind === 'discriminated-object',
        });
      }
    }

    const containsDiscriminatedObject =
      firstIdentity.size > 0 &&
      [...firstIdentity.keys()].some(
        (node) => readValue(node, 'kind') === 'discriminated-object',
      );
    reflectionLocators = {};
    if ((readOwnArrayLength(fields) ?? 0) !== leaves.length) {
      defects.push(
        makeDefect(
          containsDiscriminatedObject
            ? 'inconsistent-alternative-projection'
            : 'inconsistent-leaf-projection',
          {
            fieldIndex: Math.min(
              readOwnArrayLength(fields) ?? 0,
              leaves.length,
            ),
            ...(containsDiscriminatedObject ? { member: 'fields' } : {}),
          },
        ),
      );
    }
    const comparableLength = Math.min(
      readOwnArrayLength(fields) ?? 0,
      leaves.length,
    );
    for (let index = 0; index < comparableLength; index += 1) {
      reflectionLocators = { fieldIndex: index };
      const member = readOwnDataMember(fields, String(index));
      if (member.kind !== 'value' || member.value !== leaves[index]) {
        defects.push(
          makeDefect(
            containsDiscriminatedObject
              ? 'inconsistent-alternative-projection'
              : 'inconsistent-leaf-projection',
            {
              fieldIndex: index,
              ...(containsDiscriminatedObject ? { member: 'fields' } : {}),
            },
          ),
        );
      }
    }

    if (defects.length === 0) {
      defects.push(...collectRootPresentationDefects(value, nodes));
      if (!defects.some((defect) => defect.reason === 'inspection-failed'))
        defects.push(...collectLocalPresentationDefects(nodes));
      if (defects.some((defect) => defect.reason === 'inspection-failed'))
        return Object.freeze(defects);
    }

    const baseDefinitionValid = defects.length === 0;
    collectDefinitionConditionShapeDefects(
      fieldConditionTargets,
      templateConditionTargets,
      detachedConditions,
      defects,
    );
    if (baseDefinitionValid && defects.length === 0) {
      collectDefinitionConditionSemanticDefects(
        detachedConditions,
        fieldConditionTargets,
        objectPaths,
        arrayPaths,
        collectionPaths,
        defects,
      );
    }

    return Object.freeze(defects);
  } catch {
    return Object.freeze([
      ...defects,
      makeDefect('inspection-failed', reflectionLocators),
    ]);
  }
}

type PresentationOwner =
  | {
      readonly kind: 'object';
      readonly path: readonly string[];
      readonly key: readonly ['object', readonly string[]];
    }
  | {
      readonly kind: 'item';
      readonly path: readonly string[];
      readonly templatePath: readonly string[];
      readonly key: readonly ['item-template', readonly string[]];
    }
  | {
      readonly kind: 'template-object';
      readonly path: readonly string[];
      readonly templatePath: readonly string[];
      readonly key: readonly [
        'item-template-object',
        readonly string[],
        readonly string[],
      ];
    };

interface PresentationDefectOptions {
  readonly expected?: ReadonlySet<object>;
  readonly seen?: Set<object>;
  readonly containerIds?: Set<string>;
  readonly requireComplete?: boolean;
}

function collectRootPresentationDefects(
  definition: object,
  nodes: readonly unknown[],
): readonly NestedDefinitionDefect[] {
  let currentPath: readonly number[] | undefined;
  try {
    const presentation = readOwnDataMember(definition, 'presentation');
    if (presentation.kind !== 'value' || !Array.isArray(presentation.value))
      return [makeDefect('missing-presentation')];
    let wizardIndex: number | undefined;
    for (
      let index = 0;
      index < (readOwnArrayLength(presentation.value) ?? 0);
      index += 1
    ) {
      currentPath = Object.freeze([index]);
      const entry = readOwnDataMember(presentation.value, String(index));
      if (
        entry.kind === 'value' &&
        isOrdinaryObject(entry.value) &&
        readValue(entry.value, 'kind') === 'wizard'
      ) {
        wizardIndex = index;
        break;
      }
    }
    return wizardIndex === undefined
      ? collectPresentationDefects(definition, nodes)
      : collectWizardDefinitionDefects(presentation.value, nodes, wizardIndex);
  } catch {
    return [
      makeDefect(
        'inspection-failed',
        currentPath === undefined ? {} : { presentationIndexPath: currentPath },
      ),
    ];
  }
}

function collectWizardDefinitionDefects(
  presentation: readonly unknown[],
  nodes: readonly unknown[],
  wizardIndex: number,
): readonly NestedDefinitionDefect[] {
  if ((readOwnArrayLength(presentation) ?? 0) !== 1 || wizardIndex !== 0)
    return [makeDefect('invalid-wizard-membership')];
  const wizardMember = readOwnDataMember(presentation, '0');
  if (wizardMember.kind !== 'value' || !isOrdinaryObject(wizardMember.value))
    return [makeDefect('invalid-wizard')];
  const wizard = wizardMember.value;
  const id = readOwnDataMember(wizard, 'id');
  const key = readOwnDataMember(wizard, 'key');
  const label = readOwnDataMember(wizard, 'label');
  const steps = readOwnDataMember(wizard, 'steps');
  const completionScope = readOwnDataMember(wizard, 'completionScope');
  if (
    readValue(wizard, 'kind') !== 'wizard' ||
    id.kind !== 'value' ||
    typeof id.value !== 'string' ||
    id.value.length === 0 ||
    label.kind !== 'value' ||
    typeof label.value !== 'string' ||
    label.value.trim().length === 0 ||
    steps.kind !== 'value' ||
    !Array.isArray(steps.value) ||
    (readOwnArrayLength(steps.value) ?? 0) < 2 ||
    !hasExactEnumerableKeys(wizard, [
      'kind',
      'id',
      'key',
      'label',
      'steps',
      'completionScope',
    ])
  ) {
    return [makeDefect('invalid-wizard')];
  }
  if (
    key.kind !== 'value' ||
    key.value !== JSON.stringify(['wizard', id.value])
  ) {
    return [makeDefect('invalid-wizard-key', { member: 'key' })];
  }

  const expected = new Set<object>(
    copyOwnArray(nodes).filter((node): node is object =>
      isOrdinaryObject(node),
    ),
  );
  const seen = new Set<object>();
  const containerIds = new Set<string>();
  const seenSteps = new Set<object>();
  const stepIds = new Set<string>();
  const completionTargets: string[][] = [];
  for (
    let stepIndex = 0;
    stepIndex < (readOwnArrayLength(steps.value) ?? 0);
    stepIndex += 1
  ) {
    const stepMember = readOwnDataMember(steps.value, String(stepIndex));
    if (stepMember.kind !== 'value' || !isOrdinaryObject(stepMember.value))
      return [
        makeDefect('invalid-wizard-step', { wizardStepIndex: stepIndex }),
      ];
    const step = stepMember.value;
    if (seenSteps.has(step))
      return [
        makeDefect('invalid-wizard-step', { wizardStepIndex: stepIndex }),
      ];
    seenSteps.add(step);
    const stepId = readOwnDataMember(step, 'id');
    const stepKey = readOwnDataMember(step, 'key');
    const stepLabel = readOwnDataMember(step, 'label');
    const children = readOwnDataMember(step, 'children');
    const scope = readOwnDataMember(step, 'scope');
    if (
      readValue(step, 'kind') !== 'wizard-step' ||
      stepId.kind !== 'value' ||
      typeof stepId.value !== 'string' ||
      stepId.value.length === 0 ||
      stepIds.has(stepId.value) ||
      stepLabel.kind !== 'value' ||
      typeof stepLabel.value !== 'string' ||
      stepLabel.value.trim().length === 0 ||
      children.kind !== 'value' ||
      !Array.isArray(children.value) ||
      (readOwnArrayLength(children.value) ?? 0) === 0 ||
      !hasExactEnumerableKeys(step, [
        'kind',
        'id',
        'key',
        'label',
        'children',
        'scope',
      ])
    ) {
      return [
        makeDefect('invalid-wizard-step', { wizardStepIndex: stepIndex }),
      ];
    }
    stepIds.add(stepId.value);
    if (
      stepKey.kind !== 'value' ||
      stepKey.value !==
        JSON.stringify(['wizard', id.value, 'step', stepId.value])
    ) {
      return [
        makeDefect('invalid-wizard-key', {
          wizardStepIndex: stepIndex,
          member: 'key',
        }),
      ];
    }
    const childDefects = collectPresentationDefects(
      { presentation: children.value },
      nodes,
      undefined,
      { expected, seen, containerIds, requireComplete: false },
    );
    if (childDefects.length > 0)
      return [
        makeDefect('invalid-wizard-membership', {
          wizardStepIndex: stepIndex,
          ...(childDefects[0]?.presentationIndexPath === undefined
            ? {}
            : {
                presentationIndexPath: childDefects[0].presentationIndexPath,
              }),
        }),
      ];
    const stepNodes = collectPresentedNodes(children.value);
    const stepPaths: (readonly string[])[] = [];
    for (const node of stepNodes) {
      const path = readOwnDataMember(node, 'path');
      if (
        path.kind !== 'value' ||
        !Array.isArray(path.value) ||
        copyStringDataPath(path.value, true) === undefined
      ) {
        return [
          makeDefect('invalid-wizard-membership', {
            wizardStepIndex: stepIndex,
          }),
        ];
      }
      stepPaths.push(copyStringDataPath(path.value, true)!);
    }
    const scopeDefect = validateWizardScope(
      scope,
      JSON.stringify(['wizard', id.value, 'step', stepId.value, 'scope']),
      stepPaths,
      false,
      stepIndex,
    );
    if (scopeDefect !== undefined) return [scopeDefect];
    completionTargets.push(...stepPaths.map((path) => [...path]));
  }
  if (seen.size !== expected.size)
    return [makeDefect('invalid-wizard-membership')];
  const completionDefect = validateWizardScope(
    completionScope,
    JSON.stringify(['wizard', id.value, 'completion', 'scope']),
    completionTargets,
    true,
  );
  return completionDefect === undefined ? [] : [completionDefect];
}

function validateWizardScope(
  member: ReturnType<typeof readOwnDataMember>,
  expectedId: string,
  expectedPaths: readonly (readonly string[])[],
  includeGlobalIssues: boolean,
  wizardStepIndex?: number,
): NestedDefinitionDefect | undefined {
  if (member.kind !== 'value' || !isOrdinaryObject(member.value))
    return makeDefect('invalid-wizard-scope', {
      ...(wizardStepIndex === undefined ? {} : { wizardStepIndex }),
      member: wizardStepIndex === undefined ? 'completionScope' : 'scope',
    });
  const scope = member.value;
  const id = readOwnDataMember(scope, 'id');
  const paths = readOwnDataMember(scope, 'paths');
  const globals = readOwnDataMember(scope, 'includeGlobalIssues');
  if (
    id.kind !== 'value' ||
    id.value !== expectedId ||
    paths.kind !== 'value' ||
    !Array.isArray(paths.value) ||
    (readOwnArrayLength(paths.value) ?? 0) !== expectedPaths.length ||
    globals.kind !== 'value' ||
    globals.value !== includeGlobalIssues ||
    !hasExactEnumerableKeys(scope, ['id', 'paths', 'includeGlobalIssues'])
  ) {
    return makeDefect('invalid-wizard-scope', {
      ...(wizardStepIndex === undefined ? {} : { wizardStepIndex }),
    });
  }
  for (let index = 0; index < expectedPaths.length; index += 1) {
    const target = readOwnDataMember(paths.value, String(index));
    if (
      target.kind !== 'value' ||
      !Array.isArray(target.value) ||
      copyStringDataPath(target.value, true) === undefined ||
      !sameDataPath(
        copyStringDataPath(target.value, true)!,
        expectedPaths[index] ?? [],
      )
    ) {
      return makeDefect('invalid-wizard-scope', {
        ...(wizardStepIndex === undefined ? {} : { wizardStepIndex }),
        wizardTargetIndex: index,
      });
    }
  }
  return undefined;
}

function collectPresentedNodes(entries: readonly unknown[]): readonly object[] {
  const result: object[] = [];
  const stack = copyOwnArray(entries).reverse();
  while (stack.length > 0) {
    const entry = stack.pop();
    if (!isOrdinaryObject(entry)) continue;
    const kind = readValue(entry, 'kind');
    if (kind === 'form-node') {
      const node = readOwnDataMember(entry, 'node');
      if (node.kind === 'value' && isOrdinaryObject(node.value))
        result.push(node.value);
      continue;
    }
    const childMember =
      kind === 'section'
        ? readOwnDataMember(entry, 'children')
        : kind === 'tabs' || kind === 'accordion'
          ? readOwnDataMember(entry, 'panels')
          : kind === 'grid'
            ? readOwnDataMember(entry, 'items')
            : { kind: 'missing' as const };
    if (childMember.kind !== 'value' || !Array.isArray(childMember.value))
      continue;
    for (
      let index = (readOwnArrayLength(childMember.value) ?? 0) - 1;
      index >= 0;
      index -= 1
    ) {
      const child = readOwnDataMember(childMember.value, String(index));
      if (child.kind !== 'value' || !isOrdinaryObject(child.value)) continue;
      if (kind === 'tabs' || kind === 'accordion') {
        const panelChildren = readOwnDataMember(child.value, 'children');
        if (
          panelChildren.kind === 'value' &&
          Array.isArray(panelChildren.value)
        ) {
          const panelEntries: readonly unknown[] = panelChildren.value;
          stack.push(...copyOwnArray(panelEntries).reverse());
        }
      } else if (kind === 'grid') {
        const gridChild = readOwnDataMember(child.value, 'child');
        if (gridChild.kind === 'value') stack.push(gridChild.value);
      } else stack.push(child.value);
    }
  }
  return result;
}

function hasExactEnumerableKeys(
  value: object,
  expected: readonly string[],
): boolean {
  const keys = Object.keys(value);
  return (
    keys.length === expected.length &&
    expected.every((key) => keys.includes(key))
  );
}

function collectPresentationDefects(
  definition: object,
  nodes: readonly unknown[],
  owner?: PresentationOwner,
  options?: PresentationDefectOptions,
): readonly NestedDefinitionDefect[] {
  const defects = collectUnscopedPresentationDefects(
    definition,
    nodes,
    owner,
    options,
  );
  if (owner === undefined || defects.length === 0) return defects;
  return Object.freeze(
    defects.map((defect) => {
      const { reason, ...locators } = defect;
      if (reason === 'inspection-failed')
        return makeDefect(reason, {
          ...locators,
          path: owner.path,
          ...(owner.kind !== 'object' && owner.templatePath.length > 0
            ? { relativePath: owner.templatePath }
            : {}),
        });
      return makeDefect(reason, {
        ...locators,
        presentationOwnerKind: owner.kind,
        presentationOwnerPath: Object.freeze([...owner.path]),
        ...(owner.kind === 'object'
          ? {}
          : {
              presentationTemplatePath: Object.freeze([...owner.templatePath]),
            }),
      });
    }),
  );
}

function collectUnscopedPresentationDefects(
  definition: object,
  nodes: readonly unknown[],
  owner: PresentationOwner | undefined,
  options?: PresentationDefectOptions,
): readonly NestedDefinitionDefect[] {
  let currentPath: readonly number[] | undefined;
  try {
    const member = readOwnDataMember(definition, 'presentation');
    if (member.kind !== 'value' || !Array.isArray(member.value)) {
      return [makeDefect('missing-presentation')];
    }
    const expected =
      options?.expected ??
      new Set<object>(
        copyOwnArray(nodes).filter((node): node is object =>
          isOrdinaryObject(node),
        ),
      );
    const seen = options?.seen ?? new Set<object>();
    // Resolve only exact field references under ordinary objects. Keep the
    // normal direct-child and shared wizard sets untouched.
    let parents: Map<object, object> | undefined;
    const expanded = new Set<object>();
    let requiredCount = expected.size;
    function membership(node: object) {
      if (expanded.has(node) || seen.has(node))
        return 'duplicate-presented-node';
      if (expected.has(node)) return undefined;
      const kind = readValue(node, 'kind');
      if (
        options?.expected ||
        kind === 'object' ||
        kind === 'array' ||
        kind === 'discriminated-object'
      )
        return 'unknown-presented-node';
      if (!parents) {
        parents = new Map();
        const pending = [...expected];
        while (pending.length) {
          const parent = pending.pop()!;
          if (readValue(parent, 'kind') !== 'object') continue;
          const children = readValue(parent, 'children');
          if (!Array.isArray(children)) continue;
          for (const child of copyOwnArray(children)) {
            if (
              !isOrdinaryObject(child) ||
              parents.has(child) ||
              expected.has(child)
            )
              continue;
            parents.set(child, parent);
            pending.push(child);
          }
        }
      }
      let parent = parents.get(node);
      if (!parent) return 'unknown-presented-node';
      while (parent && !expanded.has(parent)) {
        if (seen.has(parent)) return 'duplicate-presented-node';
        expanded.add(parent);
        requiredCount +=
          (readOwnArrayLength(
            readValue(parent, 'children') as readonly unknown[],
          ) ?? 0) - 1;
        parent = parents.get(parent);
      }
      return undefined;
    }
    const containerIds = options?.containerIds ?? new Set<string>();
    const active = new Set<object>();
    type PresentationFrame =
      | { phase: 'enter'; value: unknown; path: readonly number[] }
      | {
          phase: 'panel';
          value: unknown;
          path: readonly number[];
          ownerKind: 'tabs' | 'accordion';
          ownerId: string;
          panelIds: Set<string>;
        }
      | {
          phase: 'grid-item';
          value: unknown;
          path: readonly number[];
          gridId: string;
          columns: 1 | 2 | 3 | 4;
          itemIndex: number;
        }
      | { phase: 'exit'; value: object };
    const stack: PresentationFrame[] = [];
    const pushEntries = (
      entries: readonly unknown[],
      parentPath: readonly number[],
    ): void => {
      for (
        let index = (readOwnArrayLength(entries) ?? 0) - 1;
        index >= 0;
        index -= 1
      ) {
        currentPath = Object.freeze([...parentPath, index]);
        const child = readOwnDataMember(entries, String(index));
        stack.push({
          phase: 'enter',
          value: child.kind === 'value' ? child.value : undefined,
          path: Object.freeze([...parentPath, index]),
        });
      }
    };
    for (
      let index = (readOwnArrayLength(member.value) ?? 0) - 1;
      index >= 0;
      index -= 1
    ) {
      currentPath = Object.freeze([index]);
      const entry = readOwnDataMember(member.value, String(index));
      stack.push({
        phase: 'enter',
        value: entry.kind === 'value' ? entry.value : undefined,
        path: Object.freeze([index]),
      });
    }
    while (stack.length > 0) {
      const frame = stack.pop();
      if (frame === undefined) break;
      if (frame.phase === 'exit') {
        active.delete(frame.value);
        continue;
      }
      currentPath = frame.path;
      if (frame.phase === 'panel') {
        if (!isOrdinaryObject(frame.value)) {
          return [
            makeDefect('invalid-presentation-panel', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        const panel = frame.value;
        const kind = readOwnDataMember(panel, 'kind');
        const id = readOwnDataMember(panel, 'id');
        const key = readOwnDataMember(panel, 'key');
        const label = readOwnDataMember(panel, 'label');
        const children = readOwnDataMember(panel, 'children');
        if (
          kind.kind !== 'value' ||
          kind.value !== 'panel' ||
          !isNonEmptyStringMember(id) ||
          !isNonBlankStringMember(label) ||
          !isDenseNonEmptyArrayMember(children)
        ) {
          return [
            makeDefect('invalid-presentation-panel', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        if (active.has(panel)) {
          return [
            makeDefect('cyclic-presentation', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        if (
          key.kind !== 'value' ||
          key.value !==
            presentationEntryKey(owner, [
              frame.ownerKind,
              frame.ownerId,
              'panel',
              id.value,
            ])
        ) {
          return [
            makeDefect('invalid-presentation-entry-key', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        if (frame.panelIds.has(id.value)) {
          return [
            makeDefect('duplicate-presentation-panel-id', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        frame.panelIds.add(id.value);
        active.add(panel);
        stack.push({ phase: 'exit', value: panel });
        pushEntries(children.value, frame.path);
        continue;
      }
      if (frame.phase === 'grid-item') {
        if (!isOrdinaryObject(frame.value)) {
          return [
            makeDefect('invalid-presentation-grid-item', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        const item = frame.value;
        const kind = readOwnDataMember(item, 'kind');
        const key = readOwnDataMember(item, 'key');
        const span = readOwnDataMember(item, 'span');
        const child = readOwnDataMember(item, 'child');
        if (
          kind.kind !== 'value' ||
          kind.value !== 'grid-item' ||
          span.kind !== 'value' ||
          !isGridSpan(span.value, frame.columns) ||
          child.kind !== 'value' ||
          !isOrdinaryObject(child.value)
        ) {
          return [
            makeDefect('invalid-presentation-grid-item', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        if (active.has(item)) {
          return [
            makeDefect('cyclic-presentation', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        if (
          key.kind !== 'value' ||
          key.value !==
            presentationEntryKey(owner, [
              'grid',
              frame.gridId,
              'item',
              frame.itemIndex,
            ])
        ) {
          return [
            makeDefect('invalid-presentation-entry-key', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        active.add(item);
        stack.push({ phase: 'exit', value: item });
        stack.push({
          phase: 'enter',
          value: child.value,
          path: Object.freeze([...frame.path, 0]),
        });
        continue;
      }
      if (!isOrdinaryObject(frame.value)) {
        return [
          makeDefect('invalid-presentation-entry', {
            presentationIndexPath: frame.path,
          }),
        ];
      }
      const entry = frame.value;
      const kind = readOwnDataMember(entry, 'kind');
      if (kind.kind !== 'value') {
        return [
          makeDefect('invalid-presentation-entry', {
            presentationIndexPath: frame.path,
          }),
        ];
      }
      if (kind.value === 'form-node') {
        const node = readOwnDataMember(entry, 'node');
        if (node.kind !== 'value' || !isOrdinaryObject(node.value)) {
          return [
            makeDefect('unknown-presented-node', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        const reason = membership(node.value);
        if (reason)
          return [makeDefect(reason, { presentationIndexPath: frame.path })];
        seen.add(node.value);
        continue;
      }
      if (
        kind.value !== 'section' &&
        kind.value !== 'tabs' &&
        kind.value !== 'accordion' &&
        kind.value !== 'grid'
      ) {
        return [
          makeDefect('invalid-presentation-entry', {
            presentationIndexPath: frame.path,
          }),
        ];
      }
      if (active.has(entry)) {
        return [
          makeDefect('cyclic-presentation', {
            presentationIndexPath: frame.path,
          }),
        ];
      }
      const id = readOwnDataMember(entry, 'id');
      const key = readOwnDataMember(entry, 'key');
      const label = readOwnDataMember(entry, 'label');
      if (kind.value === 'tabs' || kind.value === 'accordion') {
        const panels = readOwnDataMember(entry, 'panels');
        if (
          !isNonEmptyStringMember(id) ||
          !isNonBlankStringMember(label) ||
          !isDenseNonEmptyArrayMember(panels)
        ) {
          return [
            makeDefect(
              kind.value === 'tabs'
                ? 'invalid-presentation-tabs'
                : 'invalid-presentation-accordion',
              { presentationIndexPath: frame.path },
            ),
          ];
        }
        if (
          key.kind !== 'value' ||
          key.value !== presentationEntryKey(owner, [kind.value, id.value])
        ) {
          return [
            makeDefect('invalid-presentation-entry-key', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        if (containerIds.has(id.value)) {
          return [
            makeDefect('duplicate-presentation-container-id', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        containerIds.add(id.value);
        active.add(entry);
        stack.push({ phase: 'exit', value: entry });
        const panelIds = new Set<string>();
        for (
          let index = (readOwnArrayLength(panels.value) ?? 0) - 1;
          index >= 0;
          index -= 1
        ) {
          const panel = readOwnDataMember(panels.value, String(index));
          stack.push({
            phase: 'panel',
            value: panel.kind === 'value' ? panel.value : undefined,
            path: Object.freeze([...frame.path, index]),
            ownerKind: kind.value,
            ownerId: id.value,
            panelIds,
          });
        }
        continue;
      }
      if (kind.value === 'grid') {
        const columns = readOwnDataMember(entry, 'columns');
        const items = readOwnDataMember(entry, 'items');
        if (
          !isNonEmptyStringMember(id) ||
          !isNonBlankStringMember(label) ||
          columns.kind !== 'value' ||
          !isGridColumns(columns.value) ||
          !isDenseNonEmptyArrayMember(items)
        ) {
          return [
            makeDefect('invalid-presentation-grid', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        if (
          key.kind !== 'value' ||
          key.value !== presentationEntryKey(owner, ['grid', id.value])
        ) {
          return [
            makeDefect('invalid-presentation-entry-key', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        if (containerIds.has(id.value)) {
          return [
            makeDefect('duplicate-presentation-container-id', {
              presentationIndexPath: frame.path,
            }),
          ];
        }
        containerIds.add(id.value);
        active.add(entry);
        stack.push({ phase: 'exit', value: entry });
        for (
          let index = (readOwnArrayLength(items.value) ?? 0) - 1;
          index >= 0;
          index -= 1
        ) {
          const item = readOwnDataMember(items.value, String(index));
          stack.push({
            phase: 'grid-item',
            value: item.kind === 'value' ? item.value : undefined,
            path: Object.freeze([...frame.path, index]),
            gridId: id.value,
            columns: columns.value,
            itemIndex: index,
          });
        }
        continue;
      }

      const children = readOwnDataMember(entry, 'children');
      const columns = readOwnDataMember(entry, 'columns');
      const spans = readOwnDataMember(entry, 'spans');
      if (
        !isNonEmptyStringMember(id) ||
        !isNonBlankStringMember(label) ||
        !isDenseNonEmptyArrayMember(children) ||
        ((columns.kind !== 'missing' || spans.kind !== 'missing') &&
          (columns.kind !== 'value' ||
            !validSectionSpans(columns.value, spans, children.value)))
      ) {
        return [
          makeDefect('invalid-presentation-section', {
            presentationIndexPath: frame.path,
          }),
        ];
      }
      if (
        key.kind !== 'value' ||
        key.value !== presentationEntryKey(owner, ['section', id.value])
      ) {
        return [
          makeDefect('invalid-presentation-section-key', {
            presentationIndexPath: frame.path,
          }),
        ];
      }
      if (containerIds.has(id.value)) {
        return [
          makeDefect('duplicate-presentation-section-id', {
            presentationIndexPath: frame.path,
          }),
        ];
      }
      containerIds.add(id.value);
      active.add(entry);
      stack.push({ phase: 'exit', value: entry });
      pushEntries(children.value, frame.path);
    }
    if (
      options?.requireComplete !== false &&
      readValue(definition, 'unlisted') !== 'omit' &&
      seen.size !== requiredCount
    )
      return [makeDefect('missing-presented-node')];
    return [];
  } catch {
    return [
      makeDefect(
        'inspection-failed',
        currentPath === undefined ? {} : { presentationIndexPath: currentPath },
      ),
    ];
  }
}

function presentationEntryKey(
  owner: PresentationOwner | undefined,
  suffix: readonly (string | number)[],
): string {
  return JSON.stringify(
    owner === undefined ? suffix : ['presentation', owner.key, ...suffix],
  );
}

function collectLocalPresentationDefects(
  nodes: readonly unknown[],
): readonly NestedDefinitionDefect[] {
  type OwnerFrame =
    | { readonly kind: 'node'; readonly value: unknown }
    | {
        readonly kind: 'template';
        readonly value: unknown;
        readonly collectionPath: readonly string[];
      };
  const stack: OwnerFrame[] = [];
  const defects: NestedDefinitionDefect[] = [];
  const seen = new Set<object>();
  const pushNodes = (
    values: readonly unknown[],
    kind: OwnerFrame['kind'],
    collectionPath?: readonly string[],
  ): void => {
    for (
      let index = (readOwnArrayLength(values) ?? 0) - 1;
      index >= 0;
      index -= 1
    ) {
      const member = readOwnDataMember(values, String(index));
      const value = member.kind === 'value' ? member.value : undefined;
      stack.push(
        kind === 'node'
          ? { kind, value }
          : {
              kind,
              value,
              collectionPath: collectionPath ?? Object.freeze([]),
            },
      );
    }
  };
  pushNodes(nodes, 'node');
  while (stack.length > 0) {
    const frame = stack.pop();
    if (frame === undefined || !isOrdinaryObject(frame.value)) continue;
    if (seen.has(frame.value)) continue;
    seen.add(frame.value);
    const nodeKind = readValue(frame.value, 'kind');
    const children = readValue(frame.value, 'children');
    if (frame.kind === 'node' && nodeKind === 'object') {
      const path = copyStringDataPath(readValue(frame.value, 'path'));
      if (path === undefined || !Array.isArray(children)) continue;
      defects.push(
        ...collectPresentationDefects(frame.value, children, {
          kind: 'object',
          path,
          key: ['object', path],
        }),
      );
      if (defects.some((defect) => defect.reason === 'inspection-failed'))
        return Object.freeze(defects);
      pushNodes(children, 'node');
      continue;
    }
    if (frame.kind === 'node' && nodeKind === 'array') {
      const path = copyStringDataPath(readValue(frame.value, 'path'));
      const item = readValue(frame.value, 'item');
      if (path === undefined || !isOrdinaryObject(item)) continue;
      const itemChildren = readValue(item, 'children');
      if (!Array.isArray(itemChildren)) continue;
      defects.push(
        ...collectPresentationDefects(item, itemChildren, {
          kind: 'item',
          path,
          templatePath: [],
          key: ['item-template', path],
        }),
      );
      if (defects.some((defect) => defect.reason === 'inspection-failed'))
        return Object.freeze(defects);
      pushNodes(itemChildren, 'template', path);
      continue;
    }
    if (frame.kind === 'template' && nodeKind === 'array') {
      const item = readValue(frame.value, 'item');
      if (!isOrdinaryObject(item)) continue;
      const itemChildren = readValue(item, 'children');
      if (!Array.isArray(itemChildren)) continue;
      defects.push(
        ...collectPresentationDefects(item, itemChildren, {
          kind: 'item',
          path: frame.collectionPath,
          templatePath:
            copyStringDataPath(readValue(frame.value, 'relativePath')) ?? [],
          key: ['item-template', frame.collectionPath],
        }),
      );
      if (defects.some((defect) => defect.reason === 'inspection-failed'))
        return Object.freeze(defects);
      pushNodes(itemChildren, 'template', frame.collectionPath);
      continue;
    }
    if (frame.kind === 'template' && nodeKind === 'object') {
      const relativePath = copyStringDataPath(
        readValue(frame.value, 'relativePath'),
      );
      if (relativePath === undefined || !Array.isArray(children)) continue;
      defects.push(
        ...collectPresentationDefects(frame.value, children, {
          kind: 'template-object',
          path: frame.collectionPath,
          templatePath: relativePath,
          key: ['item-template-object', frame.collectionPath, relativePath],
        }),
      );
      pushNodes(children, 'template', frame.collectionPath);
    }
  }
  return Object.freeze(defects);
}

function isDenseNonEmptyArrayMember(
  member: ReturnType<typeof readOwnDataMember>,
): member is { readonly kind: 'value'; readonly value: readonly unknown[] } {
  if (
    member.kind !== 'value' ||
    !Array.isArray(member.value) ||
    (readOwnArrayLength(member.value) ?? 0) === 0
  ) {
    return false;
  }
  for (
    let index = 0;
    index < (readOwnArrayLength(member.value) ?? 0);
    index += 1
  ) {
    if (readOwnDataMember(member.value, String(index)).kind !== 'value')
      return false;
  }
  return true;
}

function isNonEmptyStringMember(
  member: ReturnType<typeof readOwnDataMember>,
): member is { readonly kind: 'value'; readonly value: string } {
  return (
    member.kind === 'value' &&
    typeof member.value === 'string' &&
    member.value.length > 0
  );
}

function isNonBlankStringMember(
  member: ReturnType<typeof readOwnDataMember>,
): member is { readonly kind: 'value'; readonly value: string } {
  return (
    member.kind === 'value' &&
    typeof member.value === 'string' &&
    member.value.trim().length > 0
  );
}

function validSectionSpans(
  columns: unknown,
  spans: ReturnType<typeof readOwnDataMember>,
  children: readonly unknown[],
) {
  return (
    isGridColumns(columns) &&
    isDenseNonEmptyArrayMember(spans) &&
    readOwnArrayLength(spans.value) === readOwnArrayLength(children) &&
    copyOwnArray(spans.value).every((span) => isGridSpan(span, columns))
  );
}

function isGridColumns(value: unknown): value is 1 | 2 | 3 | 4 {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 4
  );
}

function isGridSpan(value: unknown, columns: 1 | 2 | 3 | 4): boolean {
  return isGridColumns(value) && value <= columns;
}

type InspectedNode =
  | {
      readonly success: true;
      readonly kind: 'field';
      readonly key: string;
      readonly path: readonly string[];
    }
  | {
      readonly success: true;
      readonly kind: 'object';
      readonly key: string;
      readonly path: readonly string[];
      readonly children: readonly unknown[];
    }
  | {
      readonly success: true;
      readonly kind: 'discriminated-object';
      readonly key: string;
      readonly path: readonly string[];
      readonly children: readonly unknown[];
    }
  | {
      readonly success: true;
      readonly kind: 'array';
      readonly key: string;
      readonly path: readonly string[];
      readonly identityProperty: string;
      readonly item: {
        readonly children: readonly unknown[];
        readonly fields: readonly unknown[];
      };
    }
  | {
      readonly success: false;
      readonly reason: NestedDefinitionReason;
      readonly path?: readonly string[];
      readonly member?: NestedDefinitionDefect['member'];
      readonly expected?: string;
      readonly actualType?: string;
      readonly actualValue?: unknown;
      readonly members?:
        readonly ['nullable', 'choices'] | readonly ['fixedValue', 'choices'];
      readonly alternativeIndex?: number;
      readonly childIndex?: number;
    };

function inspectDiscriminatedObjectNode(
  node: object,
  parentPath: readonly string[] | undefined,
): InspectedNode {
  const name = readValue(node, 'name');
  const key = readValue(node, 'key');
  const path = copyStringDataPath(readValue(node, 'path'));
  if (
    typeof name !== 'string' ||
    typeof key !== 'string' ||
    path === undefined ||
    typeof readValue(node, 'required') !== 'boolean' ||
    typeof readValue(node, 'label') !== 'string' ||
    path.at(-1) !== name ||
    key !== canonicalDataPathKey(path) ||
    (parentPath !== undefined &&
      !sameDataPath(path.slice(0, -1), parentPath)) ||
    !validOptionalText(node, 'description') ||
    !validOptionalText(node, 'hint') ||
    !validOptionalText(node, 'tooltip')
  ) {
    return {
      success: false,
      reason: 'invalid-discriminated-object',
      ...(path === undefined ? {} : { path }),
      member: 'kind',
    };
  }

  const discriminator = readOwnDataMember(node, 'discriminator');
  if (
    discriminator.kind !== 'value' ||
    typeof discriminator.value !== 'string'
  ) {
    return {
      success: false,
      reason: 'invalid-discriminated-object',
      path,
      member: 'discriminator',
    };
  }

  const childrenMember = readOwnDataMember(node, 'children');
  if (childrenMember.kind !== 'value' || !Array.isArray(childrenMember.value)) {
    return {
      success: false,
      reason: 'invalid-discriminated-object',
      path,
      member: 'children',
    };
  }
  const children = childrenMember.value;
  const directByName = new Map<string, { value: object; index: number }>();
  for (let index = 0; index < children.length; index += 1) {
    const child = readOwnDataMember(children, String(index));
    if (child.kind !== 'value' || !isOrdinaryObject(child.value)) {
      return {
        success: false,
        reason: 'invalid-discriminated-object',
        path,
        member: 'children',
        childIndex: index,
      };
    }
    const childName = readValue(child.value, 'name');
    const childPath = copyStringDataPath(readValue(child.value, 'path'));
    if (
      typeof childName !== 'string' ||
      childPath === undefined ||
      !sameDataPath(childPath, [...path, childName])
    ) {
      return {
        success: false,
        reason: 'invalid-discriminated-object',
        path,
        member: 'children',
        childIndex: index,
      };
    }
    if (directByName.has(childName)) {
      return {
        success: false,
        reason: 'inconsistent-alternative-projection',
        path,
        member: 'children',
        childIndex: index,
      };
    }
    directByName.set(childName, { value: child.value, index });
  }

  const discriminatorChild = directByName.get(discriminator.value);
  if (discriminatorChild === undefined) {
    return {
      success: false,
      reason: 'invalid-discriminated-object',
      path,
      member: 'discriminator',
    };
  }
  const discriminatorDefinition = discriminatorChild.value;
  const choices = readOwnDataMember(discriminatorDefinition, 'choices');
  if (
    readValue(discriminatorDefinition, 'kind') !== 'string' ||
    readValue(discriminatorDefinition, 'required') !== true ||
    readValue(discriminatorDefinition, 'nullable') !== false ||
    readOwnDataMember(discriminatorDefinition, 'fixedValue').kind !==
      'missing' ||
    choices.kind !== 'value' ||
    !Array.isArray(choices.value) ||
    choices.value.length < 2 ||
    !validStringField(discriminatorDefinition)
  ) {
    return {
      success: false,
      reason: 'invalid-discriminated-object',
      path,
      member: 'discriminator',
      childIndex: discriminatorChild.index,
    };
  }
  const choiceValues: string[] = [];
  for (
    let index = 0;
    index < (readOwnArrayLength(choices.value) ?? 0);
    index += 1
  ) {
    const choice = readOwnDataMember(choices.value, String(index));
    if (choice.kind !== 'value' || !isOrdinaryObject(choice.value)) {
      return {
        success: false,
        reason: 'invalid-discriminated-object',
        path,
        member: 'discriminator',
        childIndex: discriminatorChild.index,
      };
    }
    const value = readValue(choice.value, 'value');
    if (typeof value !== 'string') {
      return {
        success: false,
        reason: 'invalid-discriminated-object',
        path,
        member: 'discriminator',
        childIndex: discriminatorChild.index,
      };
    }
    choiceValues.push(value);
  }

  const alternatives = readOwnDataMember(node, 'alternatives');
  if (
    alternatives.kind !== 'value' ||
    !Array.isArray(alternatives.value) ||
    alternatives.value.length < 2
  ) {
    return {
      success: false,
      reason: 'invalid-object-alternative',
      path,
      member: 'alternatives',
    };
  }
  const inspectedAlternatives: Array<{
    readonly value: string;
    readonly children: readonly unknown[];
  }> = [];
  for (
    let alternativeIndex = 0;
    alternativeIndex < alternatives.value.length;
    alternativeIndex += 1
  ) {
    const alternativeMember = readOwnDataMember(
      alternatives.value,
      String(alternativeIndex),
    );
    if (
      alternativeMember.kind !== 'value' ||
      !isOrdinaryObject(alternativeMember.value)
    ) {
      return {
        success: false,
        reason: 'invalid-object-alternative',
        path,
        member: 'alternatives',
        alternativeIndex,
      };
    }
    const alternative = alternativeMember.value;
    const discriminatorValue = readOwnDataMember(
      alternative,
      'discriminatorValue',
    );
    const alternativeChildren = readOwnDataMember(alternative, 'children');
    if (
      discriminatorValue.kind !== 'value' ||
      typeof discriminatorValue.value !== 'string'
    ) {
      return {
        success: false,
        reason: 'invalid-object-alternative',
        path,
        member: 'discriminatorValue',
        alternativeIndex,
      };
    }
    if (
      alternativeChildren.kind !== 'value' ||
      !Array.isArray(alternativeChildren.value)
    ) {
      return {
        success: false,
        reason: 'invalid-object-alternative',
        path,
        member: 'children',
        alternativeIndex,
      };
    }
    inspectedAlternatives.push({
      value: discriminatorValue.value,
      children: alternativeChildren.value,
    });
  }
  if (inspectedAlternatives.length !== choiceValues.length) {
    return {
      success: false,
      reason: 'inconsistent-alternative-projection',
      path,
      member: 'alternatives',
    };
  }
  for (
    let alternativeIndex = 0;
    alternativeIndex < inspectedAlternatives.length;
    alternativeIndex += 1
  ) {
    if (
      inspectedAlternatives[alternativeIndex]?.value !==
      choiceValues[alternativeIndex]
    ) {
      return {
        success: false,
        reason: 'inconsistent-alternative-projection',
        path,
        member: 'discriminatorValue',
        alternativeIndex,
      };
    }
  }

  const owned = new Set<string>();
  for (
    let alternativeIndex = 0;
    alternativeIndex < inspectedAlternatives.length;
    alternativeIndex += 1
  ) {
    const alternativeChildren = inspectedAlternatives[alternativeIndex]
      ?.children as readonly unknown[];
    const local = new Set<string>();
    let previousDefinitionIndex = -1;
    for (
      let childIndex = 0;
      childIndex < alternativeChildren.length;
      childIndex += 1
    ) {
      const child = readOwnDataMember(alternativeChildren, String(childIndex));
      const direct =
        child.kind === 'value' && typeof child.value === 'string'
          ? directByName.get(child.value)
          : undefined;
      if (
        child.kind !== 'value' ||
        typeof child.value !== 'string' ||
        child.value === discriminator.value ||
        direct === undefined ||
        local.has(child.value) ||
        direct.index <= previousDefinitionIndex
      ) {
        return {
          success: false,
          reason: 'invalid-object-alternative',
          path,
          member: 'children',
          alternativeIndex,
          childIndex,
        };
      }
      previousDefinitionIndex = direct.index;
      if (owned.has(child.value)) {
        return {
          success: false,
          reason: 'inconsistent-alternative-projection',
          path,
          member: 'children',
          alternativeIndex,
          childIndex,
        };
      }
      local.add(child.value);
      owned.add(child.value);
    }
  }

  type Scan =
    | {
        readonly phase: 'enter';
        readonly value: unknown;
        readonly parentPath: readonly string[];
        readonly childIndex: number;
      }
    | { readonly phase: 'exit'; readonly value: object };
  const scan: Scan[] = [];
  for (let index = children.length - 1; index >= 0; index -= 1) {
    const child = readOwnDataMember(children, String(index));
    scan.push({
      phase: 'enter',
      value: child.kind === 'value' ? child.value : undefined,
      parentPath: path,
      childIndex: index,
    });
  }
  const seen = new Set<object>();
  const seenKeys = new Set<string>();
  const active = new Set<object>();
  while (scan.length > 0) {
    const entry = scan.pop();
    if (entry === undefined) break;
    if (entry.phase === 'exit') {
      active.delete(entry.value);
      continue;
    }
    if (!isOrdinaryObject(entry.value)) {
      return {
        success: false,
        reason: 'invalid-discriminated-object',
        path,
        member: 'children',
        childIndex: entry.childIndex,
      };
    }
    if (active.has(entry.value) || seen.has(entry.value)) {
      return {
        success: false,
        reason: 'inconsistent-alternative-projection',
        path,
        member: 'children',
        childIndex: entry.childIndex,
      };
    }
    seen.add(entry.value);
    const kind = readValue(entry.value, 'kind');
    if (
      kind === 'array' ||
      kind === 'string-enum-array' ||
      kind === 'structured-value' ||
      kind === 'primitive-array' ||
      kind === 'discriminated-object'
    ) {
      return {
        success: false,
        reason: 'invalid-discriminated-object',
        path,
        member: 'children',
        childIndex: entry.childIndex,
      };
    }
    for (const member of ['visibleWhen', 'enabledWhen'] as const) {
      if (readOwnDataMember(entry.value, member).kind !== 'missing') {
        return {
          success: false,
          reason: 'invalid-discriminated-object',
          path,
          member,
          childIndex: entry.childIndex,
        };
      }
    }
    const inspectedChild = inspectNode(entry.value, entry.parentPath, true);
    if (!inspectedChild.success) {
      return {
        success: false,
        reason: 'invalid-discriminated-object',
        path,
        member: 'children',
        childIndex: entry.childIndex,
      };
    }
    if (seenKeys.has(inspectedChild.key)) {
      return {
        success: false,
        reason: 'inconsistent-alternative-projection',
        path,
        member: 'children',
        childIndex: entry.childIndex,
      };
    }
    seenKeys.add(inspectedChild.key);
    if (inspectedChild.kind !== 'object') continue;
    active.add(entry.value);
    scan.push({ phase: 'exit', value: entry.value });
    for (
      let index = inspectedChild.children.length - 1;
      index >= 0;
      index -= 1
    ) {
      const child = readOwnDataMember(inspectedChild.children, String(index));
      scan.push({
        phase: 'enter',
        value: child.kind === 'value' ? child.value : undefined,
        parentPath: inspectedChild.path,
        childIndex: entry.childIndex,
      });
    }
  }

  return {
    success: true,
    kind: 'discriminated-object',
    key,
    path,
    children,
  };
}

function inspectNode(
  node: object,
  parentPath: readonly string[] | undefined,
  allowCollections: boolean,
): InspectedNode {
  const kind = readValue(node, 'kind');
  const name = readValue(node, 'name');
  const key = readValue(node, 'key');
  const rawPath = readValue(node, 'path');
  const path = copyStringDataPath(rawPath);
  const required = readValue(node, 'required');
  const label = readValue(node, 'label');

  if (kind === 'array' && !allowCollections) {
    return {
      success: false,
      reason: 'invalid-node',
      ...(path === undefined ? {} : { path }),
    };
  }

  if (
    typeof kind !== 'string' ||
    ![
      'object',
      'array',
      'string',
      'number',
      'boolean',
      'string-enum-array',
      'primitive-array',
      'structured-value',
    ].includes(kind) ||
    typeof name !== 'string' ||
    typeof key !== 'string' ||
    path === undefined ||
    typeof required !== 'boolean' ||
    typeof label !== 'string' ||
    path.at(-1) !== name ||
    key !== canonicalDataPathKey(path) ||
    (parentPath !== undefined &&
      !sameDataPath(path.slice(0, -1), parentPath)) ||
    !validOptionalText(node, 'description') ||
    !validOptionalText(node, 'hint') ||
    !validOptionalText(node, 'tooltip')
  ) {
    return {
      success: false,
      reason:
        kind === 'array'
          ? 'invalid-array-node'
          : kind === 'primitive-array'
            ? 'invalid-primitive-array-field'
            : kind === 'string-enum-array'
              ? 'invalid-string-enum-array-field'
              : 'invalid-node',
      ...(path === undefined ? {} : { path }),
    };
  }

  if (kind === 'object') {
    const children = readValue(node, 'children');
    if (!Array.isArray(children)) {
      return { success: false, reason: 'invalid-node', path };
    }
    return { success: true, kind: 'object', key, path, children };
  }

  if (kind === 'array') {
    const identity = readValue(node, 'identity');
    if (!isOrdinaryObject(identity)) {
      return { success: false, reason: 'invalid-array-node', path };
    }
    const identityProperty = readValue(identity, 'property');
    if (typeof identityProperty !== 'string') {
      return { success: false, reason: 'invalid-item-identity', path };
    }
    const item = readValue(node, 'item');
    if (!isOrdinaryObject(item)) {
      return { success: false, reason: 'invalid-array-node', path };
    }
    if (readValue(item, 'kind') !== 'item-template') {
      return { success: false, reason: 'invalid-item-template', path };
    }
    const children = readValue(item, 'children');
    const fields = readValue(item, 'fields');
    if (!Array.isArray(children) || !Array.isArray(fields)) {
      return { success: false, reason: 'invalid-item-template', path };
    }
    return {
      success: true,
      kind: 'array',
      key,
      path,
      identityProperty,
      item: { children, fields },
    };
  }

  if (kind === 'structured-value')
    return validStructuredField(node)
      ? { success: true, kind: 'field', key, path }
      : { success: false, reason: 'invalid-node', path };
  if (kind === 'primitive-array') {
    for (const memberName of [
      'nullable',
      'itemType',
      'placeholder',
      'fixedValue',
      'visibleWhen',
      'enabledWhen',
      'choices',
    ] as const) {
      const member = readOwnDataMember(node, memberName);
      const valid =
        memberName === 'nullable'
          ? member.kind === 'value' && member.value === false
          : memberName === 'itemType'
            ? member.kind === 'value' &&
              (member.value === 'string' || member.value === 'number')
            : member.kind === 'missing';
      if (!valid)
        return {
          success: false,
          reason: 'invalid-primitive-array-field',
          path,
          member: memberName,
          expected:
            memberName === 'nullable'
              ? 'false'
              : memberName === 'itemType'
                ? 'string or number'
                : 'absent',
          actualType:
            member.kind === 'value' ? actualType(member.value) : member.kind,
        };
    }
    return { success: true, kind: 'field', key, path };
  }
  if (kind === 'string-enum-array') {
    const defect = inspectStringEnumArrayField(node);
    return defect === undefined
      ? { success: true, kind: 'field', key, path }
      : {
          success: false,
          reason: 'invalid-string-enum-array-field',
          path,
          ...defect,
        };
  }

  if (!validOptionalText(node, 'placeholder')) {
    return { success: false, reason: 'invalid-node', path };
  }
  const nullableDefect = inspectNullableCapability(node);
  if (nullableDefect !== undefined) {
    return { success: false, path, ...nullableDefect };
  }
  if (kind === 'string' && !validStringField(node)) {
    return { success: false, reason: 'invalid-node', path };
  }
  if (kind === 'number' && !validNumberField(node)) {
    return { success: false, reason: 'invalid-node', path };
  }
  const fixedValueDefect = inspectFixedValueCapability(
    node,
    kind as 'string' | 'number' | 'boolean',
  );
  if (fixedValueDefect !== undefined) {
    return { success: false, path, ...fixedValueDefect };
  }
  return { success: true, kind: 'field', key, path };
}

interface TemplateEnterFrame {
  readonly phase: 'enter';
  readonly value: unknown;
  readonly indexPath: readonly number[];
  readonly parentPath?: readonly string[];
}

interface TemplateExitFrame {
  readonly phase: 'exit';
  readonly value: object;
}

type TemplateFrame = TemplateEnterFrame | TemplateExitFrame;

function collectTemplateDefects(
  children: readonly unknown[],
  fields: readonly unknown[],
  collectionPath: readonly string[],
  identityProperty: string,
  conditionTargets: DefinitionTemplateConditionTarget[],
  childCollectionPath?: readonly string[],
): readonly NestedDefinitionDefect[] {
  let reflectionLocators: Omit<NestedDefinitionDefect, 'reason'> = {
    path: collectionPath,
  };
  const defects: NestedDefinitionDefect[] = [];
  try {
    const leaves: object[] = [];
    const leafIndexPaths: (readonly number[])[] = [];
    const firstIdentity = new Map<object, readonly number[]>();
    const active = new Map<object, readonly number[]>();
    const firstPath = new Map<string, readonly number[]>();
    const stack: TemplateFrame[] = [];

    for (
      let index = (readOwnArrayLength(children) ?? 0) - 1;
      index >= 0;
      index -= 1
    ) {
      stack.push({
        phase: 'enter',
        get value() {
          const member = readOwnDataMember(children, String(index));
          return member.kind === 'value' ? member.value : undefined;
        },
        indexPath: Object.freeze([index]),
      });
    }

    while (stack.length > 0) {
      const frame = stack.pop();
      if (frame === undefined) break;
      if (frame.phase === 'exit') {
        active.delete(frame.value);
        continue;
      }
      reflectionLocators = {
        path: collectionPath,
        templateIndexPath: frame.indexPath,
      };
      const frameValue = frame.value;
      if (!isOrdinaryObject(frameValue)) {
        defects.push(
          makeDefect('invalid-item-template', {
            templateIndexPath: frame.indexPath,
            path: collectionPath,
          }),
        );
        continue;
      }
      const template = frameValue;
      const activeIndex = active.get(template);
      if (activeIndex !== undefined) {
        defects.push(
          makeDefect('cyclic-template', {
            templateIndexPath: frame.indexPath,
            firstTemplateIndexPath: activeIndex,
            path: collectionPath,
          }),
        );
        continue;
      }
      const firstIndex = firstIdentity.get(template);
      if (firstIndex !== undefined) {
        defects.push(
          makeDefect('reused-template', {
            templateIndexPath: frame.indexPath,
            firstTemplateIndexPath: firstIndex,
            path: collectionPath,
          }),
        );
        continue;
      }

      const inspected = inspectTemplateNode(
        template,
        collectionPath,
        frame.parentPath,
        childCollectionPath,
      );
      if (!inspected.success) {
        defects.push(
          makeDefect(inspected.reason, {
            templateIndexPath: frame.indexPath,
            path: collectionPath,
            ...(inspected.relativePath === undefined
              ? {}
              : { relativePath: inspected.relativePath }),
            ...(inspected.member === undefined
              ? {}
              : { member: inspected.member }),
            ...(inspected.expected === undefined
              ? {}
              : { expected: inspected.expected }),
            ...(inspected.actualType === undefined
              ? {}
              : { actualType: inspected.actualType }),
            ...(Object.hasOwn(inspected, 'actualValue')
              ? { actualValue: inspected.actualValue }
              : {}),
            ...(inspected.members === undefined
              ? {}
              : { members: inspected.members }),
          }),
        );
        if (
          inspected.reason === 'invalid-field-nullable' ||
          inspected.reason === 'invalid-field-fixed-value' ||
          inspected.reason === 'incompatible-field-capabilities'
        ) {
          leaves.push(template);
          leafIndexPaths.push(frame.indexPath);
        }
        continue;
      }

      const duplicateIndex = firstPath.get(inspected.key);
      if (duplicateIndex !== undefined) {
        defects.push(
          makeDefect('duplicate-template-path', {
            templateIndexPath: frame.indexPath,
            firstTemplateIndexPath: duplicateIndex,
            path: collectionPath,
            relativePath: inspected.relativePath,
          }),
        );
        continue;
      }

      firstIdentity.set(template, frame.indexPath);
      firstPath.set(inspected.key, frame.indexPath);
      active.set(template, frame.indexPath);
      stack.push({ phase: 'exit', value: template });

      if (
        inspected.relativePath.length === 1 &&
        inspected.relativePath[0] === identityProperty
      ) {
        defects.push(
          makeDefect('identity-template-overlap', {
            templateIndexPath: frame.indexPath,
            path: collectionPath,
            relativePath: inspected.relativePath,
          }),
        );
      }

      if (inspected.kind === 'array') {
        const childDefects = collectTemplateDefects(
          inspected.children,
          inspected.fields,
          collectionPath,
          inspected.identityProperty,
          conditionTargets,
          inspected.relativePath,
        );
        for (const defect of childDefects) {
          const {
            templateIndexPath,
            firstTemplateIndexPath,
            relativePath,
            ...rest
          } = defect;
          defects.push(
            Object.freeze({
              ...rest,
              templateIndexPath: frame.indexPath,
              relativePath: inspected.relativePath,
              ...(templateIndexPath === undefined
                ? {}
                : { childTemplateIndexPath: templateIndexPath }),
              ...(firstTemplateIndexPath === undefined
                ? {}
                : { firstChildTemplateIndexPath: firstTemplateIndexPath }),
              ...(relativePath === undefined
                ? {}
                : { childRelativePath: relativePath }),
            }),
          );
        }
        if (
          childDefects.some((defect) => defect.reason === 'inspection-failed')
        )
          return Object.freeze(defects);
        continue;
      }

      if (inspected.kind === 'field') {
        leaves.push(template);
        leafIndexPaths.push(frame.indexPath);
        const conditions = captureConditionMembers(template);
        if (
          conditions.visibleWhen !== undefined ||
          conditions.enabledWhen !== undefined
        ) {
          conditionTargets.push({
            field: template,
            ...(childCollectionPath === undefined ? { siblings: leaves } : {}),
            templateIndexPath: frame.indexPath,
            relativePath: inspected.relativePath,
            ...conditions,
          });
        }
        continue;
      }
      for (
        let index = (readOwnArrayLength(inspected.children) ?? 0) - 1;
        index >= 0;
        index -= 1
      ) {
        stack.push({
          phase: 'enter',
          get value() {
            const member = readOwnDataMember(inspected.children, String(index));
            return member.kind === 'value' ? member.value : undefined;
          },
          indexPath: Object.freeze([...frame.indexPath, index]),
          parentPath: inspected.relativePath,
        });
      }
    }

    reflectionLocators = { path: collectionPath };
    if ((readOwnArrayLength(fields) ?? 0) !== leaves.length) {
      const fieldIndex = Math.min(
        readOwnArrayLength(fields) ?? 0,
        leaves.length,
      );
      const templateIndexPath = leafIndexPaths[fieldIndex];
      defects.push(
        makeDefect('inconsistent-template-leaf-projection', {
          fieldIndex,
          path: collectionPath,
          ...(templateIndexPath === undefined ? {} : { templateIndexPath }),
        }),
      );
    }
    const comparableLength = Math.min(
      readOwnArrayLength(fields) ?? 0,
      leaves.length,
    );
    for (let index = 0; index < comparableLength; index += 1) {
      reflectionLocators = { path: collectionPath, fieldIndex: index };
      const member = readOwnDataMember(fields, String(index));
      if (member.kind !== 'value' || member.value !== leaves[index]) {
        const templateIndexPath = leafIndexPaths[index];
        defects.push(
          makeDefect('inconsistent-template-leaf-projection', {
            fieldIndex: index,
            path: collectionPath,
            ...(templateIndexPath === undefined ? {} : { templateIndexPath }),
          }),
        );
      }
    }
    return defects;
  } catch {
    return Object.freeze([
      ...defects,
      makeDefect('inspection-failed', reflectionLocators),
    ]);
  }
}

type InspectedTemplateNode =
  | {
      readonly success: true;
      readonly kind: 'array';
      readonly key: string;
      readonly relativePath: readonly string[];
      readonly identityProperty: string;
      readonly children: readonly unknown[];
      readonly fields: readonly unknown[];
    }
  | {
      readonly success: true;
      readonly kind: 'field';
      readonly key: string;
      readonly relativePath: readonly string[];
    }
  | {
      readonly success: true;
      readonly kind: 'object';
      readonly key: string;
      readonly relativePath: readonly string[];
      readonly children: readonly unknown[];
    }
  | {
      readonly success: false;
      readonly reason: NestedDefinitionReason;
      readonly relativePath?: readonly string[];
      readonly member?: 'nullable' | 'fixedValue';
      readonly expected?: string;
      readonly actualType?: string;
      readonly actualValue?: unknown;
      readonly members?:
        readonly ['nullable', 'choices'] | readonly ['fixedValue', 'choices'];
    };

function inspectTemplateNode(
  node: object,
  collectionPath: readonly string[],
  parentPath: readonly string[] | undefined,
  childCollectionPath?: readonly string[],
): InspectedTemplateNode {
  const kind = readValue(node, 'kind');
  const name = readValue(node, 'name');
  const key = readValue(node, 'key');
  const relativePath = copyStringDataPath(readValue(node, 'relativePath'));
  const required = readValue(node, 'required');
  const label = readValue(node, 'label');

  if (kind === 'array' && childCollectionPath !== undefined) {
    return {
      success: false,
      reason: 'nested-array-template',
      ...(relativePath === undefined ? {} : { relativePath }),
    };
  }
  if (
    typeof kind !== 'string' ||
    ![
      'object',
      'array',
      'string',
      'number',
      'boolean',
      'structured-value',
    ].includes(kind) ||
    typeof name !== 'string' ||
    typeof key !== 'string' ||
    relativePath === undefined ||
    typeof required !== 'boolean' ||
    typeof label !== 'string' ||
    relativePath.at(-1) !== name ||
    key !==
      (childCollectionPath === undefined
        ? canonicalTemplateKey(collectionPath, relativePath)
        : JSON.stringify([
            'child-template',
            collectionPath,
            childCollectionPath,
            relativePath,
          ])) ||
    (parentPath !== undefined &&
      !sameDataPath(relativePath.slice(0, -1), parentPath)) ||
    !validOptionalText(node, 'description') ||
    !validOptionalText(node, 'hint') ||
    !validOptionalText(node, 'tooltip')
  ) {
    return {
      success: false,
      reason: 'invalid-item-template',
      ...(relativePath === undefined ? {} : { relativePath }),
    };
  }
  if (kind === 'array') {
    const identity = readValue(node, 'identity');
    if (!isOrdinaryObject(identity))
      return { success: false, reason: 'invalid-array-node', relativePath };
    const identityProperty = readValue(identity, 'property');
    if (typeof identityProperty !== 'string')
      return { success: false, reason: 'invalid-item-identity', relativePath };
    const item = readValue(node, 'item');
    if (!isOrdinaryObject(item) || readValue(item, 'kind') !== 'item-template')
      return { success: false, reason: 'invalid-item-template', relativePath };
    const children = readValue(item, 'children');
    const fields = readValue(item, 'fields');
    if (!Array.isArray(children) || !Array.isArray(fields))
      return { success: false, reason: 'invalid-item-template', relativePath };
    return {
      success: true,
      kind: 'array',
      key,
      relativePath,
      identityProperty,
      children,
      fields,
    };
  }
  if (kind === 'object') {
    const nestedChildren = readValue(node, 'children');
    if (!Array.isArray(nestedChildren)) {
      return {
        success: false,
        reason: 'invalid-item-template',
        relativePath,
      };
    }
    return {
      success: true,
      kind: 'object',
      key,
      relativePath,
      children: nestedChildren,
    };
  }
  if (kind === 'structured-value')
    return childCollectionPath === undefined && validStructuredField(node)
      ? { success: true, kind: 'field', key, relativePath }
      : { success: false, reason: 'invalid-item-template', relativePath };
  if (!validOptionalText(node, 'placeholder')) {
    return {
      success: false,
      reason: 'invalid-item-template',
      relativePath,
    };
  }
  const nullableDefect = inspectNullableCapability(node);
  if (nullableDefect !== undefined) {
    return { success: false, relativePath, ...nullableDefect };
  }
  if (
    (kind === 'string' && !validStringField(node)) ||
    (kind === 'number' && !validNumberField(node))
  ) {
    return {
      success: false,
      reason: 'invalid-item-template',
      relativePath,
    };
  }
  const fixedValueDefect = inspectFixedValueCapability(
    node,
    kind as 'string' | 'number' | 'boolean',
  );
  if (fixedValueDefect !== undefined) {
    return { success: false, relativePath, ...fixedValueDefect };
  }
  return { success: true, kind: 'field', key, relativePath };
}

function captureConditionMembers(node: object): {
  readonly visibleWhen: CapturedDefinitionCondition | undefined;
  readonly enabledWhen: CapturedDefinitionCondition | undefined;
} {
  const capture = (
    member: DefinitionConditionMember,
  ): CapturedDefinitionCondition | undefined => {
    const descriptor = Object.getOwnPropertyDescriptor(node, member);
    if (descriptor === undefined) return undefined;
    return 'value' in descriptor
      ? { kind: 'value', value: descriptor.value as unknown }
      : { kind: 'accessor' };
  };
  const visibleWhen = capture('visibleWhen');
  const enabledWhen = capture('enabledWhen');
  return { visibleWhen, enabledWhen };
}

function captureFieldConditionTarget(
  field: object,
  nodeIndexPath: readonly number[],
  path: readonly string[],
): DefinitionFieldConditionTarget {
  const rawKind = readValue(field, 'kind');
  const kind =
    rawKind === 'number'
      ? (readValue(field, 'numericType') as 'number' | 'integer')
      : (rawKind as 'string' | 'boolean');
  const nullable = readValue(field, 'nullable') === true;
  const fixed = readOwnDataMember(field, 'fixedValue').kind === 'value';
  return {
    field,
    nodeIndexPath,
    path,
    kind,
    nullable,
    fixed,
    ...captureConditionMembers(field),
  };
}

function collectDefinitionConditionShapeDefects(
  fields: readonly DefinitionFieldConditionTarget[],
  templates: readonly DefinitionTemplateConditionTarget[],
  detached: DetachedDefinitionCondition[],
  defects: NestedDefinitionDefect[],
): void {
  for (const target of fields) {
    for (const member of ['visibleWhen', 'enabledWhen'] as const) {
      const capture = target[member];
      if (capture === undefined) continue;
      const condition = inspectDefinitionConditionShape(
        capture,
        target,
        member,
        defects,
      );
      if (condition !== undefined) detached.push(condition);
    }
  }
  for (const target of templates) {
    for (const member of ['visibleWhen', 'enabledWhen'] as const) {
      const captured = target[member];
      if (!captured) continue;
      if (
        member === 'visibleWhen' &&
        target.siblings &&
        captured.kind === 'value' &&
        isOrdinaryObject(captured.value) &&
        readValue(captured.value, 'sourceScope') === 'item' &&
        readValue(target.field, 'kind') !== 'structured-value'
      ) {
        const predicate = captured.value;
        const path = copyStringDataPath(readValue(predicate, 'sourcePath'));
        const equals = readValue(predicate, 'equals');
        const source =
          path &&
          target.siblings.find((f) =>
            sameDataPath(
              copyStringDataPath(readValue(f, 'relativePath')) ?? [],
              path,
            ),
          );
        if (
          source &&
          path &&
          readValue(source, 'kind') !== 'structured-value' &&
          Object.keys(predicate).length === 3 &&
          (equals === null ||
            typeof equals === 'string' ||
            typeof equals === 'boolean' ||
            (typeof equals === 'number' && Number.isFinite(equals))) &&
          definitionConditionLiteralCompatible(
            captureFieldConditionTarget(source, [], path),
            equals,
          )
        )
          continue;
      }
      defects.push(
        makeDefect('unsupported-field-condition-location', {
          templateIndexPath: target.templateIndexPath,
          relativePath: target.relativePath,
          conditionMember: member,
          conditionLocation: 'template-field',
        }),
      );
    }
  }
}

function inspectDefinitionConditionShape(
  capture: CapturedDefinitionCondition,
  target: DefinitionFieldConditionTarget,
  member: DefinitionConditionMember,
  defects: NestedDefinitionDefect[],
): DetachedDefinitionCondition | undefined {
  if (capture.kind === 'accessor') {
    pushDefinitionPredicateDefect(target, member, defects, 'member-accessor', {
      conditionExpected: 'condition object',
    });
    return undefined;
  }
  if (!isOrdinaryObject(capture.value)) {
    pushDefinitionPredicateDefect(target, member, defects, 'not-object', {
      conditionExpected: 'condition object',
      conditionActualType: actualType(capture.value),
    });
    return undefined;
  }

  const condition = capture.value;
  const family = classifyDefinitionCondition(condition);
  if (family === 'mixed') {
    pushDefinitionGroupDefect(target, member, defects, 'shape-mixed', {
      conditionDetailMember: 'condition',
      conditionExpected: 'predicate or flat condition group',
    });
    return undefined;
  }
  const detached =
    family === 'group'
      ? inspectDefinitionConditionGroup(condition, target, member, defects)
      : inspectDefinitionConditionPredicate(condition, target, member, defects);
  return detached === undefined
    ? undefined
    : Object.freeze({ target, member, condition: detached });
}

type DefinitionConditionFamily = 'predicate' | 'group' | 'mixed';

function readOwnEnumerableConditionMember(
  condition: object,
  member: 'sourcePath' | 'equals' | 'operator' | 'conditions',
): ReturnType<typeof readOwnDataMember> {
  const descriptor = Object.getOwnPropertyDescriptor(condition, member);
  if (descriptor === undefined || !descriptor.enumerable) {
    return { kind: 'missing' };
  }
  return 'value' in descriptor
    ? { kind: 'value', value: descriptor.value as unknown }
    : { kind: 'accessor' };
}

function classifyDefinitionCondition(
  condition: object,
): DefinitionConditionFamily {
  const predicate =
    readOwnEnumerableConditionMember(condition, 'sourcePath').kind !==
      'missing' ||
    readOwnEnumerableConditionMember(condition, 'equals').kind !== 'missing';
  const group =
    readOwnEnumerableConditionMember(condition, 'operator').kind !==
      'missing' ||
    readOwnEnumerableConditionMember(condition, 'conditions').kind !==
      'missing';
  if (predicate && group) return 'mixed';
  return group ? 'group' : 'predicate';
}

function pushDefinitionPredicateDefect(
  target: DefinitionFieldConditionTarget,
  member: DefinitionConditionMember,
  defects: NestedDefinitionDefect[],
  conditionReason: NonNullable<NestedDefinitionDefect['conditionReason']>,
  details: Omit<
    NestedDefinitionDefect,
    'reason' | 'nodeIndexPath' | 'path' | 'conditionMember' | 'conditionReason'
  > = {},
): void {
  defects.push(
    makeDefect('invalid-field-condition', {
      nodeIndexPath: target.nodeIndexPath,
      path: target.path,
      conditionMember: member,
      conditionReason,
      ...details,
    }),
  );
}

function pushDefinitionGroupDefect(
  target: DefinitionFieldConditionTarget,
  member: DefinitionConditionMember,
  defects: NestedDefinitionDefect[],
  conditionGroupReason: NonNullable<
    NestedDefinitionDefect['conditionGroupReason']
  >,
  details: Omit<
    NestedDefinitionDefect,
    | 'reason'
    | 'nodeIndexPath'
    | 'path'
    | 'conditionMember'
    | 'conditionGroupReason'
  > = {},
): void {
  defects.push(
    makeDefect('invalid-field-condition-group', {
      nodeIndexPath: target.nodeIndexPath,
      path: target.path,
      conditionMember: member,
      conditionGroupReason,
      ...details,
    }),
  );
}

function inspectDefinitionConditionPredicate(
  condition: object,
  target: DefinitionFieldConditionTarget,
  member: DefinitionConditionMember,
  defects: NestedDefinitionDefect[],
  conditionGroupIndex?: number,
): DetachedDefinitionConditionPredicate | undefined {
  const push = (
    reason: NonNullable<NestedDefinitionDefect['conditionReason']>,
    details: Omit<
      NestedDefinitionDefect,
      | 'reason'
      | 'nodeIndexPath'
      | 'path'
      | 'conditionMember'
      | 'conditionReason'
    > = {},
  ): void => {
    pushDefinitionPredicateDefect(target, member, defects, reason, {
      ...(conditionGroupIndex === undefined ? {} : { conditionGroupIndex }),
      ...details,
    });
  };
  let valid = true;
  let sourcePath: string[] | undefined;
  let equals: string | number | boolean | null | undefined;
  let equalsValid = false;
  const sourcePathMember = readOwnEnumerableConditionMember(
    condition,
    'sourcePath',
  );
  if (sourcePathMember.kind === 'missing') {
    valid = false;
    push('member-missing', {
      conditionDetailMember: 'sourcePath',
      conditionExpected: 'non-empty dense string path',
    });
  } else if (sourcePathMember.kind === 'accessor') {
    valid = false;
    push('member-accessor', {
      conditionDetailMember: 'sourcePath',
      conditionExpected: 'non-empty dense string path',
    });
  } else if (!Array.isArray(sourcePathMember.value)) {
    valid = false;
    push('member-invalid', {
      conditionDetailMember: 'sourcePath',
      conditionExpected: 'non-empty dense string path',
      conditionActualType: actualType(sourcePathMember.value),
    });
  } else {
    const path = sourcePathMember.value;
    const length = Object.getOwnPropertyDescriptor(path, 'length');
    if (
      length === undefined ||
      !('value' in length) ||
      !Number.isInteger(length.value) ||
      (length.value as number) <= 0
    ) {
      valid = false;
      push('member-invalid', {
        conditionDetailMember: 'sourcePath',
        conditionExpected: 'non-empty dense string path',
        conditionActualType: 'array',
        conditionActualLength:
          length !== undefined &&
          'value' in length &&
          typeof length.value === 'number'
            ? length.value
            : 0,
      });
    } else {
      sourcePath = [];
      for (let index = 0; index < length.value; index += 1) {
        const entry = Object.getOwnPropertyDescriptor(path, index);
        if (entry === undefined || !entry.enumerable) {
          valid = false;
          push('member-invalid', {
            conditionDetailMember: 'sourcePath',
            conditionExpected: 'string path segment',
            conditionIndex: index,
          });
        } else if (!('value' in entry)) {
          valid = false;
          push('member-accessor', {
            conditionDetailMember: 'sourcePath',
            conditionExpected: 'string path segment',
            conditionIndex: index,
          });
        } else if (typeof entry.value !== 'string') {
          valid = false;
          push('member-invalid', {
            conditionDetailMember: 'sourcePath',
            conditionExpected: 'string path segment',
            conditionActualType: actualType(entry.value),
            conditionIndex: index,
          });
        } else sourcePath.push(entry.value);
      }
      for (const key of Object.keys(path)) {
        if (/^(0|[1-9]\d*)$/.test(key) && Number(key) < length.value) continue;
        valid = false;
        push('member-invalid', {
          conditionDetailMember: 'sourcePath',
          conditionExpected: 'non-empty dense string path',
          conditionActualType: 'array',
          conditionPathKey: key,
        });
      }
    }
  }

  const equalsMember = readOwnEnumerableConditionMember(condition, 'equals');
  if (equalsMember.kind === 'missing') {
    valid = false;
    push('member-missing', {
      conditionDetailMember: 'equals',
      conditionExpected: 'string, finite number, boolean or null',
    });
  } else if (equalsMember.kind === 'accessor') {
    valid = false;
    push('member-accessor', {
      conditionDetailMember: 'equals',
      conditionExpected: 'string, finite number, boolean or null',
    });
  } else if (
    equalsMember.value === null ||
    typeof equalsMember.value === 'string' ||
    typeof equalsMember.value === 'boolean' ||
    (typeof equalsMember.value === 'number' &&
      Number.isFinite(equalsMember.value))
  ) {
    equals = equalsMember.value;
    equalsValid = true;
  } else {
    valid = false;
    push('member-invalid', {
      conditionDetailMember: 'equals',
      conditionExpected: 'string, finite number, boolean or null',
      conditionActualType: actualType(equalsMember.value),
    });
  }

  return valid && sourcePath !== undefined && equalsValid
    ? Object.freeze({
        kind: 'predicate',
        sourcePath: Object.freeze(sourcePath),
        equals: equals as string | number | boolean | null,
      })
    : undefined;
}

function inspectDefinitionConditionGroup(
  condition: object,
  target: DefinitionFieldConditionTarget,
  member: DefinitionConditionMember,
  defects: NestedDefinitionDefect[],
): DetachedDefinitionConditionGroup | undefined {
  const push = (
    reason: NonNullable<NestedDefinitionDefect['conditionGroupReason']>,
    details: Omit<
      NestedDefinitionDefect,
      | 'reason'
      | 'nodeIndexPath'
      | 'path'
      | 'conditionMember'
      | 'conditionGroupReason'
    > = {},
  ): void =>
    pushDefinitionGroupDefect(target, member, defects, reason, details);
  let valid = true;
  let operator: 'all' | 'any' | undefined;
  let conditionsValue: unknown;
  let conditionsReadable = false;

  const operatorMember = readOwnEnumerableConditionMember(
    condition,
    'operator',
  );
  if (operatorMember.kind === 'missing') {
    valid = false;
    push('member-missing', {
      conditionDetailMember: 'operator',
      conditionExpected: "'all' or 'any'",
    });
  } else if (operatorMember.kind === 'accessor') {
    valid = false;
    push('member-accessor', {
      conditionDetailMember: 'operator',
      conditionExpected: "'all' or 'any'",
    });
  } else if (operatorMember.value !== 'all' && operatorMember.value !== 'any') {
    valid = false;
    push('member-invalid', {
      conditionDetailMember: 'operator',
      conditionExpected: "'all' or 'any'",
      conditionActualType: actualType(operatorMember.value),
      ...(typeof operatorMember.value === 'string'
        ? { conditionActualOperator: operatorMember.value }
        : {}),
    });
  } else operator = operatorMember.value;

  const conditionsMember = readOwnEnumerableConditionMember(
    condition,
    'conditions',
  );
  if (conditionsMember.kind === 'missing') {
    valid = false;
    push('member-missing', {
      conditionDetailMember: 'conditions',
      conditionExpected: 'non-empty dense condition array',
    });
  } else if (conditionsMember.kind === 'accessor') {
    valid = false;
    push('member-accessor', {
      conditionDetailMember: 'conditions',
      conditionExpected: 'non-empty dense condition array',
    });
  } else {
    conditionsValue = conditionsMember.value;
    conditionsReadable = true;
  }

  const predicates: DetachedDefinitionConditionPredicate[] = [];
  if (conditionsReadable) {
    if (!Array.isArray(conditionsValue)) {
      valid = false;
      push('member-invalid', {
        conditionDetailMember: 'conditions',
        conditionExpected: 'non-empty dense condition array',
        conditionActualType: actualType(conditionsValue),
      });
    } else {
      if (conditionsValue.length === 0) {
        valid = false;
        push('empty', {
          conditionDetailMember: 'conditions',
          conditionExpected: 'non-empty dense condition array',
          conditionActualType: 'array',
          conditionActualLength: 0,
        });
      }
      const descriptors: Array<PropertyDescriptor | undefined> = [];
      for (let index = 0; index < conditionsValue.length; index += 1) {
        const descriptor = Object.getOwnPropertyDescriptor(
          conditionsValue,
          index,
        );
        descriptors.push(descriptor);
        if (
          descriptor === undefined ||
          !descriptor.enumerable ||
          !('value' in descriptor)
        ) {
          valid = false;
          push(
            descriptor !== undefined && !('value' in descriptor)
              ? 'member-accessor'
              : 'member-invalid',
            {
              conditionDetailMember: 'conditions',
              conditionExpected: 'non-empty dense condition array',
              conditionGroupIndex: index,
            },
          );
        }
      }
      for (const key of Object.keys(conditionsValue)) {
        if (isDefinitionConditionArrayIndex(key, conditionsValue.length)) {
          continue;
        }
        valid = false;
        push('member-invalid', {
          conditionDetailMember: 'conditions',
          conditionExpected: 'non-empty dense condition array',
          conditionGroupKey: key,
        });
      }
      for (let index = 0; index < descriptors.length; index += 1) {
        const descriptor = descriptors[index];
        if (
          descriptor === undefined ||
          !descriptor.enumerable ||
          !('value' in descriptor)
        ) {
          continue;
        }
        if (!isOrdinaryObject(descriptor.value)) {
          valid = false;
          push('member-not-object', {
            conditionDetailMember: 'condition',
            conditionExpected: 'condition object',
            conditionActualType: actualType(descriptor.value),
            conditionGroupIndex: index,
          });
          continue;
        }
        const family = classifyDefinitionCondition(descriptor.value);
        if (family === 'mixed') {
          valid = false;
          push('shape-mixed', {
            conditionDetailMember: 'condition',
            conditionExpected: 'predicate or flat condition group',
            conditionGroupIndex: index,
          });
          continue;
        }
        if (family === 'group') {
          valid = false;
          defects.push(
            makeDefect('nested-field-condition-group', {
              nodeIndexPath: target.nodeIndexPath,
              path: target.path,
              conditionMember: member,
              conditionDetailMember: 'condition',
              conditionExpected: 'non-nested condition predicate',
              conditionGroupIndex: index,
            }),
          );
          continue;
        }
        const predicate = inspectDefinitionConditionPredicate(
          descriptor.value,
          target,
          member,
          defects,
          index,
        );
        if (predicate === undefined) valid = false;
        else predicates.push(predicate);
      }
    }
  }

  return valid && operator !== undefined
    ? Object.freeze({
        kind: 'group',
        operator,
        conditions: Object.freeze(predicates),
      })
    : undefined;
}

function isDefinitionConditionArrayIndex(key: string, length: number): boolean {
  if (key.length === 0) return false;
  const index = Number(key);
  return (
    Number.isInteger(index) &&
    index >= 0 &&
    index < 4_294_967_295 &&
    index < length &&
    String(index) === key
  );
}

function collectDefinitionConditionSemanticDefects(
  conditions: readonly DetachedDefinitionCondition[],
  fields: readonly DefinitionFieldConditionTarget[],
  objectPaths: ReadonlySet<string>,
  arrayPaths: ReadonlySet<string>,
  collectionPaths: readonly (readonly string[])[],
  defects: NestedDefinitionDefect[],
): void {
  const sources = new Map(
    fields.map((field) => [canonicalDataPathKey(field.path), field] as const),
  );
  for (const condition of conditions) {
    const base = {
      nodeIndexPath: condition.target.nodeIndexPath,
      path: condition.target.path,
      conditionMember: condition.member,
    } as const;
    if (condition.member === 'enabledWhen' && condition.target.fixed) {
      defects.push(
        makeDefect('field-condition-target-incompatible', {
          ...base,
          conditionTargetCapability: 'fixed-value',
        }),
      );
      continue;
    }
    const predicates =
      condition.condition.kind === 'predicate'
        ? [condition.condition]
        : condition.condition.conditions;
    for (let index = 0; index < predicates.length; index += 1) {
      const predicate = predicates[index];
      if (predicate === undefined) continue;
      const groupLocation =
        condition.condition.kind === 'group'
          ? { conditionGroupIndex: index }
          : {};
      const sourceKey = canonicalDataPathKey(predicate.sourcePath);
      const source = sources.get(sourceKey);
      if (source === undefined) {
        const sourceReason = objectPaths.has(sourceKey)
          ? 'object'
          : arrayPaths.has(sourceKey)
            ? 'array'
            : collectionPaths.some(
                  (path) =>
                    predicate.sourcePath.length > path.length &&
                    path.every(
                      (segment, pathIndex) =>
                        predicate.sourcePath[pathIndex] === segment,
                    ),
                )
              ? 'below-collection'
              : 'unmanaged';
        defects.push(
          makeDefect('field-condition-source-not-managed', {
            ...base,
            ...groupLocation,
            sourcePath: predicate.sourcePath,
            sourceReason,
          }),
        );
        continue;
      }
      if (!definitionConditionLiteralCompatible(source, predicate.equals)) {
        defects.push(
          makeDefect('field-condition-literal-incompatible', {
            ...base,
            ...groupLocation,
            sourcePath: predicate.sourcePath,
            sourceKind: source.kind,
            sourceNullable: source.nullable,
            conditionExpected: definitionConditionExpected(source),
            conditionActualType: actualType(predicate.equals),
          }),
        );
      }
    }
  }
}

function definitionConditionLiteralCompatible(
  source: DefinitionFieldConditionTarget,
  value: string | number | boolean | null,
): boolean {
  if (value === null) return source.nullable;
  if (source.kind === 'string') return typeof value === 'string';
  if (source.kind === 'boolean') return typeof value === 'boolean';
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    (source.kind === 'number' || Number.isInteger(value))
  );
}

function definitionConditionExpected(
  source: DefinitionFieldConditionTarget,
): string {
  const primitive =
    source.kind === 'string'
      ? 'string'
      : source.kind === 'boolean'
        ? 'boolean'
        : source.kind === 'integer'
          ? 'finite integer'
          : 'finite number';
  return source.nullable ? `${primitive} or null` : primitive;
}

function inspectNullableCapability(node: object):
  | {
      readonly reason: 'invalid-field-nullable';
      readonly member: 'nullable';
      readonly actualType: string;
    }
  | {
      readonly reason: 'incompatible-field-capabilities';
      readonly members: readonly ['nullable', 'choices'];
    }
  | undefined {
  const nullable = readOwnDataMember(node, 'nullable');
  if (nullable.kind !== 'value' || typeof nullable.value !== 'boolean') {
    return {
      reason: 'invalid-field-nullable',
      member: 'nullable',
      actualType:
        nullable.kind === 'missing'
          ? 'missing'
          : nullable.kind === 'accessor'
            ? 'accessor'
            : actualType(nullable.value),
    };
  }
  if (
    nullable.value === true &&
    (readValue(node, 'kind') !== 'string' ||
      readOwnDataMember(node, 'fixedValue').kind !== 'missing')
  ) {
    const choices = readOwnDataMember(node, 'choices');
    if (
      choices.kind === 'value' &&
      Array.isArray(choices.value) &&
      (readOwnArrayLength(choices.value) ?? 0) > 0
    ) {
      return {
        reason: 'incompatible-field-capabilities',
        members: Object.freeze(['nullable', 'choices']),
      };
    }
  }
  return undefined;
}

type FixedValueDefect =
  | {
      readonly reason: 'invalid-field-fixed-value';
      readonly member: 'fixedValue';
      readonly expected: string;
      readonly actualType: string;
      readonly actualValue?: unknown;
    }
  | {
      readonly reason: 'incompatible-field-capabilities';
      readonly members: readonly ['fixedValue', 'choices'];
    };

function inspectFixedValueCapability(
  node: object,
  kind: 'string' | 'number' | 'boolean',
): FixedValueDefect | undefined {
  const fixedValue = readOwnDataMember(node, 'fixedValue');
  if (fixedValue.kind === 'missing') return undefined;

  const nullableMember = readOwnDataMember(node, 'nullable');
  const nullable =
    nullableMember.kind === 'value' && nullableMember.value === true;
  const numericType = kind === 'number' ? readValue(node, 'numericType') : kind;
  let expected: string;
  if (nullable) expected = 'compatible primitive value or null';
  else if (numericType === 'integer') expected = 'finite integer';
  else if (numericType === 'number') expected = 'finite number';
  else expected = kind;

  if (fixedValue.kind === 'accessor') {
    return {
      reason: 'invalid-field-fixed-value',
      member: 'fixedValue',
      expected,
      actualType: 'accessor',
    };
  }

  const value = fixedValue.value;
  const compatible =
    (nullable && value === null) ||
    (kind === 'string' && typeof value === 'string') ||
    (kind === 'boolean' && typeof value === 'boolean') ||
    (kind === 'number' &&
      typeof value === 'number' &&
      Number.isFinite(value) &&
      (numericType !== 'integer' || Number.isInteger(value)));
  if (!compatible) {
    const type = actualType(value);
    const safelyDescribed =
      value === null ||
      typeof value === 'string' ||
      typeof value === 'boolean' ||
      (typeof value === 'number' && Number.isFinite(value));
    return {
      reason: 'invalid-field-fixed-value',
      member: 'fixedValue',
      expected,
      actualType: type,
      ...(safelyDescribed ? { actualValue: value } : {}),
    };
  }

  if (kind === 'string') {
    const choices = readOwnDataMember(node, 'choices');
    if (
      choices.kind === 'value' &&
      Array.isArray(choices.value) &&
      !stringChoicesContain(choices.value, value)
    ) {
      return {
        reason: 'incompatible-field-capabilities',
        members: Object.freeze(['fixedValue', 'choices']),
      };
    }
  }
  return undefined;
}

function stringChoicesContain(
  choices: readonly unknown[],
  expected: unknown,
): boolean {
  for (let index = 0; index < (readOwnArrayLength(choices) ?? 0); index += 1) {
    const choice = readOwnDataMember(choices, String(index));
    if (
      choice.kind === 'value' &&
      isOrdinaryObject(choice.value) &&
      readValue(choice.value, 'value') === expected
    ) {
      return true;
    }
  }
  return false;
}

function validStringField(node: object): boolean {
  const constraints = readValue(node, 'constraints');
  if (!isOrdinaryObject(constraints)) return false;
  const format = readOwnDataMember(node, 'format');
  if (
    format.kind !== 'missing' &&
    (format.kind !== 'value' ||
      (format.value !== 'email' &&
        format.value !== 'date' &&
        format.value !== 'date-time'))
  ) {
    return false;
  }
  const choicesMember = readOwnDataMember(node, 'choices');
  if (choicesMember.kind === 'missing') return true;
  if (
    choicesMember.kind !== 'value' ||
    !Array.isArray(choicesMember.value) ||
    (readOwnArrayLength(choicesMember.value) ?? 0) === 0
  ) {
    return false;
  }
  const seen = new Set<string>();
  for (
    let index = 0;
    index < (readOwnArrayLength(choicesMember.value) ?? 0);
    index += 1
  ) {
    const choiceMember = readOwnDataMember(choicesMember.value, String(index));
    if (
      choiceMember.kind !== 'value' ||
      !isOrdinaryObject(choiceMember.value)
    ) {
      return false;
    }
    const value = readValue(choiceMember.value, 'value');
    const label = readValue(choiceMember.value, 'label');
    if (
      typeof value !== 'string' ||
      typeof label !== 'string' ||
      label.trim().length === 0 ||
      seen.has(value)
    ) {
      return false;
    }
    seen.add(value);
  }
  return true;
}

function validNumberField(node: object): boolean {
  const numericType = readValue(node, 'numericType');
  const constraints = readValue(node, 'constraints');
  const ui = readValue(node, 'ui');
  return (
    (numericType === 'number' || numericType === 'integer') &&
    isOrdinaryObject(constraints) &&
    isOrdinaryObject(ui)
  );
}

function inspectStringEnumArrayField(node: object):
  | {
      readonly member: NonNullable<NestedDefinitionDefect['member']>;
      readonly expected: string;
      readonly actualType: string;
    }
  | undefined {
  const nullable = readOwnDataMember(node, 'nullable');
  if (nullable.kind !== 'value' || nullable.value !== false) {
    return {
      member: 'nullable',
      expected: 'false',
      actualType:
        nullable.kind === 'missing'
          ? 'missing'
          : nullable.kind === 'accessor'
            ? 'accessor'
            : actualType(nullable.value),
    };
  }

  for (const memberName of [
    'placeholder',
    'fixedValue',
    'visibleWhen',
    'enabledWhen',
  ] as const) {
    const member = readOwnDataMember(node, memberName);
    if (member.kind !== 'missing') {
      return {
        member: memberName,
        expected: 'absent',
        actualType:
          member.kind === 'accessor' ? 'accessor' : actualType(member.value),
      };
    }
  }

  const choices = readOwnDataMember(node, 'choices');
  if (
    choices.kind !== 'value' ||
    !Array.isArray(choices.value) ||
    (readOwnArrayLength(choices.value) ?? 0) === 0
  ) {
    return {
      member: 'choices',
      expected: 'non-empty dense array of unique string choices',
      actualType:
        choices.kind === 'missing'
          ? 'missing'
          : choices.kind === 'accessor'
            ? 'accessor'
            : actualType(choices.value),
    };
  }

  const seen = new Set<string>();
  for (
    let index = 0;
    index < (readOwnArrayLength(choices.value) ?? 0);
    index += 1
  ) {
    const choice = readOwnDataMember(choices.value, String(index));
    if (choice.kind !== 'value' || !isOrdinaryObject(choice.value)) {
      return {
        member: `choices.${index}`,
        expected: 'ordinary choice object',
        actualType:
          choice.kind === 'missing'
            ? 'missing'
            : choice.kind === 'accessor'
              ? 'accessor'
              : actualType(choice.value),
      };
    }
    const value = readOwnDataMember(choice.value, 'value');
    if (
      value.kind !== 'value' ||
      typeof value.value !== 'string' ||
      seen.has(value.value)
    ) {
      return {
        member: `choices.${index}.value`,
        expected: 'own unique string',
        actualType:
          value.kind === 'missing'
            ? 'missing'
            : value.kind === 'accessor'
              ? 'accessor'
              : actualType(value.value),
      };
    }
    seen.add(value.value);
    const label = readOwnDataMember(choice.value, 'label');
    if (
      label.kind !== 'value' ||
      typeof label.value !== 'string' ||
      label.value.trim().length === 0
    ) {
      return {
        member: `choices.${index}.label`,
        expected: 'own non-blank string',
        actualType:
          label.kind === 'missing'
            ? 'missing'
            : label.kind === 'accessor'
              ? 'accessor'
              : actualType(label.value),
      };
    }
  }
  return undefined;
}

function validOptionalText(node: object, key: string): boolean {
  const member = readOwnDataMember(node, key);
  return (
    member.kind === 'missing' ||
    (member.kind === 'value' && typeof member.value === 'string')
  );
}

function readValue(target: object, key: string): unknown {
  const member = readOwnDataMember(target, key);
  return member.kind === 'value' ? member.value : undefined;
}

function makeDefect(
  reason: NestedDefinitionReason,
  locators: Omit<NestedDefinitionDefect, 'reason'> = {},
): NestedDefinitionDefect {
  return Object.freeze({ reason, ...locators });
}

function validStructuredField(node: object) {
  const shape = readStructuredShape(node);
  if (!shape) return false;
  const choices = readOwnDataMember(node, 'choices');
  if (choices.kind !== 'missing') {
    const expected = structuredChoiceValues(shape);
    if (
      !expected ||
      choices.kind !== 'value' ||
      !Array.isArray(choices.value) ||
      readOwnArrayLength(choices.value) !== expected.length
    )
      return false;
    const entries = choices.value;
    for (const [index, value] of expected.entries()) {
      const choice = readOwnDataMember(entries, String(index));
      if (
        choice.kind !== 'value' ||
        !isOrdinaryObject(choice.value) ||
        readValue(choice.value, 'value') !== value ||
        typeof readValue(choice.value, 'label') !== 'string'
      )
        return false;
    }
  }
  return (
    readValue(node, 'nullable') === false &&
    [
      'fixedValue',
      'placeholder',
      'visibleWhen',
      'enabledWhen',

      'constraints',
      'itemType',
      'numericType',
      'format',
    ].every((key) => !Object.hasOwn(node, key))
  );
}
