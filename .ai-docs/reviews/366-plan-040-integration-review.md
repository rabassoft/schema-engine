# Review 366 — PLAN-040 integration

## Cycle 1

The complete independent integration review found two gaps against the
PLAN-040 visual and projection matrix. The Angular reference host inserts a
fixed section and one fixed child only in Beta, so it cannot demonstrate
insertion into every section. The React reference does not exercise child
insertion from its host, although its facade exposes the operation. Standard
provides a host-controlled insert for each child collection.

The reviewer passed the neutral fixture (1), focused Angular (16), React (29)
and Standard (70) tests, core package smoke, Chromium journeys for Angular (2),
React (3) and Standard (1), and diff check. Correct both gaps and repeat the
complete integration review. The separate complete core review 361 cycle 12
subsequently closed with zero findings.

Both host corrections are implemented. Angular offers repeatable insertion
with host-supplied collision-checked identities in each current section, with a
Chromium journey covering Alpha, Beta and a new section. React supplies parent
and child insertion data from its host and exercises both in Chromium. The
implementers reported passing builds, unit tests, typechecks and affected
browser suites. A second complete independent integration review is in progress.

## Cycle 2

The complete repeated integration review verified the Angular and React host
corrections and found two remaining evidence/documentation gaps: TypeScript
consumers importing all required new declarations by package name were not
present, and usage of the promoted capability was not documented for each
supported surface. No further integration findings were identified. The
reviewer passed Angular (3), React (4) and Standard (1) focused Chromium
journeys, the neutral fixture (1), Angular (16), React (29) and Standard (70)
focused tests, core/Angular/React package smoke and diff check. Correct both
gaps and repeat the complete integration review.

The cycle 2 corrections add documented usage for the core, Angular, React and
neutral reference scenario, plus TypeScript package-name consumers for the
required types and method signatures in the three package smoke tests. The
implementers reported passing documentation checks, builds and package smoke.
A third complete independent integration review is in progress.

## Cycle 3

The complete repeated integration review verified the documentation and
package-name TypeScript consumers, but found two current-artifact evidence
gaps. The strict M23 tarball inventory does not include the three new core
internal modules, and the historical isolated core consumer does not compile
against the current definition and child snapshot unions. Preserve historical
M23 evidence and add appropriate current-artifact and clean-consumer checks.
No other findings were identified. Focused Chromium passed Angular (3), React
(4) and Standard (1); all three package smoke tests and package-name consumers,
source reconstruction offline, React isolated consumer offline, documentation
and diff checks passed. Correct both gaps and repeat the complete review.

The cycle 3 corrections add a separate exact current-tarball inventory check
with negative tests, preserving the historical M23 verifier, and update the
candidate isolated core/Angular consumer for current unions and child behavior
while retaining its historical live-core fixture. Implementers reported passing
current artifact checks and offline clean consumers. A fourth complete
independent integration review is in progress.

## Cycle 4 — complete, zero findings

The complete independent integration review found zero in-scope findings or
unresolved change requests. It reviewed the accepted contracts and plan, core
and neutral fixture, Angular, React and Standard projections and operations,
scopes, baseline, M10 compatibility, public inventory, documentation and
coverage. Focused Chromium passed Angular (3), React (4) and Standard (1).
`pnpm test:artifacts:plan040` passed exact inventories and three negative tests;
packaged isolated consumers passed for core, Angular lower/upper and React
current/lower, as did isolated source reconstruction for core/Angular and
React. The prior cycle passed the three package TypeScript consumers. Diff
check passed. The pre-existing private React license pointer is recorded in
[review 367](367-preexisting-react-package-license.md); this review does not
certify it as self-contained or authorize publication.
