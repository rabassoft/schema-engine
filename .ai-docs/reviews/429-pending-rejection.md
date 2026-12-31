# Review 429 — Selective late rejection in full forms

M69 on develop over 0ff0a9b. [SPEC-067](../specs/067-pending-rejection.md), [ADR-081](../adrs/081-pending-rejection.md) and [PLAN-072](../plans/072-pending-rejection.md) apply after [RC.6](428-refocus-candidate.md). The private ZIP still contains the M68 adapter.

## What changed

The owner can decline the exact outstanding numeric operation after dispatch using [rejectPendingOperation](../../packages/angular/README.md#late-refusal-on-develop-after-rc6). Remove its authority before emitting a successor. Only the affected queue advances. Keep incomplete input in the same or another field. The owner cancels obsolete callbacks and checks pendingEdits, validity and application work before closing. Synchronous confirmOperation and rejectOperation retain their existing lifetimes. Selected editors keep immediate local decisions.

## Corrections during independent review

- A change and return to the same value between renders could revive an obsolete decision. Observe each installed owner snapshot and keep row identity across moves. Guard the active dispatch when a nested confirmation emits another operation. Restore editing precision while focused.
- A failed replacement suppressed observations of the retained runtime, and successful replacement could expose the old operation during wizard feedback. Separate correction reporting from observation and retire old inputs before initial feedback. Preserve the next edit made before paint. Limit precision recovery to late refusal so selected discard keeps its previous formatting.
- A second replacement could retain the intervening parse error. Reconcile replacements until the view catches up. A transformed control can clear an error without emitting an unchanged model. Cover correcting the incomplete decimal after refusal, with immediate input, refocus, a different value, disposal of the draft and owner replacement. Also test a queued successor that the owner accepts or rejects synchronously.
- Clearing the parse error could allow wizard navigation before the transformed control emitted the corrected number. Expose the pending path from the moment the parse error clears. Both renderers now block navigation even if the request precedes the next render.

## Evidence

The workspace passed 2,318 tests, including 561 Angular tests, and 12 fast editing checks. The Angular tests include 199 input cases, 61 more than RC.6. An intermediate reference run missed STALE_OPERATION in the Name example. The test now checks the owner's replacement value before confirming the obsolete operation. The scenario passed ten consecutive runs with that precondition.

Chromium passed all 31 reference checks. Angular 22.0.6 and 22.3.4 each passed 240 keyboard and 26 lifecycle cases, including late refusal in both controls. Builds, type checks, package smoke, 11 artifact checks, isolated source rebuilds, lint, formatting, documentation, public tree and diff checks passed. Lint excluded historical extractions in the ignored release directory. The reference build still warns about its initial bundle budget, skipped imports and Ajv CommonJS.

Five producer 12 definitions passed CLI checks and byte comparisons with the retained fixtures and RC.6 outputs. Forms, alerts, signup, columns and the pilot retained 154, 134, 98, 93 and 781 records. The configured producer 13 probe passed, including rejection of invalid JSON configuration. Both RC.6 archives and their ZIP retain the SHA-256 values recorded in review 428. No core, manifest, producer or consumer changes.

The [five-route transfer check](../../scripts/controlled-editing/transfer.mjs) uses Angular 22.0.6, the selection loader, application item controls, changes and inspection. The selected route includes Angular Forms. Both limits use the RC.6 measurements.

| Selected route, gzip 9 bytes |   RC.6 |    M69 | Change |
| ---------------------------- | -----: | -----: | -----: |
| Without navigation           | 76,350 | 76,330 |    −20 |
| With navigation              | 78,117 | 78,097 |    −20 |

A separate comparison of that same five-route layout without navigation used the extracted RC.6 pair and the built workspace. Full-form imports increased by 491 gzip bytes for alerts and signup (162,275 to 162,766 each) and 492 for product (162,249 to 162,741). The combined build increased by 499 bytes (165,495 to 165,994). Routes share chunks, so their sizes are not additive.

Integrated rbTable transfer and typing cost remain consumer measurements. The production model excludes the application and definitions. Other browsers and assistive technology were outside this run.

## Independent review

The full implementation review after corrections found zero defects and no unresolved change requests. The reviewer ran the 199 input tests, 42 additional variations, 12 fast checks and the diff check. The workspace and browser figures come from the separate verification run.

The final independent pass covered the full delta against 0ff0a9b, including the reference test precondition, documentation and recorded results. Zero findings and no unresolved change requests.
