# M37 — Nullable string enums

## Design review, 10 December 2026

The first design draft left diagnostic precedence and malformed enum handling open. The author specified the diagnostic for each invalid member, the count checks, how a blocked enum affects UI labels, and the precedence of the existing const and manual fixed-value exclusions.

After M36 closed, the supervisor reviewed the complete [ADR](../adrs/040-nullable-string-enums.md), [SPEC](../specs/023-nullable-string-enums.md), dialect update, and [plan](../plans/039-nullable-string-enums.md). The full review covered the two type orders, null placement and choice labels, missing and empty strings, protected identity, references, item templates, manual definitions, diagnostics, controlled updates, validation and native projections. It passed with zero unresolved design findings. The implementation is subject to independent review.

## Implementation review and evidence

Reviewers checked the core and adapters independently of their implementers. A browser case reproduced a rejected selection remaining visible. Further review found that a synthetic change on a disabled control could project an unconfirmed option, and that Standard exposed Set null or a live status where the nullable contract required a non-live status or a suppressed action. Regression tests cover the corrected behavior, including different treatment of a missing and an incompatible ancestor.

The repeated complete review of compiler diagnostics, manual definitions, direct, referenced and template leaves, strict operations, controlled rejection, accessibility and native entry points found zero unresolved issues. The independent React review checked the confirmed value, item address, stale expectations, null status and blocked events through the adapter and the reference host. Its repeated pass also found zero unresolved issues.

The combined workspace passed 1,465 unit tests and 51 Chromium journeys (28 Angular, 18 Standard, five React), type checks, builds, package smoke, format, lint and reference boundaries. Angular reported a 1.31 MB initial bundle, 6.42 kB above its warning threshold and below its error threshold.

## Combined integration review

The packaging checks exposed two exact inventory lists that still described the pre-M36 renderer modules. They now include the Angular and React list renderer sources and their generated declarations, JavaScript and maps. The final review also reconciled older exclusions in the consumer READMEs and added the new documents to the architecture index. The repeated independent pass over both increments, their public form entry points, the package inventories and onboarding ended with zero outstanding findings.

Offline packed-source reconstruction verified core, Angular, Angular Aria and React. The official isolated React consumers passed with React/DOM 19.2.0 and 19.2.8.
