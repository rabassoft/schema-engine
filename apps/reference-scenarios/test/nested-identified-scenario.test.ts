import { describe, expect, it } from 'vitest';
import { referenceScenarios } from '../src/index.js';

describe('identified sections and fields scenario', () => {
  it('exposes a neutral fixture with the same child identity in two sections', () => {
    const scenario = referenceScenarios.find(
      (entry) => entry.id === 'identified-sections',
    );
    expect(scenario).toBeDefined();
    const state = scenario?.initialState.value as {
      sections: { id: string; fields: { id: string; label: string }[] }[];
    };
    expect(state.sections.map((section) => section.id)).toEqual([
      'alpha',
      'beta',
    ]);
    expect(state.sections.map((section) => section.fields[0]?.id)).toEqual([
      'title',
      'title',
    ]);
    expect(scenario?.compileInput.collectionPolicies).toHaveLength(2);
    const invalid = {
      sections: [
        state.sections[0],
        { ...state.sections[1], fields: [{ id: 'title', label: '' }] },
      ],
    };
    expect(
      scenario?.validator.validate(scenario.compileInput.schema, invalid)
        .issues,
    ).toContainEqual(
      expect.objectContaining({
        code: 'field-label',
        path: ['sections', 1, 'fields', 0, 'label'],
      }),
    );
  });
});
