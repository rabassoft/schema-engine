# SPEC-066: Reproducible controlled editing checks

- **State:** Accepted
- **Version:** 0.1.0

M68 on develop, authorized as a verification and application example milestone under [ADR-080](../adrs/080-controlled-editing.md) and [PLAN-071](../plans/071-controlled-editing.md). Preserve [selected approval](053-item-acceptance.md), [numeric ordering](064-ordered-numeric-input.md) and [pending edits](065-pending-edits.md).

## Real input

Run the built workspace pair from a clean checkout with Chromium on Angular 22.0.6 and 22.3.4. No private inputs, installed global Angular, handoff ZIP, absolute machine paths or consumer checkout. Run all 240 distinct scenarios per version. Cross full and selected editors, native and transformed numeric controls, 30, 60, 110 and 200 ms between keys and 0, 100, 150, 250 and 400 ms for ordered owner feedback. In es-ES start at 5 and test 57 back to 5, deletion through 57 and 5 to absence, and replacement with 12,5. Use real keyboard and blur. Require intermediate writes, final visible text, document presence and value, validity, no parse errors and settled work. Allow omission of an intermediate unsent write only when a full form reports retained edits on blur. Fail with the scenario on missing cases, unexpected errors, rejected strict application, wrong state or timeout.

## Application example

Reproduce G with out-of-order replies. Accept selected changes locally immediately by identity. Correlate each save with the current row revision. A stale or duplicate response must never replace a newer document or clear a newer pending write. Test independent rows, reorder, selection changes, removed and reused identities, failure, destruction and an explicit external update. Make conflicting external updates visible and require an owner decision. Document the server ordering assumption. Keep transport, storage and conflict resolution outside both packages.

## Lifecycle and transfer

Exercise ignored and explicitly rejected writes, save and close guards during delayed decimal input, forced teardown with an old callback, restoration, selection and wizard navigation. Keep both controls covered. A reply cannot reopen or navigate an editor. Provide a repeatable comparison of the two M67 five-route selected gzip 9 measurements (76,363 bytes without navigation and 78,140 with navigation) with zero growth for this test-only change. Fail on missing evidence or a regression. The integrated consumer limits remain 85,000 and 87,000 bytes.

No release changes, workflow activation, core edits, dependency changes to either package, or producer changes. Preserve producer 12 byte stability and producer 13 compatibility. Keep full browser execution a separately observed lane.

## Same-turn numeric refusal

The owner additionally authorized correcting the Angular adapter and measuring it against the retained RC.5. After valid numeric input and blur before one render, rejection or discard must restore the accepted value in the transformed model and its displayed text. Entering the rejected number again must produce a fresh proposal. Check full and selected controls, incomplete text and later edits. No new public contract or change to the RC.5 ZIP. Distinguish any cost of the correction from the zero-byte verification code.
