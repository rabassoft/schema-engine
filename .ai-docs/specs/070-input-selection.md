# SPEC-070: Preserve selection during controlled editing

- **State:** Accepted
- **Version:** 0.1.0

M72 on develop, authorized by the owner. [ADR-084](../adrs/084-input-selection.md) and [PLAN-075](../plans/075-input-selection.md). Clarify the Angular rendering of existing controlled input under [SPEC-061](061-input-validation.md), [SPEC-064](064-ordered-numeric-input.md), [SPEC-065](065-pending-edits.md) and [SPEC-067](067-pending-rejection.md). No new public contract.

## Behavior

An ordered acknowledgement of the current text must preserve the selection in the same live focused input. After typing x after casa, leaving, returning by keyboard and selecting the value, confirming casax must leave a replacement y as y, visibly and in the document. Preserve a caret and a partial selection too. Respect browser focus conventions. Never transfer selection between fields or identities, move focus, select all unconditionally or synthesize an edit. A different external value remains authoritative.

Exercise rapid numeric entry, explicit refusal, rapid return, selection and row changes with native and transformed controls. When the same focused input is selected for replacement, a render alone must not append the following digit to the old value. Preserve intentional cursor movement, accepted edits, invalid drafts, restoration, stale checks and identity isolation. Distinguish input delivered to a live field from actions against a removed or unfocused element. The owner applies selected rows locally by identity and orders replies. Pending tracking stays numeric and full-form only.

## Verification

Reproduce the two observations from [review 434](../reviews/434-rc7-integration.md) against the 0.10.0 implementation, isolate event order and add regression coverage. Use Chromium with Angular 22.0.6 and 22.3.4, retain the M68 matrix and run focused Firefox and WebKit checks where available. Record unavailable lanes explicitly. Keep producers 12 and 13, strict operations, framework-neutral core, dependencies, public types and release tooling unchanged. Measure the selected routes and the retained rbTable pilot when available. Integrated gzip limits remain 85,000 and 87,000 bytes. Keep released archives intact.
