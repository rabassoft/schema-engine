# SPEC-076: Editing across context changes

- **State:** Accepted
- **Version:** 0.1.0

M78 extends the verification of [controlled editing](066-controlled-editing.md), [selection](070-input-selection.md) and [local acceptance](075-local-acceptance.md). [ADR-090](../adrs/090-editing-context.md) and [PLAN-081](../plans/081-editing-context.md). No new public contract.

## Required behavior

With immediate local application by stable identity, editing A from 5 to 57, leaving with Tab, reversing A and B, returning with Shift+Tab and typing 8 over the browser selection must end with A at 8 and B unchanged. Exercise native and transformed numeric controls in Chromium with both supported Angular test versions. Observe focus and the actual range before insertion. Do not repair selection in the test. Exercise timing on both sides of rendering and complete persistence out of order under the application revision guard. Check the proposals, owner, saved values and visible result.

Separately exercise row changes, external replacement, refusal followed by input and restoration with the next keystroke. Stale input cannot cross identities. Include full-form rapid text replacement with synchronous acceptance. Fail supported scenarios on mismatches, missing coverage or browser exceptions. Preserve the existing editing and selection checks.

## Evidence and limits

Keep delayed local adoption (including a zero-delay timer) distinct from delayed persistence. Replay it with the same keys and report deviations separately. Record exploratory replacement, paste, composition, accents, undo/redo and owner normalization. Identify simulated events. These observations extend no support guarantees. Never suppress fixture or execution errors as timing differences.

For failures retain a local Playwright trace and chronological synthetic evidence including scenario, environment, keys, focus, selection, identity, visible value, proposals, owner and pending work. Use isolated synthetic pages only. Evidence stays outside packages and version control. Preserve the private candidate, both definition producers, the five saved definitions and pilot gzip limits of 85,000 and 87,000 bytes. Keep asynchronous work in the application.
