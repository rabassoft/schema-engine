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
type Location = { path: (string | number)[]; origin: 'explicit' | 'generated' };
type Issue = { kind: string; key?: string; locations?: Location[] };
type Result = { ok: boolean; issues: Issue[] };

function definition(collection: 'groups' | 'fields') {
  const compiled = compileFormDefinition({
    schema: {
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
              type: { type: 'string' },
            },
            required: ['key', 'label'],
          },
        },
      },
    },
    collectionPolicies: [{ path: [collection], itemIdentityProperty: 'key' }],
  });
  if (!compiled.success)
    throw new Error('Fixture definition failed to compile');
  return compiled.definition;
}
export const groupDefinition = definition('groups');
export const fieldDefinition = definition('fields');

function validate(value: Document): { issues: Issue[]; keys: string[] } {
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
  root: Document | undefined;
  baseline: Document | undefined;
  controls = buildControls([]);
  load(value: Document): Result {
    const result = this.accept(value);
    if (result.ok) this.baseline = value;
    return result;
  }
  loadLatest(value: Document): Result {
    return this.accept(value);
  }
  confirm(pending: { group: string; operation: FormOperation }): Result {
    const root = this.root;
    const matches =
      root?.groups.filter((group) => group.key === pending.group) ?? [];
    if (!root || matches.length !== 1)
      return { ok: false, issues: [{ kind: 'parent' }] };
    const group = matches[0]!;
    const result = applyFormOperation(
      fieldDefinition,
      group,
      pending.operation,
    );
    if (!result.success) return { ok: false, issues: [{ kind: 'operation' }] };
    if (!result.changed) return { ok: true, issues: [] };
    return this.accept({
      ...root,
      groups: root.groups.map((item) => (item === group ? result.value : item)),
    });
  }
  private accept(value: Document): Result {
    const { issues, keys } = validate(value);
    if (issues.length) return { ok: false, issues };
    const controls = buildControls(keys);
    this.root = value;
    this.controls = controls;
    return { ok: true, issues: [] };
  }
}
