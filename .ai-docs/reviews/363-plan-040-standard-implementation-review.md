# PLAN-040 — Standard implementation review

**Date:** 2026-12-10

**State:** Findings open; no completion gate.

Independent review found missing real-reference controls, ambiguous suffix
matching of leaf paths, focus/reparenting failures, unsafe item construction for
`__proto__`, and incomplete child text, issue, ARIA, ID, presentation, host
failure and cache behavior. The review also identified missing browser and
adversarial evidence. Corrections are in progress. Repeat the complete review
after correction; passing the initial focused tests does not establish closure.

The implementer corrected the findings and reported 97 passing Standard tests,
typecheck and a passing Chromium journey. Angular also received a focus fix
with 165 passing unit tests and two passing Chromium journeys. A custom Angular
renderer without an ID is covered in unit DOM tests, not in Chromium. A fresh
independent complete review of both surfaces is in progress.

## Angular/Standard complete review

The first independent complete review found incorrect ordering of child
identity-error versus collection issues and missing required presence, hostile
ID/ARIA and presentation evidence. The implementer corrected the ordering and
added the matrix, reporting 173 Angular and 104 Standard tests passing, plus
two Angular and one Standard Chromium journeys. Advanced matrix cases were
exercised in DOM unit tests; Chromium used the shared reference scenario. A
second complete independent review is in progress.

## Angular/Standard cycle 2

The complete repeated review verified the ordering correction, presence,
hostile-ID and presentation matrices, and ran 16 Angular and 70 Standard
focal tests. It found one remaining evidence gap: in each nullable child state,
all IDs and ARIA references must be checked with description, hint and issues.
Add that evidence and repeat the complete review before closure.

## Angular/Standard cycle 3

The complete repeated review verified the nullable description/hint/issue
matrix and ran 173 Angular and 104 Standard tests plus Chromium journeys
(Angular 2/2, Standard 1/1). It found a remaining evidence gap: assert unique
IDs and no extra operation emissions after each nullable state transition.
Add those assertions and repeat the complete review.

The implementer added per-state uniqueness and exact operation-count assertions
for nullable children in both projections and reported 173 Angular and 104
Standard tests passing. A fourth complete independent review is in progress.

## Angular/Standard cycle 4 — complete pass

The independent complete repeated review found zero findings and no unresolved
change request. It rechecked snapshots/intentions, ownership and identity,
text order/fallback, invalid presence, focus and custom renderer, presentation,
descriptor/`__proto__` safety, accessibility and browser evidence against the
accepted delta and M10 baseline. The reviewer ran 173 Angular tests, 104
Standard tests, two Angular and one Standard Chromium journeys, and diff check
successfully. This pass covers those two surfaces only, not core or the whole
delivery.
