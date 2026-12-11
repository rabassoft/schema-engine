# PLAN-040 — core implementation review

**Date:** 2026-12-10

**State:** Corrections and repeated review in progress; no completion gate.

## Cycle 1

An independent complete review found five issues: root-object scopes omitted
runtime descendants; lineage validity used snapshot aggregate validity instead
of assigned issues; insertion with an absent self-anchor cloned before
rejection; child definition diagnostics exposed internal condition fields; and
manual child locators were dropped by runtime/M10 wrappers. Regression tests
and corrections were applied. The second reviewer pass verified those five
regressions and 130 tests across 12 suites.

## Cycle 2

The complete repeated review found two further issues: forced visibility keys
survived removal or identity invalidation and could attach to a reused ID; and
reading array `length` on path proxies invoked traps despite descriptor-safe
contracts. Both require correction and a new complete review. Hostile
inputs, diagnostics, references/presentation and SPEC-023 coverage remain
review areas; the passes above do not establish overall completion.

Both cycle 2 findings have since received RED→GREEN regressions and fixes. The
implementer reported 93 passing tests in six focal suites, lint and core
`typecheck`. A third complete independent review is in progress; these focused
results do not close the gate.

## Cycle 3

The complete repeated review verified the previous corrections and ran all 63
core suites (963 tests passed). It found four further issues: static lineage
scope diagnostics lost numeric path detail; policy and scope containers read
proxy array length through ordinary property access; controlled child identity
inspection did the same; and ordinary root-operation diagnostics omitted child
manual-definition locators. Corrections and another complete review are needed.

The cycle 3 findings have received RED→GREEN regressions and fixes. The
implementer reported 966 passing core tests, lint and typecheck. A fourth
complete independent review is in progress; the focused evidence does not
close the implementation gate.

## Cycle 4

The complete repeated review verified the previous corrections and ran all 63
core suites (966 tests passed). It found a new M10 policy extra-member
inspection regression and child paths that invoke ordinary array length,
iterator or map access on caller-owned policy, schema, UI, definition,
validator and scope containers. All cases affecting the extension or newly
regressing M10 are in scope. It also requested executable coverage for multiple
child templates, references/presentation and SPEC-023. Corrections and another
complete review are required.

A separate pre-existing root-operation path proxy defect without demonstrated
child impact is documented in [the bounded baseline note](./364-preexisting-root-operation-proxy.md).

The cycle 4 in-scope findings received RED→GREEN regressions, including policy
extra-member traps, child schema/UI/definition/validator/scope proxies,
multiple child templates, references and nullable choices. The implementer
reported 971 passing core tests, typecheck, workspace lint and diff check. The
pre-existing root operation observation remains separately documented. A fifth
complete independent review is in progress, including the reachability of
remaining historical wizard/presentation array access from this child scope.

## Cycle 5

The complete repeated review verified 64 core suites (971 tests passed) and
found four additional descriptor-safety failures reachable from child flows:
manual wizard arrays, a manual parent path iterator, manual static ancestor
arrays and raw UI Schema wizard arrays. The review compared the base and found
that the parent-path child traversal is new; the other paths existed in the
base but were exercised by child/wizard cases in the accepted extension. All
four are in scope. Correct them and repeat the complete review.

## Cycle 6

The complete repeated review verified 974 tests and the prior corrections, but
found reflection exceptions at the raw wizard compiler, manual definition and
child address read/action/operation boundaries. Descriptor traps that throw are
a new regression or affect the new child APIs. The review also found that the
accepted child diagnostic matrix did not close the exact safe envelope for a
throwing inspection. The contract delta must be clarified and reviewed before
implementation correction, then the complete implementation review repeated.

The reflection clarification passed [review 365 cycle 4](./365-plan-040-reflection-contract-review.md)
with zero findings and was accepted for this bounded increment. The
implementer added reflection-failure handling and parametrized regressions for
operations, runtime actions, scopes, policies, manual definitions, wizard and
revoked values. They reported 999 passing core tests, typecheck, workspace
lint and diff check. A seventh complete independent core review is in progress;
these results do not close the gate.

## Cycle 7

The complete repeated review ran 999 core tests and the build, but found five
issues: runtime child targets and operation discriminants are re-inspected and
can throw later; two child policy failure locators are wrong; runtime and
baseline can re-inspect caller definitions after preflight; and baseline
membership is resolved before all target shapes. Required reflection matrices
also remain incomplete for all applicable variants and boundaries. Corrections
and another complete review are required.

The cycle 7 findings received RED→GREEN regressions. The implementation now
uses first-inspection copies for child actions, parses lineage targets before
membership, and captures managed definition structure before data/validator
access using a memoized view while retaining source references. The implementer
reported 1,017 passing core tests, typecheck, workspace lint and diff check. An
eighth complete independent review is in progress, especially on graph capture,
precedence and public projection identity.

## Cycle 8

The complete repeated review ran 1,017 core tests and the build. It verified
the target/discriminant copies, policy locators and lineage shape precedence,
but found that `applyFormOperation` could re-inspect a definition and that the
capture read unused `constraints`/`ui` members. It also enumerated missing
applicable reflection-matrix combinations for helpers, actions, lookups,
lineage scopes and manual definitions. Correct them and repeat the complete
review; no implementation gate is closed.

The cycle 8 implementation corrections use the safe captured definition in
child `applyFormOperation` and keep unused numeric `constraints`/`ui` members
opaque. The implementer added the requested per-variant reflection matrices and
reported 1,022 passing core tests, typecheck, workspace lint and diff check.
A ninth complete independent core review is in progress.

## Cycle 9

The complete repeated review verified the cycle 8 fixes and ran 1,022 core
tests and the build. It reproduced a new M10 dispatch regression against base
`74ac091`: an extra `type` descriptor read can throw on otherwise valid root
and collection operations. It also found missing required lineage tests for a
revoked invalid value after a valid target. Correct both and repeat the complete
review.

The cycle 9 dispatch regression and revoked-scope evidence received RED→GREEN
coverage. The implementer reported 1,025 core tests, typecheck, workspace lint
and diff check passing. A tenth complete independent review is in progress.

## Cycle 10

The complete repeated review verified the cycle 9 corrections and ran the
build and 1,025 core tests. It found one outer-dispatch defect: a decorated
array could be treated as a child operation, and an array proxy could throw when
its `type` descriptor was read. Base `74ac091` rejects both as
`INVALID_OPERATION` without inspecting `type`. Correct and repeat the complete
review.

The cycle 10 array-dispatch defect received RED→GREEN tests in both helpers,
including a proxy that must not have `type` inspected. The implementer
reported 1,027 passing core tests, typecheck, workspace lint and diff check.
An eleventh complete independent review is in progress.

## Cycle 11

The complete repeated review verified the array-dispatch correction and ran
1,027 core tests, build and typecheck. It reproduced a grouped failure in all
seven M10 `applyFormOperation` variants when the definition contains a child:
the legacy form-aware paths re-inspect caller-owned definition arrays after
preflight. Both baseline helpers passed the same reproductions. This affects
the promoted parent-plus-child flow and is in scope. Correct it and repeat the
complete review.

The cycle 11 correction applies the memoized definition view to all seven M10
operation variants with a child definition, while preserving operation-shape
precedence and discriminated alternatives. The implementer reported 1,029 core
tests, typecheck, workspace lint and diff check passing. A twelfth complete
independent core review is in progress.

## Cycle 12 — complete, zero findings

The complete independent review found no in-scope findings or identified
coverage omissions. It reviewed the compiler, definition capture, operations,
runtime, identity, validation, snapshots, scopes, baseline helpers, wizard and
presentation, including the reflection and error-precedence matrices. All seven
M10 operation variants passed the child-definition reproductions. Fourteen
executable M10 operation and helper results matched base `74ac091`; 1,029 core
tests and the build passed. The separately recorded pre-existing root-path
proxy observation remains outside this scope (review 364).
