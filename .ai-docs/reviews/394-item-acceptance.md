# Review 394 — M55 synchronous item approval and local RC.11

2026-12-29 on develop. Reviewed the change against 6d1bedc under [SPEC-053](../specs/053-item-acceptance.md), [ADR-067](../adrs/067-item-acceptance.md) and [PLAN-057](../plans/057-item-acceptance.md).

## Evidence and decisions

RC.8 and RC.10 retained an edit when a consumer ignored itemChange. Replacing the list helped after rendering but failed when another field wrote first. Both versions used delegated acceptance. The initial M55 suite on RC.10 failed 15 of 17 cases, with both compatibility cases passing. The new synchronous predicate runs inside the existing confirmation boundary. This preserves the default, strict expectations and the last confirmed row between events. Rejection needs no external rebinding.

## Independent review and complete repeat

The first independent read-only review found two P2 issues.

1. An explicit undefined option failed TypeScript with exactOptionalPropertyTypes. Added the explicit union and regression coverage for both entries.
2. Rejection could leave the wrong native number visible. Reproduced an invalid external integer displayed as a rounded value, a rapid focus change reverting to the old value, and an external replacement during rejection. Shared the numeric compatibility check and reconciled with the latest confirmation. Added tests for repeated rejection and preserving a newer incomplete draft.

The independent reviewer repeated the whole code and contract review against the same base. The repeat found zero unresolved issues or requests. The reviewer reported 101 passing checks including the M55 cases and additional probes, plus a strict consumer. The delivery checks below were performed separately. The [28 new tests](../../packages/angular/test/item-acceptance.test.ts) exercise both Angular entries, default behavior, rejection in both field orders, removal, structured replacements, stale expectations, nested callbacks, invalid decisions, selection, numeric focus and rendering. Core source and producer 11 remain unchanged.

## Delivery verification

- Frozen lockfile, workspace builds, types, lint, formatting, documentation, package tests and public repository checks. Passed 1,984 workspace tests, 11 CLI and inventory tests, 42 release tooling tests and 24 public policy tests. The Standard scenario selector timed out during an early run with concurrent builds. The complete isolated repeat passed 31 Angular, 19 Standard and nine React Chromium journeys.
- An intermediate comparison spanned a numeric renderer rebuild. Discarded both packs and repeated packaging from the same corrected sources. Both final runs are byte-identical. Verified the 184 core and 219 Angular entries, all 77 source files, exact peers, offline frozen source rebuilds, declarations, exports, clean consumers and rejection of core 0.4.1.
- Verified ZIP integrity, SHA-256, strict installation, ngc and 256 tests after extraction. A separate temporary harness passed 128 overlapping checks including compiled defaulted and required Angular models. Installed Chromium probes checked ordinary and same-turn rejection in both orders with application controls on both entries and native controls on the root. The JSON comparison uses parsed values because property order can change. Also verified the README example, JSON writes, visibility and wizard probes.
- All five RC.10 producer 11 definitions pass the CLI checks and reproduce 1,260 records byte for byte. Prior regression scripts and policy matrices match at 43/45, 6/45 and 10/45.

## Boundaries

The selected route excluding the compiler measured 79,190 bytes gzip with esbuild 0.28.2. The definition adds 7,286, giving 86,476 bytes, 266 above RC.10 and 1,476 above target. The Angular reference retains an initial budget warning of 166.73 kB and Ajv CommonJS warning. Standard retains a chunk warning. Both clean installation bounds used Angular 22.0.6. Integrated RC.11 size and template browser tests on the newer Angular remain external. The [migration guide](../releases/0.5.0-rc.11.md) covers the opt-in. No commit, push, template change or publication.

## SHA-256

```text
ec6ef8f14b618d1dd8da28c7127382f3ce32bf84ca1509ec5d37501afc20c51b  rabassoft-schema-engine-0.5.0-rc.11.tgz
d96b2035d90f6e8de77627882bbf640a9683556334ab595ce0880ccc759f582e  rabassoft-schema-engine-angular-0.5.0-rc.11.tgz
0d47db3194e33b2f1b423ea75c4cda59da2257f1b603bacf506fd1e0124ed7c4  schema-engine-0.5.0-rc.11.zip
```
