# PLAN-040 — contract review, cycle 1

**Date:** 2026-12-10

**Result:** Findings open; no acceptance or implementation gate.

An independent complete review compared PLAN-040 and the core, projection and
baseline proposals against the accepted contracts. It found:

1. The proposed deltas must be reconciled with the authoritative SPECs, ADRs,
   D-006, API inventory and PLAN-040 before acceptance.
2. Empty child-node paths must consistently select the child item in reads and
   scopes while remaining invalid for leaf actions and focus.
3. Existing M10 baseline confirmation must explicitly cover transitive child
   structures, including preflight and diagnostics.
4. Nested operation/action inspection order and diagnostic matrices need exact
   member-by-member closure and level-specific availability semantics.
5. Text contexts must distinguish concrete child collection instances.
6. Standard DOM identity must include form identity and prove two-form isolation.
7. Angular and React scope API signatures and result contracts must be explicit.
8. The plan's conformance matrix needs hostile keys, ignored M10 extras,
   malformed child envelopes, reference/presentation and leaf-slice crossings.

Correct every finding and repeat the complete applicable review; this cycle is
not evidence of acceptance.
