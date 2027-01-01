# PLAN-078 — M75 atomic JSON controls

Revision 0. Approved on develop over 2aec852 on 2027-01-01. Completed locally on the same date. See [review 441](../reviews/441-json-leaves.md). [SPEC-073](../specs/073-json-leaves.md) and [ADR-087](../adrs/087-json-leaves.md).

1. [x] Pin the failure in the Angular suite on both form and selected editors. Cover JSON and opaque controls, replacements, arrays, reserved-looking names and immutable inputs.
2. [x] Isolate the JSON leaf while retaining the guarded write path. Verify mounted models, classic accessors, strict acceptance, refusal, reset, restore, row identity, readiness and unaffected control kinds.
3. [x] Include the regressions in the installed candidate suite and verify exact coverage. Check peer compatibility, producers 12/13 and five byte-identical definitions.
4. [x] Measure the two selected routes against 76,350 and 78,117 gzip bytes. Rebuild the retained pilot against 85,000 and 87,000 bytes. Run editing, workspace, package, browser and documentation checks. Verify the original RC.2 digest.
5. [x] Complete an independent review. Resolve findings and repeat the complete review until clean. Record evidence and limits, update indexes and close locally. No handoff, publication, commit or push.
