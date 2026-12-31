# SPEC-064: Ordered numeric input and field paths

- **State:** Accepted
- **Version:** 0.1.0

M66, owner approved on develop. Experimental. [ADR-078](../adrs/078-ordered-numeric-input.md) and [PLAN-069](../plans/069-ordered-numeric-input.md). Extends [SPEC-061](061-input-validation.md) for Angular numeric input and [SPEC-063](063-field-navigation.md) for lookup. Preserve [SPEC-001](001-controlled-form-runtime.md) section 11.5, [SPEC-037](037-controlled-configuration-fields.md) synchronous confirmation and [SPEC-053](053-item-acceptance.md) selected approval.

## Numeric edits

The application owns the document. Full Angular forms must preserve later valid numeric edits and removals while an earlier operation on the same field awaits its ordered echo. Use the latest intent to distinguish a return to the original value from an unchanged input. Only create a strict operation against actual confirmed presence. Do not retry an emitted operation, invent a value for an expectation, write to the baseline or weaken STALE_OPERATION. An invalid or incomplete draft never emits a write. Keep that text and its parse error across earlier echoes. Handle native number and integer inputs and numeric Signal Forms controls including transformedValue. Retain up to 64 pending values per field and coalesce unsent intermediates when necessary, preserving the last intent. An unfocused valid input reconciles with the accepted value. Blur must not lose queued edits.

Scope outstanding work to a live leaf and identity. Recognize synchronous confirmation without waiting for another render. Keep sibling edits independent. A different external value, hiding, disabling, explicit discard, restore, replacement of the binding, removal or destruction cancels unsent work. The owner must cancel stale callbacks, publish accepted values in order and explicitly discard when a silent refusal or reload is indistinguishable from a pending response. No persistence, timer-based acknowledgement, asynchronous veto or general operation queue.

Selected editors keep their synchronous session. Use acceptItemChange for rejection. Ignoring itemChange never vetoes the edit. On blur a valid mapped number must agree with the current session, including after an external replacement. Do not emit another edit to reconcile display.

## Location

All existing core locateField exports also accept a FormChangePath including an inspection condition's sourcePath. Resolve the whole stable path by itemId in the supplied snapshot, including nested and selected lists. Reject absent, malformed, mixed positional and identity paths without executing accessors. Keep positional and captured-location semantics. The Angular SCHEMA_CONTROL state exposes readonly path as a Signal<DataPath> for the current immutable concrete field path, including projected index zero. Consumers capture a location before waiting. No required renderer implementation changes. Test doubles for the state must provide path. Keep producers 12 and 13 and all package entry points unchanged.

## Acceptance

For each of 0, 100, 150, 250 and 400 ms confirm 5 → 57 → 5 and 5 → 57 → 5 → absent with native and transformed numeric controls on full and selected editors. Assert visible text, presence, validity and strict application. Retain delayed Spanish decimals, sibling drafts, disabling, restoration, conflict rejection, keyboard navigation and the five existing producer 12 artifacts byte for byte. Test strict installations on Angular 22.0.6 and 22.3.4.

Measure production gzip level 9 against rc.2. The integrated rbTable limits are 85,000 bytes with Restore and 87,000 with links and the linked issue list. These replace the single M65 budget for this comparison. Only the matching consumer pilot can certify those limits. Report local transfer separately.
