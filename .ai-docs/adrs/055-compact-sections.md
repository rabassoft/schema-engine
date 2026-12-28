# ADR-055 — Share section projection and preserve structural field identity

Accepted, revision 0, 2026-12-28. M43. [SPEC-041](../specs/041-compact-sections.md) extends the direct-child boundary of ADR-025 and the composition rules of ADR-023/024, ADR-053 and ADR-054 only for the specified authoring and projection cases.

The real editor currently needs a second container for column sizing and separate layout objects for every nested group. Normalize sizing on the section, reusing grid parsing and checking. A generated grid would introduce another identity, label, renderer selection and claim boundary. Preserve children as the single projection authority. Reuse those entries as stable cell identities.

Resolve shorthand during compilation. Follow only static object edges. Exact matching retains existing dotted names. Point to original definitions so operations, selected sessions, localization and validation continue to use complete paths. Check coverage by expanding only split objects and reject overlapping ownership. Preserve exact identity checks after defensive capture of manual definitions. Do not copy runtime values or flatten data.

Use the Angular presentation container registry for the convenience registration, including existing rank and failure rules. Keep application components and layout CSS in the adapter or consumer. Retain the neutral section child sequence for other targets. The private pair includes M42 and M43. Bundle separation and portable compiled definitions remain separate decisions.
