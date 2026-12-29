# PLAN-040 — React implementation review

**Date:** 2026-12-10

**State:** Findings open; no completion gate.

An independent complete review identified four issues: child item issues were
resolved before label/actions; a string-prefix test mistook a literal ordinary
`child-node` path for a child owner; movement could lose focus for custom
renderers without IDs; and a real move click could leave focus on `BODY` when
the moved action became disabled. The latter two were reproduced in Chromium.
The 101 passing unit tests and earlier browser journey did not cover those
cases. Correct all findings and repeat the complete applicable review.

## Cycle 2

The complete repeated review verified all four corrections, 104 unit tests and
three new Chromium journeys. It found missing required evidence for child text
contexts under unavailable/invalid presence and for two-form hostile-ID,
nullable/fixed and presentation combinations after both reorders. Add the
coverage and repeat the complete review; this is not a zero-finding pass.

The implementer added the requested presence/context and two-form hostile-ID,
nullable/fixed and presentation matrix. They reported 107 passing unit tests,
eight Chromium journeys, lint and typecheck. A third complete independent
review is in progress; the reported checks do not by themselves close it.

## Cycle 3

The complete repeated review found no new confirmed functional defect and
verified 107 unit tests and three focused Chromium journeys. It found remaining
required evidence gaps: complete per-state IDs/ARIA, spontaneous-write and
focus checks for nullable/presentation; and all new facade methods in ready,
initializing, disposed and stale states including a real scoped issue. Coverage
and another complete review are required before a zero-finding pass.

## Cycle 4

A complete repeated review verified 109 unit tests and all eight Chromium
journeys. It found no new confirmed functional defect, but required evidence
remains for nullable child description/hint/issue ARIA and for actual Set null
and Clear intentions, focus and rejected controlled writes. Complete that
coverage and repeat the complete review.

The implementer added actual Set null/Clear operations and controlled rejection,
plus description, hint, issue, IDs and ARIA assertions in all nullable states
before and after both reorders. They reported 109 unit tests and eight Chromium
journeys passing. A fifth complete independent review is in progress.

## Cycle 5 — complete pass

The independent complete repeated review found zero findings and no unresolved
change request. It rechecked lineage, facade/epochs/scopes, text ordering,
IDs/ARIA, nullable/fixed/presentation, focus/stale callbacks and M10
compatibility. The reviewer ran 109 React unit tests, eight Chromium journeys,
typecheck and package smoke successfully. This pass covers React only; it does
not establish core, Angular, Standard or overall completion.
