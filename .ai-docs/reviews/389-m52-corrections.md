# Review 389 — M52 corrections and local RC.6

Reviewed the full develop change against [SPEC-050 v0.1.1](../specs/050-external-constraints.md), [ADR-064 revision 1](../adrs/064-external-constraints.md), [PLAN-054 revision 1](../plans/054-external-constraints.md) and the [upgrade notes](../releases/0.5.0-rc.6.md). Compared the installed RC.5 and RC.6 pair. [Review 388](./388-external-constraints.md) remains the original RC.5 checkpoint.

## Findings and corrections

The independent reproducer failed eight checks on RC.5 across five defects. The [eleven new tests](../../packages/core/test/m52-corrections.test.ts) failed before correction. The collection fixture now declares the identity required for a real collection.

1. Check direct and referenced static contributions together, including nested wrappers and sibling restrictions. Each use of a shared branch has its own catalog. A missing sibling still fails in that use.
2. Keep the four discriminated controls when restricting lives from the parent or the variant owner. Branch constraints can see common fields. Existing eligibility, conflict and discriminator checks still run.
3. Accept scalar constraints on boolean schemas and references to them. Continue rejecting undeclared child names and pointer suffixes through a boolean.
4. Distinguish reachable schema positions from editable uses even without a root definition registry. A predicate-only nested reference never contributes controls.
5. Check nested consequences only with a sibling condition. Keep independent reference inspection and cycle detection.

## Final pass

Repeated the complete M52 review after correction. Zero open findings or change requests within scope.

- Rechecked the [original nineteen cases](../../packages/core/test/m52-external-constraints.test.ts), all twelve independent checks, compatible and incompatible declarations, detached data, exact paths, annotation eligibility, strict mode, opaque recovery and CLI output preservation. Additional installed checks covered 44 valid round trips, 39 rejected contributions, Ajv discrimination, a chain of 1,000 pointers and a cycle.
- Format v2 producer 9 rejects earlier producers. Legacy v1 handling remains unchanged. Rejected five actual RC.5 definitions and regenerated from original inputs. Compared all 1,260 records with RC.5 across table, forms, alerts, signup and stock. The matrices stayed at 43, 6 and 10 of 45.
- Frozen installation, builds, type checks, lint, formatting, documentation, public tree, package checks and diff checks passed. Passed 1,887 workspace tests, ten CLI and inventory tests, 42 release tooling tests and 24 public policy tests.
- Passed 31 Angular, 19 Standard and nine React Chromium journeys. Installed probes exercised consecutive inputs, both editor paths and three wizard variants. Verified isolated source reconstruction and strict peer rejection of core 0.4.1. Both offline Angular consumer checks used 22.0.6.
- Two independent packs matched byte for byte. Verified 35 core and 42 Angular sources. Reinstalled the extracted ZIP offline with strict peers. Both checksums, strict ngc, 161 tests, both pilot tables and the separate review script passed.
- The installed split route excludes the compiler and measures 78,592 gzip bytes plus 7,286 for the definition. The 85,878 subtotal exceeds the 85,000 target. Template integration and production measurement are pending. Angular exceeds its initial warning budget by 164.18 kB and warns about Ajv CommonJS. Standard retains a chunk warning.

## Local SHA-256

- Core `133ffc0e983349509668dea30f6a1573aca4982685c32831162c5d6f29b502d4`
- Angular `b9b51a5a31eaa548a5142595cc0fa95282eb98e7e696cadfcdb6b135ce5d0a48`
- ZIP `75494d9aa9380e3290b0b5aeda27e7add00fe0d1f3d315fbbde9ead50fb2c47a`

No publication, commit, push or template edit.
