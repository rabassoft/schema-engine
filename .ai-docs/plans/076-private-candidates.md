# PLAN-076 — M73 private candidate tooling

Revision 1. Approved on develop over 775fdf6. Completed locally on 2027-01-01. See [review 438](../reviews/438-private-candidates.md). [SPEC-071](../specs/071-private-candidates.md) and [ADR-085](../adrs/085-private-candidates.md).

1. [x] Establish failing tests for invalid versions, collisions, tampering, missing and duplicate cases, failed verification, and transfer limits.
2. [x] Prepare deterministic private pairs, reusable consumer fixtures, inventory, README, message and ZIP without relying on ignored files.
3. [x] Verify installed candidates with both Angular versions, browser matrices and production transfer. Capture a report even on failure. Keep template evidence separate.
4. [x] Rehearse locally in disposable storage. Check repeated builds, negative paths, package parity and the untouched M72 handoff.
5. [x] Review the complete change and repeat checks after corrections. Update documentation, run project checks and record limitations. No commit, push or publication.
