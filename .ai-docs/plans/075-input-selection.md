# PLAN-075 — M72 input selection and rapid editing

Revision 1. Approved on develop over 1dbf942. Completed locally on 2026-12-31. See [review 437](../reviews/437-input-selection.md) for the private handoff and evidence. [SPEC-070](../specs/070-input-selection.md) and [ADR-084](../adrs/084-input-selection.md). No commit, push or publication.

1. [x] Trace the 0.10.0 keyboard return and the reported zero-pause cases. Separate focus, rendering and owner behavior. Add reproducible failing tests before modifying package code.
2. [x] Correct confirmed adapter defects only. Check native and mapped controls, keyboard and pointer selection, refusal, supersession, row identity and immediate typing. Preserve full-form and selected contracts.
3. [x] Exercise the controlled editing bank at both Angular versions and focused checks on Chromium, Firefox and WebKit. Record the scope and any unavailable checks. Verify builds, types, lint, tests, packages, transfer and retained pilot budgets.
4. [x] Obtain independent review of the complete change, resolve findings and repeat until clean. Record evidence, reconcile project documents and indexes, run formatting, documentation, public repository and diff checks.
5. [x] For compatible corrections prepare a separate private 0.10.1-rc.1 pair for Claude. Verify installation, entry points, probes and archive digests. Preserve the published baseline and all prior handoffs.
