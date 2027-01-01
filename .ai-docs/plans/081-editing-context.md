# PLAN-081 — M78 editing context implementation plan

Revision 0. Completed. Approved on develop over dae0d44 on 2027-01-01. Execute locally in order. Preserve the RC.1 handoff. No publication, commit or push.

**Goal** Distinguish an editing regression from a delayed owner echo under [SPEC-076](../specs/076-editing-context.md) and [ADR-090](../adrs/090-editing-context.md).

1. Add failing Node tests for the evidence and verdict rules in scripts/controlled-editing. Check wrong identity, lost range, 58 and 578, missing observations, execution errors and the separation between owner modes.
2. Add a dedicated workspace command using the existing fixture and temporary Angular bundles. Record event order and retain a trace plus readable failure evidence. Prove capture on a negative control.
3. Exercise natural keyboard return with native and transformed controls, row switching, restore, refusal, external changes and immediate text writes. Run delayed-owner and exploratory text observations separately. Verify each matrix on Angular 22.0.6 and 22.3.4.
4. Diagnose discrepancies against ownership and focus evidence. If supported behavior fails, add a failing regression before a minimal adapter fix and repeat the matrix. Otherwise improve the owner guidance. Do not introduce any public API, package dependency or remote queue.
5. Check existing editing, selection, reference, package, size, definition and candidate identity evidence. Run workspace tests, type, lint, formatting, public repository, documentation and diff checks. Record scope and limitations in review 445, indexes, roadmap and project state.
6. Obtain independent review of the entire change. Correct findings and repeat affected checks and full review until clean. Record the final outcome.

[Review 445](../reviews/445-editing-context.md) records the ownership distinction, verified traces, unchanged package contents and final clean independent review.
