import { signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import {
  applyFormOperation,
  compileFormDefinition,
  type FormOperation,
} from '@rabassoft/schema-engine';

export type Entry = {
  readonly key: string;
  readonly type: 'text' | 'password' | 'presentation';
  readonly label: string;
  readonly hidden?: boolean;
  readonly disabled?: boolean;
};
export type Document = {
  readonly groups: readonly {
    readonly key: string;
    readonly label: string;
    readonly collapsed?: boolean;
    readonly fields: readonly Entry[];
  }[];
};
export type Location = {
  path: (string | number)[];
  origin: 'explicit' | 'generated';
};
export type Issue = { kind: string; key?: string; locations?: Location[] };
export type Result = { ok: boolean; issues: Issue[] };

export function hostSchema(collection: 'groups' | 'fields') {
  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    properties: {
      [collection]: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            key: { type: 'string' },
            label: { type: 'string' },
            type: {
              type: 'string',
              enum: ['text', 'password', 'presentation'],
            },
          },
          required:
            collection === 'fields'
              ? ['key', 'label', 'type']
              : ['key', 'label'],
        },
      },
    },
  };
}
function definition(collection: 'groups' | 'fields') {
  const compiled = compileFormDefinition({
    schema: hostSchema(collection),
    collectionPolicies: [{ path: [collection], itemIdentityProperty: 'key' }],
  });
  if (!compiled.success)
    throw new Error('Fixture definition failed to compile');
  return compiled.definition;
}
export const groupDefinition = definition('groups');
export const fieldDefinition = definition('fields');

export function validate(value: Document): { issues: Issue[]; keys: string[] } {
  const issues: Issue[] = [];
  const groups = new Map<string, Location>();
  const controls = new Map<string, Location>();
  function reserve(
    map: Map<string, Location>,
    key: string,
    location: Location,
    kind: string,
  ) {
    if (typeof key !== 'string') {
      issues.push({ kind: 'invalid-key', locations: [location] });
      return;
    }
    if (!key.trim()) {
      issues.push({ kind: 'blank', key, locations: [location] });
      return;
    }
    const first = map.get(key);
    if (first) issues.push({ kind, key, locations: [first, location] });
    else map.set(key, location);
  }
  value.groups.forEach((group, groupIndex) => {
    reserve(
      groups,
      group.key,
      { path: ['groups', groupIndex, 'key'], origin: 'explicit' },
      'duplicate',
    );
    const siblings = new Map<string, Location>();
    group.fields.forEach((field, fieldIndex) => {
      if (
        typeof field.label !== 'string' ||
        !['text', 'password', 'presentation'].includes(field.type)
      ) {
        issues.push({
          kind: 'required-or-invalid-field',
          locations: [
            {
              path: ['groups', groupIndex, 'fields', fieldIndex],
              origin: 'explicit',
            },
          ],
        });
      }
      const location: Location = {
        path: ['groups', groupIndex, 'fields', fieldIndex, 'key'],
        origin: 'explicit',
      };
      reserve(siblings, field.key, location, 'duplicate');
      if (
        field.type === 'presentation' ||
        typeof field.key !== 'string' ||
        !field.key.trim()
      )
        return;
      reserve(controls, field.key, location, 'collision');
      if (field.type === 'password')
        reserve(
          controls,
          `${field.key}_confirm`,
          { ...location, origin: 'generated' },
          'collision',
        );
    });
  });
  return { issues, keys: [...controls.keys()] };
}
function buildControls(
  keys: string[],
): FormGroup<Record<string, FormControl<string | null>>> {
  const entries: Record<string, FormControl<string | null>> = Object.create(
    null,
  ) as Record<string, FormControl<string | null>>;
  for (const key of keys) entries[key] = new FormControl('');
  return new FormGroup(entries);
}
export class FieldKeyHost {
  private readonly state = signal<{
    root: Document | undefined;
    baseline: Document | undefined;
    controls: FormGroup<Record<string, FormControl<string | null>>>;
  }>({ root: undefined, baseline: undefined, controls: buildControls([]) });
  get root(): Document | undefined {
    return this.state().root;
  }
  get baseline(): Document | undefined {
    return this.state().baseline;
  }
  get controls(): FormGroup<Record<string, FormControl<string | null>>> {
    return this.state().controls;
  }
  load(value: Document): Result {
    return this.accept(value, true);
  }
  loadLatest(value: Document): Result {
    return this.accept(value);
  }
  evaluate(pending: { group: string; operation: FormOperation }): {
    value?: Document;
    issues: Issue[];
  } {
    const root = this.root;
    const matches =
      root?.groups.filter((group) => group.key === pending.group) ?? [];
    if (!root || matches.length !== 1) return { issues: [{ kind: 'parent' }] };
    const group = matches[0]!;
    const result = applyFormOperation(
      fieldDefinition,
      group,
      pending.operation,
    );
    if (!result.success) return { issues: [{ kind: 'operation' }] };
    const value = result.changed
      ? {
          ...root,
          groups: root.groups.map((item) =>
            item === group ? result.value : item,
          ),
        }
      : root;
    return { value, issues: validate(value).issues };
  }
  confirm(pending: { group: string; operation: FormOperation }): Result {
    const candidate = this.evaluate(pending);
    if (!candidate.value || candidate.issues.length)
      return { ok: false, issues: candidate.issues };
    if (candidate.value === this.root) return { ok: true, issues: [] };
    return this.accept(candidate.value);
  }
  private accept(value: Document, setBaseline = false): Result {
    const { issues, keys } = validate(value);
    if (issues.length) return { ok: false, issues };
    const controls = buildControls(keys);
    this.state.update((previous) => ({
      root: value,
      baseline: setBaseline ? value : previous.baseline,
      controls,
    }));
    return { ok: true, issues: [] };
  }
}

export const flatExample: Document = {
  groups: [
    {
      key: 'alpha',
      label: 'Alpha',
      fields: [{ key: 'access', type: 'text', label: 'Access' }],
    },
    {
      key: 'beta',
      label: 'Beta',
      fields: [
        { key: 'access_confirm', type: 'text', label: 'Access confirmation' },
        { key: 'access', type: 'presentation', label: 'Access note' },
      ],
    },
  ],
};
