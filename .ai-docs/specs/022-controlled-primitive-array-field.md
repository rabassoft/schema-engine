# SPEC-022: Controlled Free Primitive Array Field

- **State:** Accepted
- **Version:** 0.1.0
- **Date:** 2026-12-10
- **Milestone:** M36
- **Review:** Complete independent design review passed with zero findings on 2026-12-10.
- **Architecture:** [ADR-039](../adrs/039-controlled-free-primitive-array-field.md)
- **Plan:** [PLAN-038](../plans/038-controlled-free-primitive-array-field.md)
- **Authority on acceptance:** This extension replaces the primitive-array exclusion of SPEC-003 and ADR-005 only for the exact grammar here; all other accepted behavior, notably SPEC-017, remains unchanged.

## Scope and authoring

An ordinary property outside a collection item template may declare `type: 'array'` and own inline `items: { type: 'string' }` or `items: { type: 'number' }`. It may occur under ordinary nested objects, static local references and accepted static object composition. It is excluded from M33 alternative objects and every alternative branch, including descendants. It may have outer `title`, `description` and metadata-only `default`; required belongs to the parent. Items have no `enum`, `const`, constraints, reference, composition or nullable type. Array constraints including `uniqueItems`, tuple, integer, boolean, mixed and nested arrays, and arrays inside collection templates remain excluded from this increment. Existing M10 object collections remain unchanged. Existing closed enum arrays with `uniqueItems: true` retain SPEC-017's classification, diagnostics and behavior. No collection policy, stable item identity or item operation is introduced.

The ordinary field UI permits label, description, hint and tooltip. Placeholder, enumLabels, numeric options, item UI, actions and conditions are incompatible; conditions retain the existing unsupported-target diagnostic. Outer and item annotations retain the existing dialect classification; malformed/accessor members are inspected safely, paths identify exact schema locations, and errors prevent partial definitions. Schema diagnostics precede UI diagnostics. Invalid `items` retains existing object/enum family diagnostics. Exact string item with own enum is classified as SPEC-017 even when `uniqueItems` is missing or malformed, preserving its error contract. Free string and number items have no enum and no `uniqueItems` member. Unexpected recognized keywords use existing unsupported/incompatible diagnostic families and safe descriptors; unknown annotations remain opaque under ADR-005.

## Normalized contract

```ts
export type PrimitiveArrayFieldDefinition = Omit<
  BaseFieldDefinition,
  'nullable' | 'placeholder' | 'fixedValue' | 'visibleWhen' | 'enabledWhen'
> & {
  readonly kind: 'primitive-array';
  readonly nullable: false;
  readonly itemType: 'string' | 'number';
};
```

This adds a Public Experimental member to `FieldDefinition`; it is one ordinary static field, not a collection. Definition, path and source metadata are detached and immutable. Manual definition validation requires exact own data members for kind, nullable and itemType, forbids own placeholder, fixed, conditions and choices even if their value is undefined, and uses `invalid-primitive-array-field` in existing definition error envelopes. It executes no accessors and rejects malformed definitions before data or validators.

## Controlled data and operations

Missing, present `[]`, and present arrays are distinct. A basic-compatible value is a dense array of own data indices with every item a string, or every item a finite number, as selected by itemType. Empty strings, zero, duplicates and order are preserved. Non-array, sparse, wrong-type or non-finite controlled data remain observable without repair. Own array index accessors are unsafe: creation and updates fail atomically with the existing managed-data diagnostics and exact numeric data path, before validator invocation.

Existing `requestSetValue` accepts only basic-compatible values, copies them in order into a detached frozen array and emits one existing `set-value` operation with the exact current reference expectation. Existing `requestRemoveValue` removes the property, including present `[]`; setting `[]` leaves it present. `applyFormOperation` checks the same basic compatibility, preserves direct operation value identity, and respects stale expectation checks. `applyOperation` remains schema-neutral. Array input defects report the first failing ascending index via `INCOMPATIBLE_OPERATION_VALUE`, with `field`, `fieldType: 'primitive-array'`, `reason: 'sparse-array' | 'array-index-accessor' | 'array-item-type'`, `index` and safe `actualType`; non-array inputs retain the existing envelope. Numeric non-finite values report `array-item-type` and `actualType: 'number'`.

For runtime requests and form-aware operations, two basic-compatible arrays are a no-op iff equal in length and ordered `Object.is` items. Dirty uses the same comparison when both sides are compatible; otherwise it falls back to presence and `Object.is` of external values. In-place mutation is unsupported. Exact reference expectations reject stale replacements, including equal-content replacements. No sorting, deduplication, coercion or optimistic update is allowed.

## Validation, interaction and presentation

The replaceable validator receives the unchanged original schema and value; it owns all assertions. Issues at an array path or numeric descendant attach to that field in validator order, including out-of-range indices. Scopes and focus target the whole field, not indices. Visibility and enabled are always true and lists are neither condition sources nor targets.

Native Angular, Standard and React projections independently implement the same field behavior. Missing exposes **Initialize empty list**, which requests `[]`. Present `[]` exposes **Add item** and **Clear**; Clear requests removal even when required. For a present compatible array, Add requests the old array plus `''` for strings or `0` for numbers. Each row supports edit, remove, move earlier and move later. Reordering and removal replace the entire list once; boundary moves are disabled. The UI reconciles immediately to the last confirmed snapshot after each request. Clear is available for any present value, including incompatible data. Incompatible values show an unavailable status and disable list editing without silently replacing data.

Every row has a persistent accessible label incorporating its one-based position; action labels incorporate the same position. The field label, description, hint, tooltip, errors, required and invalid relationships remain available. All actions and rows are keyboard reachable, with boundary-disabled controls reflecting their state. Focus and blur update the one field interaction state. The containing field follows existing enabled/read-only policy; no action emits while inactive. There is no generated item identity or index-targeted operation.

String row input retains exact text. Numeric rows retain a local input draft until it is a complete finite numeric literal: optional sign, decimal digits with optional decimal point (at least one digit total), and optional exponent with digits. Whitespace, blank and incomplete literals emit nothing. Conversion uses `Number` and requires `Number.isFinite`, preserving `-0`. Leaving an edited row commits a complete draft once. Moving focus to a structural list action discards the draft and the action uses the confirmed list. Enter commits a number and Ctrl+Enter commits multiline text. Plain Enter in a text row inserts a newline. An incomplete draft is discarded on blur. A renderer may handle the browser's change event as part of this single commit. A cancelled or rejected request reconciles to confirmed data. Any external replacement of the confirmed array reference, removal, or incompatible update permanently discards pending row drafts before projecting the new snapshot; position is never used to carry a draft across replacements or reorders. A baseline-only update does not discard drafts. The user can retry an edit on the newly confirmed list.

## Localization

Add a distinct field-list text context with the exact primitive-array definition and field path, never a collection or item snapshot. Its members and fixed English source strings are: `list-initialize` / `Initialize empty list`, `list-add` / `Add item`, `list-empty` / `No items`, `list-unavailable` / `List cannot be edited`, and indexed `list-item` / `Item {position}`, `list-remove` / `Remove item {position}`, `list-move-earlier` / `Move item {position} earlier`, `list-move-later` / `Move item {position} later`. Indexed contexts include `position` as the one-based integer and the source string substitutes it before resolving. Resolvers receive the field definition and path; exception, non-string or blank results fall back to the source with the existing text-failure diagnostic. Reuse existing field clear text. Each adapter resolves these locally and independently, and resolves indexed text against current confirmed positions. No item or collection context is synthesized.

## Verification

Conformance covers direct and nested/reference/composition locations, descriptor safety, all excluded families and SPEC-017 regression; empty, duplicate, reordered, empty string, zero and finite numbers; absent versus empty; invalid controlled values, unsafe indices, detached intent, stale expectation, ordered dirty/no-op, issues, validation, scopes, confirmation/rejection, and accessible keyboard projections. Preserve unrelated project work and keep dependencies, versions, releases, Git and external actions outside scope.
