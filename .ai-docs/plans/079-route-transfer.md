# PLAN-079 — M76 route transfer implementation plan

Revision 0. Approved on develop over c3225ab on 2027-01-01. Completed locally on the same date. See [review 442](../reviews/442-route-transfer.md).

**Goal** Recover selected editor headroom under [SPEC-074](../specs/074-route-transfer.md) and [ADR-088](../adrs/088-route-transfer.md).

**Architecture** Profile the existing five-route Angular CLI builds from Node. Preserve adapters, framework-neutral core, public contracts, release tooling and existing budget checks. No commit, push, publication or handoff.

**Review focus** Shared chunks, dynamic edges, duplicate input paths across chunks, stale edits and invalid definitions. Use the same imports, compiler guards and production flags before and after.

## 1. Baseline and attribution

- [x] Test static closure and per-input attribution in scripts/controlled-editing/transfer.test.mjs. A shared file counts once per route, a dynamic edge contributes zero and a module split across files retains both contributions.
- [x] Add optional profiling to scripts/measure-selection-routes.mjs. Run node --test scripts/controlled-editing/transfer.test.mjs and compare both production variants with changes and inspection enabled. Record M75 figures and the largest retained modules before touching the runtime.
- [x] Check the retained pilot, five definitions, original RC.2 digest and selected benchmark inputs.

## 2. Measured simplification

- [x] Inspect packages/angular/src bindings, controls, outlets and registrations and packages/core/src selection dependencies in descending order of retained cost. Use the baseline against the SPEC targets as the failing size check. Pin any uncovered semantics with tests before factoring repeated behavior.
- [x] Remeasure each useful change. Keep validation, row identity, rejection, readiness and all renderer paths. Discard speculative refactors. Check product and combined transfer against baseline and compare benchmark samples.

## 3. Verification and closure

- [x] Verify installed tarballs on Angular 22.0.6 and 22.3.4 with the existing candidate tooling, 438 consumer identities, 624 cross-engine cases, keyboard and lifecycle banks, five byte-identical definitions and both retained pilot builds (89 cases each). Verify the RC.2 hash.
- [x] Run pnpm test, typecheck, lint, test:package, test:source, reference:test:e2e, format:check, docs:check, check:public-repository and git diff --check. Document results, method, decisions and limits in review 442.
- [x] Obtain independent full review, correct findings and repeat until clean. Reconcile milestone, indexes and project state. Keep generated evidence outside Git.
