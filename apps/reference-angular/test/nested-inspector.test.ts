import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FlatControlInspectorComponent } from '../src/app/flat-control-inspector.component.js';
import { ProjectedLabelInspectorComponent } from '../src/app/projected-label-inspector.component.js';
import { type FormOperation } from '@rabassoft/schema-engine';
import { provideSchemaEngineAngularNative } from '@rabassoft/schema-engine-angular';
import { createAjvSchemaValidator } from '@rabassoft/schema-engine-validator-ajv';
import { beforeEach, describe, expect, it } from 'vitest';
import { NestedInspectorComponent } from '../src/app/nested-inspector.component.js';
import { REFERENCE_SCHEMA_VALIDATOR } from '../src/app/reference-validator.js';

function create() {
  TestBed.configureTestingModule({
    imports: [NestedInspectorComponent],
    providers: [
      provideZonelessChangeDetection(),
      provideSchemaEngineAngularNative(),
      {
        provide: REFERENCE_SCHEMA_VALIDATOR,
        useValue: createAjvSchemaValidator(),
      },
    ],
  });
  const fixture = TestBed.createComponent(NestedInspectorComponent);
  fixture.detectChanges();
  TestBed.tick();
  return fixture;
}
function setName(expected: string, value: string): FormOperation {
  return {
    type: 'set-item-value',
    metadata: { id: 1, formId: 'trial-entries-a' },
    source: 'user',
    target: {
      collectionPath: ['entries'],
      itemId: 'shared',
      relativePath: ['name'],
    },
    identityProperty: 'id',
    expected: { kind: 'value', value: expected },
    value,
  };
}
describe('nested inspector host', () => {
  beforeEach(() => TestBed.resetTestingModule());
  it('retains the host baseline after confirming and rebuilding a projected label', () => {
    const fixture = create();
    fixture.componentInstance.mode.set('projected');
    fixture.detectChanges();
    TestBed.tick();
    const pilot = fixture.debugElement.query(
      By.directive(ProjectedLabelInspectorComponent),
    ).componentInstance as ProjectedLabelInspectorComponent;
    pilot.select('alpha', 'access');
    const formId = pilot.config()!.formId;
    pilot.capture({
      type: 'set-value',
      metadata: { id: 1, formId },
      source: 'user',
      path: ['label'],
      expected: { kind: 'value', value: 'Access' },
      value: 'Renamed',
    });
    pilot.confirm();
    pilot.rebuild();
    expect(pilot.config()!.value).toEqual({ label: 'Renamed' });
    expect(pilot.config()!.baselineValue).toEqual({ label: 'Access' });
    const source = pilot.host.root!;
    expect(
      pilot.host.loadLatest({
        groups: source.groups.map((group) =>
          group.key === 'alpha'
            ? {
                ...group,
                fields: [
                  ...group.fields,
                  { key: 'new', type: 'text', label: 'New' },
                ],
              }
            : group,
        ),
      }).ok,
    ).toBe(true);
    pilot.select('alpha', 'new');
    expect(pilot.config()!.baselineValue).toEqual({});
  });
  it('offers the flat control host and keeps the accepted preview on a conflicting type edit', () => {
    const fixture = create();
    const root = fixture.nativeElement as HTMLElement;
    const flat = [...root.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Flat control names'),
    );
    expect(flat).toBeTruthy();
    flat!.click();
    fixture.detectChanges();
    TestBed.tick();
    const form = root.querySelector<HTMLFormElement>(
      'form[aria-label="Fields inspector"]',
    )!;
    expect(form).toBeTruthy();
    const select = form.querySelector<HTMLSelectElement>('select')!;
    expect(select).toBeTruthy();
    select.value = 'choice:1';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    TestBed.tick();
    const diagnostic =
      root.querySelector('[data-testid="flat-diagnostic"]')?.textContent ?? '';
    expect(diagnostic).toContain('access_confirm');
    expect(diagnostic).toContain('groups[0].fields[0].key');
    expect(diagnostic).toContain('groups[1].fields[0].key');
    expect(diagnostic).toContain('generated');
    const region = root.querySelector('[data-testid="flat-diagnostic"]')!;
    expect(region.querySelectorAll('li')).toHaveLength(2);
    expect(region.querySelectorAll('code')).toHaveLength(3);
    form
      .querySelector<HTMLButtonElement>('schema-string-renderer button')!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    expect(region.textContent).toContain('required');
    expect(region.textContent).toContain('access_confirm');
    expect(
      root.querySelector('[data-testid="flat-document"]')?.textContent,
    ).toContain('"type": "text"');
    expect(
      root.querySelector('[data-testid="flat-preview"]')?.textContent,
    ).toContain('access_confirm');
  });
  it('does not allow clearing a required field in the flat host', () => {
    const fixture = create();
    const root = fixture.nativeElement as HTMLElement;
    [...root.querySelectorAll('button')]
      .find((button) => button.textContent?.includes('Flat control names'))!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    const clear = root.querySelector<HTMLButtonElement>(
      'form[aria-label="Fields inspector"] schema-string-enum-renderer button',
    )!;
    clear.click();
    fixture.detectChanges();
    TestBed.tick();
    expect(
      root.querySelector('[data-testid="flat-diagnostic"]')?.textContent,
    ).toContain('required');
    expect(
      root.querySelector('[data-testid="flat-document"]')?.textContent,
    ).toContain('"type": "text"');
    expect(
      root.querySelector<HTMLSelectElement>(
        'form[aria-label="Fields inspector"] select',
      )!.value,
    ).toBe('choice:0');
  });
  it('preserves accepted flat edits when switching examples and reports explicit conflicts', () => {
    const fixture = create();
    const root = fixture.nativeElement as HTMLElement;
    const click = (text: string) =>
      [...root.querySelectorAll('button')]
        .find((b) => b.textContent?.trim() === text)!
        .click();
    click('Flat control names');
    fixture.detectChanges();
    TestBed.tick();
    const label = root.querySelector<HTMLInputElement>(
      'form[aria-label="Fields inspector"] input',
    )!;
    label.value = 'Changed';
    label.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    click('Confirm pending');
    fixture.detectChanges();
    TestBed.tick();
    click('Nested groups');
    fixture.detectChanges();
    TestBed.tick();
    click('Flat control names');
    fixture.detectChanges();
    TestBed.tick();
    expect(
      root.querySelector('[data-testid="flat-document"]')?.textContent,
    ).toContain('Changed');
    click('Beta');
    fixture.detectChanges();
    TestBed.tick();
    const selects = root.querySelectorAll<HTMLSelectElement>(
      'form[aria-label="Fields inspector"] select',
    );
    selects[1]!.value = 'choice:0';
    selects[1]!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    TestBed.tick();
    const diagnostic =
      root.querySelector('[data-testid="flat-diagnostic"]')?.textContent ?? '';
    expect(diagnostic).toContain('groups[0].fields[0].key');
    expect(diagnostic).toContain('groups[1].fields[1].key');
    expect(diagnostic.match(/explicit/g)).toHaveLength(2);
  });
  it('keeps entered preview values through rejection and accepts a corrected draft', () => {
    const fixture = create();
    const root = fixture.nativeElement as HTMLElement;
    const click = (text: string) =>
      [...root.querySelectorAll('button')]
        .find((b) => b.textContent?.trim() === text)!
        .click();
    click('Flat control names');
    fixture.detectChanges();
    TestBed.tick();
    const preview = root.querySelector<HTMLInputElement>(
      '[data-testid="flat-preview"] input',
    )!;
    preview.value = 'kept';
    preview.dispatchEvent(new Event('input'));
    const select = root.querySelector<HTMLSelectElement>(
      'form[aria-label="Fields inspector"] select',
    )!;
    select.value = 'choice:1';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    TestBed.tick();
    click('Confirm pending');
    fixture.detectChanges();
    TestBed.tick();
    expect(root.querySelector('[data-testid="flat-preview"] input')).toBe(
      preview,
    );
    expect(preview.value).toBe('kept');
    expect(
      root.querySelector('[data-testid="flat-diagnostic"]')?.textContent,
    ).toContain('access_confirm');
    select.value = 'choice:2';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    TestBed.tick();
    expect(
      root.querySelector('[data-testid="flat-diagnostic"]')?.textContent,
    ).not.toContain('collision');
    click('Confirm pending');
    fixture.detectChanges();
    TestBed.tick();
    expect(
      root.querySelector('[data-testid="flat-document"]')?.textContent,
    ).toContain('"type": "presentation"');
    expect(
      root.querySelector('[data-testid="flat-preview"]')?.textContent,
    ).not.toContain('access ');
  });
  it('coalesces multiple label keystrokes without changing the accepted document early', () => {
    const fixture = create();
    const root = fixture.nativeElement as HTMLElement;
    [...root.querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === 'Flat control names')!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    const input = root.querySelector<HTMLInputElement>(
      'form[aria-label="Fields inspector"] input',
    )!;
    for (const value of ['Access X', 'Access XY']) {
      input.value = value;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      TestBed.tick();
    }
    expect(
      root.querySelector('[data-testid="flat-document"]')?.textContent,
    ).not.toContain('Access XY');
    [...root.querySelectorAll('button')]
      .find(
        (b) =>
          b.textContent?.trim() === 'Confirm pending' && !b.closest('[hidden]'),
      )!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    expect(
      root.querySelector('[data-testid="flat-document"]')?.textContent,
    ).toContain('Access XY');
  });
  it('does not apply a captured label draft to a replacement field with the same key', () => {
    const fixture = create();
    const root = fixture.nativeElement as HTMLElement;
    [...root.querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === 'Flat control names')!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    const flat = fixture.debugElement.query(
      By.directive(FlatControlInspectorComponent),
    ).componentInstance as FlatControlInspectorComponent;
    const input = root.querySelector<HTMLInputElement>(
      'form[aria-label="Fields inspector"] input',
    )!;
    input.value = 'Draft';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    const original = flat.host.root!;
    const baseline = flat.host.baseline;
    const alpha = original.groups[0]!;
    const latest = {
      groups: [
        { ...alpha, fields: [{ ...alpha.fields[0]! }] },
        original.groups[1]!,
      ],
    };
    expect(flat.host.loadLatest(latest).ok).toBe(true);
    fixture.detectChanges();
    TestBed.tick();
    const controls = flat.host.controls;
    const preview = root.querySelector<HTMLInputElement>(
      '[data-testid="flat-preview"] input',
    )!;
    preview.value = 'kept';
    preview.dispatchEvent(new Event('input'));
    input.value = 'Draft again';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    [...root.querySelectorAll('button')]
      .find(
        (b) =>
          b.textContent?.trim() === 'Confirm pending' && !b.closest('[hidden]'),
      )!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    expect(flat.host.root).toBe(latest);
    expect(flat.host.baseline).toBe(baseline);
    expect(flat.host.controls).toBe(controls);
    expect(controls.controls['access']!.value).toBe('kept');
    expect(
      root.querySelector('[data-testid="flat-diagnostic"]')?.textContent,
    ).toContain('Field or section changed. Cancel this draft and edit again.');
    expect(preview.value).toBe('kept');
    expect(latest.groups[0]!.fields[0]!.label).toBe('Access');
    [...root.querySelectorAll('button')]
      .find(
        (b) =>
          b.textContent?.trim() === 'Cancel pending' && !b.closest('[hidden]'),
      )!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    const freshInput = root.querySelector<HTMLInputElement>(
      'form[aria-label="Fields inspector"] input',
    )!;
    expect(freshInput.value).toBe('Access');
    expect(
      root.querySelector('[data-testid="flat-diagnostic"]')?.textContent,
    ).not.toContain('Field or section changed');
    expect(flat.host.controls).toBe(controls);
    expect(controls.controls['access']!.value).toBe('kept');
    freshInput.value = 'Fresh edit';
    freshInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    [...root.querySelectorAll('button')]
      .find(
        (b) =>
          b.textContent?.trim() === 'Confirm pending' && !b.closest('[hidden]'),
      )!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    expect(flat.host.root!.groups[0]!.fields[0]!.label).toBe('Fresh edit');
  });
  it('revalidates a pending edit against externally loaded roots and updates the visible host', () => {
    const fixture = create();
    const root = fixture.nativeElement as HTMLElement;
    [...root.querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === 'Flat control names')!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    const flat = fixture.debugElement.query(
      By.directive(FlatControlInspectorComponent),
    ).componentInstance as FlatControlInspectorComponent;
    const baseline = flat.host.baseline!;
    const select = root.querySelector<HTMLSelectElement>(
      'form[aria-label="Fields inspector"] select',
    )!;
    select.value = 'choice:1';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    TestBed.tick();
    const [alpha, beta] = baseline.groups;
    const withoutConflict = {
      groups: [{ ...beta!, fields: [beta!.fields[1]!] }, alpha!],
    };
    expect(flat.host.loadLatest(withoutConflict).ok).toBe(true);
    fixture.detectChanges();
    TestBed.tick();
    expect(
      root.querySelector('[data-testid="flat-diagnostic"]')?.textContent,
    ).not.toContain('conflict');
    expect(
      root.querySelector('[data-testid="flat-preview"]')?.textContent,
    ).not.toContain('access_confirm');
    expect(
      root.querySelector('[data-testid="flat-document"]')?.textContent,
    ).not.toContain('access_confirm');
    expect(flat.host.baseline).toBe(baseline);
    expect(flat.host.loadLatest({ groups: [beta!, alpha!] }).ok).toBe(true);
    fixture.detectChanges();
    TestBed.tick();
    const diagnostic =
      root.querySelector('[data-testid="flat-diagnostic"]')?.textContent ?? '';
    expect(diagnostic).toContain('groups[0].fields[0].key');
    expect(diagnostic).toContain('groups[1].fields[0].key');
    expect(
      root.querySelector('[data-testid="flat-preview"]')?.textContent,
    ).toContain('access_confirm');
    [...root.querySelectorAll('button')]
      .find(
        (b) =>
          b.textContent?.trim() === 'Confirm pending' && !b.closest('[hidden]'),
      )!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    expect(flat.host.root!.groups[1]!.fields[0]!.type).toBe('text');
    expect(flat.host.baseline).toBe(baseline);
  });
  it('allows selecting a newly loaded group and prompts when the selected group disappears', () => {
    const fixture = create();
    const root = fixture.nativeElement as HTMLElement;
    [...root.querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === 'Flat control names')!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    const flat = fixture.debugElement.query(
      By.directive(FlatControlInspectorComponent),
    ).componentInstance as FlatControlInspectorComponent;
    const newGroup = {
      key: 'gamma',
      label: 'Gamma',
      fields: [{ key: 'new', label: 'New field', type: 'text' as const }],
    };
    expect(flat.host.loadLatest({ groups: [newGroup] }).ok).toBe(true);
    fixture.detectChanges();
    TestBed.tick();
    expect(root.textContent).toContain('Select an available group');
    [...root.querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === 'Gamma')!
      .click();
    fixture.detectChanges();
    TestBed.tick();
    expect(
      root.querySelector<HTMLInputElement>(
        'form[aria-label="Fields inspector"] input',
      )?.value,
    ).toBe('New field');
  });
  it('uses the emitting form identity after reselection and both reorderings', () => {
    const fixture = create();
    const host = fixture.componentInstance;
    const original = host.document();
    const a = original.groups[0]!;
    const b = original.groups[1]!;
    host.select('b'); // selection can change before the old directive emits
    host.captureInner(setName('Same', 'Changed A'));
    host.document.set({
      ...original,
      groups: [b, { ...a, entries: [...a.entries].reverse() }],
    });
    const latest = host.document();
    host.confirm();
    const result = host.document();
    expect(result.groups[0]).toBe(b);
    expect(result.groups[1]?.entries[0]).toBe(a.entries[1]);
    expect(result.groups[1]?.entries[1]).toEqual({
      id: 'shared',
      name: 'Changed A',
      extra: 'keep A',
    });
    expect(result.extra).toBe('document');
    expect(result.groups[1]?.extra).toBe('group A');
    expect(latest.groups[1]?.entries[1]?.name).toBe('Same');
    expect(host.baseline()).toBe(original);
    expect(host.dirty()).toBe(true);
    host.commitBaseline();
    expect(host.dirty()).toBe(false);
  });
  it.each([
    'missing',
    'duplicate',
    'stale',
    'child-missing',
    'child-duplicate',
  ] as const)('rejects a %s target without changing the root', (scenario) => {
    const host = create().componentInstance;
    const original = host.document();
    const [a, b] = original.groups;
    if (!a || !b) throw new Error('fixture');
    host.captureInner(setName('Same', 'Changed'));
    if (scenario === 'missing') host.document.set({ ...original, groups: [b] });
    if (scenario === 'duplicate')
      host.document.set({ ...original, groups: [a, b, a] });
    if (scenario === 'stale')
      host.document.set({
        ...original,
        groups: [
          {
            ...a,
            entries: [{ ...a.entries[0]!, name: 'Newer' }, a.entries[1]!],
          },
          b,
        ],
      });
    if (scenario === 'child-missing')
      host.document.set({
        ...original,
        groups: [{ ...a, entries: [a.entries[1]!] }, b],
      });
    if (scenario === 'child-duplicate')
      host.document.set({
        ...original,
        groups: [{ ...a, entries: [a.entries[0]!, a.entries[0]!] }, b],
      });
    const latest = host.document();
    host.confirm();
    expect(host.document()).toBe(latest);
    expect(host.status()).toContain('Rejected');
  });
  it('preserves the root for a no-op and maps outer validation paths', () => {
    const host = create().componentInstance;
    const original = host.document();
    host.captureInner(setName('Same', 'Same'));
    host.confirm();
    expect(host.document()).toBe(original);
    const [a, b] = original.groups;
    if (!a || !b) throw new Error('fixture');
    host.document.set({ ...original, groups: [{ ...a, name: '' }, b] });
    const issues = JSON.parse(host.validationPaths()) as {
      path: (string | number)[];
    }[];
    expect(issues.map((issue) => issue.path)).toContainEqual([
      'groups',
      0,
      'name',
    ]);
  });
  it('collects typing for one field and restores visible text on cancellation', () => {
    const fixture = create();
    const host = fixture.componentInstance;
    const input = () =>
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
        'form[aria-label="Entries inspector"] input',
      )[0]!;
    input().value = 'SameX';
    input().dispatchEvent(new Event('input'));
    TestBed.tick();
    input().value = 'SameXY';
    input().dispatchEvent(new Event('input'));
    TestBed.tick();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.document().groups[0]?.entries[0]?.name).toBe('SameXY');
    input().value = 'Draft';
    input().dispatchEvent(new Event('input'));
    TestBed.tick();
    host.cancel();
    fixture.detectChanges();
    TestBed.tick();
    expect(input().value).toBe('SameXY');
  });
  it('rehydrates a pending proposal after selection changes and coalesces clearing', () => {
    const fixture = create();
    const host = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    const input = () =>
      root.querySelectorAll<HTMLInputElement>(
        'form[aria-label="Entries inspector"] input',
      )[1]!;
    input().value = 'Caption';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    host.select('b');
    fixture.detectChanges();
    TestBed.tick();
    expect(
      root.querySelector('[data-testid="pending-proposal"]')?.textContent,
    ).toContain('Caption');
    host.select('a');
    fixture.detectChanges();
    TestBed.tick();
    expect(input().value).toBe('Caption');
    const clear = input().parentElement!.querySelector('button')!;
    clear.click();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.pending()).toBeUndefined();
    expect(root.querySelector('[role="status"]')?.textContent).toContain(
      'Cancelled',
    );
    expect('caption' in host.document().groups[0]!.entries[0]!).toBe(false);
    input().value = 'Saved';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    input().value = 'Changed';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    input().parentElement!.querySelector('button')!.click();
    fixture.detectChanges();
    TestBed.tick();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect('caption' in host.document().groups[0]!.entries[0]!).toBe(false);
  });
  it('keeps focus on the same group after reordering and disables duplicate identities', () => {
    const fixture = create();
    const host = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    const buttons = () =>
      root.querySelectorAll<HTMLButtonElement>(
        'nav[aria-label="Select group"] button',
      );
    buttons()[1]!.focus();
    const focused = document.activeElement;
    const doc = host.document();
    const [a, b] = doc.groups;
    if (!a || !b) throw new Error('fixture');
    host.document.set({ ...doc, groups: [b, a] });
    fixture.detectChanges();
    TestBed.tick();
    expect(document.activeElement).toBe(focused);
    expect((focused as HTMLElement).textContent).toContain('Group B');
    host.document.set({ ...doc, groups: [a, b, { ...a }] });
    fixture.detectChanges();
    TestBed.tick();
    expect(buttons()[0]!.disabled).toBe(true);
    expect(buttons()[2]!.disabled).toBe(true);
  });
  it('confirms the original value after typing and backspacing to it', () => {
    const fixture = create();
    const host = fixture.componentInstance;
    const input = () =>
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
        'form[aria-label="Entries inspector"] input',
      )[0]!;
    input().value = 'SameX';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    input().value = 'Same';
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.document().groups[0]?.entries[0]?.name).toBe('Same');
    expect(input().value).toBe('Same');
  });
  it('restores a rejected competing draft and a stale draft', () => {
    const fixture = create();
    const host = fixture.componentInstance;
    const inputs = () =>
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>(
        'form[aria-label="Entries inspector"] input',
      );
    inputs()[0]!.value = 'First';
    inputs()[0]!.dispatchEvent(new Event('input'));
    TestBed.tick();
    inputs()[2]!.value = 'Competing';
    inputs()[2]!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    expect(inputs()[2]!.value).toBe('Second A');
    inputs()[0]!.value = 'First again';
    inputs()[0]!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    TestBed.tick();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')
        ?.textContent,
    ).toContain('Pending');
    const doc = host.document();
    const [a, b] = doc.groups;
    if (!a || !b) throw new Error('fixture');
    host.document.set({
      ...doc,
      groups: [
        { ...a, entries: [{ ...a.entries[0]!, name: 'Newer' }, a.entries[1]!] },
        b,
      ],
    });
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.status()).toContain('Rejected');
    expect(inputs()[0]!.value).toBe('Newer');
  });
  it('keeps the first pending intention until decided', () => {
    const host = create().componentInstance;
    host.captureInner(setName('Same', 'First'));
    host.captureInner({
      ...setName('Same', 'Second'),
      metadata: { id: 2, formId: 'trial-entries-b' },
    });
    expect(host.status()).toContain('Resolve');
    host.confirm();
    expect(host.document().groups[0]?.entries[0]?.name).toBe('First');
  });
  it('generates caption, preserves presence, and maps validation paths to the document', () => {
    const fixture = create();
    const host = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    const form = root.querySelector<HTMLFormElement>(
      'form[aria-label="Entries inspector"]',
    )!;
    const caption = form.querySelectorAll<HTMLInputElement>('input')[1]!;
    expect(caption).toBeTruthy();
    expect('caption' in host.document().groups[0]!.entries[0]!).toBe(false);
    caption.value = '';
    caption.dispatchEvent(new Event('input'));
    TestBed.tick();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.document().groups[0]?.entries[0]?.caption).toBe('');
    const issues = JSON.parse(host.validationPaths()) as {
      path: (string | number)[];
    }[];
    expect(issues.map((issue) => issue.path)).toContainEqual([
      'groups',
      0,
      'entries',
      0,
      'caption',
    ]);
    expect(host.inner?.snapshot()?.dirty).toBe(true);
    host.select('b');
    fixture.detectChanges();
    TestBed.tick();
    expect(host.inner?.snapshot()?.dirty).toBe(false);
    host.select('a');
    fixture.detectChanges();
    TestBed.tick();
    expect(host.inner?.snapshot()?.dirty).toBe(true);
    expect(
      root.querySelector('[aria-label="Group preview"]')?.textContent,
    ).toContain('Same');
    const currentForm = root.querySelector<HTMLFormElement>(
      'form[aria-label="Entries inspector"]',
    )!;
    const clear = currentForm
      .querySelectorAll<HTMLButtonElement>('schema-string-renderer')[1]
      ?.querySelector('button');
    expect(clear).toBeTruthy();
    clear?.click();
    TestBed.tick();
    host.confirm();
    expect('caption' in host.document().groups[0]!.entries[0]!).toBe(false);
  });
  it('requests insert, move and remove through the generated collection host', () => {
    const fixture = create();
    const host = fixture.componentInstance;
    host.insertEntry();
    expect(host.pending()?.parentId).toBe('a');
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.document().groups[0]?.entries).toHaveLength(3);
    host.moveEntry();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.document().groups[0]?.entries[0]?.id).toBe('second');
    host.removeEntry();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.document().groups[0]?.entries).toHaveLength(2);
    host.insertGroup();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.document().groups).toHaveLength(3);
    host.moveGroup();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.document().groups[0]?.id).toBe('b');
    host.removeGroup();
    host.confirm();
    fixture.detectChanges();
    TestBed.tick();
    expect(host.selected()).toBeUndefined();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector(
        'form[aria-label="Entries inspector"]',
      ),
    ).toBeNull();
  });
});
