# Review 369 — Controlled configuration fields

Local implementation review, 28 December 2026. Scope covers [PLAN-041](../plans/041-controlled-configuration-fields.md), [SPEC-037](../specs/037-controlled-configuration-fields.md) and [ADR-051](../adrs/051-controlled-configuration-fields.md). This review concerns the local workspace and the private pair only.

## Corrections

The initial consumer reproduction rejected three out of five rapid inputs as stale. Inspection also found missing type narrowing in reference consumers and the package verifier, a structured draft branch that could accept a different selected type, and incomplete handling of malformed opt-in descriptors. Updated the implementation, tests, consumer switches and exact inventory. The temporary template harness originally loaded two Angular copies. Sharing its Angular installation and rebuilding its cache resolved that fixture error.

## Repeated full pass

- Reviewed compilation, normalized type capture, invalid/manual definitions, safe JSON copies, unkeyed whole-value replacement, identity preservation, stale checks, immutability and application ownership. The original schema and both external documents remained unchanged on compilation. Both complete documents passed the workspace Ajv validator. An invalid union choice produced type, enum and anyOf issues on the owning item field.
- Reviewed Angular output lifetime, owner acknowledgment, ordinary binding fallback, explicit cancel and conflict handling. Both a direct input and a collection label accept successive changes before rendering. Rejected edits leave the confirmed snapshot unchanged. Late acknowledgments fail. External changes survive rejected writes.
- Verified the workspace build, recursive type checks, 1,683 unit tests, package checks, exact inventories, lint, snippets, reference boundaries and all 59 Chromium journeys across Angular, Standard and React. The Angular reference exceeded its warning budget by 92.06 kB and reported Ajv CommonJS. Existing reference chunk warnings remain advisory.
- Rebuilt frozen package sources and ran isolated consumers using Angular 22.0.6. Strict peer resolution rejected the public 0.4.1 core. A second isolated installation used Angular 22.3.4. The temporary template copy compiled and passed eight existing tests plus four full-schema rendering checks with 3 and 30 columns, native and custom providers, and successive input. These tests verified document fidelity and rendering, not the consumer's final preview or comparative score.
- Checked the experimental surface, documentation, delivery instructions and exclusions. Typed maps and unkeyed lists are atomic JSON editors in the Angular fallback. More specialized controls and other framework renderers remain outside this increment.

The repeated complete review found zero outstanding issues within this scope. No publication or external integration is authorized by this review.
