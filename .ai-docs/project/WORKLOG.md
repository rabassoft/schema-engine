# Schema Engine — Work Log

This document is append-only. New entries must be added at the top.

Read only the newest entry by default. Search older entries by date, milestone,
plan, ADR, or deferred-decision identifier when historical evidence is needed;
the full file is not part of routine task startup.

## 2027-01-02 — Published core and Angular 0.12.1

[PR #66](https://github.com/rabassoft/schema-engine/pull/66) integrated the patch into develop. [PR #67](https://github.com/rabassoft/schema-engine/pull/67) reached protected main at `7b37c9a866e73a07f023b281712a35ba734ab90b`. The [post-merge checks](https://github.com/rabassoft/schema-engine/actions/runs/53318237564) passed and the clean rebuild matched the [reviewed pair](../reviews/466-final-0121.md).

[Run 53327170963, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/53327170963/attempts/1) staged the pair. Both downloads matched before the separate approvals of core and then Angular. We checked exact versions and `@next` before promoting Angular and then core to `latest`. The unqualified installation used an empty cache. Each installation passed strict peer checks, both producer probes and npm signature verification. All 473 files matched, and SLSA identified the approved workflow, main commit and attempt. Updated the [release record](../releases/0.12.1.md#published-pair) and installation guidance. No package changes.

## 2027-01-02 — Final 0.12.1 consumer acceptance

Recorded [Claude’s final verdict](../reviews/468-final-0121-integration.md) and linked it from the release guide. The consumer pilot measured 82,981 and 84,871 bytes. A wizard test also timed its refusal before the click on the published pair. Rechecked the ZIP digest and both archives against the [offline rehearsal](../reviews/467-patch-0121-rehearsal.md). The package tree remains identical to `ae3a174`. The published installation instructions still use 0.12.0. No push or registry action.

## 2027-01-02 — Offline 0.12.1 release preparation

Selected `patch-0121` for the protected workflow and root commands. Kept M84 available for historical verification. Expanded the [operator guide](../releases/0.12.1.md) and rehearsed the [verified archives](../reviews/466-final-0121.md) without changing the packages. Two fresh clones produced byte-identical [local evidence](../reviews/467-patch-0121-rehearsal.md). Both Angular consumers passed 518 tests each and resolved one shared core. The local evidence has no protected source commit.

Independent review closed with zero findings and no outstanding requests. The final template verdict is outstanding. No commit, push, live staging, publication or tag change.

## 2027-01-02 — Local commit of the 0.12.1 final preparation

Committed the final preparation on develop. Rechecked the sealed ZIP, both package identities and the consumer fixtures against [review 466](../reviews/466-final-0121.md) and the working tree. The ZIP retains its original build metadata. No push or publication.

## 2027-01-02 — Local 0.12.1 final preparation

Incorporated the [RC.1 verdict](../reviews/465-rc1-integration-0121.md) and prepared the [final ZIP](../reviews/466-final-0121.md) over `b728107`. Only the two README files and manifests differ inside the archives. The separate Chromium regression reproduced retained nodes on 0.12.0 and measured no growth across the four scenarios with RC.1 and the final pair. Documented native numeric grouping and the microtask delay for lost outlets in the [upgrade notes](../releases/0.12.1.md).

Both Angular installations passed 518 tests each. Five definitions matched byte for byte. The two retained pilots passed 89/89 each. After clarifying core-only installation and manifest provenance, the full independent review closed with zero findings and no outstanding requests. No commit, push or publication.

## 2027-01-02 — Local commit of the 0.12.1-rc.1 corrections

Committed the Angular fixes, regression tests and private verification updates on develop. Rechecked the [review 464](../reviews/464-angular-patch-0121.md) digests, ZIP inventory and packaged code. The sealed candidate retains the documented Angular README wording. No push or publication.

## 2027-01-02 — Private 0.12.1-rc.1 Angular patch

[PR #65](https://github.com/rabassoft/schema-engine/pull/65) integrated the 0.12.0 publication record. Prepared the [private candidate](../reviews/464-angular-patch-0121.md) on develop over `8a3fec8`. Native grouped numbers now reject a zero-led first group. A microtask distinguishes retiring sections and panels from missing entries in live projections. Strengthened the JIT tests and added 13 cases to the ZIP suite. A development wording correction in the workspace Angular README leaves the sealed delivery intact.

Both Angular versions, all three browser engines, five retained definitions and both pilot variants passed. The repeated independent review closed with zero findings. No commit, push or publication.

## 2027-01-02 — Local commit of the 0.12.0 release documentation

Recorded the [verified publication](../releases/0.12.0.md#published-pair), installation instructions and migration notes on develop. The commit covers documentation only. No push.

## 2027-01-02 — Core and Angular 0.12.0 published and promoted

[PR #62](https://github.com/rabassoft/schema-engine/pull/62) integrated develop and [PR #63](https://github.com/rabassoft/schema-engine/pull/63) reached protected main at `18a003ee29cba626f0aefddd446347ffcc539f0c`. Claude accepted the [final ZIP](../reviews/462-final-012.md). The clean main build matched the delivery and [rehearsal](../reviews/463-m84-release-rehearsal.md). Its candidates.json SHA-256 was `7789846e70580bccf6e618da271e09aa3d2f0bb1ba93a5627706f6d08bd53db9`.

[Run 53215660407, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/53215660407/attempts/1) staged the verified pair. Approved core then Angular under `next`. Verified exact and tagged installs, promoted Angular then core to `latest` and repeated the checks without version specifiers in a fresh project with an empty cache. Both npm signatures and SLSA attestations verified against the reviewed bytes, workflow, branch, commit and attempt. All three installations shared one core and passed the producer 12 and 13 probes.

Updated the [release record](../releases/0.12.0.md#published-pair), root README and documentation links on develop. No package changes or documentation commit.

## 2027-01-01 — Local commit of phase A for 0.12.0

Committed the [reviewed M84 release preparation](../reviews/463-m84-release-rehearsal.md) on develop. Rechecked the workflow, original ZIP, both archives and offline evidence against review 463. The package tree remains identical to `21f01dd`. No push, live staging or publication.

## 2027-01-01 — Offline 0.12.0 rehearsal on develop

Selected M84 in the local protected workflow and pinned the exact [review 462 archives](../reviews/462-final-012.md). Retained M80 for historical verification. Rehearsed the [operator guide](../releases/0.12.0.md) in a separate clone and compared its outputs with the first rehearsal. Both clean consumers passed 505 unit tests each. [Review 463](../reviews/463-m84-release-rehearsal.md) records the local evidence and independent review. The packages and original ZIP remain unchanged. Claude’s final verdict is pending. No commit, push, live staging or publication.

## 2027-01-01 — Local commit of the 0.12.0 preparation

Committed the [reviewed preparation](../reviews/462-final-012.md) on develop. Rechecked both package archives and the ZIP against the recorded sizes and SHA-256 digests. The original handoff remains unchanged for Claude. No push, staging or publication.

## 2027-01-01 — Local 0.12.0 final preparation on develop

Recorded [Claude’s RC.1 acceptance](../reviews/461-rc1-integration.md) and prepared the [final pair and ZIP](../reviews/462-final-012.md) over `7aa5183`. Rebuilding from `7022193` with the final manifests and README files produced the same archives. Compared all 473 files against the verified RC.1. Only those four files changed. Documented existing numeric rejection handlers blocking wizard actions, native text opt-in, blur and application feedback. Updated local installation, artifact and documentation checks while keeping the protected workflow at 0.11.0.

Both Angular installations passed 505 unit tests each. The retained pilot passed 89/89 with and without links at 84,871 and 82,978 gzip bytes respectively. The independent review closed with zero findings and no unresolved requests after correcting the Angular guidance and archive counts. See [local verification](../releases/0.12.0.md) for the consumer handoff. No commit, push, staging or publication.

## 2027-01-01 — Local M88 commit on develop

Committed the [reviewed M88 changes](../reviews/460-order-sources.md) on develop. The private 0.12.0-rc.1 candidate remains unchanged. No push or publication.

## 2027-01-01 — M88 order property sources

Prepared [SPEC-086](../specs/086-order-sources.md), [ADR-100](../adrs/100-order-sources.md) and [PLAN-091](../plans/091-order-sources.md) before implementation. The Angular order example now distinguishes inherited and role-owned values even when the preview stays unchanged. Role history, restoration and save acknowledgements keep upstream changes intact. The Own filter includes saved contributions.

[Review 460](../reviews/460-order-sources.md) records regression corrections, independent review, 2,472 unit tests, 103 Chromium scenarios, three-engine production checks, alternating measurements and the unchanged private candidate. M88 remains uncommitted on develop. No push or publication.

## 2027-01-01 — Local M87 commit on develop

Committed the [reviewed M87 changes](../reviews/459-order-filter.md) on develop. The private 0.12.0-rc.1 candidate remains unchanged. No push or publication.

## 2027-01-01 — M87 order property filtering

Implemented [SPEC-085](../specs/085-order-filter.md) under [ADR-099](../adrs/099-order-filter.md) and [PLAN-090](../plans/090-order-filter.md) on local develop over `43a800e`. The Angular example filters live properties while retaining focused edits and malformed drafts. Error navigation lifts only blocking filters. Corrected pointer activation on blur and strengthened the save and Escape checks. The repeated independent technical review closed with zero findings and no unresolved requests.

[Review 459](../reviews/459-order-filter.md) records the generated sheet, browser coverage, production comparison against M86 and unchanged private RC.1. No commit, push or publication.

## 2027-01-01 — Local M86 commit on develop

Committed the [reviewed M86 changes](../reviews/458-order-issues.md) on develop. The private 0.12.0-rc.1 candidate remains unchanged. No push or publication.

## 2027-01-01 — M86 global error navigation in the order example

Implemented [SPEC-084](../specs/084-order-issues.md) under [ADR-098](../adrs/098-order-issues.md) and [PLAN-089](../plans/089-order-issues.md) on develop over `850d826`. The Angular example groups document errors and navigates to the current column by identity, including the setting that hides an invalid field. Corrected stale cursor reuse, mixed error counts and ambiguous labels with regressions. The third technical pass and final independent review closed with zero findings and no unresolved requests.

[Review 458](../reviews/458-order-issues.md) records the keyboard and browser cases, workspace checks and the comparison with M85. Verified the private 0.12.0-rc.1 ZIP and both package hashes against review 456. Left M86 uncommitted. No push or publication.

## 2027-01-01 — Local M85 commit on develop

Committed the [reviewed M85 changes](../reviews/457-wizard-decisions.md) on develop. The private 0.12.0-rc.1 candidate remains unchanged. No push or publication.

## 2027-01-01 — M85 pending wizard navigation

Implemented [SPEC-083](../specs/083-wizard-decisions.md) under [ADR-097](../adrs/097-wizard-decisions.md) and [PLAN-088](../plans/088-wizard-decisions.md) on develop over `7022193`. The Angular example resolves the active Next or Previous request independently of data operations and protects save, close and replacement. Independent review identified scoped saving, late activation after reset and step labels. Added regressions and corrected all three. The second technical pass and final independent review closed with zero findings and no unresolved requests.

[Review 457](../reviews/457-wizard-decisions.md) records 2,462 unit tests, 81 reference browser tests and the keyboard journey in three engines. Verified the private 0.12.0-rc.1 ZIP and both package hashes against review 456. Left M85 uncommitted. No push or publication.

## 2027-01-01 — Local M84 commit on develop

Committed the [reviewed M84 changes](../reviews/456-wizard-refusals.md) on develop. Rechecked the private 0.12.0-rc.1 ZIP and both tarball hashes without rebuilding the handoff. No push or publication.

## 2027-01-01 — M84 wizard refusals and private 0.12.0-rc.1

Prepared [SPEC-082](../specs/082-wizard-refusals.md), [ADR-096](../adrs/096-wizard-refusals.md) and [PLAN-087](../plans/087-wizard-refusals.md) before implementation. Applied the active refusal guard to Angular wizard actions and reference form replacement. Independent review uncovered a direct scenario load bypass and incomplete browser case accounting. Fixed both with regressions. The second technical pass and final independent review including the handoff had zero findings and no unresolved requests.

[Review 456](../reviews/456-wizard-refusals.md) records the local ZIP and hashes, 505 consumer cases per Angular version, the browser checks, the unchanged five definitions and both retained pilot runs. The handoff includes M83 plus uncommitted M84. Nothing committed, pushed, sent or published during M84.

## 2027-01-01 — Local M83 commit on develop

Committed the [reviewed M83 changes](../reviews/455-unresolved-refusals.md) on develop with the regression tests, reference example and documentation. No push or publication.

## 2027-01-01 — M83 refusal feedback on develop

[PR #60](https://github.com/rabassoft/schema-engine/pull/60) and [PR #61](https://github.com/rabassoft/schema-engine/pull/61) integrated the 0.11.0 publication notes. [CI](https://github.com/rabassoft/schema-engine/actions/runs/53161675256) passed on main at `67823d3`.

Prepared [SPEC-081](../specs/081-unresolved-refusals.md), [ADR-095](../adrs/095-unresolved-refusals.md) and [PLAN-086](../plans/086-unresolved-refusals.md) before implementation. Added `unresolvedRefusals()` for full Angular forms, explicit native text decisions, accessible guidance and guarded actions in the reference owner. [Review 455](../reviews/455-unresolved-refusals.md) records regression tests, fixes through the review cycles, the final independent pass with zero findings and no open requests, and local checks on both Angular versions. Core, selected ownership and the 0.11.0 archives remain unchanged. No commit, push or publication.

## 2027-01-01 — Local 0.11.0 publication documentation commit

Recorded the [verified publication](../releases/0.11.0.md#published-pair), installation examples and migration guidance on develop. The commit covers documentation only. No push.

## 2027-01-01 — Core and Angular 0.11.0 published

Integrated [PR #58](https://github.com/rabassoft/schema-engine/pull/58) into develop and [PR #59](https://github.com/rabassoft/schema-engine/pull/59) into main. After [CI](https://github.com/rabassoft/schema-engine/actions/runs/53154313360) passed, the clean build at `1db687967ae28e81b88b750431fe999a4a77e38f` reproduced both [review 452](../reviews/452-final-011.md) tarballs. Its `candidates.json` SHA-256 was `1f405bd9ed050dcbd424ff027fce78f74a877e663ace66ba873fcf5d30b9ddc2`.

Verified both stage-only publishers and approved the protected environment for [run 53155497868, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/53155497868/attempts/1). Compared both staging downloads before approving core and then Angular separately. Both registry signatures and SLSA attestations verified against the workflow, commit and archive digests.

After exact and `next` installs passed, promoted Angular and then core to `latest`. A third installation with no versions and an empty cache resolved the same shared core. All three passed the probes and matched all 473 files. Updated the [release record](../releases/0.11.0.md#published-pair) and onboarding guides locally. No package changes.

## 2027-01-01 — Local 0.11.0 phase A commit

Committed the [M80 release tooling, tests and guide](../reviews/454-m80-release-rehearsal.md) on develop over `3838518`. Rechecked the workflow and local evidence digests, the original ZIP and both tarballs. The package tree remains unchanged. No push or live release action.

## 2027-01-01 — Local 0.11.0 release rehearsal

Recorded [Claude’s final acceptance](../reviews/453-final-011-integration.md) and prepared the [M80 release procedure](../releases/0.11.0.md) on develop over `3838518`. Three [offline rehearsals](../reviews/454-m80-release-rehearsal.md) reused the exact review 452 tarballs and produced identical local evidence. M69 remains available for historical verification. The original packages and handoff are unchanged. The full independent review closed with zero findings after the guide link was corrected. No commit, push or live release action.

## 2027-01-01 — Local 0.11.0 preparation commit

Committed the [final pair preparation](../reviews/452-final-011.md) on develop over `6235f1c`. Verified the original ZIP and both tarball receipts. The handoff remains unchanged pending Claude’s template check. No push or publication.

## 2027-01-01 — Local final 0.11.0 pair

Recorded [Claude’s RC.2 verdict](../reviews/451-rc2-integration.md) and prepared the [local handoff](../releases/0.11.0.md) on develop over `6235f1c`. The [final comparison](../reviews/452-final-011.md) matched the reviewed code at `3c43fda`, all 364 distribution files and both independent builds. Corrected the JSON guidance, published documentation links and the M77 inventory check. Verified both Angular versions, all three browser engines, the five definitions, both retained pilot variants and the publication guard. The complete independent review passed with zero outstanding findings after corrections. No commit, push or publication.

## 2027-01-01 — Local M82 commit

Committed the [M82 order editor improvements](../reviews/450-order-interaction.md), regression tests, profiling tools and documentation on develop over `3c43fda`. Both private 0.11.0 archives remain unchanged. No push or publication.

## 2027-01-01 — M82 order editor interaction

[PLAN-085](../plans/085-order-interaction.md) on develop over `3c43fda`. [Review 450](../reviews/450-order-interaction.md) records the private view changes and measurements at 1,000 columns with 5.7 ms median per heading key, 6.65 ms p95 and 6.925 ms median per move. Reproduced and covered checkbox reset, numeric selection and stale control events. Both complete Chromium runs passed 78 scenarios. The final independent review found zero remaining issues. Kept the package outputs and both RC archives unchanged. No commit, push or publication.

## 2027-01-01 — Local 0.11.0-rc.2 preparation commit

Committed the [RC.2 review](../reviews/449-private-011-rc2.md), Angular save guidance, handoff templates and coverage checks on develop over `4853091`. Verified both ZIPs and the RC.2 contents against the recorded evidence. No push or publication.

## 2027-01-01 — Private 0.11.0-rc.2 with M80

Recorded [Claude’s RC.1 results and the new private pair](../reviews/449-private-011-rc2.md). Documented refusal and retry on Enter, repaired the Angular npm onboarding text and checked all 466 previous identities plus four comparator cases. The installed packages passed both Angular lanes and all three browser engines. The retained pilot measured 82,981 and 84,860 gzip bytes. The independent review found zero remaining issues. Consumer verification remains pending. No commit, push or publication.

## 2027-01-01 — Local M81 commit

Committed [M81 order history](../reviews/448-order-history.md), tests, benchmark and documentation on develop over `0bf77fc`. The private 0.11.0-rc.1 ZIP remains unchanged. The existing npm onboarding check remains open. No push or publication.

## 2027-01-01 — M81 private order history

[PLAN-084](../plans/084-order-history.md) completed locally over `0bf77fc`. [Review 448](../reviews/448-order-history.md) records bounded undo and redo, keyboard and validation checks, asynchronous save scenarios and production measurements. Independent review led to corrections for stale requests, grouping, announcements and immediate row rebinding. The final complete pass had zero findings. Core, Angular and the private RC.1 ZIP are unchanged. The separate release tooling check still rejects the existing Angular README on both M80 and M81 (68/69). No commit, push or publication.

## 2027-01-01 — Local M80 commit

Committed the [M80 comparison and preview optimizations](../reviews/447-comparison-performance.md), benchmarks, tests and documentation on develop over `a3a35ba`. The private 0.11.0-rc.1 archive remains unchanged. No push or publication.

## 2027-01-01 — M80 comparison and preview performance

[PLAN-083](../plans/083-comparison-performance.md) completed locally over `a3a35ba`. [Review 447](../reviews/447-comparison-performance.md) records equivalent change reports, faster traversal and reuse in the Angular preview. An independent review caught an incomplete phase breakdown. The complete review after correction found zero issues. The browser input goal remains open at 12.3 ms for 1,000 columns. The private 0.11.0-rc.1 archive is unchanged. M80 requires separate consumer verification. No commit, push or publication.

## 2027-01-01 — Local M79 commit

Committed the [M79 order column editor and browser benchmark](../reviews/446-order-columns.md), tests and documentation on develop over `e7c9135`. The private 0.11.0-rc.1 stays unchanged. No push or publication.

## 2027-01-01 — M79 order column editor

[PLAN-082](../plans/082-order-columns.md) completed locally over `e7c9135`. [Review 446](../reviews/446-order-columns.md) covers the selected Angular property editor, simulated saves, hidden validation, six production browser measurements and an independent review with zero remaining findings. Workspace, package and reference checks passed. The packages and private 0.11.0-rc.1 archive are unchanged. No commit, push or publication.

## 2027-01-01 — Local M78 commit

Committed the [M78 editing context bank](../reviews/445-editing-context.md) and its documentation on develop over `dae0d44`. The private 0.11.0-rc.1 stays unchanged. No push or publication.

## 2027-01-01 — M78 editing across context changes

[PLAN-081](../plans/081-editing-context.md) completed locally over `dae0d44`. [Review 445](../reviews/445-editing-context.md) records the natural keyboard return, five delayed-owner deviations, four corrections to the bank and a complete independent pass with zero findings. The 34 required checks passed. The archive, packages, definitions and release target remain unchanged. No commit, push or publication.

## 2027-01-01 — RC.2 consumer verdict and local M77 commit

[Review 444](../reviews/444-rc2-integration.md) records the consumer results, unresolved intermittent Restore observation and verified patch source at `024cfa1`. The owner requested the local [M77](../reviews/443-local-acceptance.md) commit on develop over `fa2f09e` and a separate private 0.11.0-rc.1 from that clean commit. The review instructions request a failure trace and separate checks for manual and local acceptance. Private artifact receipts and verification reports stay in the ignored local store under [ADR-085](../adrs/085-private-candidates.md). No push or publication.

## 2027-01-01 — M77 local acceptance on develop

Prepared [SPEC-075](../specs/075-local-acceptance.md), [ADR-089](../adrs/089-local-acceptance.md) and [PLAN-080](../plans/080-local-acceptance.md) before implementation over `fa2f09e`. Angular full forms can apply a live operation to the owner's document signal before repaint. Updated the reference owner and installed consumer example. Added strict conflict, validation failure, nested decision, readiness and same-task browser tests. Fixed the two independent findings and isolated native decision handling from the selected route. The third complete independent review reported zero findings.

[Review 443](../reviews/443-local-acceptance.md) records 2,396 workspace tests, 23 tooling checks, 42 reference browser tests, the installed suites on both Angular versions, five unchanged definitions and the retained pilot at 82,781 and 84,703 gzip bytes. Local only. No commit, push, publication or change to the RC.2 archive.

## 2027-01-01 — Local commit of M76 on develop

The owner authorized the local commit of [M76](../reviews/442-route-transfer.md) over `c3225ab`. The RC.2 archive retained its verified digest. No push or publication.

## 2027-01-01 — M76 cold transfer on develop

Prepared [SPEC-074](../specs/074-route-transfer.md), [ADR-088](../adrs/088-route-transfer.md) and [PLAN-079](../plans/079-route-transfer.md) before implementation over `c3225ab`. Added optional route profiling, shared collection projection, definition checks, path operations and Angular rendering logic. The first independent review identified three inherited-property regressions. Reproduced each with a failing test, corrected all three and repeated the full review with zero findings.

[Review 442](../reviews/442-route-transfer.md) records 1,585 and 1,611 bytes saved on selected model routes and 1,625 bytes saved in both retained pilot builds. Verified 2,378 workspace tests, 23 tooling tests, installed consumer checks across two Angular versions and three engines, five byte-identical definitions and both 89-case pilot runs. No change to the RC.2 under review, release target or public packages. No commit, push or publication.

## 2027-01-01 — Local commit of M75 on develop

The owner authorized the local commit of [M75](../reviews/441-json-leaves.md) over `2aec852`. The private RC.2 and the release target remain unchanged. No push or publication.

## 2027-01-01 — M75 atomic JSON controls

The owner approved [PLAN-078](../plans/078-json-leaves.md) on develop. [SPEC-073](../specs/073-json-leaves.md) and [ADR-087](../adrs/087-json-leaves.md) preserve mapped JSON as one value. Collection rendering and absolute object text now stay with the full form. The installed bank adds JSON and readiness coverage.

[Review 441](../reviews/441-json-leaves.md) records the reproductions, correction of field references after independent review, clean repeat review and verification of both Angular versions and transfer budgets. The local rehearsal did not replace the RC.2 handoff. No publication or Git delivery.

## 2027-01-01 — Local commit of M74 on develop

The owner authorized the local commit of [M74](../reviews/440-input-readiness.md) over `024cfa1`. The private RC.2 and the temporary verification artifacts remain outside Git. No push or publication.

## 2027-01-01 — M74 full-form input readiness

The owner authorized [PLAN-077](../plans/077-input-readiness.md) on develop. [SPEC-072](../specs/072-input-readiness.md) and [ADR-086](../adrs/086-input-readiness.md) preceded implementation. A same-turn submission could save casa after typing casaxy. The Angular full form now exposes hasPendingInput for buffered model writes and numeric pending paths. The owner guards save and close and tracks its deferred work. Updated wizard availability, the reference owner and the installed browser bank. Protected numeric decisions, selection, producer formats and the private RC.2.

[Review 440](../reviews/440-input-readiness.md) records four lifecycle corrections, the clean second independent review, package and workspace checks, 624 selection and save cases, 210 rapid browser actions and the retained rbTable pilot. A separate JSON issue reproduced on both RC.2 and M74 with Angular 22.0.6. Kept local without commit, push, handoff or publication.

## 2027-01-01 — Local commit of the 0.10.1-rc.2 corrections on develop

The owner authorized the local commit of the [RC.2 corrections](../reviews/439-text-end-selection.md). The Angular binding and consumer checks match the verified private archives. The ZIP, tarballs and local verification report remain outside Git. No push or publication.

## 2027-01-01 — Full-form text selection and private 0.10.1-rc.2

Reproduced the consumer's RC.1 end-position regression and fixed the Angular full-form binding. Corrected the empty-display expectation and added 21 scenarios per engine and Angular version. The [local review](../reviews/439-text-end-selection.md) records the first RC.2 handoff, the distinction from the disposable M73 rehearsal, two installed environments, five unchanged definitions, the retained pilot checks and the remaining consumer scope. No commit, push or publication.

## 2027-01-01 — M73 local commit on develop

The owner authorized a local commit of the [reviewed M73 tooling](../reviews/438-private-candidates.md). Private archives and rehearsal reports remain outside Git. The consumer is still testing the M72 candidate. No push or publication.

## 2027-01-01 — M73 private candidate tooling

Implemented [PLAN-076](../plans/076-private-candidates.md) locally on develop. Two temporary rehearsals produced identical ZIPs and passed the installed-pair checks on both Angular versions. The [review](../reviews/438-private-candidates.md) records the negative tests, corrections, complete follow-up review, transfer measurements and integration boundary. M72 at `775fdf6` remains the active consumer handoff. No new delivery, commit, push or publication.

## 2026-12-31 — M72 local commit on develop

The owner authorized a local commit of the reviewed M72 changes. The private candidate identified in [review 437](../reviews/437-input-selection.md) stays outside Git. Consumer verification remains pending. No push or publication.

## 2026-12-31 — M72 controlled input selection

Prepared [SPEC-070](../specs/070-input-selection.md), [ADR-084](../adrs/084-input-selection.md) and [PLAN-075](../plans/075-input-selection.md) before implementation. Reproduced the 0.10.0 selection loss and rapid replacement failures, isolated field acknowledgements and protected drafts after discard. The [review and private candidate](../reviews/437-input-selection.md) document the regression cases, independent review cycles, package hashes, pilot weights and verification limits. PR #57 had already integrated the public 0.10.0 record at `0133c74`. No M72 commit, push or publication.

## 2026-12-31 — Local 0.10.0 publication documentation checkpoint

Reviewed the [publication record](../releases/0.10.0.md#published-pair) and migration guidance for the local documentation commit on develop over `fed3666`. The change covers nine Markdown files. No push or further registry changes.

## 2026-12-31 — Core and Angular 0.10.0 published on npm

After PRs #54 and #55 and successful main CI, rebuilt the [Review 435 archives](../reviews/435-final-010.md) from protected `main@e577fbfff5fe03f10539372dd77f5e3e9eeb9e1e`. Both downloads from [run 53018664602, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/53018664602/attempts/1) matched the clean build and the reviewed files byte for byte. Approved core first and Angular separately under `next`. Verified the registry signatures, publication attestations and SLSA subjects, digests, workflow, branch, commit and run.

After checking the exact and `@next` installations, promoted `latest` on Angular and then core with separate interactive approvals. Confirmed both tags at 0.10.0 for each package. A fresh-cache installation without version specifiers and both earlier installs passed strict peer resolution, the shared core check and both probes with Angular 22.3.4. npm reported no missing or invalid signatures and no known vulnerabilities in those installations.

Updated the [release record](../releases/0.10.0.md#published-pair), migration instructions and project indexes. The packaged files remain unchanged.

## 2026-12-31 — Local 0.10.0 phase A checkpoint

Recorded the owner-authorized phase A commit on develop over 607f2e4. Rechecked the [delivery hashes](../reviews/435-final-010.md), the ZIP contents and the [workflow and rehearsal evidence](../reviews/436-m69-release-rehearsal.md). The final consumer verdict remains pending. No push, staging or publication.

## 2026-12-31 — Local 0.10.0 release rehearsal

Prepared phase A on develop over 607f2e4 while consumer verification of the final delivery remains pending. Selected M69 for the protected workflow and root commands, pinned both [review 435](../reviews/435-final-010.md) archives and kept historical verification intact. Extended the [operator guide](../releases/0.10.0.md) with the clean main gate, stage checks, partial recovery, promotion and rollback.

Two fresh clones produced byte-identical local evidence without repacking. Both installations, probes, strict compilation, release tooling, policy and documentation checks passed. The [full independent review](../reviews/436-m69-release-rehearsal.md) closed with zero findings and zero outstanding change requests. No package changes, commit, push, dispatch, real staging or publication.

## 2026-12-31 — Local 0.10.0 preparation checkpoint

Recorded the owner-authorized preparation on develop over cde3c9c. Rechecked the [review 435](../reviews/435-final-010.md) ZIP and package hashes, the installed files on both Angular versions and all 69 release tooling tests. The archives remain local and the M62 workflow is unchanged. No push or publication.

## 2026-12-31 — Local core and Angular 0.10.0 handoff

Recorded [Claude's corrected RC.7 verdict](../reviews/434-rc7-integration.md) and prepared the [final pair](../reviews/435-final-010.md) over cde3c9c. An offline reconstruction from 497fc7e with the package documentation and manifests overlaid matched both local packs. Only the two README files and two manifests differ from the corrected candidate inside the archives. The first independent review identified a ZIP filename mismatch. Corrected the local filename and verified the extracted contents. The second complete pass closed with zero findings and no unresolved requests. The M62 workflow remains unchanged and refuses the local versions. No commit, push or publication.

## 2026-12-31 — Local M71 checkpoint

Recorded the owner-authorized M71 changes on develop over d0e99b5. Rechecked the 109 Angular reference tests, import boundaries, 12 generated snippets and all six RC.7 hashes from [review 433](../reviews/433-draft-transitions.md). No push or publication.

## 2026-12-31 — M71 draft protection in the Angular reference

Completed [PLAN-074](../plans/074-draft-transitions.md) on develop over d0e99b5. Apply, Restore and scenario changes identify work at risk and preserve drafts on cancellation. Fixed stale confirmation buttons, outgoing editor writes and retired form state after the first independent pass. The second full pass closed with zero findings. [Review 433](../reviews/433-draft-transitions.md) records 2,337 workspace tests, 12 fast editing checks, 42 Chromium cases and six unchanged RC.7 hashes. No commit, push or publication.

## 2026-12-31 — Local M70 checkpoint

Recorded the owner-authorized Angular reference changes on develop over 497fc7e. Rechecked the 97 application tests, reference boundaries, 12 generated snippets and all six RC.7 hashes from [review 432](../reviews/432-reference-editing.md). No push or publication.

## 2026-12-31 — M70 controlled editing in the Angular reference

[PLAN-073](../plans/073-reference-editing.md) implements [SPEC-068](../specs/068-reference-editing.md) under [ADR-082](../adrs/082-reference-editing.md). Reproduced both numeric refusal failures in Chromium, settled exact operations and separated outstanding application decisions from numeric queues. Added guarded local baseline commit, close and reopen, status feedback, generated examples and regression tests.

[Review 432](../reviews/432-reference-editing.md) covers corrections to request identity, signed zero, closed controls and reset between renders. An intermediate browser failure led to preserving tab and accordion state on reset. The final full independent pass had zero findings. The workspace passed 2,325 tests and 12 fast checks. Chromium passed 37 reference cases and 303 editing cases on each of two Angular versions. Both RC.7 ZIPs and all four archives retained their hashes. No commit, push or publication.

## 2026-12-31 — Local corrected RC.7 checkpoint

Recorded the owner-authorized Angular focus corrections and regression bank on develop over bfb6289. Verified the sources against the corrected ZIP in [review 431](../reviews/431-numeric-focus.md) and reran the 12 fast editing checks. The original and corrected handoffs remain local. No push or publication.

## 2026-12-31 — Corrected private RC.7 after the RC.6 consumer report

Fixed numeric focus after Restore, keyboard selection while resuming a pending edit and raw text carried to an equal-valued row before paint. Added 37 lifecycle cases, including Clear, Set null and locale changes found during independent review. Replaced the handoff with a separate corrected ZIP and preserved the original archives. [Review 431](../reviews/431-numeric-focus.md) records the package checks, independent review and both pilot runs. No commit, push or publication.

## 2026-12-31 — Private M69 candidate

Prepared 0.10.0-rc.7 from bfb6289 for the consumer. Verified reproducible archives, clean installations on both Angular versions, browser checks, retained definitions and transfer against RC.6. [Review 430](../reviews/430-private-pending-rejection.md) records the handoff. No commit, push or publication.

## 2026-12-31 — Local M69 checkpoint

Recorded the owner-authorized M69 commit on develop over 0ff0a9b, including the implementation, tests and [review 429](../reviews/429-pending-rejection.md). The private RC.6 remains the M68 baseline. No push or publication.

## 2026-12-31 — M69 selective late refusal

Prepared [SPEC-067](../specs/067-pending-rejection.md), [ADR-081](../adrs/081-pending-rejection.md) and [PLAN-072](../plans/072-pending-rejection.md) before implementation on develop at 0ff0a9b. The Angular full form can reject one unanswered numeric operation after dispatch while preserving later edits and sibling drafts. Repeated independent review through a clean implementation pass. [Review 429](../reviews/429-pending-rejection.md) records the corrections and verification. Retained the private RC.6 unchanged. No commit, push or publication.

## 2026-12-31 — Local M68 correction checkpoint

Recorded the owner-authorized RC.6 corrections on develop over 16a17ee. Rechecked the ZIP and both package hashes against [review 428](../reviews/428-refocus-candidate.md). All 42 ZIP entries and 450 packaged source and distribution files matched the local delivery and workspace respectively. No push or publication.

## 2026-12-31 — Private 0.10.0-rc.6 and RC.5 feedback

Recorded the consumer's RC.5 verdict. Integrated M68 with the owner-authorized Angular refocus correction over 16a17ee. Fixed the supplementary pending and discard cases found by independent review, repeated the full review with zero findings and added busy selected-input checks. Documented immediate local row updates and made the handoff rejection check wait for a stable view. [Review 428](../reviews/428-refocus-candidate.md) records the verified private archives, ZIP, regression results and transfer checks. RC.5 is unchanged. The integrated RC.6 measurements remain with the consumer. No commit, push or publication.

## 2026-12-31 — Local M68 checkpoint

Recorded the owner-authorized M68 commit on develop over a2aaf81. The Angular changes, test harness and workspace scripts match the clean copy verified in [review 427](../reviews/427-controlled-editing.md). Rechecked the original RC.5 ZIP and both archive checksums. No push or publication.

## 2026-12-31 — M68 controlled editing on develop

Prepared [SPEC-066](../specs/066-controlled-editing.md), [ADR-080](../adrs/080-controlled-editing.md) and [PLAN-071](../plans/071-controlled-editing.md) before implementation. Added a public development harness and an application-owned example for reversed save replies. The browser checks exposed a rejected numeric edit stuck in a transformed control. With owner approval, corrected Angular, added ten regression cases and extended the checks after independent review. The clean Chromium runs each passed 240 keyboard and 18 lifecycle cases. Both local transfer comparisons stayed within the RC.5 baselines. [Review 427](../reviews/427-controlled-editing.md) distinguishes those results from the outstanding consumer measurements. The original ZIP and both archives remain unchanged. No new candidate, commit, push or publication.

## 2026-12-31 — Local M67 checkpoint

Recorded the owner-authorized M67 commit on develop over cc9b793. The private 0.10.0-rc.5 ZIP and both tarballs match the hashes in [review 426](../reviews/426-numeric-rejection.md). All 450 packaged source and build files match the workspace. No push or publication.

## 2026-12-31 — M67 explicit refusal and dialog guard

Integrated RC.3 feedback E and F under SPEC-065 v0.1.1, ADR-079 and PLAN-070 revision 1. Added exact synchronous rejection and blur warnings for retained numeric edits. Tested the close guard through the last decimal confirmation. Fixed programmatic corrections from diagnostic handlers after independent review and repeated the full code review with zero findings. G remains under the existing selected owner contract. [Review 426](../reviews/426-numeric-rejection.md) records the private 0.10.0-rc.5 verification. No commit, push or publication.

## 2026-12-31 — M67 pending numeric confirmations

Prepared SPEC-065, ADR-079 and PLAN-070 before implementation. Added pendingEdits and wizard guards while retaining document validity. Corrected stale same-turn paths and reentrant corrections, then repeated independent review to zero findings. Built the private 0.10.0-rc.4 pair and ZIP twice. [Review 425](../reviews/425-pending-edits.md) records the hashes, tests and outstanding integrated pilot checks. No commit, push or publication.

## 2026-12-31 — Local M66 checkpoint

Recorded the owner-authorized M66 commit on develop over 4c86237. The private 0.10.0-rc.3 ZIP and both tarballs match the hashes in [review 424](../reviews/424-ordered-numeric-input.md). All 450 packaged source and build files match the workspace. No push or publication.

## 2026-12-31 — M66 ordered numeric input and field paths

Prepared SPEC-064, ADR-078 and PLAN-069 before implementation. Corrected pending returns and clears without weakening strict operations. Added stable condition lookup and the current mapped field path. Repeated independent review until clean and assembled the private 0.10.0-rc.3 twice. The integrated pilot measured 84,403 bytes with Restore and 86,312 with linked issues. [Review 424](../reviews/424-ordered-numeric-input.md) records hashes, regression evidence and outstanding consumer checks. No commit, push or publication.

## 2026-12-31 — Local M63 and M64 correction checkpoint

Recorded the owner-authorized PLAN-068 checkpoint on develop over M65. The private 0.10.0-rc.2 ZIP and both archives match [review 423](../reviews/423-input-reconciliation.md). All 450 packaged source and dist files match the workspace. The consumer confirmed the original seven fixes. Further delayed deletion cases and the 73-byte excess with Restore remain open. No push or publication.

## 2026-12-31 — Reconcile pending input and configured renderer feedback

Addressed the seven M63 and M64 consumer findings over M65 on develop. Updated SPEC-061 and SPEC-062, ADR-075 and ADR-076, and [PLAN-068](../plans/068-input-reconciliation.md). The final full local review found no remaining defects in scope. [Review 423](../reviews/423-input-reconciliation.md) records the private 0.10.0-rc.2 checksums, installed tests, 16 Chromium decimal cases on each Angular version, unchanged template test and separate navigation cost. Integrated transfer remains pending. No commit, push, publication or external delivery.

## 2026-12-31 — Local M65 checkpoint

Recorded the reviewed M65 changes on develop after separate owner authorization. The private 0.10.0-rc.1 ZIP retains its [review 422](../reviews/422-field-navigation.md) digest. No push or publication.

## 2026-12-30 — M65 private field navigation candidate

Prepared [SPEC-063](../specs/063-field-navigation.md), [ADR-077](../adrs/077-field-navigation.md) and [PLAN-067](../plans/067-field-navigation.md) before implementation. Added identity-based field location and explicit Angular navigation for forms and selected items. Corrected cancellation, focus races and malformed targets. The repeated independent review reached zero findings. Updated package smoke expectations and verified the extracted private 0.10.0-rc.1 pair on Angular 22.0.6 and 22.3.4. [Review 422](../reviews/422-field-navigation.md) records the checks, digests and transfer model. Integrated weight and consumer feedback remain open. No commit, push or publication.

## 2026-12-30 — Local M64 checkpoint

Verified the cumulative source and rebuilt files against 0.9.0-rc.2. The [local review](../reviews/421-private-input-controls.md) records both candidate handoffs. Both commits remain local on develop. Consumer acceptance and integrated weight are pending.

## 2026-12-30 — M63 and M64 private candidates (earlier handoff)

Integrated the 0.8.0 documentation through protected develop PR 52 and opened PR 53 to main. CI passed. Left it open. Prepared SPEC-061/062, ADR-075/076 and PLAN-065/066 before implementation. Preserved the input-only pair before adding configured controls. The [local review](../reviews/421-private-input-controls.md) records regressions, corrections and evidence. No feature commit, feature push or npm operation.

## 2026-12-30 — Local M63 checkpoint

The owner authorized separate local commits after [PR 53](https://github.com/rabassoft/schema-engine/pull/53) merged into main and [CI](https://github.com/rabassoft/schema-engine/actions/runs/52830008027) passed on d64f105. Isolated the [input validation candidate](../reviews/421-private-input-controls.md) and verified the sources and rebuilt files against 0.9.0-rc.1. Included both additional regressions for a sibling hiding invalid input. No push or publication.

## 2026-12-30 — Local 0.8.0 publication documentation commit

Reviewed the eight documentation files covering the verified npm release.
The owner authorized a local commit on develop only. No push or registry changes.

## 2026-12-30 — Published core and Angular 0.8.0

PRs #50 and #51 integrated M62. [CI](https://github.com/rabassoft/schema-engine/actions/runs/52812564229) passed on `main@247951ff2e0d9e6aed6047d5f85db4b022d766bb`. The clean build matched [Review 419](../reviews/419-m62-final-pair.md) and [Phase A](../reviews/420-m62-release-rehearsal.md). After environment approval, [run 52814446017, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52814446017/attempts/1) staged both archives. Verified both downloads before separate approvals, core first. Registry signatures and SLSA subjects, digests, source and workflow matched.

After exact and `next` installs passed, the owner authorized promotion of Angular followed by core. One registry read briefly returned the previous core tag. Waited for both views to agree before installing without version specifiers in a fresh project with an empty npm cache. All three installations passed strict peer resolution, one shared core, the M59–M62 probe and signature checks with Angular 22.3.4. Both tags point to 0.8.0 on both packages. Updated the repository documentation and [release record](../releases/0.8.0.md#published-pair). Package files remain unchanged.

## 2026-12-30 — Local commit of 0.8.0 Phase A

Compared all 17 files with the reviewed rehearsal clone before recording this checkpoint. Verified the original ZIP and both archives against [Review 419](../reviews/419-m62-final-pair.md) and the workflow and local evidence against [Review 420](../reviews/420-m62-release-rehearsal.md). The owner authorized the commit on develop only. No repacking, push or registry action.

## 2026-12-30 — M62 Phase A rehearsal without repacking

Pinned the two [Review 419](../reviews/419-m62-final-pair.md) artifacts and switched the local workflow to M62. Verified the original bytes, offline stage simulations, clean installs and rejection paths in [Review 420](../reviews/420-m62-release-rehearsal.md). Updated the [operator guide](../releases/0.8.0.md) for fresh output directories, partial publication, rollback and the post-promotion README. No commit, push or live action.

## 2026-12-30 — Local commit of the 0.8.0 preparation

Rebuilt both archives offline before the owner-authorized commit on develop. They matched the handoff byte for byte. The ZIP and package hashes matched [Review 419](../reviews/419-m62-final-pair.md) and all 65 release tooling tests passed. The archives remain outside Git. No push or registry action.

## 2026-12-30 — M62 final 0.8.0 pair for local verification

Prepared the [local pair](../releases/0.8.0.md) on develop after RC.2 acceptance. Updated workspace versions, package instructions, the installation verifier and version checks. Kept publication on M61 and tested rejection of the new workspace. [Review 419](../reviews/419-m62-final-pair.md) records identical code, reproducible archives, clean consumers, reference tests and route measurements. Independent review closed with zero findings or outstanding requests. No registry action, external delivery, commit or push.

## 2026-12-30 — M62 consumer acceptance and local closure commit

Recorded [Claude’s RC.2 verdict](../reviews/418-m62-rc2-integration.md) for rbTable and Existencias. Both integrated size targets passed and no regressions were reported. Verified the reviewed archives against all 88 source and 352 distribution files for the local closure on develop. Screen-reader behavior remains unverified. The owner authorized the local commit only. Version preparation, push and publication remain separate.

## 2026-12-30 — M62 local closure and private 0.8.0-rc.2

Incorporated the [RC.1 verdict](../reviews/416-m62-integration.md) under SPEC-060 v0.1.1, ADR-074 and PLAN-064 revision 1. Added explicit selected summary delegation and snapshot type exports, separated full-only actions and reused validated conditions and indexes. Six independent findings led to regressions for condition capture, portable admission and subclass compatibility, and a separate historical measurement option. The [clean review and private verification](../reviews/417-m62-closure.md) cover both Angular versions and the selected production model. Consumer measurements remain pending. No commit, push or publication.

## 2026-12-30 — Local M62 commit

The owner authorized the M62 commit on develop only. Rechecked the ZIP and both tarball hashes against [Review 415](../reviews/415-field-inspection.md) and matched the packaged sources to the working tree. Private artifacts remain outside Git. No push or publication.

## 2026-12-30 — M62 field inspection and private 0.8.0-rc.1

After the 0.7.0 documentation merge, the owner authorized M62 on develop. Prepared [SPEC-060](../specs/060-field-inspection.md), [ADR-074](../adrs/074-field-inspection.md) and [PLAN-064](../plans/064-field-inspection.md) before implementation. Added snapshot inspection, structured unrepresented issues and Angular editor signals. Preserved the selected accessible summary and producer 12.

[Review 415](../reviews/415-field-inspection.md) records the fixes for reduced source availability and absent fields, the zero-finding second pass, workspace and installed package checks, transfer deltas and private archive hashes. The local ZIP and message await owner delivery. No commit, push, publication or consumer changes.

## 2026-12-30 — Local 0.7.0 publication documentation commit

Reviewed the seven documentation files for the npm release. The owner
authorized a local commit on develop only. No push or further registry changes.

## 2026-12-30 — Published core and Angular 0.7.0

PRs #46 and #47 integrated M60 and M61. The clean build from
`main@42943626a80aea8164076e8c3882bc9e92eacce2` matched
[Phase A](../reviews/414-m61-release-rehearsal.md) byte for byte.
[Run 52760512559, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52760512559/attempts/1)
staged both reviewed archives through the protected environment. Separate
approvals published core first and Angular second under `next`.

After exact and `@next` checks, the owner authorized promotion of `latest`
on Angular followed by core. Both tags resolved to 0.7.0 on both packages.
A third clean install used an empty cache and no version specifiers. All
three installs resolved one shared core with Angular 22.3.4 and passed
the installation verifier, probe and signature audit. The public bytes
matched staging and the provenance identified the approved workflow, main
commit and attempt. Updated the [release guide](../releases/0.7.0.md),
historical 0.6.0 instructions, onboarding and project state on develop.

## 2026-12-30 — Final consumer verdict and 0.7.0 release guide

Recorded [Claude's acceptance of the Phase A pair](../releases/0.7.0.md#final-consumer-verdict). Clarified which archives to compare from a fresh main clone and how to recover if core alone reaches staging. The owner authorized a local documentation commit on develop. Packages and workflow remain unchanged. No push or publication.

## 2026-12-30 — Local 0.7.0 Phase A commit on develop

The owner authorized the local commit of the changes verified in [Review 414](../reviews/414-m61-release-rehearsal.md). Archives and rehearsal evidence stay outside Git. No push, dispatch or npm changes.

## 2026-12-30 — M61 local Phase A for 0.7.0

Recorded [consumer acceptance](../reviews/413-m61-final-integration.md) and preserved the original ZIP. The [publication pair](../reviews/414-m61-release-rehearsal.md) changes only the two README files. Updated the descriptor, manual workflow and policy pin, regression tests and [operator guide](../releases/0.7.0.md). Both rehearsals matched the workspace pack. Both Angular installations passed. Independent review closed with zero findings. Protected main evidence, trust checks and live decisions remain pending. No commit, push, dispatch or npm changes.

## 2026-12-30 — Local 0.7.0 preparation commit on develop

The owner authorized the local commit of the preparation verified in [Review 412](../reviews/412-m61-final-pair.md). The archives and message remain outside Git. No push or publication.

## 2026-12-30 — M60 and M61 local 0.7.0 pair

Recorded [Claude's RC.2 integration](../reviews/411-m61-integration.md), clarified conditional visibility in inactive wizard steps and added a navigation regression. Prepared the [0.7.0 local delivery](../releases/0.7.0.md). [Review 412](../reviews/412-m61-final-pair.md) records the RC.2 file comparison, three reproducible packs and verifications with Angular 22.0.6 and 22.3.4. Independent review closed with zero findings. The M59 publication workflow remains unchanged. No commit, push, external delivery or publication.

## 2026-12-30 — M61 local commit on develop

The owner authorized the local commit of the M61 changes verified in [Review 410](../reviews/410-control-visibility.md). The private 0.7.0-rc.2 archives and message remain outside Git. No push or publication.

## 2026-12-30 — M61 effective visibility and private 0.7.0-rc.2

[Review 409](../reviews/409-m60-integration.md) records the consumer's M60 results and prototype. Under [PLAN-063](../plans/063-control-visibility.md), mapped controls expose runtime visibility and the selected route excludes full-form text methods and structural collection edits. Shared diagnostic projection retains the existing details. [Review 410](../reviews/410-control-visibility.md) records checks, transfer measurements and the private local handoff for both Angular versions. The final independent review closed with zero findings. The application owns the filter and concurrent merge. No publication, commit, push or external delivery.

## 2026-12-30 — M60 local commit on develop

The owner authorized a local commit of the reviewed M60 changes and the pending PR #45 notes. The private 0.7.0-rc.1 delivery stays outside Git. No push or publication was authorized.

## 2026-12-30 — M60 private 0.7.0-rc.1 comparison query

Prepared [SPEC-058](../specs/058-form-changes.md), [ADR-072](../adrs/072-form-changes.md) and [PLAN-062](../plans/062-form-changes.md) before implementation. Added getFormChanges in three core entries for full saved and draft documents. Kept producer 12, the Angular contract and the published pair unchanged. Fixed stack depth, shared references, diagnostic fields and error priority after independent review. The next complete independent pass had zero findings. [Review 408](../reviews/408-form-changes.md) records the local checks, two reproducible packages, stock comparisons and remaining transfer and integration gates. The owner has a private ZIP and message. No commit, push, publication or external transmission.

## 2026-12-30 — 0.6.0 publication documentation merged into main

[PR #44](https://github.com/rabassoft/schema-engine/pull/44) integrated the release documentation into protected develop. The full review of [PR #45](https://github.com/rabassoft/schema-engine/pull/45) at `0441d3ab6e2320f01138dedeeddd87b8372858a1` found zero issues in the seven Markdown changes and no outstanding review threads. The live npm tags and archives matched the release evidence. The three installation records matched the documented package versions, shared core and signed provenance. Documentation, formatting, workflow policy, public tree checks, diff checks and all 59 release tooling tests passed. [Develop CI](https://github.com/rabassoft/schema-engine/actions/runs/52647907988) and [PR CI](https://github.com/rabassoft/schema-engine/actions/runs/52647947015) passed before the owner-authorized merge. Main at `d9804185f9e034d58f1fa36a726f0b1c42a2d72a` preserved the reviewed tree and [post-merge CI](https://github.com/rabassoft/schema-engine/actions/runs/52648971586) passed.

## 2026-12-30 — M59 core and Angular 0.6.0 promoted to latest

The owner authorized promotion. Angular moved first, followed by core after verifying the Angular tags. The first public metadata check still returned 0.5.0. After propagation, both registry metadata formats and the full live verifier confirmed latest and next at 0.6.0 for both packages. A new consumer with an empty cache installed the unqualified pair with strict peers and resolved one shared core. The installation check and M59 and 364 probes passed. npm verified ten registry signatures and four attested packages. Both release packages’ publication and provenance statements matched the candidate digests and [run 52640925616, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52640925616/attempts/1) on the approved main commit. The [release guide](../releases/0.6.0.md) records the verified default installation.

## 2026-12-30 — M59 Angular 0.6.0 published and both next packages verified

The owner separately authorized Angular. The pending record and fresh download matched the verified stage, original delivery and approved main build. After the first npm authentication expired, a registry check confirmed the same pending stage and no public Angular 0.6.0. The renewed authentication completed the approval. Both public archives matched the evidence byte for byte. Two clean consumers installed the pair with strict peers by exact version and next respectively. Each resolved one shared core, passed the M59 and 364 probes and verified all ten registry signatures. For both packages in both installations, npm publication and SLSA subjects matched the package and SHA-512. Provenance matched the authorized workflow on main at `e7464e8148282c90bf56ec8303f2402918dd4617` and [run 52640925616, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52640925616/attempts/1). Both latest tags remained at 0.5.0 pending a separate decision.

## 2026-12-30 — M59 core 0.6.0 published under next

The owner authorized only core. A fresh staging download matched the original delivery and approved main build byte for byte. npm published [core 0.6.0](https://www.npmjs.com/package/@rabassoft/schema-engine/v/0.6.0) under next. The live verifier confirmed the archive and metadata. An isolated exact install passed `npm audit signatures` with one verified registry signature, one verified attested package and no missing or invalid entries. The npm publication and SLSA statements identified the exact package and SHA-512. Provenance matched `.github/workflows/npm-publish.yml` at `refs/heads/main`, commit `e7464e8148282c90bf56ec8303f2402918dd4617` and [run 52640925616, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52640925616/attempts/1). Angular remained staged with next at 0.5.0. Both latest tags stayed at 0.5.0.

## 2026-12-30 — M59 core and Angular 0.6.0 staged and verified

The owner resumed publication, confirmed the final consumer results and delegated workflow dispatch, environment approval and staging verification only. Both publishers remained stage-only. [Run 52640925616](https://github.com/rabassoft/schema-engine/actions/runs/52640925616/attempts/1) verified protected main at `e7464e8148282c90bf56ec8303f2402918dd4617` and staged the pair under next after GitHub environment approval. The two npm IDs matched the [stage job](https://github.com/rabassoft/schema-engine/actions/runs/52640925616/job/162906619299) and both records reached staged. Downloaded archives matched the clean main evidence, originals and ZIP members. An isolated offline installation passed strict peers, shared core resolution and the probe. No npm approval, rejection or tag change. Both public tags remained at 0.5.0.

## 2026-12-30 — M59 integrated and 0.6.0 evidence rebuilt from main

[PR #42](https://github.com/rabassoft/schema-engine/pull/42) integrated the five commits into develop. [PR #43](https://github.com/rabassoft/schema-engine/pull/43) preserved that tree in protected main at `e7464e8148282c90bf56ec8303f2402918dd4617`. [CI passed](https://github.com/rabassoft/schema-engine/actions/runs/52636751907). A fresh isolated checkout at that SHA produced matching baseCommit and sourceCommit. Both archives matched the [reviewed delivery](../reviews/406-m59-final-pair.md) and its ZIP members byte for byte. The offline rehearsal, strict peer installation and probe passed. Evidence and the clean checkout remain outside Git.

Read-only checks confirmed stage-only permission for both packages on rabassoft/schema-engine, npm-publish.yml and the npm-publish environment restricted to main. Both tags remained at 0.5.0 with no staged versions. The owner paused publication while development continues. No dispatch, registry mutation or tag change.

## 2026-12-30 — Local 0.6.0 documentation commit on develop

The owner authorized the local commit of the [release guide](../releases/0.6.0.md) and project records. No packages changed. No push or publication.

## 2026-12-29 — M59 selected for 0.6.0

Ricard selected M59 for publication and reserved M60 for a later version. The [operator guide](../releases/0.6.0.md) covers clean main evidence, stage-only trust, separate 2FA decisions, verification, partial publication, promotion and rollback. Checked the npm commands against local 11.18.0 help and parsed the shell blocks. The ZIP, both archives and package READMEs retained their hashes. A fresh offline install from the ZIP passed the shared-core check and probe. Documentation, formatting, workflow and diff checks passed. No live registry operation, commit or push.

## 2026-12-29 — Local M59 phase A commit on develop

The owner authorized a local commit of the release tooling and checks covered by [Review 407](../reviews/407-m59-release-rehearsal.md). The rehearsal evidence and delivery remain outside Git. No push, npm staging or publication.

## 2026-12-29 — M59 phase A local release rehearsal

Prepared the m59 descriptor, workflow and policy tests for the MIT 0.6.0 pair while preserving historical M58 verification. Both archives rebuilt offline matched the original ZIP byte for byte. [Review 407](../reviews/407-m59-release-rehearsal.md) records the local checks, independent review and null sourceCommit boundary. No commit, push, dispatch, publication, approval or tag change.

## 2026-12-29 — Local 0.6.0 preparation commit on develop

The owner authorized a local commit of the preparation verified in [Review 406](../reviews/406-m59-final-pair.md). The archives and handoff ZIP remain outside Git. No push or publication.

## 2026-12-29 — M59 consumer results and final local 0.6.0 pair

Recorded the [RC.2 integration](../reviews/405-m59-integration.md) with its 1,107-byte margin and current stock verification gap. Prepared core and Angular 0.6.0 with exact peer, unchanged producer 12, an explicit installation check and the [migration guide](../releases/0.6.0.md). Verified three builds, RC.2 parity, clean consumers on both Angular versions and the extracted ZIP. Stabilized the CodeMirror replacement test in the Angular reference app. [Review 406](../reviews/406-m59-final-pair.md) records the results and independent review. The M58 workflow and descriptor remain unchanged. No publication, commit, push or external delivery.

## 2026-12-29 — Local M59 closure commit on develop

The owner authorized a local commit of the changes covered by [Review 404](../reviews/404-m59-closure.md), including the correction for observation 364. The private RC.2 archives remain outside Git. No push or publication.

## 2026-12-29 — M59 closure and private 0.6.0-rc.2

Incorporated the owner's RC.1 results and added the schemaItem template alias to both Angular entries. Covered the binding boundary, identity on return to a previous row and structural dirty state after restoring the last leaf. Reproduced [Review 364](../reviews/364-preexisting-root-operation-proxy.md) and switched root operation path length to a single own descriptor read. [Review 404](../reviews/404-m59-closure.md) records independent closure, 2,029 tests, 59 browser journeys, isolated installations, producer 12 compatibility and the private ZIP. The real RC.2 template measurement remains external. No commit, push or publication.

## 2026-12-29 — Local M59 commit on develop

The owner authorized a local commit of the reviewed M59 changes and the pending PR #41 notes. The private candidate archives stay outside Git. No push or publication.

## 2026-12-29 — M59 individual saved property restoration

Prepared [SPEC-057](../specs/057-field-restoration.md), [ADR-071](../adrs/071-field-restoration.md) and [PLAN-061](../plans/061-field-restoration.md) before implementation. Added saved leaf queries, summaries and identity-aware controlled restoration to core and Angular. Fixed the full-form draft loss identified during independent review. The complete independent repeat found zero issues. [Review 403](../reviews/403-field-restoration.md) records the private 0.6.0-rc.1 ZIP, checksums, 2,019 tests, 59 browser journeys, isolated consumers and unchanged producer 12 definitions. The real template measurement remains external. No commit, push or publication.

## 2026-12-29 — Release records integrated through PR #41

The full review of [PR #41](https://github.com/rabassoft/schema-engine/pull/41) found zero issues in the two project records. [PR CI](https://github.com/rabassoft/schema-engine/actions/runs/52583282636) passed for `1e0b4bc`. The merge at `87dfb35` preserved that tree and [CI on main](https://github.com/rabassoft/schema-engine/actions/runs/52584726775) passed.

## 2026-12-29 — Post-merge verification for 0.5.0

The [CI run on main](https://github.com/rabassoft/schema-engine/actions/runs/52579058977) and its required `verify` job passed for merge commit `6b5f982087f63b021fb6aa6729c12e37465c1dca`.

## 2026-12-29 — Release documentation reviewed and merged into main

[PR #38](https://github.com/rabassoft/schema-engine/pull/38) integrated the publication records into protected develop. The full review of [PR #39](https://github.com/rabassoft/schema-engine/pull/39) at `deb5770` found zero issues in the four Markdown changes and no outstanding review requests. The release evidence matched the documented digests, provenance, tag order and installations. Documentation, formatting, public repository policy, diff checks, 55 release tooling tests and [PR CI](https://github.com/rabassoft/schema-engine/actions/runs/52577894826) passed. The owner-authorized merge `6b5f982087f63b021fb6aa6729c12e37465c1dca` produced the same tree as the reviewed develop commit.

## 2026-12-29 — Publication documentation for 0.5.0

Reviewed the README, release guide, project status and publication log for the local develop commit. The documentation records the verified npm defaults and installation commands. The owner requested no push.

## 2026-12-29 — Angular and core 0.5.0 promoted to latest

The owner authorized both latest updates in dependent-first order. The first registry read after each change briefly returned the previous value. Rechecked the tags, default versions and registry metadata without repeating either write. Angular resolved to 0.5.0 while core still resolved to 0.4.1 before the core change. Both latest and next then resolved to 0.5.0. The live verifier passed with both tags and the reviewed main archives.

In an empty project with a fresh cache, `npm install @rabassoft/schema-engine @rabassoft/schema-engine-angular` installed both at 0.5.0 with a single core and Angular 22.3.4. npm verified ten registry signatures and four attestations. A second consumer passed strict peer resolution, six imports, producer 12 round trips and strict Angular template compilation. Both consumers matched the archive integrity values and verified the SLSA subjects and [authorized build](https://github.com/rabassoft/schema-engine/actions/runs/52567980216/attempts/1). Aria and next were unchanged.

## 2026-12-29 — Angular 0.5.0 published and the pair verified under next

The owner authorized Angular stage `84939133-0f6e-43cd-8e4e-3aad5df9f447`. Before approval the downloaded 240,134 bytes matched the clean main candidate, including the exact core peer. After interactive authentication npm published Angular at 2026-12-29T17:26:14.693Z. The live verifier matched both published archives. Both verified SLSA v1 subjects matched the reviewed SHA-512 digests and identified [run 52567980216, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52567980216/attempts/1) of npm-publish.yml on refs/heads/main at `493b27cb11c6bdd6c969d223adf7b877080b233d`.

Two clean consumers resolved one shared core 0.5.0. The exact install with Angular 22.0.6 verified 72 registry signatures and 34 attestations. The next install with Angular 22.3.4 verified 70 signatures and 33 attestations. Both included core and Angular and passed lock integrity, six imports, strict ngc templates and producer 12 round trips. Both stage lists were empty. Both next tags resolved to 0.5.0 and both latest tags remained at 0.4.1.

## 2026-12-29 — Core 0.5.0 published under next

The owner authorized only core stage `fb2b2e2f-c131-4bfb-bc8c-1a31532a5eac`. Rechecked the download and exact protected main before approval. After interactive authentication npm published the core at 2026-12-29T17:21:23.660Z. Public bytes matched the reviewed 597,212-byte archive. The exact and next consumers each verified the registry signature and attestation, lock integrity, four imports and producer 12. The verified SLSA v1 subject and build matched [run 52567980216, attempt 1](https://github.com/rabassoft/schema-engine/actions/runs/52567980216/attempts/1), npm-publish.yml on refs/heads/main and commit `493b27cb11c6bdd6c969d223adf7b877080b233d`.

The core stage list is empty. Angular stage `84939133-0f6e-43cd-8e4e-3aad5df9f447` remains pending. Both latest tags and Angular next remain at 0.4.1. No separate tag mutation or Angular approval occurred.

## 2026-12-29 — GitHub environment approved and 0.5.0 staged

The owner authorized approval of only the GitHub npm-publish environment. [Run 52567980216](https://github.com/rabassoft/schema-engine/actions/runs/52567980216) completed job 162656903600 for protected main `493b27cb11c6bdd6c969d223adf7b877080b233d`. npm confirmed core stage `fb2b2e2f-c131-4bfb-bc8c-1a31532a5eac` and Angular stage `84939133-0f6e-43cd-8e4e-3aad5df9f447`, both public candidates for next from GitHub Actions. The two displayed SHASUMs matched the clean main archives and the job log.

The initial CLI downloads returned HTTP 401. After owner sign-in, npm stage view confirmed both IDs with status staged. Both downloads passed verify-release-evidence and byte comparison against the exact clean main archives. Sizes were 597,212 bytes for core and 240,134 for Angular. SHA-256, SHA-512 and integrity matched. Both manifests use MIT and Angular requires core 0.5.0 exactly. The npm web view showed both awaiting approval. Neither package was approved or published. Both public tags still resolve to 0.4.1 on each package.

## 2026-12-29 — Protected 0.5.0 workflow awaits environment approval

PRs #36 and #37 integrated the [reviewed corrections](../reviews/402-integration-corrections.md). The clean main build reproduced both pinned archives. Both valid npm trust records bind rabassoft/schema-engine, npm-publish.yml and npm-publish with only the stage permission. The npm web interface provided this evidence after CLI authentication returned HTTP 401.

The owner authorized dispatch of [run 52567980216](https://github.com/rabassoft/schema-engine/actions/runs/52567980216) with release m58 and source_commit `493b27cb11c6bdd6c969d223adf7b877080b233d`. Job 162652252763 passed verification. Job 162656903600 awaits approval of the protected npm-publish environment. No stage upload, approval, publication or tag change occurred. Core and Angular still have next and latest at 0.4.1.

## 2026-12-29 — Corrections following PR #35

[Review 402](../reviews/402-integration-corrections.md) closes the compiler and Angular findings from PR #35. Replaced the unpublished 0.5.0 pair, pinned the new checksums and verified the producer 12 migration. The owner authorized protected integration through main and workflow dispatch up to the approval gate. This local review confers no approval or tag change.

## 2026-12-29 — M58 local commit

After [Review 401](../reviews/401-release-preparation.md), the owner authorized a local commit on develop. All 29 files matched the final rehearsal before this checkpoint update. No push, staging on npm, tag change or publication.

## 2026-12-29 — M58 local preparation of 0.5.0

Recorded [template integration](../reviews/400-final-integration.md) and completed [PLAN-060](../plans/060-release-preparation.md) on develop at de113ca. Replaced package installation examples and the monorepo link. Only those README files changed in the tarballs. Bound local preparation and the manual workflow to the exact MIT pair, preserving historical targets and requiring separate future approvals.

[Review 401](../reviews/401-release-preparation.md) records the reproducible offline rehearsal, package comparisons, workspace, consumer and browser checks. Corrected the intermediate core check, distinction between metadata and verified provenance, and ambiguous arguments. The full independent repeat found zero unresolved findings. Local evidence remains in .release/0.5.0 with a null sourceCommit. No remote action, commit or push.

## 2026-12-29 — M57 local commit

After [Review 399](../reviews/399-final-handoff.md), the owner authorized a local commit on develop. The revised ZIP and both package checksums match the reviewed delivery. External integration remains pending. No push, tag change or publication.

## 2026-12-29 — M57 consumer review and revised ZIP

[Review 399](../reviews/399-final-handoff.md) records the installation and stock false positives, npm reporting issue, missing selection probe and six installation regression tests. Rebuilt and compared both packages, repeated the extracted consumer checks and consolidated the owner’s handoff in PARA-CLAUDE.md. The revised ZIP supersedes the first ZIP with unchanged tarballs. No external delivery, publication or commit.

## 2026-12-29 — M57 local 0.5.0 pair

Prepared [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md) and [PLAN-059](../plans/059-local-final-pair.md) before implementation. Aligned version metadata and the checks for local archives. Added an installed-version check after pnpm accepted a mixed prerelease peer. [Review 398](../reviews/398-local-final-pair.md) records the reproducible archives, unchanged implementation, final ZIP, browser tests and local size measurements. The next check is integration in a template copy. No commit, push, publication, tag change or external delivery.

## 2026-12-29 — M56 external integration and local commit

[Review 397](../reviews/397-rbtable-integration.md) records the verified 81,799-byte editor, the 2,275-byte cumulative increase and the mixed-build migration. Recalculated the CSV totals, checked all four dependency graphs and documented the template results. Repeated the workspace build, types, 1,995 tests, package checks and lint. Both rebuilt archives match the tested RC.13 SHA-256 values. The owner authorized only a local commit on develop. No template change, push or publication.

## 2026-12-29 — M56 compatibility follow-up and local RC.13

Reproduced and closed four RC.12 findings. Unified the selected editor inside a wizard, restored protected runtime access and added portable declaration and negative option checks. Corrected the migration and integration instructions. [Review 396](../reviews/396-selection-compatibility.md) records the zero-finding repeat, two identical packs, installed verification on both Angular versions and the repeated 77,274-byte selection model. The real template measurement remains external. No commit or publication.

## 2026-12-29 — M56 selection distribution and local RC.12

Prepared SPEC-054, ADR-068 and PLAN-058 before implementation. RC.11 passed the external comparison at 97,751 bytes. Split the neutral selection runtime and Angular binding, retained standard providers and added an optional section/grid provider. Rechecked the selected and full graphs, rejected edits, wizard separation, artifact compatibility, package consumers and extracted archives.

[Review 395](../reviews/395-selection-runtime.md) records the clean repeat, five-route trade-off and local hashes. The integrated budget and application timing await the template. No commit, push or publication.

## 2026-12-29 — Local M55 checkpoint on develop

Recorded the owner-authorized M55 checkpoint after [Review 394](../reviews/394-item-acceptance.md). Repeated 97 Angular tests and 11 CLI and inventory checks. Verified both RC.11 package hashes, the ZIP hash, all 77 packaged source files and the included M55 regression suite. Integrated template checks remain pending. No push or publication.

## 2026-12-29 — M55 selected item approval and local RC.11

Prepared SPEC-053, ADR-067 and PLAN-057 before implementing the optional synchronous decision on both Angular entries. Preserved automatic acceptance and producer 11. Corrected explicit undefined typing and numeric restoration after independent review. The complete repeat found zero unresolved findings.

[Review 394](../reviews/394-item-acceptance.md) records 28 new tests, 1,984 workspace tests, 59 reference Chromium journeys, identical local packs and 256 extracted tests. The isolated subtotal is 86,476 gzip bytes. Integrated template checks remain pending. No commit, push or publication.

## 2026-12-29 — Local M54 checkpoint on develop

Recorded the owner-authorized M54 checkpoint after [Review 393](../reviews/393-m54-corrections.md). Repeated 69 Angular tests and 11 CLI and inventory checks. Verified both RC.10 package hashes, the ZIP hash, all 77 packaged source files and the included M54 regression suite. Integrated template checks remain pending. No push or publication.

## 2026-12-29 — M54 pre-commit corrections and local RC.10

Corrected the three reviewed Angular defects on develop under PLAN-056 revision 1. Opted-in JSON controls receive an initial missing property. Functional writes share interaction checks with direct writes. Consecutive JSON proposals use the latest confirmed presence. Extended the M54 suite to 35 tests.

[Review 393](../reviews/393-m54-corrections.md) records the clean complete repeat, 1,956 workspace tests, 59 reference journeys, 228 extracted tests, temporary compiled-model probes, source rebuilds and matching packs. Five producer 11 definitions match RC.8. The isolated subtotal is 86,210 gzip bytes. Integrated template checks remain pending. No commit, push or publication.

## 2026-12-29 — M54 explicit JSON values and local RC.9

Prepared SPEC-052, ADR-066 and PLAN-056 before implementation. Added the per-control Angular option and 24 regression tests. [Review 392](../reviews/392-json-control-values.md) records the clean repeat, unchanged producer 11 definitions, 217 extracted tests, delivery hashes and the 85,971-byte isolated subtotal. Template integration remains pending. No commit, push or publication.

## 2026-12-29 — Local M53 checkpoint on develop

Recorded the owner-authorized M53 checkpoint after [Review 391](../reviews/391-m53-corrections.md). The template confirmed 1,260 matching records and measured 97,330 gzip bytes for the integrated editor. Repeated 84 core tests and 11 CLI and inventory checks. Verified both RC.8 package hashes, the ZIP hash and all 77 packaged source files. The existing Angular handling of explicit null and empty strings remains separate. No push or publication.

## 2026-12-29 — M53 pre-commit corrections and local RC.8

Reproduced all five review findings on RC.7 and corrected them under SPEC-051 v0.1.1, ADR-065 revision 1 and PLAN-055 revision 1. Added 11 regression tests and advanced the v2 producer to 11. [Review 391](../reviews/391-m53-corrections.md) records the repeated review, the five original definitions, 1,260 matching records and 193 tests from the extracted ZIP. Integrated size and template verification remain pending. No commit, push or publication.

## 2026-12-29 — M53 editor boundaries and local RC.7

Prepared SPEC-051, ADR-065 and PLAN-055 before implementation. Fixed external checks at maps and whole-value fields, including nested controls and shared references. Added literal prohibitions, direct dependency checks and typed consequence annotations. [Review 390](../reviews/390-editable-boundaries.md) records the second complete pass, the 18-case reproduction, all 1,260 regenerated records and 182 tests from the extracted ZIP. The local pair requires producer 10. Integrated size and template testing remain pending. No commit, push or publication.

## 2026-12-29 — Local M52 checkpoint on develop

Recorded the owner-authorized M52 checkpoint after [Review 389](../reviews/389-m52-corrections.md). Verified the RC.6 archive hashes and all 77 packaged source files against the working tree. Repeated the 50 M52 and portable definition tests and ten CLI and inventory checks. Template integration remains pending. No push or publication.

## 2026-12-29 — M52 pre-commit corrections and local RC.6

Resolved the five review findings under [PLAN-054 revision 1](../plans/054-external-constraints.md). Added eleven regressions and checked each shared composition use separately. Restored discriminated fields and scalar constraints on boolean declarations, separated predicate-only definitions and ignored inactive consequences. Verified producer 9, unchanged pilot records, reproducible packages and an isolated installation from the extracted ZIP. [Review 389](../reviews/389-m52-corrections.md) records the final pass and pending template measurement. No publication, commit, push or template edits.

## 2026-12-29 — M52 external constraints and local RC.5

Prepared [SPEC-050](../specs/050-external-constraints.md), [ADR-064](../adrs/064-external-constraints.md) and [PLAN-054](../plans/054-external-constraints.md) before implementation. Reproduced the five RC.4 findings, corrected them and added 19 core regressions and a CLI test. Rechecked delegated boolean targets and predicate-only definitions after review. Verified producer 8, unchanged pilot records, reproducible packaging and an offline installation of the extracted ZIP. [Review 388](../reviews/388-external-constraints.md) records evidence and the pending integration measurement. No publication, commit, push or template edits.

## 2026-12-28 — Local M50 and M51 checkpoint on develop

Recorded the owner-authorized joint checkpoint after the template reported passing RC.4 integration and 97,336 gzip bytes for rbTable. Verified the five original RC.3 artifacts against both CLIs and compared all 1,260 regenerated records. Reproduced the five follow-up cases separately. The packaged core and Angular sources match [Review 387](../reviews/387-m51-corrections.md). No follow-up compiler change, push or publication.

## 2026-12-28 — M51 pre-commit corrections and local RC.4

Corrected the three reviewed M51 defects under [PLAN-053 revision 1](../plans/053-editor-stabilization.md). Added eight regression cases and strengthened the CLI check. Regenerated the pair with producer 7. Verified unchanged records in the four pilot editors and stock, reproducible packaging and an offline installation of the extracted ZIP. [Review 387](../reviews/387-m51-corrections.md) records the full final pass and pending template measurement. Left M50 and M51 on develop without commit, push, template edits or publication.

## 2026-12-28 — M51 editor stabilization and local RC.3

Prepared [SPEC-049](../specs/049-editor-stabilization.md), [ADR-063](../adrs/063-editor-stabilization.md) and [PLAN-053](../plans/053-editor-stabilization.md) before implementation. Added bounded external allOf delegation, authored condition diagnostics and consistent undefined options. Advanced the v2 producer to 6 because nested objects can regain individual controls. Verified four migrations plus the stock editor, two reproducible packs and the extracted ZIP. [Review 386](../reviews/386-editor-stabilization.md) records the zero-finding final pass and pending integration. No commit, push, template change or publication.

## 2026-12-28 — M50 pre-commit corrections and local RC.2

Reproduced and corrected seven findings in release tooling, extended conditions and external projection. Added compiler and CLI regressions. Producer 5 preserves supported formats on properties named `items` and invalidates earlier v2 output. Regenerated the four definitions and compared their records with .15 and RC.1. Verified the extracted 0.5.0-rc.2 pair with strict peers and 111 installed tests. [Review 385](../reviews/385-release-candidate-2.md) records the zero-finding repeat review, checksums and limits. No commit, push, publication or template change.

## 2026-12-28 — M50 local release candidate

Prepared [SPEC-048](../specs/048-release-candidate.md), [ADR-062](../adrs/062-release-candidate.md) and [PLAN-052](../plans/052-release-candidate.md) before implementation. Audited attribution, switched current source to MIT, declared Angular common, prepared the exact core and Angular 0.5.0-rc.1 pair and changed the default editor profile. Producer 4 fingerprints effective options. Strict mode retains prior behavior. The four regenerated files preserve .15 records with the documented options. [Review 384](../reviews/384-release-candidate.md) records corrections, clean repeat review and test evidence. Verified the extracted ZIP and example. No commit, push, publication or template change.

## 2026-12-28 — M49 local checkpoint

The owner authorized a local M49 commit on develop without push. Both tarball hashes and all 77 source files matched the verified .15 pair. The template reported passing tests, 14 ms per keystroke at 100 conditions versus 42 ms on .12, and 97 kB gzip for the integrated table editor. Licensing and compilation defaults remain unchanged.

## 2026-12-28 — M49 pre-commit corrections and private .15

Closed the rejected draft replacement, repeated error translation and dynamic parent label findings. Four regression cases reproduced on .14 and passed on .15. Verified stable child inputs, 1,820 workspace tests, 59 Chromium journeys, package rebuilds, four unchanged definitions, strict templates and 104 extracted delivery tests. [Review 383](../reviews/383-incremental-stabilization.md) records the zero-finding repeat review and isolated 85,515-byte subtotal. Left changes uncommitted at the owner's request.

## 2026-12-28 — M49 incremental projection and private .14

Prepared [SPEC-047](../specs/047-incremental-projection.md), [ADR-061](../adrs/061-incremental-projection.md) and [PLAN-051](../plans/051-incremental-projection.md) before implementation. Preserved unrelated child snapshots and Angular models, exposed initial wizard correction feedback, added strict Angular checks and documented external validation and cancellable debounce. Fixed inactive child focus and repeated issue churn during review. [Review 382](../reviews/382-incremental-projection.md) records the zero-finding repeat review and verified private delivery. A 100-row local edit now replaces one model. The isolated subtotal rose to 85,492 gzip bytes. No commit, push or publication.

## 2026-12-28 — M48 local commit

The owner authorized a local commit on develop after [review 381](../reviews/381-wizard-stabilization.md). It includes the wizard changes, typed Angular models, five corrections and regression tests. The private .13 archives remain outside Git. No push or publication.

## 2026-12-28 — M48 repeat review and private .13

Corrected the five findings from the .12 review. Added regression cases for narrow wrapper inputs, mixed validation, provisional visibility, translation diagnostics and deferred global errors. [Review 381](../reviews/381-wizard-stabilization.md) records the zero-finding repeat review, installed package evidence and measurement boundaries. Kept .12 intact. No commit, push or publication.

## 2026-12-28 — M48 wizard resumption and private .12

Implemented [PLAN-050](../plans/050-wizard-resume.md) after reproducing the remaining .11 findings. Core resolves a saved step against earlier validation and ignores superseded asynchronous corrections. Angular translates global errors, delegates their placement to the registered wizard and checks five public wrapper models. [Review 380](../reviews/380-wizard-resume.md) records the clean repeat pass, tests, size and private package evidence. The owner requested no publication or commit.

## 2026-12-28 — M42–M47 integration review and private .11

Corrected the seven reproduced defects with regression tests. The strict cleanup guard covers concurrent edits to outgoing keys. Extended conditions preserve literal names and owner-local fallback. External validation retains nested opaque metadata and rejects hidden reference cycles. Selected summaries and nested headings now follow visible content. [SPEC-045 v0.1.1](../specs/045-editor-scenarios.md) records the correction and producer 3 migration.

[Review 379](../reviews/379-integration-stabilization.md) records the clean repeat review, 1,783 workspace tests, 59 Chromium journeys, 45 isolated tests, checked round trips and private ZIP verification. The isolated route and table definition total 84,605 gzip bytes. The owner authorized the combined local develop commit after verification. No push or publication.

## 2026-12-28 — M47 application editor scenarios and private .10

Prepared [SPEC-045](../specs/045-editor-scenarios.md), [ADR-059](../adrs/059-editor-scenarios.md) and [PLAN-049](../plans/049-editor-scenarios.md) for the approved seven-point extension. Implemented opt-in external schema projection and extended predicates, active-step validation, Angular translations and visual composition, sibling lookup and explicit outgoing branch cleanup. Preserved strict defaults and earlier deliveries.

[Review 378](../reviews/378-editor-scenarios.md) records corrections, the clean repeat review and evidence. Verified 1,771 workspace tests, eight CLI and inventory tests, 59 browser journeys, 25 isolated Angular tests, three application schemas and both table fixtures. Prepared and checked the private .10 ZIP. The selected route plus definition measured 84,409 gzip bytes before application integration. No commit, push or publication.

## 2026-12-28 — M46 packaged definition command and private .9

Prepared and reviewed [SPEC-044](../specs/044-definition-cli.md), [ADR-058](../adrs/058-definition-cli.md) and [PLAN-048](../plans/048-definition-cli.md) before programming. Added the core Node command with inline or separate JSON sources and read-only CI checks. Producer 2 compares schema object keys independently of order while retaining original order in the full input fingerprint. Regenerate prior v2 output.

[Review 377](../reviews/377-definition-cli.md) closed with zero findings after corrections. Passed 1,759 workspace tests, 59 browser journeys and 21 isolated Angular tests. Verified the private .9 ZIP, executable installation, .8 migration, both fixtures and 100 schema reorderings. The .8 consumer reported 92,991 bytes in production. The .9 production weight and maintenance cost await the pilot. No commit, push or publication.

## 2026-12-28 — M45 mixed routes and private .8 trial

Prepared and reviewed [SPEC-043](../specs/043-artifact-freshness.md), [ADR-057](../adrs/057-artifact-freshness.md) and [PLAN-047](../plans/047-artifact-freshness.md) before implementation. Isolated the runtime in mixed builds, introduced producer and input checks with v1 migration, added deterministic generation and read-only comparison and removed redundant decoding work. Preserved the editor contract.

[Review 376](../reviews/376-artifact-freshness.md) closed with zero findings after corrections. Workspace verification included 1,757 tests and 59 browser journeys. Verified the private .8 ZIP, frozen pair, 21 isolated Angular tests, both fixtures and previous cases. The mixed reproduction fell from 106,819 to 73,502 gzip bytes. Five selected imports plus metadata measured 81,848 bytes before application integration. Production budget and CPU remain consumer checks. No commit, push or publication.

## 2026-12-28 — M44 portable definitions and private .7 trial

Prepared and reviewed [SPEC-042](../specs/042-modular-item.md), [ADR-056](../adrs/056-modular-item.md) and [PLAN-046](../plans/046-modular-item.md) before implementation. Added explicit compiler, runtime and Angular application-control entries, versioned reference-preserving definitions, a departing edit warning and a selected issue summary. Preserved root imports, the original configuration and consumer ownership.

[Review 375](../reviews/375-modular-item.md) records the repeated clean pass, 1,751 workspace tests, 59 reference journeys, 21 isolated checks, six prior cases, consumer probes, full source rebuilds and the verified private ZIP. Extracted precompiled imports and separate trial metadata total 77,992 gzip bytes before production integration. No publication or commit.

## 2026-12-28 — M43 compact layouts and private .6 trial

Defined and reviewed [SPEC-041](../specs/041-compact-sections.md), [ADR-055](../adrs/055-compact-sections.md) and [PLAN-045](../plans/045-compact-sections.md) before implementation. Added section items and spans, relative static field paths and Angular section registration. Preserved literal names, strict identities, omitted data and live cell visibility. Corrected conflict locations and verified native, classic and signal-based projections.

[Review 374](../reviews/374-compact-sections.md) records the repeated clean pass, 1,736 workspace tests, 59 reference journeys, 17 isolated consumer checks, six supplied cases, real probes, size comparison and offline verification. Packaged M42 and M43 together as private 0.5.0-rbtable.6 and verified both archive hashes after extraction. The size objective and template comparison remain open. No commit, push, upload or publication.

## 2026-12-28 — M42 selected item editor and shared preparation

Prepared [SPEC-040](../specs/040-selected-item.md), [ADR-054](../adrs/054-selected-item.md) and [PLAN-044](../plans/044-selected-item.md) before implementation on develop. Added weakly shared compiler preparation, runtime-local row reuse, a neutral controlled session, Angular selected-item projection and local text resolution. Fixed retiring presentation claims and synchronous mapped input. Verified item and document issue paths and preserved the published and private baselines.

[Review 373](../reviews/373-selected-item.md) records the repeated clean pass, benchmark methods and limits. Workspace build, types, lint, format, 1,728 tests, 59 Chromium reference cases, package and source checks, isolated Angular integration, documentation and diff checks passed. The two third-round layout cases remain for a later decision. No commit, push or publication.

## 2026-12-28 — Local integration of M39, M40 and M41

- Grouped the three reviewed milestones in one local commit on `develop`. Verified core and Angular source parity with the private `0.5.0-rbtable.5` archives and checked both SHA-256 sums. The archives and consumer fixtures remain outside Git.

## 2026-12-28 — M39 to M41 integration corrections

- Reproduced stale structured writes on both ordinary and item fields, removal of an explicit empty option and validation-driven blur. Added seven regression cases and guarded confirmation and clearing against the current owner value.
- Verified private pair `0.5.0-rbtable.5` with frozen builds, consumer checks, isolated Angular runs, the original configurations and both supplied scripts. [Review 372](../reviews/372-m39-m41-integration.md) closed the repeated full pass with zero outstanding findings. Changes remain local on develop.

## 2026-12-28 — Second private item editor trial

- Implemented [PLAN-043](../plans/043-item-editor.md) under [SPEC-039](../specs/039-item-editor.md) and [ADR-053](../adrs/053-item-editor.md). Added item-relative visibility, partial layouts, structured choice labels, reactive grid cells, optional list controls and the application control map.
- Verified private pair `0.5.0-rbtable.4` with the supplied cases, earlier probe, two real configurations, isolated Angular template and package checks. The [repeated review](../reviews/371-item-editor.md) closed with zero findings. No publication or consumer repository changes.

## 2026-12-28 — Visual editing of structured drafts on local develop

- Implemented [PLAN-042](../plans/042-visual-structured-drafts.md) with [SPEC-038](../specs/038-visual-structured-drafts.md) and [ADR-052](../adrs/052-visual-structured-drafts.md). Adapted private map and path-copy helpers into core. Angular now generates nested controls with optional presentation and scalar overrides.
- Reproduced a positional write before repaint and resolved it with draft-local row tokens. Repeated the full review with zero outstanding findings in [review 370](../reviews/370-visual-structured-drafts.md).
- Selected private `0.5.0-rbtable.3` after superseding the intermediate candidate. Verified frozen sources, strict peers, both consumer documents and the enriched cases. No commit, push or publication.

## 2026-12-28 — Controlled configuration editing on local develop

- Reproduced three stale writes from five consecutive Angular input events before change detection. Added immediate synchronous owner acknowledgment and regression tests for rejection, conflict and return to baseline.
- Implemented the opt-in finite schema extension in [PLAN-041](../plans/041-controlled-configuration-fields.md). Preserved identified operations and external validation. Kept private consumer examples out of the repository.
- Selected the private `0.5.0-rbtable.1` pair for local installation. Verified package contents, frozen source rebuilds, isolated consumers, template compilation and both configurations. [Review 369](../reviews/369-controlled-configuration-fields.md) records the findings and repeated full pass. No commit, push or publication.

## 2026-12-11 — Prepare the M38 integration diff

- Verified the proposed diff against `develop@74ac091` in an isolated copy of `519e413` with the neutral pilot documentation. The full integration-scope review checked the source baseline, document selection, private evidence boundary and patch applicability with zero findings. The separate validator-row changes stayed in their original worktree.
- A frozen offline install passed. `pnpm test` built the workspace and passed 1,668 unit tests. Recursive type checking and package tests, the PLAN-040 artifact inventory and negative checks, and Chromium Angular 31, Standard 19 and React 9 passed. The Angular build retained the known bundle budget and Ajv warnings.
- Rebuilt both `0.5.0-lab.0` archives and verified the selected SHA-256 values, frozen source rebuilds, isolated consumers, Angular AOT and strict peer rejection of public core `0.4.1`. Formatting, lint, documentation, reference boundaries, snippets and diff checks passed.

## 2026-12-11 — Record the installed M38 consumer trial

- The [synthetic consumer trial](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#comprobación-de-colecciones-con-el-candidato-local) used core and Angular `0.5.0-lab.0` with Angular `22.2.5`. Its two Chromium journeys passed. The collections journey confirmed a label edit and both moves through the editor output, preserved the complete configuration apart from the intended edits, and rebuilt the inspector and Material preview from the accepted document in memory.
- The [study](./CONFIGURATION-EDITOR-STUDY.md#del-piloto-instalado-al-editor-habitual) proposes a development-only label edit in the ordinary editor as the first integration. The consumer owns draft lifetime, key validation, save and fresh reload, and layout policy for later moves. Distribution owns the delivery-channel decision.
- The full documentation review checked the candidate and lockfile hashes, the scoped consumer tests and sources, the accepted contracts, the preserved validator-row edits and the public evidence boundary. The final pass had zero findings. Type checking, Angular compilation, nine session tests and both Chromium journeys passed again in a temporary copy. `pnpm docs:check`, the affected Markdown checks and `git diff --check` passed.

## 2026-12-11 — Prepare the reviewed M38 candidate for local consumption

- Independent pre-delivery review reproduced and corrected regressions in controlled operations, baseline confirmation, issue projection, ordinary form performance and visual ownership. The repeated functional review found zero outstanding findings. [Review 368](../reviews/368-m38-local-candidate-review.md) records the results.
- Prepared private core and Angular tarballs at `0.5.0-lab.0` with an exact peer and versioned SHA-256 values. Tested the selected bytes in isolated consumers. The [candidate guide](../releases/0.5.0-lab.0.md) covers installation and regeneration.
- The clean delivery tree passed 1,668 workspace tests and 59 Chromium journeys. The existing validator-row study stayed outside the candidate commit.

## 2026-12-11 — Correct M38 checkpoint wording

- Updated the blocker statement to match the verified M38 scope and completed PLAN-040. This is a documentation correction; no behavior or decision changed.

## 2026-12-11 — PLAN-040 completed in workspace

Implemented native two-level identified object collections in one controlled runtime, with stable lineage, strict operations, validation, scopes and baseline confirmation, and Angular, React and Standard projections. The application supplies stable identities and new items. The neutral fixture exercises editing, both reorders, stale rejection, host insertion and rebuilding, including the generic `help` leaf and an unchanged sibling. Existing validator-row study changes remain preserved.

The contract and bounded reflection clarification passed reviews 360 and 365; complete implementation reviews [361 cycle 12](../reviews/361-plan-040-core-implementation-review.md) and [366 cycle 4](../reviews/366-plan-040-integration-review.md) passed with zero findings. Historical issues are separately recorded in [364](../reviews/364-preexisting-root-operation-proxy.md) and [367](../reviews/367-preexisting-react-package-license.md).

Verification: `pnpm test` (1,674 tests and builds), `pnpm typecheck`, `pnpm format:check`, `pnpm lint`, `pnpm docs:check`, `pnpm reference:test:boundaries`, `git diff --check`, package smoke and type consumers, `pnpm test:artifacts:plan040`, isolated offline source and package consumers, and Chromium Angular 34 / Standard 19 / React 9 passed. The Angular clean-consumer matrix used 22.0.6 at both endpoints. Angular build warned that its initial bundle exceeded the 1.30 MB budget by 85.35 kB and that Ajv is CommonJS. No commit, push or publication.

## 2026-12-10 — PLAN-040 initial contract review

- Read the proposed two-level collection handoff and inspected the existing
  worktree and accepted collection/baseline contracts. An independent first
  review found open contract issues, recorded in [review 355](../reviews/355-plan-040-contract-initial-review.md).
- No contract, plan or implementation was approved; M37 remains the accepted
  baseline and the existing study and validator-row changes are preserved.
- Started a non-authoritative [working contract draft](../plans/040-nested-collections-contract-draft.md) for identity, baseline and key decisions.
- Next: formalize the bounded delta, including SPEC-013/ADR-030 and the
  dialect and API inventories, then repeat the full applicable review.

## 2026-12-10 — Deliver nullable string enums for configuration fields

- Delivered [M37 nullable string enums](../reviews/354-nullable-string-enums.md), including editable fields on identified collection items. The select uses indexed tokens, the existing explicit null action and property removal. Core keeps string-only choices and accepts the controlled value even when an external validator reports an unknown string.
- Repeated independent reviews to zero findings and verified all three reference applications, 1,465 workspace tests and 51 Chromium journeys, including the Angular label pilot. Maps, general variants and recursion await a concrete use case.

## 2026-12-10 — Deliver ordered primitive lists

- Delivered ordered free lists for strings and finite numbers after the [M36 design and implementation reviews](../reviews/353-ordered-primitive-lists.md). The editors preserve duplicates and distinguish initializing an empty list from removing the property. External replacements invalidate pending row edits.
- Repeated independent reviews to zero findings; verification evidence is recorded in review 353. The work is local.

## 2026-12-10 — Confirm a projected label into the source

- Exercised the consumer's initialization and form builder in memory with
  neutral input and local service substitutes. Editing only a projected field
  copy disappeared on reconstruction. Confirming into the supplied source by
  section and field keys survived another initialization.
- Added the [Angular label pilot](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#piloto-de-una-etiqueta-desde-la-vista-hasta-el-origen).
  Its Chromium journey checks cancellation, the authoritative JSON, an unchanged
  sibling with the same key, replacement of the preview DOM and reopening the
  inspector with its parent still holding the confirmed source.
- Checked the label schema against the source type and rechecked the remaining
  [compiler boundaries](./CONFIGURATION-EDITOR-STUDY.md#opciones-concretas-para-la-cobertura-pendiente)
  offline. An isolated third-level validator experiment edited one repeated
  row under an unchanged source list; its documented limits include loss and
  reuse of an original list reference.
- A regression caught the projected editor treating the latest label as its
  baseline after confirmation. The inspector now resolves the baseline by
  section and field, including an absent baseline for a new field. All 88
  Angular reference unit tests and 26 Chromium journeys passed. Workspace
  builds, types, unit suites, package smoke checks, formatting, lint and
  documentation checks passed. The final independent review had zero
  outstanding findings.

## 2026-12-10 — First Angular consumer mount and editor session

- Traced the [shared form mount](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#ciclo-de-vida-del-formulario-en-el-primer-consumidor)
  from configuration preparation through a value-only update and the switch
  to the fallback renderer. The latter withdraws the shared definition.
- Added a neutral host test for confirming a draft after changing a preview
  control and rejecting an old draft when the shared editor session ends.
  The remaining integration question is how a confirmed edit maps back to
  the source when the rendered field is a copy.
- All 86 Angular reference unit tests passed. The independent review found
  zero outstanding issues in the consumer comparison and regression.

## 2026-12-10 — Protected keys in the first Angular inspector integration

- Recorded the decision to edit section titles and field labels while keeping
  their keys fixed. The consumer uses those keys for view state, control
  names, values and validation. The [consumer comparison](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#decisión-del-host-y-prueba-neutral)
  identifies what a future rename would have to migrate.
- Added a [neutral regression](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#qué-ocurre-si-otro-campo-reutiliza-una-clave)
  for a draft whose original field is replaced by another with the same key
  and initial label. It reproduced an overwrite before the fix. The visual
  host now rejects that draft, preserves the current preview on rejection,
  and accepts a fresh edit after cancellation.
- Independent review reproduced two more cases: an insertion captured with
  an occupied key could become valid after the key was freed, and canceling
  a stale draft left its text in the visible input. Both regressions passed
  after correction. The third complete review closed with zero findings.
- All 85 Angular reference unit tests passed. One parallel Chromium run
  timed out waiting for the JSON editor's valid state. All 25 journeys
  passed in a serial rerun, including the JSON editor.

## 2026-12-10 — Flat-control conflicts in the Angular visual inspector

- Connected the private reference inspector to the same host used by the
  neutral fixture. Live edits report a conflicting control name and both
  owners with their group, field, document path and explicit or generated
  origin. The editor keeps identity keys protected.
- The [walkthrough](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#reproducir-la-colisión-en-el-inspector-visual)
  covers a password's generated confirmation and a presentation field
  changed to an ordinary control. [Chromium regressions](../../apps/reference-angular/e2e/field-key-inspector.spec.ts)
  verify rejection, preservation of a previously accepted edit and preview
  input, cancellation and successful correction.
- Independent review found a mismatch when a newer host document arrived
  during an edit. The inspector now derives the accepted document, baseline
  and form from the same reactive host state and reevaluates the pending
  operation against the latest document. The second complete independent
  review closed with zero outstanding findings.
- All 76 Angular reference unit tests and 25 Chromium journeys passed.
  Workspace build, type, unit, package, lint, formatting, documentation,
  reference-boundary and public-tree checks passed.

## 2026-12-10 — Flat Angular form control names

- Compared the two-inspector trial with the first consumer's use of section
  keys, field keys and one shared control dictionary. In a read-only
  characterization, a later control replaced an earlier one on an exact name
  collision, including a generated confirmation control in either order.
- Added a [neutral host fixture](../../apps/reference-angular/test/field-key-host.fixture.ts)
  and [regressions](../../apps/reference-angular/test/field-key-host.test.ts)
  for validation before load and at confirmation against the latest document.
  Duplicate diagnostics include both owners. Rejected candidates preserve
  the accepted document, Angular form and baseline. Both identity properties
  remain excluded from editable templates.
- The [consumer comparison](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#contraste-con-el-primer-consumidor-angular)
  records the scope of local field identity, global flat-control uniqueness,
  and generated keys. The original two-inspector reference still permits
  repeated local identities in separate groups.
- Independent review of the complete fixture, regressions and comparison
  closed with zero findings. All 20 fixture cases, 69 Angular reference unit
  tests in total, and 23 existing Chromium journeys passed. Workspace tests,
  builds, types, lint, formatting, package smoke checks, documentation,
  reference boundaries and repository policy passed.

## 2026-12-10 — Two Angular inspectors on nested collections

- Ran the [configuration-editor trial](./ANGULAR-NESTED-INSPECTOR-TRIAL.md)
  from the integrated M35 base at `3a29bbd`. The reference application
  composes two public Angular form directives for identified groups and
  entries. The host resolves the parent against its latest document, applies
  the strict child operation and maps validation paths to current positions.
  The two-level case uses the existing package contracts.
- The independent review found a lost text reversal, a hidden pending value
  after reselection, and keyboard focus following a position on reorder.
  The host now projects the pending edit into the inspector, shows the
  original target and proposal, and preserves selection by identity. Browser
  regressions exercise undo, reselection, both moves and focus restoration.
- A second independent pass found a stale pending announcement after
  withdrawing a proposed optional field. The host now reports whether a
  proposal remains after the user edits or clears that field.
- The third independent full review found zero functional issues and no
  outstanding change requests. The Angular reference passed all 49 unit
  tests and 23 Chromium journeys. Workspace builds, types, unit and package
  checks, lint, formatting, snippets, import boundaries, documentation links,
  repository policy and diff checks passed.
- The evidence is limited to lists with stable identities. A third-level
  list without stable identifiers and cross-group naming constraints remain
  consumer questions. D-048 remains Deferred.

## 2026-12-10 — React catalog scenarios isolated for PR 26

- The catalog rendering test on `6d46f60` exceeded its shared five-second
  limit on two CI attempts (7.51 s and 5.96 s). Each of the 18 scenarios now
  gets a separate test case with the original four assertions and timeout.
- The React reference suite passed locally (4 files, 25 tests), along with
  its typecheck and the test file's formatting and diff checks.

## 2026-12-10 — Configuration editor research integrated on the M35 base

- Reconciled the product purpose from `83f8d7f` and the reviewed research from
  `3328016` with M35 source `0cda685`. D-048 remains Deferred. Source on this
  branch includes the bounded M30/M32 conditions and the private M35 React
  adapter. The published baseline remains the M23 release.
- The [study](./CONFIGURATION-EDITOR-STUDY.md) and its [independent review](../reviews/configuration-editor-study-review.md)
  preserve the 13 compiler probes, selection and stale-operation evidence,
  and coverage limits. The reviewer's second full pass closed with zero findings.
- The owner authorized local documentation integration and deferred the
  inspector experiment. On resumption, test two composed public inspectors
  before deciding whether nested collection editing needs a new core contract.
  Angular DOM coverage and the type-generation comparison are still pending.

## 2026-08-07 — Angular Integration examples organized as tabs

### Completed

- Replaced Angular's three sequential snippet articles with one accessible
  `Integration examples` tabset matching the React and Standard structures.
- Retained the Angular-specific explanatory heading and ordered integration flow
  above deferred purpose/responsibility/copy/code panels.
- Made `Application signals excerpt` the initial selection, kept exactly one
  panel visible and retained lazy loading of the highlighted code component.
- Added unit and Chromium regressions for tab inventory/state, panel visibility,
  tab-panel relationships, Home/End navigation, highlighting and copy behavior.
- Removed the stale historical `integration` value from the Evidence-tab guard;
  Integration remains an independent first-level collapsible group.
- Changed no snippet source, Public contract, scenario, dependency, package,
  version, release, publication or Git state.

### Verification

- Angular passes 4 files/34 unit tests, typecheck, scoped ESLint, production
  build, 12 exact snippets and 20/20 sequential Chromium journeys.
- Direct browser inspection confirms three named tabs, one visible Application
  signals panel, accessible `Integration examples` labelling and no nested
  disclosures.
- The known Ajv CommonJS advisory remains non-blocking; the 1.25 MB initial
  bundle remains below the authorized budgets.

### Current state

- No implementation task is active. The exact next action remains evaluating
  and selecting the next functional capability from the deferred register.

## 2026-08-07 — Standard Integration examples organized as tabs

### Completed

- Replaced Standard's five sequential snippet disclosures with one accessible
  `Integration examples` tabset matching the React reference structure.
- Retained the Standard-specific explanatory heading, boundary notice and
  ordered integration flow above five purpose/responsibility/copy/code panels.
- Made `Compile Definition` the initial selection, kept exactly one panel
  visible and disposed the new tab listeners with the shell lifecycle.
- Added unit and Chromium regressions for tab inventory, one-panel visibility,
  tab-panel relationships, Home/End navigation, highlighting and copy behavior.
- Changed no snippet source, Public contract, scenario, dependency, package,
  version, release, publication or Git state.

### Verification

- Standard passes 7 files/76 unit tests, typecheck, scoped ESLint, production
  build, 12 exact snippets and 17/17 sequential Chromium journeys.
- Direct browser inspection confirms five named tabs, one visible Compile panel,
  accessible `Integration examples` labelling and no nested disclosures.
- The known Standard chunk advisory remains non-blocking.

### Current state

- No implementation task is active. The exact next action remains evaluating
  and selecting the next functional capability from the deferred register.

## 2026-08-07 — Standard field actions aligned beside controls

### Completed

- Changed only the Standard shell's private field layout so non-boolean
  controls occupy a flexible grid column and their `Clear`/nullable actions
  occupy an automatic column on the same row.
- Kept labels, descriptions, hints, presence evidence and validation issues on
  full-width rows and preserved the existing compact boolean layout.
- Strengthened the Standard Chromium regression to cover all four non-boolean
  controls in the primitive scenario as well as checkbox/label/action alignment.
- Changed no renderer behavior, Public contract, scenario, dependency, package,
  version, release, publication or Git state.

### Verification

- Standard passes 7 files/76 unit tests, typecheck, scoped ESLint, production
  build, 12 exact snippets and 17/17 sequential Chromium journeys.
- Direct browser inspection measures the first `Clear` action 8.8 px to the
  right of its input with only 0.8 px difference between vertical centers.
- The known Standard chunk advisory remains non-blocking.

### Current state

- No implementation task is active. The exact next action remains evaluating
  and selecting the next functional capability from the deferred register.

## 2026-08-07 — Schemas action copy aligned across reference shells

### Completed

- Adopted React's concise Schemas action labels in Angular and Standard:
  `Validate`, `Apply`, `Cancel edits` and `Restore original`.
- Aligned the nested confirmation actions in all three shells without changing
  behavior. They now use `Confirm configuration` and `Keep current
configuration`.
- Added exact DOM regressions for the four primary labels in Angular, Standard
  and React, and updated Angular/Standard browser journeys for both confirmation
  paths.
- Preserved independent shell source and changed no Public contract, scenario,
  dependency, package, version, release, publication or Git state.

### Verification

- Angular passes 4 files/34 unit tests and 20/20 sequential Chromium journeys;
  Standard passes 7 files/76 unit tests and 17/17 sequential Chromium journeys;
  React passes 4 files/8 unit tests.
- All three reference typechecks and scoped ESLint pass; Angular and Standard
  production builds and all 12 exact generated snippets pass with only their
  known non-blocking advisories.

### Current state

- No implementation task is active. The exact next action remains evaluating
  and selecting the next functional capability from the deferred register.

## 2026-08-07 — Cross-reference presentation hierarchy aligned

### Completed

- Refined field rhythm independently in Angular, Standard and React: labels,
  supporting descriptions and controls remain close inside each field while
  complete field groups receive a stronger visual separation.
- Corrected React boolean layout so checkbox and label are 4.8 px apart and
  checkbox, label and Clear share one visual row without reducing inter-field
  spacing.
- Moved Angular and Standard configuration actions below the active schema
  editor, followed by confirmation and diagnostic feedback where applicable.
- Removed Integration from Angular/Standard Observable-evidence tabs and made
  it an independent first-level collapsible group, matching React while
  retaining generated examples, highlighting and copy behavior.
- Added/updated structural and browser regressions without changing a Public
  contract, dependency, package, version, release, publication or Git state.

### Verification

- Unit suites pass: Angular 4 files/34 tests, Standard 7 files/76 tests and
  React 4 files/8 tests; all three reference typechecks and scoped ESLint pass.
- Production builds and sequential Chromium pass Angular 20/20, Standard 17/17
  and React 5/5 after correcting one stale four-group Standard expectation.
- Exact snippet verification passes 12 examples across all three targets.
- Documentation checks pass across 485 Markdown files and 1,324 local links;
  formatting and diff hygiene also pass.
- Browser inspection confirms 4 px supporting-text/control spacing, 19–20 px
  inter-field spacing, compact aligned React checkbox geometry, actions below
  editors, four Evidence tabs and working collapsible Integration groups.

### Current state

- No implementation task is active. The exact next action remains evaluating
  and selecting the next functional capability from the deferred register.

## 2026-08-07 — React reference visual consistency repaired

### Completed

- Aligned JSON-editor selection with the established reference palette:
  `#c7d2fe` in light and `#2b3852` in dark, while code examples use the
  readable `#2b3852` selection in both themes.
- Added explicit layout groups and spacing around the scenario selector,
  application controls, schema tabs/guidance/editor/actions and projected form
  fields.
- Kept each projected text/select label visible above its control, placed its
  actions on the same separated row and preserved the compact checkbox row.
- Added unit and browser regressions for the first associated label, field
  geometry and effective light/dark selection colors without changing public
  contracts, dependencies, versions, releases or Git state.

### Verification

- React reference unit suite passes 4 files/8 tests; typecheck and scoped ESLint
  pass.
- The production build and all 5 sequential Chromium journeys pass after two
  corrections and a final complete zero-finding pass; formatting and diff
  hygiene pass.
- Documentation checks pass across 485 Markdown files and 1,324 local links.
- Direct browser inspection confirms explicit light/dark color schemes,
  selection tokens/backgrounds and separated scenario/schema/field geometry.

### Current state

- No implementation task is active. The exact next action remains evaluating
  and selecting the next functional capability from the deferred register.

## 2026-08-07 — PLAN-037 checkpoint 10, PLAN-037 and M35 completed

### Completed

- Audited SPEC-021 rows 1–36: every row has exactly one first owner and reviews
  343–351 provide the accepted checkpoint evidence without gap or duplication.
- Repeated the complete frozen install, workspace, package, source, artifact,
  clean-consumer, three-reference, sequential-browser, tooling, policy,
  security, boundary and documentation matrix.
- Final review 352 cycle 1 passed eighteen areas and all 36 rows with zero
  findings, completing checkpoint 10, PLAN-037 revision 0 and M35.
- Reconciled current state without making the private React adapter publishable
  and without version, release, publication, registry/repository or Git action.

### Verification

- Frozen install/build, recursive types, 100 files/1,323 tests and every package
  smoke pass from the unchanged lock SHA-256
  `70684a65a296e50f9ac08496a379ec5457361bc427178b6e15b9e81e235bde88`.
- General, M18, M20 and React lower/current consumers pass; React artifact,
  source and consumers repeat offline.
- Angular/Standard/React Chromium pass 20/20, 17/17 and 4/4; exact snippets
  remain 12 across 3 targets and reference boundaries remain 907.
- Release tooling, repository/workflow policy, public tree/history, release
  audits, publication fixtures, lint, formatting, docs and diff hygiene pass.

### Current state

- No implementation task is active. The exact next action is to evaluate and
  select the next functional capability from the deferred-decisions register.

## 2026-08-07 — PLAN-037 checkpoint 9 completed; checkpoint 10 started

### Completed

- Repeated the complete workspace, package, source, artifact, clean-consumer,
  three-reference, sequential-browser, boundary, policy, security and
  documentation integration matrix from the frozen dependency graph.
- Corrected the local candidate aliases to select M23/`0.4.1` while preserving
  the explicit historical live M21 aliases, and added a regression assertion
  for that boundary.
- Review 351 cycle 2 repeated sixteen areas and SPEC-021 rows 32–35 with zero
  findings, accepting checkpoint 9 without public version, release,
  publication, repository or Git mutation.
- Activated checkpoint 10 only for the exact 36-row audit and final frozen M35
  review.

### Verification

- Recursive workspace: 100 files/1,323 tests; Angular/Standard/React Chromium:
  20/20, 17/17 and 4/4; exact snippets: 12 across 3 targets; boundaries: 907.
- All source/artifact and general/M18/M20/React clean-consumer lanes pass,
  including React lower/current offline repetition.
- Release tooling 42/42, repository/workflow policy 24/24, public tree/history
  scans, workflow/publication fixtures, lint, formatting, docs and diff pass.
- Root lockfile SHA-256 remains
  `70684a65a296e50f9ac08496a379ec5457361bc427178b6e15b9e81e235bde88`.

### Current state

- Checkpoint 10 is active without dependency, contract, public version,
  release, publication or Git authorization.

## 2026-08-07 — PLAN-037 checkpoint 8 completed; checkpoint 9 started

### Completed

- Froze the exact four-value/twelve-type React root and root-only export map,
  keeping every bridge/native/cache/brand/host helper Internal.
- Added exact private tarball inventory, deterministic workspace rewriting,
  externalized peer graph and isolated core-first React source reconstruction.
- Added clean packed consumers for aligned React/DOM `19.2.0` and `19.2.8`
  with exact current types, exercising hook, native form, custom registry,
  controlled actions, declarations and deep-import rejection.
- Review 350 cycles 1–2 corrected ten reconstruction, fixture, exact-inventory
  and isolation defects. Cycle 3 repeated sixteen areas and SPEC-021 rows 4/31
  plus repeated row 2 with zero findings and accepted checkpoint 8.
- Activated checkpoint 9 only for complete workspace/package/reference/browser/
  policy/documentation regression and integration in rows 32–35.

### Verification

- Private packed artifact and core-first React source reconstruction pass
  online and then offline with exact declarations/runtime inventory.
- Both lower/current clean consumers compile/run online and offline without a
  workspace, Angular or Standard dependency edge.
- Recursive workspace types and 100 files/1,323 tests, all package smoke, 14/14
  boundary units, 907 imports, lint, docs, formatting, diff and frozen root lock
  pass.

### Current state

- Checkpoint 9 is active without dependency, contract, public version, release,
  publication or Git authorization.

## 2026-08-07 — PLAN-037 checkpoint 7 completed; checkpoint 8 started

### Completed

- Added the independent `createRoot` + `StrictMode` React reference shell with
  application-owned value/baseline/locale/visibility, operations, wizard
  decisions, async-service evidence, reset and cleanup.
- Made all 18 maintained scenarios selectable and functional through Public
  package roots only, with editable schema/UI Schema, confirmation, theme,
  responsive independent CSS, deterministic evidence and copy actions.
- Added four generated real-source React snippets to the exact twelve-snippet,
  three-target inventory and an independent four-journey Chromium lane.
- Review 349 cycles 1–2 corrected nine ownership, editor, tab, stale-evidence,
  collection, styling, build and browser-evidence defects. Cycle 3 repeated
  sixteen areas and SPEC-021 rows 29–30 with zero findings and accepted
  checkpoint 7.
- Activated checkpoint 8 only for exact root/package/artifact and isolated
  lower/current React consumer evidence in rows 4 and 31, repeating row 2.

### Verification

- React reference types, 4 files/7 tests, 1.303 MB production build and 4/4
  Chromium journeys pass.
- Recursive workspace types and 100 files/1,323 tests, all package smoke, React
  dependency build, 20/20 snippet/boundary units, 12 generated snippets and
  902 import boundaries pass.
- Lint, formatting, diff hygiene and frozen lock hash pass; no dependency,
  version, release, publication or Git state changed.

### Current state

- Checkpoint 8 is active without another dependency, publishability, public
  core range/version, release, publication or Git authorization.

## 2026-08-07 — PLAN-037 checkpoint 6 completed; checkpoint 7 started

### Completed

- Added neutral synchronous/asynchronous validation projection, exact issue
  visibility, facade-only retry and complete scope read/reveal/hide evidence.
- Proved externally confirmed baseline reconciliation preserves value identity
  and emits no operation or React-owned confirmation state.
- Added the fixed Internal wizard host with deterministic text/IDs,
  noninteractive progress indicators, all step subtrees retained per epoch,
  hidden/inert inactive steps and controlled previous/next/complete intentions.
- Preserved nested/native presentation state while making every hidden-step
  domain callback inert, reconciling focus and leaving confirmation/rejection
  exclusively to the application.
- Review 348 cycles 1–2 corrected six hidden-owner, text-order, safe-output and
  evidence defects. Cycle 3 repeated sixteen areas and SPEC-021 rows 26–28
  with zero findings and accepted checkpoint 6.
- Activated checkpoint 7 only for the independent React reference shell in
  rows 29–30.

### Verification

- React types/lint/build/package smoke and 8 files/83 tests pass.
- Recursive workspace types and 97 files/1,317 tests, all package smoke, React
  dependency build, 14/14 boundary units and 865 imports pass.
- Documentation, formatting, diff hygiene and frozen lock hash pass; no
  dependency, version, release, publication or Git state changed.

### Current state

- Checkpoint 7 is active without another dependency, package/consumer work,
  version, release, publication or Git authorization.

## 2026-08-07 — PLAN-037 checkpoint 5 completed; checkpoint 6 started

### Completed

- Added normalized-only recursive object/item projection, stable collection
  ownership/actions, discriminated active branches and visible/enabled snapshot
  consumption without interpreting raw schema or authored conditions.
- Added fixed Internal section, tabs, accordion and safe logical-grid hosts with
  retained local state, exact tab keyboard behavior, hidden/inert panels,
  deterministic identity and semantic compound text/issues.
- Preserved custom/native state across same-epoch snapshots and item reorder;
  removed/alternative owners deactivate callbacks and release focus/state while
  collection removal restores focus by stable controlled order.
- Review 347 cycles 1–2 corrected seven lifecycle, stable-buffer, text, focus,
  gate, metadata and accessibility findings. Cycle 3 repeated sixteen areas and
  SPEC-021 rows 21–25 with zero findings and accepted checkpoint 5.
- Activated checkpoint 6 only for neutral validation, scope/baseline and
  controlled-wizard projection in rows 26–28.

### Verification

- React types/lint/build/package smoke and 7 files/79 tests pass.
- Recursive workspace types and 96 files/1,313 tests, all package smoke, React
  dependency build, 14/14 boundary units and 855 imports pass.
- Documentation, formatting, diff hygiene and frozen lock hash pass; no
  dependency, version, release, publication or Git state changed.

### Current state

- Checkpoint 6 is active without another dependency, reference experience,
  version, release, publication or Git authorization.

## 2026-08-07 — PLAN-037 checkpoint 4 completed; checkpoint 5 started

### Completed

- Added the exact six closed Internal React native registrations with fixed,
  enum-array, enum, string, number/integer and boolean rank/priority behavior
  plus atomic consumer composition and duplicate protection.
- Implemented independent native HTML projection with controlled presentation
  buffers, locale-aware numbers, missing/empty/null/zero/negative-zero/false/
  fixed/incompatible distinctions, focus-before-action and confirmed blur/
  selection reconciliation.
- Completed independent field-text order/fallback/caching, deterministic
  UTF-16 DOM identity and semantic labels, descriptions, hints, tooltips,
  issues, actions, required, invalid, disabled and hidden states.
- Review 346 cycle 1 corrected seven text-cache, buffer, focus, selection,
  ancestor and fixed-semantics findings. Cycle 2 repeated sixteen areas and
  SPEC-021 rows 19–20 with zero findings and accepted checkpoint 4.
- Activated checkpoint 5 only for normalized compound nodes, stable collection
  ownership, discriminated alternatives, fixed presentation hosts and
  condition consumption in rows 21–25.

### Verification

- React types/lint/build/package smoke and 6 files/74 tests pass.
- Recursive workspace types and 95 files/1,308 tests, all package smoke, React
  dependency build, 14/14 boundary units and 840 imports pass.
- Documentation, formatting, diff hygiene and frozen lock hash pass. The only
  build exception is the already documented Angular CLI abort inside the
  restricted sandbox; unchanged Angular compiler/type/test paths pass.

### Current state

- Checkpoint 5 is active without another dependency, reference experience,
  version, release, publication or Git authorization.

## 2026-08-06 — PLAN-037 checkpoint 3 completed; checkpoint 4 started

### Completed

- Added the exact four-value/twelve-type React root, opaque atomic renderer
  registry, descriptor-safe hostile parsing and deterministic rank/priority/
  registration-order resolution.
- Implemented `SchemaForm` as a committed projection-cache consumer with no raw
  config boundary, frozen custom-renderer props, owner/epoch gates, deep-safe
  renderer diagnostics and per-owner error boundaries.
- Added independent field-text preparation, composition/cross-copy rejection,
  stale-generation suppression, Strict Mode cache replay and exact boundary
  reset behavior without adding native renderers.
- Review 345 cycles 1–3 corrected eleven registry, cache, lifecycle and evidence
  findings. Cycle 4 repeated sixteen areas and rows 2/14–18 with zero findings
  and accepted checkpoint 3.
- Activated checkpoint 4 only for the six native leaves, complete field text,
  deterministic IDs and primitive semantics required by rows 19–20.

### Verification

- React types/lint/build/package smoke and 4 files/48 tests pass.
- Recursive workspace types and 93 files/1,282 tests, all package smoke, React
  dependency build, 14/14 boundary units and 816 imports pass.
- Documentation, formatting, diff hygiene and the frozen lock hash pass. The
  redundant aggregate production-build rerun was unavailable only because the
  Codex external-execution quota rejected process creation; Angular's unchanged
  build had already passed earlier in the same turn.

### Current state

- Checkpoint 4 is active without another dependency, compound projection,
  reference experience, version, release, publication or Git authorization.

## 2026-08-06 — PLAN-037 checkpoint 2 completed; checkpoint 3 started

### Completed

- Implemented the exact controlled `useSchemaForm` contract, inert external
  store, frozen opaque handle and complete 24-method epoch-bound action facade.
- Added descriptor-safe ordered callback/resolver validation, latest committed
  ports, cross-copy diagnostics receiver, exact construction identity,
  value/baseline/locale/visibility reconciliation and seed-only wizard control.
- Added hostile lifecycle evidence for creation/subscription failures,
  replacement, stale/unmounted calls, all-method delegation, duplicate
  notifications, callback isolation, recovery, abandoned renders and React
  Strict Mode replay.
- Review 344 cycles 1–2 corrected thirteen implementation, lifecycle, evidence
  and onboarding findings. Cycle 3 repeated fifteen areas and SPEC-021 rows
  5–13 with zero findings and accepted checkpoint 2.
- Activated checkpoint 3 only for the descriptor-safe registry, committed
  projection cache and renderer isolation required by rows 14–18.

### Verification

- React typecheck/lint/build/package smoke and 2 files/29 tests pass.
- Full workspace types/builds and 91 files/1,263 tests pass outside the known
  Angular sandbox restriction; all package smoke suites pass.
- Generic boundaries pass 14/14 and verify 782 imports. Documentation,
  formatting, diff hygiene and the frozen checkpoint-1 lock hash pass.

### Current state

- Checkpoint 3 is active without another dependency, native renderer,
  reference experience, version, release, publication or Git authorization.

## 2026-08-06 — PLAN-037 approved; checkpoint 1 completed; checkpoint 2 started

### Completed

- Ricard approved PLAN-037 revision 0 after review 341 cycle 2 passed all
  fifteen delivery areas and exact 36-row ownership with zero findings.
- Activated checkpoint 1 only for local package/app manifests, configuration,
  command/port allowlists and pre-install dependency evidence.
- Prepared the exact private React package and reference-shell foundations,
  four root commands, ports 4213/4214 and required TSX/Playwright tooling.
- Review 342 cycle 1 corrected three license-packaging, stale-state and
  unresolved-lock assertion findings. Cycle 2 repeated all ten applicable
  pre-install areas with zero findings.
- Audited the exact public registry closure, peers, licenses, engines and
  lifecycle metadata. The existing lock reuses
  `@rolldown/pluginutils@1.0.1`; no install hook is admitted and the two Vite
  plugin peers remain optional/excluded.
- Ricard authorized the exact script-disabled dependency resolution. The lock
  adds seven expected records and only the root plus two new importer areas;
  frozen restore preserves SHA-256
  `70684a65a296e50f9ac08496a379ec5457361bc427178b6e15b9e81e235bde88`.
- Review 343 cycles 1–3 corrected seven resolved-graph, prior E2E narrowing and
  generic React/TSX boundary findings. Cycle 4 repeated fourteen areas with
  zero findings and completed checkpoint 1.
- Activated checkpoint 2 only for SPEC-021 rows 5–13: controlled hook/store,
  action facade, reconciliation and Strict Mode lifecycle.

### Verification

- Foundation assertions, Node syntax, scoped ESLint, Prettier,
  `pnpm docs:check`, lockfile-zero-diff and diff hygiene pass before dependency
  execution.
- Frozen restore, full build/typecheck, full workspace 90 files/1,235 tests,
  package smoke, 14 boundary units, 759 import boundaries, lint, formatting,
  documentation and diff hygiene pass after resolution.

### Current state

- Checkpoint 1 is complete and its graph is frozen. Checkpoint 2 is active
  without another dependency, renderer, version, release, publication or Git
  authorization.

## 2026-08-04 — PLAN-037 React delivery drafted and reviewed

### Completed

- Drafted PLAN-037 revision 0 with ten ordered checkpoints covering private
  foundation/dependencies, hook/store, registry, native/compound/wizard
  projection, independent shell, artifacts/consumers, regression and closure.
- Assigned every SPEC-021 row 1–36 exactly once. Review 341 cycle 1 corrected
  five API-ownership, direct/transitive dependency, command/port and execution-
  authority ambiguities; cycle 2 repeated all fifteen areas with zero findings.
- Selected the later local tuple from current registry evidence: React/DOM
  `19.2.8`, types `19.2.17`/`19.2.3` and Vite React plugin `6.0.4`.

### Verification

- Mechanical ownership expansion passes: 36 unique rows across ten
  checkpoints. Prettier, `pnpm docs:check` across 470 Markdown files/1,303
  local links and `git diff --check` pass.

### Current state

- PLAN-037 remains Proposed pending Ricard's approval. Approval would authorize
  checkpoints 1–10 in order, while checkpoint 1 still pauses before the
  dependency/lockfile mutation for separate execution approval.

## 2026-08-04 — SPEC-021 accepted; PLAN-037 authorized

### Completed

- Ricard accepted SPEC-021 v0.1.0 after review 340 cycle 2 passed all eighteen
  contract areas and 36 rows with zero findings following seven corrections.
- Reconciled SPEC, review, index, ROADMAP, deferred D-026/D-044 entries and
  STATUS with the Accepted M35 observable contract.

### Current state

- Only drafting and completely reviewing PLAN-037 revision 0 is authorized.
  Dependencies, package creation, implementation, versions, release,
  publication, commit, push and external actions remain gated.

## 2026-08-04 — SPEC-021 React contract drafted and reviewed

### Completed

- Drafted SPEC-021 v0.1.0 with the exact sixteen-export React package API,
  controlled external-store lifecycle, epoch-bound facade, deterministic
  registry/native projection, text/diagnostic/accessibility rules and
  independent private shell contract.
- Review 340 cycle 1 corrected seven read-result, identity, render-purity,
  composition, reconciliation, diagnostics and interaction ambiguities. Cycle
  2 repeated all eighteen areas and all 36 rows with zero findings.

### Verification

- Exact root inventory, eighteen review areas and 36 conformance rows pass
  mechanical checks. Prettier, `pnpm docs:check` across 468 Markdown
  files/1,297 local links and `git diff --check` pass.

### Current state

- SPEC-021 remains Draft pending Ricard's acceptance. Acceptance would
  authorize drafting and completely reviewing PLAN-037 only; it would not
  authorize implementation or dependency/package changes.

## 2026-08-04 — ADR-038 accepted; SPEC-021 authorized

### Completed

- Ricard accepted ADR-038 revision 0 after review 339 cycle 5 passed all
  eighteen architecture areas with zero findings following twelve corrections.
- Reconciled ADR, review, index, ROADMAP, deferred D-026/D-044 entries and
  STATUS with the Accepted M35 architecture state.

### Current state

- Only drafting and completely reviewing SPEC-021 revision 0 is authorized.
  PLAN-037, dependencies, package creation, implementation, versions, release,
  publication, commit, push and external actions remain gated.

## 2026-08-04 — ADR-038 React architecture reviewed

### Completed

- Drafted ADR-038 revision 0 for `@rabassoft/schema-engine-react` and the
  independent private `reference-react` shell under the accepted M35 boundary.
- Selected one initial React/React DOM `>=19.2.0 <20.0.0` line, client-only
  `useSyncExternalStore` bridge, commit-phase runtime lifecycle, epoch-bound
  actions, exact four-value/twelve-type Public inventory and React-specific
  ranked renderer registry.
- Closed complete native M1–M34 projection, stable node/item identity,
  target-local containers, retained controlled wizard steps, per-owner renderer
  error boundaries and catalog-only reference reuse without Public CSS/theming.
- Review 339 cycles 1–4 corrected twelve package, lifecycle, wizard, action,
  renderer-isolation, callback, styling and persistent-state ambiguities. Cycle
  5 repeated all eighteen areas with zero findings.

### Verification

- Reconciled official React 19.2 version, `useSyncExternalStore`, Strict Mode
  and render-purity guidance with the current neutral runtime and package/
  reference boundaries.
- Prettier, `pnpm docs:check` and `git diff --check` pass. No code, dependency,
  manifest, lockfile, version, release, publication or external state changed.

### Current state

- ADR-038 revision 0 remains Proposed pending Ricard's acceptance. Acceptance
  would authorize only drafting and completely reviewing SPEC-021.

## 2026-08-04 — M35 React architecture question selected

### Completed

- Ricard accepted review 338 cycle 2 and promoted only its bounded D-026/D-044
  architecture question for the first client-rendered React adapter and
  admitted private reference shell.
- Reserved ADR-038 for a Public + Experimental React package, complete native
  projection of the neutral M1–M34 surface and independent shell boundaries.
- Kept SPEC-021, PLAN-037, dependencies, package implementation, versions,
  release, publication, commit, push and all external actions behind their
  later gates.

### In progress

- Draft and completely review ADR-038 revision 0, resolving the exact React
  compatibility line, lifecycle/subscription, Public adapter surface, renderer
  composition and shell admission before any contract or implementation.

## 2026-08-04 — First React adapter promotion readiness completed

### Completed

- Evaluated the first React adapter against the complete neutral M1–M34
  surface, D-026's second-adapter trigger, D-044's later-shell admission rules
  and the ADR-007/009/010 review conditions.
- Review 338 cycle 1 corrected six ambiguities: a seam-only delivery, partial
  parity, cross-target implementation reuse, an unspecified compatibility
  claim, package creation versus publication and an over-broad D-026 boundary.
- Cycle 2 repeated all sixteen areas with zero findings and recommends one
  staged, client-only M35 vertical slice: a Public Experimental React adapter,
  native projection of the complete neutral surface and an independent private
  React reference shell.
- SSR, hydration, Server Components, portals, lazy renderers, UI libraries,
  shared controllers/styles, Vue, broader theming, versions, publication and
  external actions remain outside the recommendation.

### Verification

- Review 338 reconciles Accepted SPEC-001–020, the applicable adapter/API/
  compatibility/reference ADRs, Deferred D-025/D-026 and the current package,
  catalog, shell and verification boundaries.
- Documentation links, Prettier, `pnpm docs:check` and `git diff --check` pass;
  no implementation, dependency, manifest, lockfile, version or external state
  changed.

### Current state

- No implementation task is active. Ricard must decide whether to select the
  exact review 338 recommendation and reserve ADR-038 for the bounded M35
  architecture question.

## 2026-08-04 — Reference application usability repair completed

### Completed

- Aligned Angular and Standard primitive presentation: the first label is
  visibly retained, boolean checkbox/label/clear actions share one row, visible
  invalid controls and messages share the danger color, and fixed values render
  as readable label/value rows.
- Added persistent `aria-expanded` plus visible `+`/`−` state to native
  accordions in both targets, including recursive presentation, and replaced
  the redundant Assigned roles tooltip with direct supporting text.
- Clarified the exact RFC 3339 date-time value, fake service-validation states,
  baseline-only scope acceptance, existing conditional sources/targets and
  intentionally dormant object-alternative data. Accepted scope evidence now
  retains the candidate after acceptance.
- Kept the proposed generic dependency-guidance/icon mode outside the repair:
  SPEC-018 excludes the required dependency graph, so it remains a possible
  future D-018 promotion rather than a silent contract expansion.
- Review 337 cycle 1 found and corrected two final presentation details; cycle
  2 repeated the complete review with zero findings.

### Verification

- Scenarios 78/78, Angular package 151/151, Angular app 34/34 and Standard app
  76/76 unit tests passed.
- Angular Chromium 20/20 and Standard Chromium 17/17 passed after successful
  production builds; Angular remains 1.24 MB with only the known Ajv CommonJS
  warning and Standard retains only the known Vite chunk advisory.
- Eight reference snippets, 745 reference boundaries, ESLint, Prettier,
  documentation checks and diff hygiene passed. Manual browser inspection
  confirmed the corrected visual and evidence behavior in both targets.

### Current state

- No implementation task is active. The exact next action returns to the first
  React-adapter readiness review; a generic D-018 dependency-guidance mode is an
  optional separately gated follow-up.

## 2026-08-04 — PLAN-036 and M34 completed

### Completed

- Repeated the complete 24-row M34 matrix across workspace, package roots,
  candidates, strict/built/frozen/source consumers, independent targets,
  sequential browser parity, tooling, policy, security, public tree/history,
  boundaries and documentation.
- Restored the workspace with the frozen lockfile after confirming the offline
  cache was incomplete; no manifest, dependency, export map, lockfile or
  version changed. Repeated one transient latest-pilot esbuild abort through a
  complete clean lane that passed.
- Review 336 cycle 2 passes all fifteen final areas and rows 1–24 with zero
  findings. PLAN-036 revision 0 and M34 are Completed; M1–M34 and G0 are
  implemented without release, commit, push or registry mutation.

### Current state

- No implementation task is active. The exact next action is a readiness review
  for the roadmap's first React adapter candidate before any promotion.

## 2026-08-04 — PLAN-036 checkpoint 5 completed; checkpoint 6 started

### Completed

- Froze all eighteen M34 exports and widened declarations across package smoke,
  built Angular, strict clean lower/latest Angular, frozen native/pilot and
  isolated source-reconstruction consumers.
- Added exhaustive/manual wizard declaration use, typed action/intention/
  snapshot/text consumers, deep-import rejection and concrete migration
  guidance without changing manifests, dependencies, lockfile or versions.
- Review 335 cycle 2 passes fourteen areas and SPEC-020 row 23 with zero
  findings after four package-inventory/documentation corrections. Workspace
  88/1,233, four frozen consumer Chromium lanes, 745 boundaries, lint,
  type/build, formatting, docs and diff hygiene pass; Angular remains 1.24 MB
  under the authorized 1.3/1.5 MB budgets.

### In progress

- Execute checkpoint 6 for SPEC-020 row 24: repeat the frozen complete matrix,
  reconcile persistent documentation and close PLAN-036/M34 without release or
  Git mutation.

## 2026-08-04 — PLAN-036 checkpoint 4 completed; checkpoint 5 started

### Completed

- Implemented exact wizard text identities/fallbacks, departing-step focus
  clearing, once-mounted retained step state and atomic Angular/Standard host
  failure cleanup without target-owned validation or progress policy.
- Added one deeply frozen shared three-step scenario with an initially invalid
  future field, rejected/later-confirmed navigation and deterministic
  provisional, pending, failed and settled async evidence.
- Review 334 cycle 3 passes fifteen areas and SPEC-020 rows 18–22 with zero
  findings. Workspace 88/1,232, sequential Chromium Angular 19/19 + Standard
  16/16, 745 boundaries, lint, formatting, type/build, docs and diff hygiene
  pass. Angular is 1.24 MB under the authorized 1.3/1.5 MB budgets.

### In progress

- Execute checkpoint 5 for SPEC-020 row 23: declarations, package smoke,
  built/clean/source consumers, exhaustive narrowing and deep-import rejection.

## 2026-08-04 — PLAN-036 checkpoint 3 completed; checkpoint 4 started

### Completed

- Added focused invariant evidence proving that every wizard action preserves
  exact value/baseline content and identity, dirty/touched state, conditional
  evaluation, collection/item identity and the operation channel/counter.
- Proved that valid, invalid and settled-async gates consume existing results
  without invoking or retrying synchronous/asynchronous validators.
- Review 333 cycle 1 passes ten areas and SPEC-020 row 17 with zero findings.
  Core 54/876, workspace 87/1,220, lint, formatting, docs and diff hygiene pass;
  production code is unchanged from checkpoint 2.

### In progress

- Execute checkpoint 4 for SPEC-020 rows 18–22: lifecycle/focus/sharing, text,
  independent Angular and Standard targets plus one shared three-step scenario
  and sequential Chromium parity.

## 2026-08-04 — PLAN-036 checkpoint 2 completed; checkpoint 3 started

### Completed

- Implemented exact first-step controlled state, frozen wizard intentions,
  previous/next/complete scheduling, confirmation/rejection, stale and
  exhaustion defense, sync/provisional/async gates and completion visibility.
- Added immutable structurally shared wizard snapshots plus complete marker and
  progress-transition evidence, including independent internal visibility and
  atomic confirmation/value behavior.
- Review 332 cycle 3 passes fourteen areas and SPEC-020 rows 6–16 with zero
  findings after eight corrections. Ricard explicitly authorized 1.3 MB warning
  and 1.5 MB hard error budgets; the 1.22 MB Angular build no longer emits a
  size warning. Core 53/873, workspace 86/1,217, builds, type checks, lint,
  formatting, docs and diff hygiene pass.

### In progress

- Execute checkpoint 3 for SPEC-020 row 17: prove wizard actions preserve
  value, baseline, dirty, touched, operations, validator calls, collection
  identity and conditions.

## 2026-08-04 — PLAN-036 checkpoint 1 completed; checkpoint 2 started

### Completed

- Added the exact eighteen M34 type exports, widened only the Accepted Public
  surfaces and preserved ordinary presentation assignability.
- Implemented sole-root wizard grammar, deterministic atomic fallback,
  identities, deep freezing, exact-once membership, derived scopes and manual
  scope recomputation before validator effects.
- Review 331 cycle 3 passes fourteen areas and SPEC-020 rows 1–5 with zero
  findings after four corrections. The proportional 85-file/1,197-test matrix,
  lint, type/build checks and diff hygiene pass; the known restricted Angular
  app build abort is unchanged.

### In progress

- Execute checkpoint 2 for SPEC-020 rows 6–16: controlled state, intentions,
  gates, immutable snapshots and neutral progress.

## 2026-08-04 — PLAN-036 approved; checkpoint 1 started

### Completed

- Ricard formally Approved PLAN-036 revision 0 after review 330 cycle 3 passed
  all twelve areas and exact 24-row ownership with zero findings.
- Approval authorizes checkpoints 1–6 in order. Dependency, version, release,
  publication, commit, push and external actions remain gated.

### In progress

- Execute checkpoint 1 for SPEC-020 rows 1–5: definitions, compiler, manual
  validation and exact derived scopes.

## 2026-08-04 — PLAN-036 public-onboarding correction converged

### Completed

- `docs:check` rejected the stale M33-only source-status summary in the public
  README after SPEC-020 acceptance and PLAN-036 proposal. The README now reports
  Accepted ADR-037/SPEC-020 and Proposed PLAN-036 without claiming implementation.
- Review 330 cycle 3 repeated all twelve areas, exact 24-row ownership and
  documentation verification with zero findings after three total corrections.
- Formatting, 456 Markdown files, 1,278 local links, stable guides, accepted
  versions and diff hygiene pass.

### Next

- Ricard must approve or reject PLAN-036 revision 0.

## 2026-08-04 — PLAN-036 Proposed review converged

### Completed

- Prepared PLAN-036 revision 0 with six buildable checkpoints and exact
  one-time ownership of all 24 SPEC-020 rows.
- Review 330 cycle 1 corrected row-18 target-integration ownership and migration
  guidance. Cycle 2 passed all twelve plan areas and the row audit with zero
  findings.
- PLAN-036 remains Proposed. No implementation, dependency, version, release,
  publication, commit, push or external state changed.

### Next

- Ricard must approve or reject PLAN-036 revision 0. Approval would authorize
  checkpoints 1–6 in order under the autonomous execution agreement.

## 2026-08-04 — SPEC-020 accepted; PLAN-036 authorized

### Completed

- Ricard formally accepted SPEC-020 v0.1.0 after review 329 cycle 2 passed all
  fifteen areas and 24 rows with zero findings.
- Acceptance authorizes only PLAN-036 preparation/review. Implementation,
  dependencies, versions, releases, publication and Git remain inactive.

### Next

- Prepare and completely review PLAN-036 with exact one-time ownership of all
  24 SPEC rows.

## 2026-08-04 — SPEC-020 Draft review converged

### Completed

- Drafted SPEC-020 v0.1.0 with the exact M34 presentation, scope, controlled
  intention, validation/progress, lifecycle, target and migration contracts plus
  24 conformance rows.
- Review 329 cycle 1 corrected the export count, self-contained snapshot/text
  contracts and diagnostic closure. Cycle 2 repeated all fifteen areas and all
  rows with zero findings.
- SPEC-020 remains Draft. No plan, implementation, dependency, version,
  release, publication, commit, push or external state changed.

### Next

- Ricard must accept or reject SPEC-020 v0.1.0. Acceptance would authorize only
  PLAN-036 preparation and complete review.

## 2026-08-04 — ADR-037 accepted; SPEC-020 authorized

### Completed

- Ricard formally accepted ADR-037 revision 0 after review 328 cycle 5 passed
  all fifteen architecture areas with zero findings.
- Acceptance authorizes only SPEC-020 preparation and complete review. No plan,
  implementation, dependency, version, release, publication, commit, push or
  external state is authorized.

### Next

- Draft and completely review SPEC-020 for the bounded M34 contract.

## 2026-08-04 — ADR-037 review converged after async-gate selection

### Completed

- Ricard selected review 328 R328-F09 option 1. A synchronously valid current
  step may pass `next` provisionally while future invalid data keeps whole-form
  async blocked; pending/failed still block and complete requires full validity.
- Cycle 3 separated technical async failure from data-error progress and kept
  exhausted complete requests atomic. Cycle 4 added mandatory conformance
  ownership and accessible provisional/pending/failed validation text.
- Cycle 5 repeated all fifteen ADR areas with zero findings after thirteen
  total corrections. ADR-037 remains Proposed and no Public contract, SPEC,
  plan, implementation, dependency, version, release, publication, commit,
  push or external state changed.

### Next

- Ricard must accept or reject ADR-037 revision 0. Acceptance would authorize
  only preparation and complete review of an M34 extension SPEC.

## 2026-08-04 — M34 promoted to architecture; async gate decision required

### Completed

- Ricard accepted review 327 cycle 8. Only the bounded root-only linear M34
  architecture question is promoted and ADR-037 is reserved; no architecture,
  SPEC, plan or implementation is accepted.
- Drafted ADR-037 revision 0 with exact grammar, normalized scopes, controlled
  selection/intentions, visited/attempted/passed progress, retained lifecycle,
  targets, accessibility, diagnostics and Public migration boundaries.
- Review 328 cycle 1 corrected eight issues covering completion-scope reveal,
  text contexts, control semantics, stale next intentions, atomic host creation,
  request-ID exhaustion, action results and collision-free target identity.
- Cycle 2 found R328-F09: strict SPEC-012 scoped async validity can prevent
  leaving a valid current step while required future data keeps whole-form
  async blocked. The review remains incomplete pending a material owner choice.

### Next

- Ricard must choose the async `next` gate. The recommended option permits a
  synchronously valid current step to advance while async is globally blocked
  by future sync errors; async pending/failed still block and complete still
  requires full sync+async validity.

## 2026-08-04 — M34 interaction-progress refinement converged

### Completed

- Refined review 327 at Ricard's request so wizard snapshots keep factual
  validation separate from core-owned ephemeral visited, attempted and passed
  interaction history. Current selection is orthogonal to the neutral progress
  projection.
- Cycle 7 corrected three ambiguities: only unvisited and unattempted steps
  must mask factual invalidity; a whole-wizard attempt may expose an invalid
  untouched step without claiming it was visited; and only an enabled,
  well-formed request reaching the active validation gate records progress.
- Cycle 8 repeated all sixteen promotion-readiness areas with zero findings.
  M34 remains unpromoted and ADR-037 remains unreserved; no Public contract,
  code, dependency, version, release, publication, commit, push or external
  state changed.

### Next

- Ricard must accept or reject the refined review 327 recommendation.
  Acceptance would promote only its bounded architecture question and
  authorize drafting/reviewing ADR-037.

## 2026-08-04 — Bounded M34 recommendation ready for selection

### Completed

- Review 327 evaluated the next D-011/D-012 slice after completed M33 and
  recommends one root-only, linear, application-controlled declarative wizard
  with retained step subtrees, existing step scopes, one all-target/global
  completion scope and neutral previous/next/complete intentions.
- Cycles 1–5 corrected eight navigation, lifecycle, controlled-confirmation,
  whole-form completion and scope-projection findings. Cycle 6 repeated all
  sixteen areas with zero findings.
- M34 remains unpromoted and ADR-037 remains unreserved. No Public contract,
  code, dependency, version, release, publication, commit, push or external
  state changed.

### Next

- Ricard must accept or reject review 327. Acceptance would promote only the
  bounded architecture question and authorize drafting/reviewing ADR-037.

## 2026-08-04 — PLAN-035 final closure review converged

### Completed

- Review 326 cycle 2 found stale Approved/preparation-only/active wording and
  a public-tree count that changed when the final review entered the tree.
  Those documentation-only findings were corrected without changing contract
  or implementation.
- Cycle 3 repeated all fifteen final-matrix areas and all 17 SPEC-019 rows with
  zero findings: frozen install/graph, 84 files/1,188 tests, package/built/
  clean/source consumers, M23 lower/latest matrices, Chromium 15+18, tooling,
  policy, security, 995 public files, 126 commits/2,384 history pairs, eight
  snippets and 721 boundaries pass.
- PLAN-035 revision 2 and M33 remain complete with no dependency, version,
  release, publication, commit, push or external-state mutation.

### Next

- Prepare and review a post-M33 functional-capability recommendation focused
  on a bounded M34 declarative-wizard slice before reserving an ADR or changing
  Public contracts.

## 2026-08-04 — PLAN-035 and M33 completed

### Completed

- Completed PLAN-035 revision 2 checkpoints 1–6 and all 17 SPEC-019 rows;
  review 326 cycle 2 repeated fifteen final-matrix areas with zero findings
  after aligning the Standard/Angular numeric-control browser locators with the
  actual labelled textbox contract.
- The frozen matrix passes 84 files/1,188 tests, package/built/clean/source
  consumers, lower/latest Angular candidates, tooling 41, policy 24, public
  tree/history/security, eight snippets, 721 boundaries and sequential
  Chromium 15+18.
- M1–M33 and G0 are implemented. Package versions and published M23 artifacts
  remain unchanged; no commit, push, release, publication or registry mutation
  occurred.

### Next

- Prepare and review a post-M33 functional-capability recommendation focused
  on a bounded M34 declarative-wizard slice before reserving an ADR or changing
  Public contracts.

## 2026-08-04 — PLAN-035 checkpoint 5 completed

### Completed

- Froze the five exact M33 declarations and unchanged six-function runtime
  entry point across package smoke, M23 candidates and isolated source rebuilds.
- Added authored/manual definition, exhaustive narrowing, selection and exact
  inactive-target evidence to built Angular and strict clean core/Angular
  consumers. Frozen native/pilot lower 22.0.6 and latest 22.0.7 matrices plus
  resolved stable Angular 22.1.0 pass.
- Corrected two pre-existing M32 clean-consumer narrowings and reconciled the
  package verifier's post-M23 module/provenance inventory. Review 325 cycle 2
  passes fourteen areas and row 16 with zero findings: 84 files/1,188 tests,
  package/source evidence and 721 boundaries pass without graph/version drift.

### Next

- Execute PLAN-035 checkpoint 6's frozen complete matrix, audit all 17 rows and
  close M33 documentation only after a complete zero-finding final review.

## 2026-08-04 — PLAN-035 checkpoint 4 completed

### Completed

- Added one deeply frozen neutral M33 scenario with controlled selection,
  common/nested alternatives, dormant data and inactive validation evidence.
- Angular now resolves normalized active children by canonical key with tracked
  common-host identity; Standard independently mounts/unmounts branch bindings
  with local cleanup and stale-event isolation. Neither target reads raw schema
  or value for selection.
- Review 324 cycle 2 passed fourteen areas and row 15 with zero findings:
  scenario 75, Angular 148+32, Standard 72, sequential Chromium 15+18,
  Standard/Angular builds, snippets and 721 boundaries pass. Existing build
  advisories remain non-blocking.

### Next

- Execute PLAN-035 checkpoint 5 for declarations, packages, built/clean/source
  consumers and migration evidence without graph or version drift.

## 2026-08-04 — PLAN-035 checkpoint 3 completed

### Completed

- Made every static union path scope-known while owner scopes use only common
  plus active runtime descendants; dormant touched paths remain directly
  resettable without unknown warnings.
- Assigned inactive and owner/`oneOf` validator issues to the discriminated
  owner while retaining each normalized issue's original frozen path/content,
  and preserved normal active/common/discriminator ownership.
- Proved exact original sync/async validator inputs and the descriptor-safe M29
  contextual `oneOf` stop. Review 323 cycle 2 passed fourteen areas and rows
  13–14 with zero findings; focused M33 41/41 and core 51/844 pass without
  graph/version drift.

### Next

- Execute PLAN-035 checkpoint 4 for the shared M33 scenario and independent
  Angular/Standard accessibility, lifecycle and Chromium parity.

## 2026-08-04 — PLAN-035 checkpoint 2 completed

### Completed

- Added descriptor-safe manual validation for the three M33 reason families,
  exact ordered inspection/locators and first-defect suppression in runtime
  creation and `applyFormOperation()`.
- Implemented current-value selection, static ownership, active immutable
  snapshot/field projections, dormant value/baseline/touched restoration,
  focus clearing, structural sharing and exact inactive/stale action
  diagnostics without changing `applyOperation()`.
- Review 322 cycle 2 passed all fourteen areas and SPEC-019 rows 8–12 with zero
  findings after five corrections. Focused M33 36/36, complete core 51/839,
  format/docs/lint/typecheck/build/package smoke, six runtime exports, frozen
  diagnostic paths and diff hygiene pass without graph/version drift.

### Next

- Execute PLAN-035 checkpoint 3 for scopes, validation issue ownership and the
  M29 default-helper boundary in rows 13–14, then repeat its complete review
  until zero findings.

## 2026-08-04 — PLAN-035 checkpoint 1 completed

### Completed

- Added the five exact M33 Public type exports and the complete descriptor-safe
  compiler contract for eligible/excluded locations, wrapper/branch catalogs,
  discriminator bijection, properties/required, references/cycles, union order,
  presentation/conditions and owner-relative diagnostics.
- Preserved ordinary object assignability, detached/frozen static projections,
  no partial definitions and deliberate runtime rejection pending checkpoint 2.
- Review 321 cycle 2 passed all fourteen areas and SPEC-019 rows 1–7 with zero
  findings after five corrections. Focused M33 20/20, complete core 50/823,
  format/docs/lint/typecheck/build/package smoke, six runtime exports, frozen
  graph and diff hygiene pass.

### Next

- Execute PLAN-035 checkpoint 2 for manual definitions and controlled runtime
  rows 8–12, then repeat its complete review until zero findings.

## 2026-08-04 — M33 presentation diagnostic conflict resolved

### Completed

- Ricard accepted preserving the exact SPEC-005/SPEC-009
  `INVALID_UI_PRESENTATION` warning family and atomic fallback for every
  malformed/accessor M33 owner forest.
- Limited the M33 `INCOMPATIBLE_UI_OPTION` dynamic-children warning to a
  structurally valid owner forest. No diagnostic family, runtime behavior or
  UI capability was added.
- Accepted ADR-005 revision 11 and SPEC-019 v0.1.2, and Approved PLAN-035
  revision 2 after review 320 cycle 2 repeated fourteen areas and the complete
  17-row mapping with zero findings.

### Next

- Resume PLAN-035 checkpoint 1 and repeat its complete implementation review
  until zero findings.

## 2026-08-03 — PLAN-035 checkpoint 1 paused at presentation-family conflict

### Completed

- Implemented and verified the accepted owner-relative descendant distinction,
  including nested local-reference provenance: outer/common diagnostics omit
  `branchIndex`, while branch diagnostics retain the authored index.
- Expanded checkpoint-1 evidence for runtime guarding, hostile `oneOf`
  descriptors, enum-versus-UI ordering, frozen catalogs and raw/reference
  cycles. Core typecheck passes.
- The complete 50-file core run passes 821 tests and intentionally fails one
  new conformance assertion that exposes an Accepted-document conflict:
  SPEC-019/ADR-005 require `INVALID_UI_SCHEMA_VALUE` for malformed M33 owner
  presentation, while SPEC-005/SPEC-009 require the exact
  `INVALID_UI_PRESENTATION` warning family and M33 defines no replacement-error
  parameters. No behavior was selected silently and checkpoint 1 is incomplete.

### Next

- Select and document one presentation diagnostic family, repeat the complete
  coordinated review to zero findings, then resume PLAN-035 checkpoint 1.

## 2026-08-03 — M33 owner-relative diagnostic conflict resolved

### Completed

- Ricard accepted that an incompatible outer/common descendant omits
  `branchIndex`, while a branch descendant retains its mandatory authored
  index. No sentinel, inferred branch or business value is introduced.
- Accepted ADR-005 revision 10 and SPEC-019 v0.1.1, and Approved PLAN-035
  revision 1 after review 319 cycle 1 repeated fourteen areas and the unchanged
  17-row mapping with zero findings.
- Resolved the checkpoint-1 normative blocker without changing dependencies,
  versions, release, publication or Git state.

### Next

- Resume PLAN-035 checkpoint 1, complete rows 1–7 and repeat its full review to
  zero findings.

## 2026-08-03 — PLAN-035 checkpoint 1 paused at normative conflict

### Completed

- Added the five M33 Public type exports, guarded runtime narrowing and the
  first descriptor-safe compiler/normalization slice without activating M33
  runtime behavior.
- Added focused evidence for locations, hostile `oneOf` exteriors,
  discriminator conflicts, unmanaged-required compatibility, overlap,
  references, UI presentation and conditions. Core typecheck, focused 13/13,
  full core 50 files/816 tests and diff hygiene pass at the pause point.
- Detected that ADR-005 revision 9 section 18.2 routes an incompatible outer
  common descendant to a diagnostic whose exact section-18.6 form requires a
  branch index, although no branch owns that property. No contract was
  invented and checkpoint 1 is not complete.

### Next

- Decide the owner-relative outer-common diagnostic shape, reconcile the
  Accepted contract through a reviewed correction and then resume checkpoint 1.

## 2026-08-03 — PLAN-035 M33 delivery approved

### Completed

- Mapped all 17 SPEC-019 rows exactly once across six ordered buildable
  checkpoints: compiler/Public contract, controlled runtime, validation/scopes,
  Angular/Standard parity, consumers/declarations and frozen closure.
- Corrected stale M33 onboarding in both README files. Review 318 cycle 2
  repeated twelve areas and exact row ownership with zero findings; PLAN-035
  revision 0 is Approved.
- Kept dependencies, versions, release, publication and Git separately gated.

### Next

- Execute PLAN-035 checkpoint 1 for SPEC-019 rows 1–7 and repeat its complete
  review until zero findings.

## 2026-08-03 — SPEC-019 M33 contract accepted

### Completed

- Closed five Public exports, static/active projections, manual definitions,
  controlled selection/state, inactive operations, issues/scopes, neutral
  targets, migration and 17 conformance rows.
- Corrected active leaf identity, inactive diagnostic index presence and issue
  path retention. Review 317 cycle 2 repeated fifteen areas and all rows with
  zero findings; SPEC-019 v0.1.0 is Accepted.
- Kept plan approval, implementation, dependency, release and Git inactive.

### Next

- Prepare and completely review PLAN-035 with exact ownership of all 17 rows.

## 2026-08-03 — M33 dialect policy accepted

### Completed

- Corrected ADR-036 revision 1 to preserve non-blocking outer unmanaged
  required names and accepted it without expanding M33.
- Closed ADR-005 revision 9 locations, catalogs, descriptor-safe `oneOf`,
  seeded discriminator inference, enum/const bijection, conflicts, UI,
  references, ordering, validator and M29 helper boundaries.
- Review 316 cycle 2 repeated sixteen areas with zero findings after five
  corrections; both revisions are Accepted and no plan/code/release is active.

### Next

- Draft and completely review SPEC-019; do not prepare an implementation plan
  before the contract is Accepted.

## 2026-08-03 — ADR-036 discriminated-object architecture accepted

### Completed

- Closed nested-only schema grammar, enum/const bijection, static union and
  active snapshot contracts, controlled selection, state, operations, issue
  mapping, UI, defaults/conditions and neutral target projection.
- Corrected two M29 default-helper and presentation/condition ambiguities.
  Review 315 cycle 2 repeated fifteen areas with zero findings; ADR-036
  revision 0 is Accepted under the authorized rule.
- Preserved every root/collection/array/general-alternative boundary and kept
  SPEC, plan, implementation, dependency, release and Git inactive.

### Next

- Prepare and completely review ADR-005 revision 9 for the exact M33 dialect
  policy; do not draft SPEC-019 yet.

## 2026-08-03 — Bounded D-007/M33 architecture selected

### Completed

- Ricard accepted review 314's nested-object-only recommendation and promoted
  only that M33 architecture question.
- Reserved ADR-036 for a required controlled string-enum discriminator and at
  least two bijective `oneOf` alternatives while retaining root, collections,
  arrays, recursion and general evaluation as Deferred.
- Kept ADR-005 revision, SPEC, plan, code, dependency, version, release,
  publication and Git outside the selection.

### Next

- Draft and completely review ADR-036 revision 0 to zero findings.

## 2026-08-03 — D-007/M33 promotion recommendation reviewed

### Completed

- Review 314 cycle 2 passes fifteen areas with zero findings after correcting
  the minimum branch count and accessor-state semantics. It recommends only
  one nested ordinary object property with a required controlled string-enum
  discriminator and at least two bijective finite `oneOf` branches.
- Preserved original-schema validator ownership, application-controlled value,
  no-match behavior and neutral Angular/Standard projection while excluding
  root, collection/item, array, recursive-alternative and general-evaluator
  scope.
- Kept M33 unpromoted and ADR-036 unreserved pending Ricard's selection; no
  ADR, SPEC, plan, code, dependency, version, release or Git action was started.

### Next

- Ricard accepts, rejects or requests changes to review 314. Acceptance would
  reserve ADR-036 only for the bounded architecture question.

## 2026-08-03 — PLAN-034 and M32 completed

### Completed

- Repeated the frozen graph and complete format/docs/lint/type/build/unit,
  package, built/clean/source consumer, policy/security/history/boundary and
  sequential Chromium matrix from the dirty source checkout.
- Installed gitleaks 8.30.1 and git-filter-repo 2.47.0 through the explicitly
  authorized Homebrew action after their fixture failed closed, then restarted
  the complete review and verified their isolated fixtures.
- Review 313 cycle 2 passes all fifteen areas, all 22 SPEC-018 rows, workspace
  82/1,141, release tooling 41, policy 24, 714 boundaries, clean lower/latest
  native/pilot and Standard 14 + Angular 17 Chromium with zero findings.
- Completed PLAN-034 revision 0 and M32 without manifest, dependency, lockfile,
  package/version, release, publication, commit or push drift.

### Next

- Prepare and review the bounded D-007/M33 discriminated-object-alternatives
  promotion readiness before any ADR, SPEC, plan or implementation.

## 2026-08-03 — PLAN-034 checkpoint 5 completed

### Completed

- Froze the exact four new core declarations, two widened properties and
  unchanged six-function runtime inventory without entry-point or graph drift.
- Extended core/Angular package smoke, the built Angular consumer, isolated
  source reconstruction and clean lower/latest native/pilot consumers with
  exhaustive predicate/group narrowing, compilation and runtime truth.
- Updated current-source migration guidance while keeping the coordinated
  future MINOR and published `0.4.1`/`0.2.1` artifacts separate.
- Review 312 cycle 3 passes all twelve areas and SPEC-018 row 21 with zero
  findings after three corrections; workspace 82/1,141, packages, source,
  lower/latest Chromium, 714 boundaries and public policy pass.

### Next

- Execute PLAN-034 checkpoint 6: repeat the frozen final matrix, audit all 22
  rows and close PLAN-034/M32 without release or Git action.

## 2026-08-03 — PLAN-034 checkpoint 4 completed

### Completed

- Evolved the shared conditional scenario to deeply frozen flat all/any groups
  with direct/nested targets, strict primitive/null and hidden sources while
  preserving confirmed transitions, focus/actions and domain evidence.
- Proved independent Standard and Angular projection without shared renderer
  logic. Scenario 2/72, Standard 7/70, Angular 4/31, Chromium Standard 14 and
  Angular 17, snippets and 714 boundaries pass.
- Review 311 cycle 2 passes all twelve areas and rows 19–20 with zero findings
  after correcting strict deep-freeze evidence typing.

### Next

- Execute PLAN-034 checkpoint 5 for declarations, packages and clean/source
  consumers without dependency, manifest, lockfile or version drift.

## 2026-08-03 — PLAN-034 checkpoint 3 completed

### Completed

- Added independent Angular custom/native evidence for direct all visibility
  and nested any enabled transitions using false, zero, empty, null and a
  hidden controlled source.
- Proved mounted/no-reselection behavior, focus reconciliation, hidden and
  disabled stale-output rejection, native accessibility, locale, replacement
  and lifecycle while Angular consumes snapshot booleans only.
- Review 310 cycle 1 passes all ten areas and SPEC-018 row 18 with zero
  findings; Angular 18/148, workspace ESLint and 714 import boundaries pass.
- Preserved Standard/shared scenario, target logic, dependencies, manifests,
  lockfile, versions, release and Git state outside this checkpoint.

### Next

- Execute PLAN-034 checkpoint 4 for the shared authored scenario, independent
  Standard projection and sequential Chromium parity.

## 2026-08-03 — PLAN-034 checkpoint 2 completed

### Completed

- Implemented exact manual predicate/group classification, two-phase shape and
  semantic validation, direct/wrapper diagnostics and complete downstream
  non-invocation for malformed definitions.
- Implemented detached complete ordered all/any runtime evaluation with M30
  presence/Object.is truth, current-reference scheduling, sharing, focus,
  stale-action and domain invariants; collection/template/M31 exclusions stay
  unchanged.
- Corrected runtime retention of non-enumerable descriptors. Review 309 cycle 2
  passes all twelve areas and SPEC-018 rows 10–17 with zero findings; workspace
  ESLint, core 49/803, runtime fixture equality and complete workspace
  build/typecheck pass.
- Preserved targets, dependencies, manifests, lockfile, package versions,
  published artifacts, release and Git state outside this checkpoint.

### Next

- Execute PLAN-034 checkpoint 3 for independent Angular projection evidence
  that consumes only existing snapshot booleans.

## 2026-08-03 — PLAN-034 checkpoint 1 completed

### Completed

- Added the exact four Public predicate/group union types and widened only the
  two existing raw/normalized condition properties while retaining template
  omission and the six-function runtime export inventory.
- Implemented descriptor-safe flat non-empty all/any raw grammar, exact
  diagnostics/order/semantic linking and detached deeply frozen normalization,
  including legal duplicate preservation and M31/collection/template
  exclusions.
- Corrected one independent empty/extra-key diagnostic defect and three test/
  lint evidence defects. Review 308 cycle 2 passes all twelve areas and
  SPEC-018 rows 1–9 with zero findings; core 47/784 and the full workspace
  build/typecheck pass.
- Preserved single-predicate M30 behavior and left manual compound definitions,
  compound runtime evaluation, targets, packages, dependency/version/release
  and Git work outside this checkpoint.

### Next

- Execute PLAN-034 checkpoint 2 for SPEC-018 rows 10–17: manual definitions,
  complete ordered all/any runtime evaluation and unchanged controlled-state
  invariants.

## 2026-08-03 — PLAN-034 compound-condition delivery approved

### Completed

- Mapped all 22 SPEC-018 rows exactly once to six ordered buildable
  checkpoints covering core compiler/runtime, independent Angular/Standard
  evidence, packages/consumers and frozen closure.
- Corrected incomplete first-owning evidence for M30 predicate compatibility
  and repository formatting. Review 307 cycle 3 repeated all twelve plan areas
  and the exact ownership audit with zero findings; PLAN-034 revision 0 is
  Approved.
- Preserved the dependency/version/release/Git gates and left M33, M34, React
  and every wider D-018 capability inactive.

### Next

- Execute PLAN-034 checkpoint 1 for SPEC-018 rows 1–9, then complete its review
  and verification to zero findings before advancing autonomously.

## 2026-08-03 — SPEC-018 compound-condition contract accepted

### Completed

- Closed four exact Public types, predicate/group grammar, compiler/manual
  diagnostics, immutable normalization, complete ordered runtime evaluation,
  M30 invariants, independent target evidence and package migration for M32.
- Corrected seven authority, reason-mapping, accessor, narrowing and manual-
  diagnostic defects. Review 306 cycle 2 repeated fifteen areas and all 22
  conformance rows with zero findings; SPEC-018 v0.1.0 is Accepted.
- Preserved M31 and every future M33/M34/React boundary without starting code,
  dependency, version or release work.

### Next

- Draft and completely review PLAN-034 with exact ownership of all 22 rows.

## 2026-08-03 — ADR-035 compound-condition architecture accepted

### Completed

- Closed the exact predicate-or-flat-group raw/normalized unions, enumerable
  descriptor grammar, diagnostics, manual validation, complete ordered runtime
  evaluation, target neutrality and Public Experimental migration for M32.
- Corrected six promotion-migration, descriptor, conditions-array and runtime
  presence ambiguities. Review 305 cycle 2 repeated all twelve areas with zero
  findings; ADR-035 revision 0 is Accepted under the approved rule.
- Preserved M30 single-predicate object assignability/behavior and left M33,
  M34, React, implementation, dependencies, versions and releases inactive.

### Next

- Draft and completely review SPEC-018 for the bounded observable M32 contract.

## 2026-08-03 — D-018/M32 compound conditions selected

### Completed

- Ricard selects continued neutral functionality before React in the order M32
  compound conditions, M33 discriminated object alternatives, M34 declarative
  wizard and then the first React adapter.
- Review 304 cycle 2 passes fourteen areas with zero findings and promotes only
  flat non-empty `all`/`any` composition of existing M30 equality predicates
  for ordinary primitive `visible`/`enabled` state.
- Reserved ADR-035 for the exact M32 architecture. M33, M34, React, every wider
  D-018 capability, implementation, dependencies, versioning and release remain
  inactive.

### Next

- Draft and completely review ADR-035 to zero findings without starting a
  SPEC, plan or implementation.

## 2026-08-03 — PLAN-033 and M31 completed

### Completed

- Repeated the complete frozen checkpoint-7 matrix and mapped every SPEC-017
  row 1–26 to its first complete evidence and final regression coverage.
- Corrected one verification-execution defect by serializing the independent
  Standard and Angular Chromium suites; review 303 cycle 2 then passed all
  fifteen areas with zero findings.
- Completed PLAN-033 revision 0 and M31 with workspace 78/1,103, package,
  built/clean/source consumer, release-tooling, policy, security, 701-boundary
  and Chromium 17+14 evidence. Dependencies, manifests, lockfile, versions and
  published M23 artifacts remain unchanged; no Git or external action occurred.

### Next

- Evaluate the deferred-capability register and select the next bounded
  post-M31 functional capability for promotion review.

## 2026-08-03 — PLAN-033 checkpoint 6 package evidence completed

### Completed

- Froze exact core/Angular M31 root declarations, runtime export inventories,
  package smoke and native-provider resolution without a new entry point.
- Extended the built consumer, clean core consumer, clean Angular 22.0.6 and
  22.1.0 consumers, and isolated source reconstruction with M31 type, text,
  compile, operation and renderer evidence.
- Corrected two union-narrowing and exact-export evidence findings. Review 302
  cycle 2 repeated all ten areas with zero findings; workspace 78/1,103,
  package/built/clean/source consumers, 701 boundaries and docs pass with an
  empty manifest/package/lockfile diff.

### Next

- Execute PLAN-033 checkpoint 7: repeat the frozen complete matrix, audit all
  26 SPEC-017 rows and close M31 only after a zero-finding final review.

## 2026-08-03 — PLAN-033 checkpoint 5 reference evidence completed

### Completed

- Added one deeply frozen shared M31 scenario with direct optional and nested
  required fields, ordered transitions, hostile controlled states and ordinary
  conditional compatibility.
- Added independent Standard multiselection behavior and equivalent Angular /
  Standard unit, Chromium, operation, baseline, locale and accessibility
  evidence without sharing renderer logic.
- Corrected four selector, status, fixture-ownership and formatting findings.
  Review 301 cycle 4 repeated all twelve areas with zero findings; Angular
  17/146, scenarios 2/72, Angular reference 4/31, Standard 7/70 and Chromium
  17+14 pass.

### Next

- Execute PLAN-033 checkpoint 6 for exact declarations, package smoke, built
  and clean consumers, isolated source reconstruction and migration evidence.

## 2026-08-03 — PLAN-033 checkpoint 4 Angular projection completed

### Completed

- Added exact missing/empty text members and total Angular projection with
  isolated fallback diagnostics.
- Added the exported native rank-30 M31 multiselection renderer with private
  Signal Form token buffering, lossless representability, deterministic
  ordering, immediate controlled reconciliation and accessible status/clear.
- Corrected four Signal Forms, DOM reconciliation, outlet-evidence and
  conditional-regression findings. Review 300 cycle 2 repeated all twelve
  areas with zero findings; Angular 17 files/146 tests, scenarios 2/68 and
  Angular reference 4/30 pass.

### Next

- Execute PLAN-033 checkpoint 5 for the shared authored scenario and
  independent Standard/Angular reference evidence.

## 2026-08-03 — PLAN-033 checkpoint 3 controlled runtime completed

### Completed

- Closed M31 missing/empty/remove behavior, ordered dense-string dirty with
  safe identity fallback and immutable current/baseline reconciliation.
- Routed sync/async array/index/deep/out-of-range issues to one field and
  preserved ordinary field focus, touched, runtime scopes, baseline scopes and
  unconditional visible/enabled state.
- Corrected one numeric issue-routing finding. Review 299 cycle 2 repeated all
  twelve areas with zero findings; core 46 files/767 tests, workspace
  typechecks, lint, docs, format and diff hygiene pass.

### Next

- Execute PLAN-033 checkpoint 4 for exact texts and Angular native projection.

## 2026-08-03 — PLAN-033 checkpoint 2 runtime operations completed

### Completed

- Added exact descriptor-safe M31 manual-definition validation, managed
  current/baseline array-index safety and controlled presence for safely
  inspectable incompatible data.
- Added dense-string form-aware compatibility, detached frozen runtime
  intentions, direct helper ownership, exact first-index diagnostics, ordered
  runtime/form-aware no-op and reference-exact stale expectations.
- Corrected two descriptor-safety findings. Review 298 cycle 2 repeated all
  twelve areas with zero findings; core 45 files/749 tests, workspace
  typechecks, lint, docs, format and diff hygiene pass.

### Next

- Execute PLAN-033 checkpoint 3 for controlled state, ordered dirty,
  validation/issues, interaction/scopes and unchanged condition behavior.

## 2026-08-03 — PLAN-033 checkpoint 1 compiler contract completed

### Completed

- Added the exact Public M31 leaf definition/root export and complete detached
  object-collection/string-enum compiler family without changing templates or
  M10 identity/operations.
- Closed direct/nested/reference/composition locations, root/template/type
  exclusions, required `uniqueItems: true`, item enum, outer/item catalogs,
  labels, conditions, hostile descriptors, cycles/sharing and immutable
  normalization for SPEC-017 rows 1–9.
- Corrected four union, branch-stopping and evidence findings. Review 297 cycle
  2 repeated all twelve areas with zero findings; core 44 files/731 tests and
  all workspace typechecks pass.

### Next

- Execute PLAN-033 checkpoint 2 for manual definitions, managed array-index
  safety and atomic operations under SPEC-017 rows 10–15.

## 2026-08-03 — PLAN-033 revision 0 approved

### Completed

- Distributed all 26 SPEC-017 rows exactly once across seven ordered
  checkpoints covering compiler, manual/runtime, controlled state, Angular,
  Standard/reference, packages and final closure.
- Corrected one intermediate-buildability finding by authorizing only
  mechanical exhaustive-union adaptations in checkpoint 1.
- Review 296 cycle 2 repeated all seven areas and exact row ownership with zero
  findings. PLAN-033 is Approved for autonomous checkpoints 1–7 in order.

### Next

- Implement checkpoint 1 rows 1–9 and repeat its complete review to zero
  findings.

## 2026-08-03 — SPEC-017 v0.1.0 accepted for M31

### Completed

- Closed the exact Public definition/text/Angular contracts, compiler/runtime
  diagnostics, controlled presence/operations/order/dirty, validation/issues,
  target behavior, package migration and 26-row conformance matrix.
- Corrected six findings covering declaration-ready text types, schema-neutral
  no-op, resolver behavior, operation detail, Angular symbol wording and the
  specification index.
- Review 295 cycle 2 repeated all nine areas and 26 rows with zero findings.
  SPEC-017 v0.1.0 is Accepted and authorizes only PLAN-033
  preparation/review.

### Next

- Draft and completely review PLAN-033 before implementation.

## 2026-08-03 — ADR-005 revision 8 accepted for M31

### Completed

- Added the exact M10/M31 family classifier, closed outer/item catalogs,
  required `uniqueItems: true`, required string enum, UI Schema separation,
  traversal order and branch stopping.
- Corrected five policy findings covering the M10 diagnostic envelope,
  `format`, required enum, `const` classification and ADR-033 condition
  diagnostics.
- Review 294 cycle 2 repeated all ten areas with zero findings. ADR-005
  revision 8 is Accepted and authorizes only SPEC-017 preparation/review.

### Next

- Draft and completely review SPEC-017 before a plan, contracts or
  implementation.

## 2026-08-03 — ADR-034 accepted for bounded D-006/M31

### Completed

- Drafted the atomic ordered string-enum array architecture, reusing choices
  and existing set/remove operations without M10 item identity.
- Corrected five findings covering managed accessors, operation ownership,
  manual choices, unrepresentable focus and inherited field capabilities.
- Review 293 cycle 3 repeated all twelve areas with zero findings. ADR-034
  revision 0 is Accepted under the approved no-scope-expansion rule and
  authorizes only ADR-005 revision 8.

### Next

- Draft and completely review ADR-005 revision 8 before SPEC-017, contracts or
  implementation.

## 2026-08-03 — D-006/M31 atomic string-enum array selected

### Completed

- Selected one bounded D-006 slice: an ordered homogeneous array of unique
  closed-enum strings controlled atomically as a field, not as an M10 stable
  collection.
- Corrected ordering, empty-versus-missing and the omitted ADR-005 revision 8
  policy gate, then repeated all fourteen promotion areas. Review 292 cycle 3
  passes with zero findings.
- Reserved ADR-034 for the architecture question. No SPEC, plan, Public
  contract, code, dependency, version, release, publication or Git action was
  activated.

### Next

- Draft and completely review ADR-034, then ADR-005 revision 8 if the
  architecture is accepted, before preparing SPEC-017 or changing contracts or
  implementation.

## 2026-08-03 — PLAN-032 and M30 completed

### Completed

- Repeated the frozen graph, format/docs/lint/types/build, 74 files/1,035 unit
  tests, package/clean/source consumers, release and repository policies,
  security, eight snippets, 671 boundaries and Chromium 16+13.
- Reviewed all 24 SPEC-016 rows against checkpoint reviews 285–290; final
  review 291 cycle 1 passes the complete matrix with zero findings.
- Reconciled PLAN-032, STATUS, ROADMAP, ADR/SPEC indexes, onboarding, D-018 and
  the append-only log. M1–M30/G0 are implemented; published M23 versions remain
  unchanged.

### Next

- Evaluate and select the next functional capability, then complete its
  promotion/ADR/SPEC gates before another implementation plan.

## 2026-08-03 — PLAN-032 checkpoint 6 package boundary completed

### Completed

- Froze the two new condition types, widened definition/snapshot declarations,
  exact core root values and transitive Angular renderer snapshot contract.
- Extended built-package smoke, clean core/Angular consumers and isolated
  source reconstruction with conditional compilation, flags and exact inactive
  action evidence while preserving every manifest, dependency and version.
- Documented current-source authoring, target responsibility, Experimental
  migration and the separately gated coordinated MINOR/release boundary.
- Review 290 cycle 2 repeated all ten areas and SPEC-016 row 24 with zero
  findings after four corrections.

### Next

- Run PLAN-032 checkpoint 7's frozen full matrix and all-24-row final review;
  complete M30 only after a zero-finding repeated pass.

## 2026-08-03 — PLAN-032 checkpoint 5 shared references completed

### Completed

- Added the exact deeply frozen `conditional-field-state` scenario with
  strict null/false/zero/empty-string matches, a hidden source that keeps
  driving from controlled data, invalid hidden state and accepted/inactive
  operation evidence.
- Implemented Standard mounted hidden hosts, native disabling, confirmed-buffer
  reconciliation and inactive event-route blocking independently of Angular.
- Integrated the same scenario into both reference shells and added equivalent
  accessible Chromium evidence for identity, focus, validation, dirty/scope,
  history and restoration behavior.
- Review 289 cycle 2 repeated all fourteen areas and SPEC-016 rows 22–23 with
  zero findings; all unit suites and Angular 16/16 plus Standard 13/13 Chromium
  pass.

### Next

- Implement PLAN-032 checkpoint 6 declarations, package smoke, clean consumers,
  isolated source reconstruction and documentation for SPEC-016 row 24.

## 2026-08-03 — PLAN-032 checkpoint 4 Angular projection completed

### Completed

- Added the stable Internal Angular leaf host that keeps renderers mounted
  while hidden and removes the whole field from display, focus order and the
  accessibility tree.
- Disabled every native editable control and clear/set-null action from the
  controlled snapshot, guarded inactive native DOM events and retained core as
  the final stale-output defense for custom renderers.
- Preserved renderer/host/buffer identity, confirmed-value/text/locale/issue
  reconciliation and exact-once teardown across hidden transitions.
- Review 288 cycle 2 repeated all twelve areas and SPEC-016 row 21 with zero
  findings after four corrections; core 43/718, Angular 16/134, reference
  2/64 + 4/30, consumer 1/2 and Chromium 15/15 pass.

### Next

- Implement PLAN-032 checkpoint 5's exact shared conditional scenario and
  independent Standard mounted/disabled projection for SPEC-016 rows 22–23.

## 2026-08-03 — PLAN-032 checkpoint 3 controlled runtime completed

### Completed

- Added required ordinary-field `visible`/`enabled` snapshots, detached linear
  evaluation after initial/new controlled values, exact presence plus
  `Object.is` matching and true fixed/item defaults.
- Preserved structural sharing and atomically reconciled focus without touched;
  gated direct set/remove/focus/blur after compatibility/ancestor checks and
  before no-effect with the exact frozen hidden-then-disabled diagnostic.
- Corrected the stale nested runtime-fixture generator and expanded evidence
  for the complete non-value schedule, mutable manual inputs, active/inactive
  actions and unchanged domain/validation/scope/operation behavior.
- Review 287 cycle 2 repeated all twelve areas and SPEC-016 rows 15–20 with zero
  findings; core 43 files/718 tests, Angular 15 files/131 tests, affected
  typechecks, docs, format and diff hygiene pass.

### Next

- Implement PLAN-032 checkpoint 4 mounted and accessible Angular projection
  for SPEC-016 row 21.

## 2026-08-03 — PLAN-032 checkpoint 2 manual validation completed

### Completed

- Extended the shared manual-definition validator with complete detached shape
  capture followed by exact fixed-target/source/literal linking only after all
  base and shape checks pass.
- Added the five closed condition reasons, ordinary/template locators and exact
  direct/runtime wrapper mappings without invoking condition accessors.
- Review 286 cycle 1 found and corrected inherited prototype capture, linked-
  literal wrapper namespacing and evidence gaps; cycle 2 repeated all twelve
  areas and SPEC-016 row 14 with zero findings.
- Core lint/typecheck/build, 17 focused tests, 104 focused contract regressions,
  42 files/698 complete tests, docs, format and diff hygiene pass.

### Next

- Implement PLAN-032 checkpoint 3 controlled runtime flags, focus
  reconciliation and inactive direct-action safety for rows 15–20.

## 2026-08-03 — PLAN-032 checkpoint 1 compiler contract completed

### Completed

- Added the exact Public raw/normalized condition declarations, core-root type
  exports, optional ordinary-field members and explicit template omission for
  SPEC-016 rows 1–13.
- Implemented descriptor-safe condition capture, complete post-schema shape/
  target/source/literal inspection, atomic normalization and exact provenance
  across direct, nested, referenced, composed and unsupported locations.
- Review 285 cycle 1 found and corrected template-warning provenance, recursive
  deep-presentation scanning, schema-blocked raw-shape loss and focused-evidence
  gaps; cycle 2 repeated all thirteen areas with zero findings.
- Core lint/typecheck/build, 2 files/97 focused tests, 41 files/681 complete
  tests, documentation, formatting and diff hygiene pass.

### Next

- Implement PLAN-032 checkpoint 2 manual-definition validation for SPEC-016
  row 14 and repeat its complete review to zero findings.

## 2026-08-03 — SPEC-016/PLAN-032 revisions accepted and autonomous delivery resumed

### Completed

- Resolved C-002 by making `condition-member-invalid.actualType` optional and
  omitting it for sparse/non-enumerable path indices in Accepted SPEC-016
  v0.1.1.
- Review 283 cycle 1 repeated all seventeen contract areas and 24 conformance
  rows with zero findings.
- PLAN-032 revision 1 records the bounded autonomous checkpoint agreement;
  review 284 cycle 1 passed all twelve areas and exact row ownership with zero
  findings.

### Next

- Resume PLAN-032 checkpoint 1, apply the exact C-002 diagnostic shape and
  complete its compiler evidence and repeated review before checkpoint 2.

## 2026-08-03 — PLAN-032 conditional-field-state delivery approved

### Completed

- Drafted PLAN-032 revision 0 with seven ordered checkpoints for compiler,
  manual definitions, runtime, Angular, Standard/shared evidence, packages and
  final closure.
- Review 282 cycle 1 passed all eleven plan areas and proved exact unique
  ownership of all 24 SPEC-016 rows with zero findings.
- PLAN-032 revision 0 is Approved under the no-scope-expansion rule; only
  checkpoints 1–7 in order are authorized, not dependency/version/release,
  commit, push or external action.

### Next

- Implement checkpoint 1 Public authoring/definition contracts and complete
  compiler behavior for SPEC-016 rows 1–13.

## 2026-08-03 — SPEC-016 conditional-field-state contract accepted

### Completed

- Drafted the declaration-ready SPEC-016 v0.1.0 contract for two ordinary
  primitive equality predicates, exact compiler/manual diagnostics, controlled
  evaluation, required snapshot flags, action safety and mounted target
  projection.
- Review 281 cycles 1–2 found and corrected seven baseline, diagnostic,
  schema-blocking, manual-path, controlled-buffer and scenario-evidence
  defects.
- Review 281 cycle 3 repeated all seventeen contract areas and 24 conformance
  rows with zero findings; SPEC-016 v0.1.0 is Accepted under the approved
  no-scope-expansion rule.
- No code, dependency, package/version, release, commit, push or external state
  changed during the contract gate.

### Next

- Draft and completely review PLAN-032 revision 0; do not implement before the
  plan is Approved.

## 2026-08-03 — ADR-033 conditional-field-state architecture accepted

### Completed

- Drafted ADR-033 revision 0 for exact equality predicates, immutable
  normalized conditions, controlled linear evaluation, required snapshot
  booleans, hidden/disabled action gating and mounted target projection.
- Review 280 cycle 1 found and corrected schema-blocked diagnostic cascading,
  premature manual-definition linking and meaningless `enabledWhen` on fixed
  presentation fields.
- Review 280 cycle 2 repeated all twelve architecture areas with zero findings;
  ADR-033 revision 0 is Accepted under the approved no-scope-expansion rule.
- Collection templates/items retain no condition authoring/evaluation; item
  snapshots expose only constant true defaults. No code, package/version,
  release, commit or push changed.

### Next

- Draft and completely review SPEC-016 v0.1.0; do not prepare PLAN-032 or
  implementation before contract acceptance.

## 2026-08-03 — D-018/M30 conditional-field-state design selected

### Completed

- Ricard selected the recommended bounded D-018 functional direction after
  completed M29.
- Review 279 cycle 1 found one shared-snapshot migration ambiguity; cycle 2
  passed twelve areas with zero findings after fixing item snapshots at
  unconditional visible/enabled defaults and promoted only architecture design
  for ordinary primitive-field equality predicates over controlled value.
- The review proves the slice needs neither an arbitrary expression language
  nor a dependency graph and preserves value/baseline, validation, scopes,
  static layout, collection-template and release boundaries.
- M30 now reserves ADR-033 for architecture only; no observable contract,
  implementation, package/version, release, commit or push is active.

### Next

- Draft and completely review ADR-033 revision 0; do not prepare SPEC-016 until
  that architecture is accepted.

## 2026-08-03 — PLAN-031 and M29 completed

### Completed

- Completed all six PLAN-031 checkpoints and all 21 SPEC-015 rows: Public core
  helper, nested reconstruction, references/composition/array barriers,
  package consumers and independent Angular/Standard reference behavior.
- Final review 278 cycle 1 corrected one formatting finding and reconciled
  stale current-state/onboarding surfaces; cycle 2 repeated the complete frozen
  matrix with zero findings.
- Frozen install, format/lint/types/builds, 70 files/949 unit tests, package/
  clean/source consumers, 41 release-tooling + 24 policy tests, 904-file public
  scan, security, 8 snippets, 654 boundaries, Chromium 14+12, docs and diff
  hygiene pass.
- Package versions and published M23 artifacts remain unchanged. No release,
  publication, commit, push or other external mutation occurred.

### Next

- Evaluate the remaining Deferred register and let Ricard select the next
  bounded functional capability before preparing architecture.

## 2026-08-03 — PLAN-031 checkpoint 5 completed

### Completed

- Added one frozen shared explicit-defaults scenario covering preserved
  presence, nested/reference/composition materialization, array barriers and
  validator-owned assertion failure.
- Added independent application-owned candidate state and accessible derive/
  cancel/accept/evidence controls to Angular and Standard.
- Proved derivation/cancellation isolation, explicit acceptance, validation
  after acceptance, repeated no-effect and zero emitted operations.
- Review 277 cycle 1 corrected the closed feature/transition/scenario inventory;
  cycle 2 passed twelve areas and SPEC-015 row 21 with zero findings.
- Scenario 64, Angular 30 and Standard 66 unit tests, both builds, 8 snippets,
  654 boundaries, Chromium 14+12, docs and diff hygiene pass.

### Next

- Execute PLAN-031 checkpoint 6 only: frozen final matrix, all 21 rows and M29
  closure review to zero findings.

## 2026-08-03 — PLAN-031 checkpoint 4 completed

### Completed

- Added exact package-root smoke for changed, no-effect and invalid-default
  helper outcomes plus the frozen runtime export inventory.
- Added strict clean TypeScript consumer and isolated source-rebuild behavior
  for the helper; lower/upper Angular 22 package consumers remain compatible.
- Documented opt-in derivation and application-owned acceptance in the core
  package README.
- Review 276 cycle 1 passed ten areas and SPEC-015 row 20 with zero findings.
- Core 40 files/641 tests, package/clean/source consumers, declarations, docs
  and diff hygiene pass without manifest/lock/dependency/version drift.

### Next

- Execute PLAN-031 checkpoint 5 only: shared scenario and independent Angular/
  Standard reference evidence, then repeat its review to zero findings.

## 2026-08-03 — PLAN-031 checkpoint 3 completed

### Completed

- Added one Internal helper traversal over the Accepted compiler resolver and
  composition reducer without adding a Public cursor or changing compiler
  behavior.
- Added local references/chains/repeated-use, root/nested disjoint `allOf`,
  exact provenance, array/item barriers and schema-before-data atomicity.
- Added seven focused schema-graph tests; the complete default-candidate slice
  now has 29 focused tests.
- Review 275 cycle 1 corrected root-container-default classification and
  default-diagnostic ordering; cycle 2 passed twelve areas and SPEC-015 rows
  8–11/17/19 with zero findings.
- Core lint/typecheck/build, 40 files/641 tests, docs and diff hygiene pass.

### Next

- Execute PLAN-031 checkpoint 4 only: core package and consumer conformance,
  then repeat its review to zero findings.

## 2026-08-03 — PLAN-031 checkpoint 2 completed

### Completed

- Added iterative inline nested-default traversal, exact own-presence preflight
  and incompatible-ancestor barriers.
- Added selective missing-ancestor materialization and one-pass immutable
  changed-chain reconstruction preserving prototypes, descriptors, symbols and
  off-path references.
- Added 10 focused nested tests; the complete default-candidate slice now has
  22 focused tests.
- Review 274 cycle 1 corrected one test-lint defect; cycle 2 passed eleven
  areas and SPEC-015 rows 12–16/18 with zero findings.
- Core lint/typecheck/build, 39 files/634 tests, docs and diff hygiene pass.

### Next

- Execute PLAN-031 checkpoint 3 only: references, composition and array
  barriers, then repeat its review to zero findings.

## 2026-08-03 — PLAN-031 checkpoint 1 completed

### Completed

- Added the Public direct-default helper foundation, exact root/dialect gates,
  primitive/nullable compatibility, presence and immutable direct insertion.
- Added 12 focused tests for SPEC-015 rows 1–7.
- Review 273 cycle 1 corrected hostile-root classification and independent
  default-error collection; cycle 2 passed eleven areas with zero findings.
- Core typecheck/build, 38 files/624 tests, lint, docs and diff hygiene pass.

### Next

- Execute PLAN-031 checkpoint 2 only: nested presence and immutable
  reconstruction, then repeat its review to zero findings.

## 2026-08-03 — PLAN-031 approved

### Completed

- Drafted six ordered M29 checkpoints covering direct defaults, nested
  reconstruction, references/composition/barriers, package consumers,
  independent references and final closure.
- Review 272 cycle 1 corrected one duplicated Public-export owner; cycle 2
  passed all ten areas and exact disjoint ownership of all 21 SPEC-015 rows.
- PLAN-031 revision 0 is Approved; only checkpoints 1–6 in order are
  authorized. No implementation, release, Git or external action occurred.

### Next

- Execute PLAN-031 checkpoint 1 only and repeat its complete review to zero
  findings.

## 2026-08-03 — SPEC-015 accepted

### Completed

- Drafted the bounded M29 observable contract for one pure explicit
  schema-default candidate helper under Accepted ADR-032.
- Closed its raw-schema pipeline, primitive/default matrix, array barriers,
  presence/materialization, diagnostics, structural sharing, package contract
  and 21-row core/reference conformance matrix.
- Review 271 cycle 1 repeated all fourteen contract areas with zero findings;
  SPEC-015 v0.1.0 is Accepted under the authorized
  zero-finding/no-scope-expansion rule.
- Prettier, documentation links/state and diff hygiene pass. No source,
  package, dependency, version, release, Git or external action changed.

### Next

- Draft and completely review PLAN-031; it is not Approved and no
  implementation is active.

## 2026-08-03 — D-039 selected and ADR-032 accepted

### Completed

- Ricard selected the bounded D-039 core direction recommended by review 269,
  promoting only M29 architecture and reserving ADR-032.
- ADR-032 revision 0 defines one pure application-triggered candidate helper
  for primitive-leaf defaults in object trees, including accepted local
  references/composition while keeping arrays and container defaults Deferred.
- Review 270 cycle 1 corrected four contract inconsistencies; cycle 2 repeated
  all fourteen areas with zero findings, so ADR-032 is Accepted under the
  authorized zero-finding/no-scope-expansion rule.
- Prettier, documentation links/state, targeted stale-state search and diff
  hygiene pass. No source, package, dependency, version, release, Git or
  external action changed.

### Next

- Draft and completely review SPEC-015 for the Accepted M29 architecture; no
  implementation plan or code is active.

## 2026-08-03 — Post-M28 capability comparison prepared

### Completed

- Review 269 cycle 1 compares remaining core, platform, workflow and
  compatibility directions with zero findings.
- Bounded D-039 explicit defaults is the technical recommendation if core
  entity-creation functionality remains the priority; React, wizard/workflow
  and legacy Angular are materially different product alternatives.
- No candidate, M29, ADR, SPEC, plan, code, dependency, release, Git or
  external action is active.

### Next

- Ricard selects the next product direction before any promotion or design.

## 2026-08-03 — PLAN-030 and M28 completed

### Completed

- Completed checkpoint 6 and PLAN-030 revision 0 after reviewing all 21
  SPEC-014 rows, Public/Internal surfaces, package/consumer invariance,
  reference parity and persistent state.
- Corrected ten lint findings and six stale current-state documentation
  surfaces in review 268 cycle 1; cycle 2 repeated the complete frozen matrix
  with zero findings.
- Format/lint/types, 67 files and 914 unit tests, package/clean/source
  consumers, release/repository tooling, 885-file public scan, release-security
  audit, snippets, 637 boundaries and 24 Chromium tests pass.
- M28 is complete and the source checkout implements M1–M28 and G0. Published
  M23 package versions/artifacts remain unchanged.
- No dependency, version, release, publication, commit, push or other external
  action occurred.

### Next

- Compare the remaining deferred functional candidates and ask Ricard to
  select the next product direction before promotion or implementation.

## 2026-08-03 — PLAN-030 checkpoint 5 completed

### Completed

- Added one authoring-safe shared object-composition scenario with a pure local
  reference, an inline contribution, disjoint fields, cross-branch
  requiredness, combined UI ordering and validator-visible data.
- Added independent Angular and Standard unit/Chromium evidence for identical
  projection, edits, synchronous validation, diagnostics, application-owned
  roots, accessibility and dark-theme rendering.
- Corrected four findings across review 267 cycles 1–2. Cycle 3 repeated all
  twelve areas and SPEC-014 row 21 with zero findings.
- Scenario types/build and 61 tests, Angular 29 unit + 13 Chromium tests,
  Standard 64 unit + 11 Chromium tests, eight snippets, 637 import boundaries,
  documentation and diff hygiene pass.
- No manifest, lockfile, package, dependency, version, release, publication,
  commit, push or other external action occurred.

### Next

- Execute PLAN-030 checkpoint 6 only — complete workspace matrix, all 21-row
  review and persistent-state reconciliation — then repeat to zero findings.

## 2026-08-03 — PLAN-030 checkpoint 4 completed

### Completed

- Documented the bounded static object-composition source contract and explicit
  general-composition exclusions in the core package README.
- Extended built-package, clean-consumer and isolated-source checks with valid
  and conflicting composition behavior while retaining exact root exports.
- Review 266 cycle 1 passed all ten package/consumer areas and SPEC-014 row 20
  with zero findings.
- Core types/build, all 37 files and 612 tests, package smoke, clean consumers,
  source reconstruction, documentation and diff hygiene pass. The known
  sandbox-only Angular build abort passed outside that restriction.
- No manifest, lockfile, package, dependency, peer, version, release,
  publication, commit, push or external action occurred.

### Next

- Implement PLAN-030 checkpoint 5 only — one shared authored scenario and
  independent Angular/Standard evidence — then repeat its review to zero
  findings.

## 2026-08-03 — PLAN-030 checkpoint 3 completed

### Completed

- Applied one existing UI Schema use site to combined root/nested catalogs and
  existing absolute policies to arrays contributed by composition branches.
- Resolved composed item identity/requiredness and added selective suppression
  only where an invalid or duplicate catalog makes dependent policy evidence
  unknowable.
- Proved exact original-schema identity and complete-value delivery to the
  replaceable validator; added named valid/error JSON conformance fixtures.
- Corrected three findings across review 265 cycles 1–2. Cycle 3 mapped and
  repeated SPEC-014 core rows 1–19 with zero findings.
- Prettier, core typecheck/build, all 37 files and 612 tests, documentation and
  diff hygiene pass. No package, dependency, version, release, publication,
  commit, push or external action occurred.

### Next

- Implement PLAN-030 checkpoint 4 only — Public package and consumer
  invariance — then repeat its full review to zero findings.

## 2026-08-03 — PLAN-030 checkpoint 2 completed

### Completed

- Added iterative depth-first reduction for root, nested-object and collection
  item-root compositions, including pure local-reference branches.
- Added first-source property ownership, cross-branch required union, delayed
  unmanaged warnings and wrapper/contribution title-description reduction.
- Added exact duplicate, annotation and unsupported-target conflicts with
  immutable document/reference/template provenance, cycle separation, legal
  acyclic sharing, deep iteration and hostile-reflection containment.
- Corrected four findings across review 264 cycles 1–2. Cycle 3 repeated all
  thirteen areas with zero findings.
- Prettier, core typecheck/build, all 36 files and 602 tests, documentation and
  diff hygiene pass. No package, dependency, version, release, publication,
  commit, push or external action occurred.

### Next

- Implement PLAN-030 checkpoint 3 only — collections, UI, validator ownership
  and complete core conformance — then repeat its full review to zero findings.

## 2026-08-03 — PLAN-030 checkpoint 1 completed

### Completed

- Added an Internal iterative composition foundation and integrated exact
  object-`allOf` wrapper/exterior failures at root, property, item root,
  item-template property and local-reference target locations.
- Added exact primitive/nullable/array incompatibility, `$ref`/`allOf`
  precedence, branch-kind, template/reference and hostile-reflection evidence.
- Corrected four findings across review 263 cycles 1–3. Cycle 4 repeated all
  eleven areas with zero findings.
- Prettier, core typecheck/build, all 35 files and 587 tests, documentation for
  371 Markdown files and 1,083 local links, and diff hygiene pass.
- No package, dependency, version, release, publication, commit, push or
  external action occurred.

### Next

- Implement PLAN-030 checkpoint 2 only — ordered contribution reduction and
  provenance — then complete its repeated zero-finding review.

## 2026-08-03 — PLAN-030 approved

### Completed

- Corrected the stale root onboarding found in review 262 cycle 1.
- Review 262 cycle 2 repeated all fifteen PLAN-030 areas with zero findings;
  revision 0 is Approved under the authorized no-scope-expansion rule.
- Implementation is authorized only for checkpoints 1–6 in order; no code,
  dependency, version, release, publication, commit, push or external action was
  performed during this documentation closure.

### Next

- Implement PLAN-030 checkpoint 1 only, then repeat its complete review until
  one full pass has zero findings.

## 2026-08-03 — PLAN-030 drafted

### Completed

- Drafted PLAN-030 revision 0 with six ordered checkpoints and explicit
  allocation of all 21 SPEC-014 conformance rows.
- Preserved the no-new-symbol/signature/package/dependency boundary and kept
  implementation inactive pending a complete plan review and approval.

### Next

- Completely review PLAN-030 revision 0, correct every finding and repeat until
  one full pass has zero findings.

## 2026-08-03 — SPEC-014 accepted

### Completed

- Accepted SPEC-014 v0.1.0 under the authorized zero-finding/no-scope-expansion
  rule after review 261 cycle 5 passed all fourteen areas.
- Reconciled the specification index, onboarding, ADR index, roadmap, deferred
  register and current status with the Accepted contract.
- No implementation, dependency, version, release, commit, push or external
  action is active.

### Next

- Prepare and completely review PLAN-030 only; do not start implementation.

## 2026-08-03 — ADR-005 revision 7 accepted and SPEC-014 reviewed

### Completed

- Accepted ADR-005 revision 7 under the authorized zero-finding/no-scope-
  expansion rule after review 260 cycle 5.
- Drafted SPEC-014 v0.1.0 for the bounded M28 compiler contract, including
  exact composition diagnostics and 21 conformance/reference-evidence rows.
- Corrected twelve contract/evidence findings across review 261 cycles 1–4;
  cycle 5 repeated all fourteen areas with zero findings and no unresolved
  authoritative-document conflict.
- Prettier, documentation checks for 368 Markdown files and 1,078 local links,
  and diff hygiene pass.
- No plan, code, dependency, version, release, commit, push or external action
  is active.

### Next

- Decide formal acceptance of SPEC-014 v0.1.0. Acceptance would authorize only
  preparation and complete review of PLAN-030.

## 2026-08-03 — ADR-031 accepted and ADR-005 revision 7 reviewed

### Completed

- Ricard formally accepted ADR-031 revision 0 after review 259 cycle 5; no
  Public contract or implementation was activated.
- Drafted ADR-005 revision 7 for the bounded object-`allOf` policy, closing
  wrapper/contribution catalogs, safe exterior precedence, branch/reference
  provenance, disjoint properties, required union and deterministic stopping.
- Corrected thirteen normative/state findings across review 260 cycles 1–4.
  Cycle 5 repeated all eleven areas with zero findings and no unresolved
  authoritative-document conflict.
- Prettier, documentation checks for 366 Markdown files and 1,073 local links,
  and diff hygiene pass.
- No SPEC, plan, code, dependency, version, release, commit, push or external
  action is active.

### Next

- Decide formal acceptance of ADR-005 revision 7. Acceptance would authorize
  only preparation and complete review of an M28 extension SPEC.

## 2026-08-03 — D-007/M28 selected and ADR-031 completely reviewed

### Completed

- Ricard formally selected review 258's bounded static object-`allOf`
  recommendation as M28 architecture design only.
- Drafted ADR-031 revision 0 with object-only wrappers, iterative ordered
  contributions, disjoint property names, required union, unambiguous
  title/description reduction, one use-site UI Schema, exact original validator
  input and no new Public symbol/signature.
- Corrected twelve architecture/provenance/catalog/state findings across review
  259 cycles 1–4. Cycle 5 repeated all fourteen areas with zero findings and no
  unresolved conflict.
- Prettier, documentation checks for 365 Markdown files and 1,070 local links,
  and diff hygiene pass. No SPEC, plan, code, dependency, version, release,
  commit, push or external action is active.

### Next

- Decide formal acceptance of ADR-031 revision 0. Acceptance would authorize
  only preparation and complete review of ADR-005 revision 7.

## 2026-08-03 — Post-M27 functional-capability selection reviewed

### Completed

- Compared the remaining Deferred functional candidates against the completed
  M27 baseline and their documented restart conditions.
- Review 258 cycle 1 found four stale M27 summaries. After correction, cycle 2
  repeats the complete review with zero findings and recommends only a bounded
  static object-`allOf` D-007 architecture question. D-039 defaults remains
  Deferred because it still lacks a concrete entity-creation consumer and an
  accepted initialization input boundary.
- Reconciled ADR-030/SPEC-013/PLAN-029 index and onboarding summaries plus the
  ROADMAP M27 gate labels with the completed milestone.
- Prettier, documentation checks for 363 Markdown files and 1,065 local links,
  and diff hygiene pass. No M28, ADR identifier, SPEC, plan, implementation,
  dependency, version, release, commit, push or external action is active.

### Next

- Ricard decides whether to accept review 258's recommendation. Acceptance
  would promote only bounded M28 architecture design and make drafting and
  completely reviewing ADR-031 the exact next action.

## 2026-08-03 — PLAN-029/M27 completed

### Completed

- Completed all six PLAN-029 revision-1 checkpoints for the pure Public
  `commitScopeToBaseline()` contract, package conformance and independent
  Angular/Standard reference evidence.
- Corrected eighteen final lint findings through typed/narrowed implementation
  and test cleanup without semantic or Public-contract change.
- Review 257 cycle 2 repeated the complete frozen matrix with zero findings:
  formatting, docs, lint, types, 872 tests, four package smokes, clean/source
  consumers, 41+24 policy tests, 861 public candidates, audit, eight snippets,
  621 boundaries and Chromium 12+10 pass.
- Confirmed no manifest, dependency, peer, lockfile, package-map, runtime or
  adapter drift; M27 is complete with no active implementation task.

### Next

- Evaluate remaining deferred decisions and prepare a bounded promotion-
  readiness review for the next functional capability; no ADR/SPEC/plan or
  implementation is active yet.

## 2026-08-03 — PLAN-029 checkpoint 5 completed

### Completed

- Added one detached shared scenario with partial profile, structural team,
  current-only stable-item and unrelated-dirty evidence plus copied scopes,
  labels and expectations.
- Implemented independent Angular-signal and Standard-class candidate state,
  direct root-helper calls, separate simulated acceptance and recreation reset.
- Added equivalent accessible controls, live/copyable evidence and unit plus
  Chromium journeys proving preparation isolation, partial dirty isolation,
  collection order/insertion and current-only failure.
- Corrected catalog inventories, the Angular scenario-count assertion and the
  private-app hard bundle ceiling from 1.05 to 1.1 MB while retaining its 750 kB
  warning. Review 256 cycle 3 repeated the complete matrix with zero findings.
- Passed 57 scenario, 28 Angular and 62 Standard unit tests, eight snippets,
  621 import boundaries, Chromium 12+10 and diff hygiene.

### Next

- Run checkpoint 6's complete frozen workspace matrix and repeated final M27
  implementation review; no dependency, version, release or Git action.

## 2026-08-03 — PLAN-029 checkpoint 4 completed

### Completed

- Mapped all applicable core/package SPEC-013 conformance rows to focused
  foundation, static, collection, side-effect and package evidence; only the
  checkpoint-5 reference-consumer row remains.
- Added core README guidance that separates pure candidate calculation,
  application-owned persistence and the later baseline-only runtime update.
- Proved no validator/async/text/listener/operation/console effect and preserved
  interaction plus async generation when the candidate becomes the baseline.
- Review 255 cycle 1 passed with zero findings: formatting, typecheck/build, all
  577 core tests, package smoke, clean consumers, source rebuilds, deep-import
  rejection, documentation and diff hygiene pass with no dependency drift.

### Next

- Implement checkpoint 5 shared scenario and independent Angular/Standard
  candidate preparation, simulated acceptance and accessible parity evidence.

## 2026-08-03 — PLAN-029 checkpoint 3 completed

### Completed

- Implemented whole-array reconstruction by stable identity, matched/new item
  projection, structural order and collection descriptor preservation.
- Implemented non-structural stable item/node confirmation with exact identity,
  baseline order and off-target sharing.
- Exposed exactly `commitScopeToBaseline()` from the core root after Internal
  cases passed; built declarations and exact package-root smoke pass.
- Corrected success diagnostics to reuse the existing shared empty tuple;
  review 254 cycle 2 repeated the complete matrix with zero findings.
- Passed formatting, core typecheck/build, all 576 tests, package smoke,
  documentation and diff hygiene.

### Next

- Complete checkpoint 4 core/package conformance, README ownership guidance,
  side-effect/runtime evidence and clean/source consumer checks.

## 2026-08-02 — PLAN-029 checkpoint 2 completed

### Completed

- Implemented the still-Internal primitive and non-collection object baseline
  reconstruction with missing/incompatible semantics and minimal ancestors.
- Preserved baseline unmanaged descriptors/prototypes, excluded current-only
  unmanaged data and added semantic no-effect plus structural-sharing behavior.
- Added 17 focused cases, including invalid business terminals, null
  prototypes, changing traps and iterative depth 1,200; review 253 cycle 1
  passed the complete applicable matrix with zero findings.
- Passed formatting, core typecheck/build, all 567 core tests, documentation
  and diff hygiene.

### Next

- Implement checkpoint 3 whole collections and stable item/node targets; add
  the sole Public root export only after their complete evidence passes.

## 2026-08-02 — PLAN-029 checkpoint 1 completed

### Completed

- Implemented the unexported Internal definition/root/scope/target preparation,
  exact frozen diagnostics, fail-closed availability and canonical overlaps.
- Added 34 focused cases for accessors/traps, seven identity failures, static
  versus stable C-001 parameters, copying/freezing, depth 1,200 and no Public
  export.
- Corrected direct caller-array length access found in review cycle 2; review
  252 cycle 3 repeated the complete matrix with zero findings.
- Passed formatting, core typecheck/build, all 550 core tests, documentation
  and diff hygiene.

### Next

- Implement checkpoint 2 primitive and non-collection object reconstruction;
  keep collections and the Public export assigned to checkpoint 3.

## 2026-08-02 — C-001 resolved; PLAN-029 checkpoint 1 resumed

### Completed

- Corrected SPEC-013 v0.1.1 so every invalid-identity diagnostic carries its
  collection fields while stable-address fields exist only for stable targets.
- Review 250 cycle 1 repeated all twelve SPEC areas with zero findings and the
  corrected SPEC was Accepted under the standing authorization.
- Reconciled and Approved PLAN-029 revision 1 after review 251 cycle 1 repeated
  all fourteen plan areas with zero findings and no checkpoint scope change.

### Next

- Complete checkpoint 1's Internal foundation, focused tests, six required
  evidence commands and repeated full review; keep the Public export closed.

## 2026-08-02 — PLAN-029 checkpoint 1 halted on C-001

### Completed

- Started the unexported Internal preparation module for definition/root
  inspection, scope/target parsing, availability and canonicalization.
- Confirmed the partial module typechecks and leaves the core package root and
  Public declarations unchanged.
- Review 249 cycle 1 found that Accepted SPEC-013 requires stable-address fields
  for an invalid-identity diagnostic even when the selected target is a static
  array/object and therefore has no `itemId`.

### Next

- Decide the recommended narrow SPEC-013 v0.1.1 diagnostic-matrix correction;
  no further implementation is authorized until the contract is reconciled.

## 2026-08-02 — PLAN-029 revision 0 approved

### Completed

- Drafted six ordered checkpoints from Internal validation through static and
  collection reconstruction, delayed Public export, package conformance,
  independent references and complete closure.
- Corrected five sequencing/evidence findings across two review cycles; review
  248 cycle 3 repeats all fourteen areas with zero findings.
- Applied the standing zero-finding/no-scope-expansion authorization and
  Approved PLAN-029 revision 0 for checkpoints 1–6 only.

### Next

- Execute checkpoint 1 Internal definition/root/scope/diagnostic foundation;
  no Public export is allowed yet.

## 2026-08-02 — SPEC-013 v0.1.0 accepted

### Completed

- Applied Ricard's standing authorization to accept a reviewed document after
  review 247 cycle 3 passed with zero findings and no scope expansion.
- Accepted the exact bounded M27 observable helper/diagnostic/reconstruction
  contract and authorized PLAN-029 preparation/review only.
- Kept plan approval, implementation, dependencies, versioning, release,
  publication, commit and push inactive.

### Next

- Draft and completely review PLAN-029 before any M27 implementation.

## 2026-08-02 — SPEC-013 v0.1.0 reviewed to zero findings

### Completed

- Drafted the exact bounded M27 Public signature, result envelope, processing
  order, three diagnostic families and atomic target handling.
- Closed static/stable parsing, managed projection, missing/incompatible
  ancestors, collection structure/identity, descriptor preservation,
  dirty-equivalent no-effect and iterative conformance.
- Corrected five findings across two review cycles; review 247 cycle 3 repeats
  all twelve areas with zero findings.
- Kept SPEC-013 Draft pending explicit acceptance. No plan, code, dependency,
  version, release, publication, commit, push or external action was activated.

### Next

- Decide formal acceptance of SPEC-013 v0.1.0. If accepted, prepare and
  completely review PLAN-029 before implementation.

## 2026-08-02 — ADR-030 revision 0 accepted

### Completed

- Ricard explicitly accepted the zero-finding ADR-030 revision 0 architecture.
- Promoted D-038 only to bounded M27 contract design and authorized preparation
  and complete review of SPEC-013.
- Kept the Public helper contract, implementation, plan, versioning, release,
  publication, commit and push inactive behind their later gates.

### Next

- Draft and completely review SPEC-013 for the exact observable
  scope-to-baseline confirmation contract.

## 2026-08-02 — ADR-030 revision 0 reviewed to zero findings

### Completed

- Drafted the bounded D-038/M27 architecture as one pure Public Experimental
  core helper returning an application-owned baseline candidate through the
  existing `ApplyOperationResult` contract.
- Closed atomic fail-closed scopes, missing/incompatible managed projection,
  overlap, whole-collection structure, non-structural stable item/node targets,
  descriptor safety, sharing and async non-trigger behavior.
- Corrected three review findings covering empty scopes, required-ancestor
  effects and reflection-trap wording; review 246 cycle 2 repeats all twelve
  areas with zero findings.
- Kept ADR-030 Proposed pending explicit acceptance. No SPEC, implementation,
  version, release, publication, commit, push or external action was activated.

### Next

- Decide formal acceptance of ADR-030 revision 0. If accepted, prepare and
  completely review the dedicated M27 extension SPEC before any plan or code.

## 2026-08-02 — D-038 selected for bounded M27 architecture design

### Completed

- Compared scoped baseline confirmation with defaults, issue visibility,
  composition, batches, broader theming and legacy Angular after completed M26.
- Review 245 cycle 1 selects only a pure neutral baseline-candidate utility:
  accepted scopes and stable addresses choose data, while the application keeps
  persistence and explicit external-state ownership.
- Kept runtime mutation, autosave, HTTP, submit, transactions, declarative
  scopes, defaults, packages, versions, release, commit and push inactive.

### Next

- Draft and completely review ADR-030 for the bounded D-038/M27 architecture;
  no Public contract or implementation is authorized yet.

## 2026-08-02 — PLAN-028 and M26 completed

### Completed

- Completed checkpoint 6 after restoring the frozen graph with zero lock or
  dependency drift and inspecting Public declarations/exports, package maps,
  core imports, Ajv production invariance and both application integrations.
- Corrected 30 accumulated lint findings plus stale root/package onboarding,
  ADR/index, roadmap, Deferred and current-state descriptions found by the
  first complete closure pass.
- Review 244 cycle 2 repeats formatting, documentation, lint, types/builds, all
  803 tests, package/source/tooling/policy/security checks, eight snippets, 593
  boundaries, Chromium 11+9 and diff hygiene with zero findings.
- PLAN-028 revision 0 and M26 are Completed; implemented scope is M1–M26 and
  G0. Published M23 versions/artifacts remain unchanged and no commit, push,
  release, publication or other external mutation occurred.

### Next

- Evaluate the remaining Deferred register and select the next bounded
  functional capability before preparing another ADR, SPEC or plan.

## 2026-08-02 — PLAN-028 checkpoint 5 completed

### Completed

- Added one authoring-safe shared service-validation scenario with common
  schema/UI Schema, controlled roots, issue metadata, labels and explanation.
- Added independent deterministic Angular and Standard app effects and
  accessible controls/evidence for pending/settled, sync blocking, replacement
  cancellation, stale completion, rejection/exception and explicit retry,
  without network, timers, renderer orchestration or operation emission.
- Corrected Standard's immediate-pending renderer mount, isolated replaced
  Angular controllers during configuration recreation and moved only the
  Angular hard bundle threshold from 1.02 to 1.05 MB while retaining warnings.
- Review 243 cycle 5 passes fourteen areas, eight snippets, 52 catalog, 27
  Angular and 60 Standard tests, 593 boundaries, both production builds and
  Chromium 11+9 with zero findings.
- No dependency, version, release, commit, push or publication state changed.

### Next

- Execute PLAN-028 checkpoint 6 complete frozen workspace matrix and final M26
  closure review.

## 2026-08-02 — PLAN-028 checkpoint 4 completed

### Completed

- Forwarded async-validator identity through Angular runtime recreation, added
  the exact directive retry method and retained root state in the existing
  snapshot Signal and diagnostics channel.
- Added configured/unconfigured, settle/fail/retry, replacement cancellation,
  destroy/late-completion, package-prototype and built-consumer evidence without
  renderer, output, scheduler, Ajv or peer/export changes.
- Review 242 cycle 2 passes ten areas, all 15 files/131 Angular tests, typecheck,
  build, package smoke and two consumer tests. The operator production build
  passes with known budget/Ajv warnings; a Codex-host esbuild deadlock is
  isolated as an environment observation.
- No dependency, version, release, commit, push or publication state changed.

### Next

- Execute PLAN-028 checkpoint 5 shared scenario and independent Angular/
  Standard integrations.

## 2026-08-02 — PLAN-028 checkpoint 3 completed

### Completed

- Implemented descriptor-safe async result normalization, recursive detached
  parameter copying, sync-first issue composition and exact global, nested,
  collection and invalid-identity assignment.
- Completed root/node/scope validity for every async state, explicit
  false/no-issue and true/with-issue semantics, issue visibility and selective
  structural sharing; retry/disposal evidence is closed.
- Review 241 cycle 1 corrected recursive detachment, configured unscoped root
  validity, hostile descriptor traps and isolation from unchanged synchronous
  normalization, plus stale active-state documentation. Cycle 2 passes fifteen
  areas, all 31 files/516 core tests, typecheck, build, package
  smoke, formatting, 343-document/1,042-link documentation and diff hygiene.
- No Ajv, Angular, Standard, dependency, version, release, commit, push or
  external state changed.

### Next

- Execute PLAN-028 checkpoint 4 Angular projection.

## 2026-08-02 — PLAN-028 checkpoint 2 completed

### Completed

- Implemented synchronous gating, positive safe generations, frozen neutral
  cancellation, exact triggers/retry, pending/blocked/settled/failed lifecycle
  and silent stale/disposed completion in framework-neutral core.
- Added deterministic coverage for borrowed identities, callback ordering and
  isolation, non-triggers, atomic sync failure, hostile/repeated thenables,
  exception/rejection/malformed outcomes, completion release and overflow.
- Review 240 cycle 1 removed a hostile double-`then` read and obsolete listener
  retention. Cycle 2 passes twelve areas, 30 files/490 tests, typecheck, build,
  package smoke, formatting, 342-document/1,041-link documentation and diff
  hygiene.
- Full result normalization/composition and scoped projection remain checkpoint 3. No dependency, Ajv/Angular/Standard behavior, version, release, commit,
  push or external state changed.

### Next

- Execute PLAN-028 checkpoint 3 result normalization, composed snapshots,
  scopes, retry and disposal closure.

## 2026-08-02 — PLAN-028 checkpoint 1 completed

### Completed

- Added the exact four Public Experimental async-validation types, optional
  option/snapshot members, runtime retry surface and core-root declarations.
- Implemented descriptor-safe async option classification after visibility,
  including absence, inherited, own undefined, accessors, malformed ports and
  own callable acceptance; unconfigured snapshots retain their exact shape.
- Review 239 cycle 1 corrected `exactOptionalPropertyTypes` representation for
  own undefined. Cycle 2 passes nine areas, 29 files/477 tests, typecheck,
  build, package smoke, formatting, 341-document/1,040-link documentation and
  diff hygiene.
- Configured generation/result orchestration remains assigned to checkpoints
  2–3. No dependency, Ajv/Angular/Standard behavior, version, release, commit,
  push or external state changed.

### Next

- Execute PLAN-028 checkpoint 2 generation, cancellation, trigger and stale
  thenable lifecycle.

## 2026-08-02 — SPEC-012 accepted and PLAN-028 reviewed

### Completed

- Ricard formally accepted SPEC-012 v0.1.0 after review 237 cycle 2's complete
  zero-finding pass; the bounded D-003/M26 observable contract is authoritative.
- Drafted PLAN-028 revision 0 as six ordered checkpoints: Public/options, core
  lifecycle, observable results, Angular, shared independent reference targets
  and complete closure.
- Review 238 cycle 1 corrected checkpoint sizing, overflow testability,
  edited-schema recreation and final Ajv/import-graph inspection. Cycle 2
  repeated eighteen areas with zero findings; formatting, documentation checks
  for 340 files/1,038 links and diff hygiene pass.
- No implementation, dependency, version, release, commit, push or external
  state changed. PLAN-028 remains Draft pending separate approval.

### Next

- Decide formal approval of PLAN-028 revision 0. If approved, begin checkpoint
  1 only and preserve every later/external gate.

## 2026-08-02 — SPEC-012 v0.1.0 drafted and completely reviewed

### Completed

- Drafted the exact Public Experimental D-003/M26 port, cancellation,
  generation, retry, state, validity, issue-composition, adapter and conformance
  contracts under Accepted ADR-029 revision 0.
- Review 237 cycle 1 corrected option-check ordering, completed-generation
  listener cleanup, overflow routing and an unsupported cancellation-listener
  misuse outcome.
- Review 237 cycle 2 repeated eighteen areas with zero findings. Diff hygiene
  formatting and documentation checks pass for 338 Markdown documents and
  1,034 local links. SPEC-012 remains Draft; no plan, code, dependency,
  release, commit, push or external state changed.

### Next

- Decide formal acceptance of SPEC-012 v0.1.0. Acceptance may authorize only
  preparation and complete review of PLAN-028.

## 2026-08-02 — ADR-029 revision 0 accepted

### Completed

- Drafted the bounded M26 architecture with an optional core async-validation
  port, unchanged synchronous validator/Ajv contract and consumer-owned
  debounce, HTTP and transport cancellation adaptation.
- Review cycle 1 corrected field/scope pending validity, unmanaged async paths,
  borrowed input/result immutability and throwing cancellation callbacks.
- Review 236 cycle 2 repeated fourteen areas with zero findings and accepts
  ADR-029 revision 0. No implementation, dependency, version, release, commit,
  push or external state changed.

### Next

- Draft and completely review SPEC-012. A plan and implementation remain
  unauthorized until that observable contract is separately accepted.

## 2026-08-02 — D-003 selected for bounded M26 architecture design

### Completed

- Compared D-003 async validation with D-039 defaults, D-030 localization,
  D-031 issue visibility, D-007 composition, D-013 dynamic definitions and a
  second framework adapter.
- Review 235 cycle 1 selects D-003 because its synchronous-validation
  prerequisite is complete and the capability provides clear service-backed
  consumer value with a bounded framework-neutral design question.
- Promoted only architecture design for application-supplied async validation,
  deterministic issue composition and pending/cancel/stale lifecycle. No
  Public contract, implementation, dependency, version, release, commit or
  external state changed.

### Next

- Draft and completely review ADR-029. Ajv `$async`, remote schemas, HTTP,
  implementation and every broader Deferred capability remain inactive.

## 2026-08-02 — PLAN-027 revision 1 and M25 completed

### Completed

- Ricard confirmed revocation of the npm token exposed during local diagnostics
  and accepted PLAN-027 revision 1's narrow frozen-install correction.
- Repeated the complete corrected matrix after the accepted frozen restore:
  formatting, 332 documents/1,023 links, lint, types, 744 tests, package smoke,
  isolated source builds, release/public/security checks, eight snippets, 572
  boundaries and both Chromium suites pass.
- Review 234 cycle 3 closes with zero findings. PLAN-027 revision 1 and M25 are
  Completed; implemented capability is M1–M25 and G0.
- Package versions, dependencies, peers, exports, `pnpm-lock.yaml`, published
  M23 artifacts and external release state remain unchanged. No commit or push
  occurred during checkpoints 2–6.

### Next

- Evaluate the remaining Deferred register and select the next bounded
  functional capability after M25.

## 2026-08-02 — PLAN-027 checkpoint 6 paused at offline-install gate

### Completed

- Corrected four lint/type-safety findings and repeated formatting,
  documentation, lint, types, 744 tests, package/source/release/public/security
  checks, eight snippets, 572 boundaries and both Chromium suites successfully.
- Inspected package manifests, peers, exports, dependency/lockfile diff,
  validator production source and the complete scoped diff with no contract or
  dependency drift.
- Restored the exact 522-package frozen graph after each failed offline attempt;
  `pnpm-lock.yaml` remains unchanged.

### Blocked

- A from-scratch `pnpm install --frozen-lockfile --offline` still fails because
  the configured local pnpm store lacks required Angular tarballs, even after a
  frozen fetch reports the graph reused. Closing the plan therefore requires
  either repairing that store or explicitly revising the verification gate.
- A diagnostic command exposed a locally configured npm authentication token
  in process output. The value was not copied into project files; it must be
  revoked/rotated before another npm operation.

### Next

- Revoke the npm token, decide the PLAN-027 offline-gate interpretation, then
  repeat the required final matrix and complete M25 only after a zero-finding
  pass under the accepted gate.

## 2026-08-02 — PLAN-027 checkpoint 5 completed

### Completed

- Added the authoring-safe shared `fixed-values` feature/scenario with direct,
  nested, collection-template and local-reference fixed leaves plus nullable,
  enum and semantic-format coexistence.
- Added four shared application-owned control values/labels and independently
  projected them in Angular and Standard without renderer operations.
- Added focused Chromium evidence for exact values/states, Ajv mismatch issues,
  incompatible and blocked data, locale labels, static DOM and empty history.
- Review cycles corrected the closed authoring vocabulary/non-empty transition
  contract, a stale Angular scenario count and an Angular-only locator used by
  Standard. Review 233 cycle 4 passes all 47 scenario, 26 Angular and 57
  Standard unit tests, snippets, builds, 572 boundaries, all ten Angular and
  eight Standard Chromium tests, documentation links and diff hygiene with
  zero findings.
- No dependency, Public contract, package version, release, publication,
  commit, push or external state changed.

### Next

- Execute PLAN-027 checkpoint 6: repeat the complete repository matrix and
  close PLAN-027/M25 only after a full zero-finding pass.

## 2026-08-02 — PLAN-027 checkpoint 4 completed

### Completed

- Added Standard-owned fixed presentation selected from the normalized own
  `fixedValue` before ordinary editable controls, without importing Angular.
- Implemented the complete controlled-value state table, static accessible
  group, exact whitespace handling, issue visibility and zero intentions.
- Added the bounded private English/Spanish map for the four accepted status
  sources with exact English fallback for every other locale.
- Review cycle 1 replaced an invalid jsdom computed-style assertion with direct
  stylesheet evidence; cycle 2 corrected visibility-policy evidence to use
  `setValidationVisibility()`. Review 232 cycle 3 passes formatting, strict
  types, all 56 Standard tests, production build, snippets, 568 boundaries,
  documentation links and diff hygiene with zero findings.
- No dependency, Public contract, package version, release, publication,
  commit, push or external state changed.

### Next

- Execute PLAN-027 checkpoint 5: add the shared fixed-values scenario and
  cross-target Angular/Standard browser evidence.

## 2026-08-02 — PLAN-027 checkpoint 3 completed

### Completed

- Added and root-exported the standalone `OnPush` Angular fixed-value renderer
  with descriptor-safe rank-30 native selection and unchanged lower ranks.
- Added the three required localized fixed-status labels, exact projection
  order/fallbacks and neutral no-resolver projection for ordinary fields.
- Implemented the accepted controlled-value state table, deterministic static
  accessibility, whitespace handling, visible issues and zero intentions.
- Review cycle 1 added missing explicit text-order evidence. Cycle 2 found the
  reference bundle 3.91 kB over its prior error budget; Ricard authorized a
  narrow `1MB` to `1.02MB` recalibration while retaining the `750kB` warning.
- Review 231 cycle 3 passes formatting, strict types, build, all 126 Angular
  tests, package smoke, the built-package consumer, documentation links and
  diff hygiene with zero findings.
- No dependency, entry point, peer, package version, release, publication,
  commit, push or external state changed.

### Next

- Execute PLAN-027 checkpoint 4: implement the independent Standard fixed-value
  projection and its bounded private localization.

## 2026-08-02 — PLAN-027 checkpoint 2 completed

### Completed

- Added focused validator conformance for matching and mismatching string,
  number, integer, boolean and nullable primitive `const` schemas after core
  compiler success.
- Verified exact ordered `const` issues, canonical paths, detached frozen
  `allowedValue` parameters, identity-cache reuse and schema/value
  non-mutation.
- Verified `const` coexists with the selected `email` format and a supported
  same-document reference through the existing factory configuration.
- Review 230 cycle 1 passes formatting, strict types, build, all 15 validator
  tests, package smoke, documentation links and diff hygiene with zero
  findings.
- Confirmed zero change to validator production source, dependencies, options,
  exports, cache rules, issue mapping, package versions or external state.

### Next

- Execute PLAN-027 checkpoint 3: implement and verify the Angular fixed-value
  renderer and its localized static presentation.

## 2026-08-02 — Standard visual parity extended

### Completed

- Made Scenario, Interactive consumer, Schemas and Observable evidence
  independent native disclosures, open by default and DOM-preserving when
  collapsed.
- Applied the Angular-approved dark selection outcome independently to Standard
  editable JSON and highlighted code.
- Added a Standard-owned JSON syntax theme after cycle 1 found that the prior
  light-oriented CodeMirror tokens lost contrast inside dark selections.
- Review 229 cycle 2 passes formatting, strict types, 55 Standard tests, eight
  snippet checks, production build, all seven Standard Chromium tests,
  documentation and diff hygiene with zero findings.
- No Public contract, dependency, version, milestone, commit, push or external
  state changed.

### Next

- Execute PLAN-027 checkpoint 2 through the existing Ajv integration without
  production drift.

## 2026-08-02 — Angular scenario controls clarified

### Completed

- Labelled the controlled Role selector's required missing-value sentinel
  `Select a role`, leaving its three domain choices unchanged.
- Styled native advanced-presentation tabs as joined tabs and panels, with a
  persistent visual state driven by their existing `aria-selected` contract.
- Confirmed that selecting Contact, removing focus and resetting the scenario
  retain both target-owned state and its visible treatment.
- Review 228 cycle 1 identified the stale compiled internal scenario catalog;
  after rebuilding it, cycle 2 passes formatting, strict types, 44 scenario
  tests, 26 Angular tests, eight snippet checks, production build, all nine
  Angular Chromium tests, documentation and diff hygiene with zero findings.
- No Public contract, dependency, version, milestone, commit, push or external
  state changed.

### Next

- Execute PLAN-027 checkpoint 2 through the existing Ajv integration without
  production drift.

## 2026-08-02 — Angular dark editor selection refined

### Completed

- Added an explicit theme-aware JSON selection color and a stable dark code
  selection color, both `#2b3852` in dark presentation.
- Applied the colors to CodeMirror selection layers and native selection
  fallback rendering in editable JSON and read-only highlighted examples.
- Runtime inspection confirms selection remains distinct from the editor
  background while syntax colors and text stay legible.
- Review 227 cycle 1 corrected a CSS-serialization-coupled regression assertion;
  cycle 2 repeats the complete review with formatting, strict types, 26 Angular
  tests, eight snippet checks, production build, documentation and diff hygiene
  passing with zero findings.
- No Public contract, dependency, version, milestone, commit, push or external
  state changed.

### Next

- Execute PLAN-027 checkpoint 2 through the existing Ajv integration without
  production drift.

## 2026-08-02 — Angular Schemas made collapsible

### Completed

- Applied the shared native disclosure pattern to the promoted first-level
  Schemas region and kept it open by default.
- Confirmed at runtime that Schemas hides and restores its configuration
  controls, tabs and editors independently of Interactive consumer.
- Extended regression evidence from three to all four first-level reversible
  disclosures.
- Review 226 cycle 1 passes formatting, strict types, 26 Angular tests, eight
  snippet checks, production build, runtime inspection, documentation and diff
  hygiene with zero findings.
- No Public contract, dependency, version, milestone, commit, push or external
  state changed.

### Next

- Execute PLAN-027 checkpoint 2 through the existing Ajv integration without
  production drift.

## 2026-08-02 — Angular workspace aligned with Standard

### Completed

- Promoted Schemas from inside the Angular Interactive consumer disclosure to
  an independent sibling region at its right, matching Standard.
- Preserved the two-column desktop composition, existing single-column
  responsive fallback and all configuration/editor behavior.
- Confirmed at runtime that collapsing Interactive consumer hides only the form
  preview while Schemas remains visible and operable.
- Added structural regression evidence and completed review 225 cycle 1 with
  formatting, strict types, 26 Angular tests, eight snippet checks, production
  build, documentation and diff hygiene passing with zero findings.
- No Public contract, dependency, version, milestone, commit, push or external
  state changed.

### Next

- Execute PLAN-027 checkpoint 2 through the existing Ajv integration without
  production drift.

## 2026-08-02 — Angular reference groups made collapsible

### Completed

- Removed the tab strips' incidental vertical scrollbar while retaining
  responsive horizontal overflow.
- Made Reference scenario, Interactive consumer and Observable evidence native
  default-open disclosures without changing their region labels or content.
- Added regression evidence for all three reversible disclosure states and the
  tablist overflow rule.
- Review 224 cycle 1 passes runtime interaction inspection, formatting, strict
  types, all 26 Angular reference tests, eight snippet checks, production build,
  documentation and diff hygiene with zero findings.
- No Public contract, dependency, version, milestone, commit, push or external
  state changed.

### Next

- Execute PLAN-027 checkpoint 2 through the existing Ajv integration without
  production drift.

## 2026-08-02 — Angular reference tab hierarchy refined

### Completed

- Replaced the equal-width button-like tab treatment with content-width tabs,
  a shared baseline and an active surface visually joined to its panel.
- Moved all shared Schema status, actions, guidance, confirmation and diagnostic
  content before the tab interface so tabs remain immediately adjacent to the
  selected editor.
- Applied the same joined composition to Observable evidence and retained
  horizontal overflow on narrow screens.
- Preserved deterministic IDs, ARIA relationships, roving focus and keyboard
  behavior; added structural regression evidence for tab/panel adjacency.
- Review 223 cycle 1 passes both themes at runtime, formatting, strict types,
  all 26 Angular reference tests, eight snippet checks, production build and
  diff hygiene with zero findings.
- No Public contract, dependency, version, milestone, commit, push or external
  state changed.

### Next

- Execute PLAN-027 checkpoint 2 through the existing Ajv integration without
  production drift.

## 2026-08-02 — PLAN-027 checkpoint 1 completed

### Completed

- Core now root-exports `PrimitiveFixedValue`, exposes optional primitive-only
  `fixedValue` and carries the three accepted fixed-status text members.
- Primitive `const` compiles descriptor-safely through direct, nested,
  collection-template and local-reference leaves with exact immutable values,
  diagnostics, provenance and string-enum coherence.
- Iterative manual-definition validation emits the accepted direct and wrapped
  defect envelopes while preserving existing-before-fixed precedence.
- Operations and controlled runtime behavior remain application-owned and do
  not insert, repair or enforce fixed values.
- Review 222 corrected a stale unsupported fixture, one ordinary choice
  traversal, review formatting and two missing explicit conformance mappings.
  Cycle 5 repeated formatting, strict types, build, all 471 core tests, package
  smoke, documentation and diff checks with zero findings.
- No dependency, version, release, publication, commit, push or external state
  changed.

### Next

- Execute PLAN-027 checkpoint 2 and prove ordinary Ajv `const` assertion
  through the existing validator API without production drift.

## 2026-08-01 — PLAN-027 revision 0 approved

### Completed

- PLAN-027 maps SPEC-011 to six ordered checkpoints: core, existing Ajv
  evidence, Angular fixed renderer, independent Standard projection, shared
  reference evidence and complete closure.
- Review 221 corrected six ownership, localization, final-matrix, wording and
  accepted-state findings. Cycle 6 repeated all sixteen areas and state
  reconciliation with zero findings.
- Formatting, documentation verification (320 documents/1011 local links) and
  `git diff --check` pass after approval reconciliation.
- PLAN-027 revision 0 is Approved for checkpoints 1–6. No checkpoint has
  started and no code, dependency, version, commit, push, release or external
  state changed during this planning task.

### Next

- Execute PLAN-027 checkpoint 1 and completely review it before checkpoint 2.

## 2026-08-01 — SPEC-011 v0.1.0 accepted

### Completed

- SPEC-011 fixes the Public primitive `fixedValue` contract, exact compiler
  and manual-definition diagnostics, unchanged controlled runtime/Ajv boundary,
  rank-30 Angular fixed renderer and independent Standard semantics.
- Review 220 corrected eight contract, accessibility, localization,
  compatibility, indexing and onboarding findings. Cycle 4 repeated all
  seventeen areas and accepted-state reconciliation with zero findings.
- Formatting, documentation verification (318 documents/1007 local links) and
  `git diff --check` pass after the accepted-state reconciliation.
- SPEC-011 v0.1.0 is Accepted and promotes no broader D-036 scope.
- No code, dependency, package version, release, commit, push or external state
  changed during this normative checkpoint.

### Next

- Draft and completely review PLAN-027 before implementation.

## 2026-08-01 — D-036/M25 architecture accepted

### Completed

- Ricard accepted review 218's dedicated static fixed presentation and the
  bounded compile-time `const`/string-`enum` coherence rule.
- ADR-028 revision 0, ADR-005 revision 6 and ADR-022 revision 3 were reviewed
  coordinately; review 219 cycle 2 repeated all fourteen areas with zero
  findings and accepts the architecture.
- D-036 is promoted only for the primitive M25 slice. Broader readonly,
  hidden, object/array `const`, defaults, implementation, version and release
  scope remain inactive.
- Current-state reconciliation passes formatting, documentation verification
  (316 documents/1001 local links) and `git diff --check` with zero findings.
- No code, dependency, package version, commit, push or external state changed
  during this architecture checkpoint.

### Next

- Draft and completely review SPEC-011 before preparing any implementation
  plan.

## 2026-07-31 — D-036 selected as the M25 candidate

### Completed

- Ricard selected D-036 `const` and fixed-value presentation as the next
  functional candidate after M24.
- Review 218 cycle 1 found a bounded primitive slice viable without changing
  application ownership, operations or validator replacement.
- The review recommends a dedicated static fixed renderer that shows actual
  controlled state, emits no operations and preserves Ajv assertion.
- No ADR, SPEC, plan, implementation, dependency, version, commit, push or
  external mutation is authorized by this selection.

### Next

- Accept or revise the fixed-presentation architecture and the recommended
  compile-time rejection of `const`/`enum` contradictions.

## 2026-07-30 — PLAN-026 and M24 completed

### Completed

- The bounded D-037 slice now normalizes, validates and independently projects
  `email`, `date` and `date-time` across core, the private Ajv validator,
  Angular, Standard and the shared reference platform.
- Final cycles corrected one onboarding omission and one strictly typed
  Standard baseline fixture.
- Review 217 cycle 4 repeated the complete applicable matrix with zero
  findings: frozen install, 313 documents/993 links, lint, types, builds, 705
  tests, package/source/policy/security checks, 550 boundaries and 16 Chromium
  cases.
- PLAN-026 revision 0 and M24 are complete. Package versions and published M23
  artifacts remain unchanged; no commit, push, release or external mutation
  occurred.

### Next

- Review Deferred functional candidates and select the next milestone before
  drafting another normative or implementation document.

## 2026-07-30 — PLAN-026 checkpoint 4 completed

### Completed

- One shared semantic-contact scenario demonstrates `email`, `date` and
  timezone-preserving `date-time` behavior in Angular and Standard.
- Review cycles corrected a stale scenario count, the exact conformance-oracle
  boundary and ambiguous accessible E2E locators.
- Review 216 cycle 5 passed 44 shared-scenario tests, 26 Angular-shell tests,
  55 Standard-shell tests, 550 import boundaries and both complete Chromium
  suites with zero findings.
- Clarification of the historical checkpoint-2 entry: exact
  `ajv-formats@3.0.1` is development/conformance tooling; runtime uses the
  attributed browser-safe ESM subset.

### Next

- Execute PLAN-026 checkpoint 5 and repeat the complete M24 review until one
  full pass has zero findings.

## 2026-07-30 — PLAN-026 checkpoint 3 completed

### Completed

- Angular and Standard independently project `email`, `date` and the textual
  timezone-preserving `date-time` fallback.
- Enum select precedence, exact DOM-value emission and controlled runtime
  behavior remain unchanged.
- Review 215 cycle 1 passed all 107 Angular tests, all 54 Standard tests and
  both target builds with zero findings.

### Next

- Add and completely review the shared M24 reference scenario and Chromium
  evidence.

## 2026-07-30 — PLAN-026 checkpoint 2 completed

### Completed

- The private validator owns exact `ajv-formats@3.0.1`, registers only the
  selected formats in full mode and emits existing immutable `format` issues.
- Cycle 1 found console warnings for unregistered formats; fixed
  `logger: false` preserves tolerant no-console behavior.
- Review 214 cycle 2 passed types, 11 validator tests, build, package smoke and
  manifest/lock inspection with zero findings.

### Next

- Implement PLAN-026 checkpoint 3 independently in Angular and Standard.

## 2026-07-30 — PLAN-026 checkpoint 1 completed

### Completed

- Core now exports the Experimental `StringSemanticFormat` contract and
  normalizes `email`, `date` and `date-time` without validating data.
- Descriptor-safe diagnostics and direct, nested, collection-template,
  nullable, enum and local-reference propagation are covered.
- Manual string definitions accept only the selected formats.
- Review 213 cycle 1 passed formatting, strict types, build and all 459 core
  tests with zero findings.

### Next

- Implement PLAN-026 checkpoint 2 in the private reusable Ajv validator.

## 2026-07-30 — M24 normative gates completed

### Completed

- Review 209 promoted only D-037 `email`, `date` and `date-time` after one
  complete zero-finding pass.
- ADR-027 revision 0 coordinates ADR-005 revision 5 and ADR-022 revision 2;
  review 210 passed all twelve areas and accepted the architecture.
- SPEC-010 v0.1.0 and PLAN-026 revision 0 passed reviews 211–212 with zero
  findings and are Accepted/Approved respectively.
- No implementation, package version, release, publication, commit, push or
  external mutation occurred in this checkpoint.

### Next

- Execute PLAN-026 checkpoint 1: core contract, compiler and conformance.

## 2026-07-30 — PLAN-025 and M23 completed

### Completed

- Review 208 cycle 1 corrected the M23 live verifier, froze M19 historical
  consumer tuples, reconciled obsolete M21 alias expectations and fixed the
  explicit M23 security-audit invocation.
- Ricard authorized one exact historical-policy exception for the benign
  pnpm-store path in blob `8edc2b93`, review 132. Tests prove every other local
  home-path occurrence remains rejected.
- Review 208 cycle 4 repeated exact M23/M19/M21 registry evidence, all eight
  M23 consumers, the frozen local/tooling/security matrix and both Chromium
  reference suites with zero findings.
- PLAN-025 revision 0, checkpoint 16, M23 and the promoted D-043 slice are
  complete. No commit, push, Git tag, GitHub Release, later npm release or
  backup deletion occurred.

### Next

- Select the next functional capability before drafting a new SPEC, ADR or
  implementation plan.

## 2026-07-30 — Checkpoint 15 token restrictions completed

### Completed

- Ricard executed only
  `npm access set mfa=publish @rabassoft/schema-engine-angular-aria`.
- Fresh npmjs.com observation confirms Angular Aria and the previously verified
  core/base packages all select “Require two-factor authentication and disallow
  bypass 2fa tokens.”
- All three packages remain public with exact stage-only trusted publishers.
  Authenticated identity remains `ricardrabasso` and the token list remains
  empty.
- Aliases remain core/base `next/latest: 0.4.1` plus pilot
  `next/latest: 0.2.1`.
- Review 207 cycle 1 accepts the scoped transition with zero findings and
  completes checkpoint 15. No unrelated npm, Git or GitHub state changed.

### Next

- Decide only checkpoint 16's complete read-only final closure. It grants no
  later release or external mutation.

## 2026-07-30 — Base Angular token policy restricted

### Completed

- Ricard executed only
  `npm access set mfa=publish @rabassoft/schema-engine-angular`.
- Fresh npmjs.com observation confirms base Angular selects “Require two-factor
  authentication and disallow bypass 2fa tokens.”
- Core remains strict; Angular Aria remains on the previous
  bypass-token-compatible policy. All three packages remain public with exact
  stage-only trusted publishers.
- Authenticated identity remains `ricardrabasso`, the token list remains empty
  and aliases remain core/base `next/latest: 0.4.1` plus pilot
  `next/latest: 0.2.1`.
- Review 206 cycle 1 corrects stale STATUS verification counts; cycle 2 accepts
  the complete repeated review with zero findings.

### Next

- Decide only the Angular Aria package's immediate mutation to “Require
  two-factor authentication and disallow bypass 2fa tokens.”

## 2026-07-30 — Core package token policy restricted

### Completed

- Ricard executed only
  `npm access set mfa=publish @rabassoft/schema-engine` and completed npm's
  interactive authentication.
- Fresh npmjs.com observation confirms the core package selects “Require
  two-factor authentication and disallow bypass 2fa tokens.”
- Core remains public with its exact stage-only trusted publisher. Base Angular
  and Angular Aria remain public with unchanged trusted publishers and the
  previous bypass-token-compatible policy.
- Authenticated identity remains `ricardrabasso`, the token list remains empty
  and aliases remain core/base `next/latest: 0.4.1` plus pilot
  `next/latest: 0.2.1`.
- Review 205 cycle 1 accepts the scoped transition with zero findings. No
  unrelated npm, Git or GitHub state changed.

### Next

- Decide only the base Angular package's immediate mutation to “Require
  two-factor authentication and disallow bypass 2fa tokens.” Angular Aria
  remains separately gated.

## 2026-07-30 — Checkpoint 15 token-policy preflight accepted

### Completed

- Ricard authorized only checkpoint 15's authenticated read-only package-access
  and token preflight.
- npm CLI and npmjs.com confirm identity `ricardrabasso`, account 2FA mode
  `auth-and-writes`, verified `ricard@rabassoft.com` email and zero account/
  organization tokens.
- Core, base Angular and Angular Aria remain public and each retains exactly one
  stage-only trusted publisher for `rabassoft/schema-engine`,
  `npm-publish.yml`, environment `npm-publish`.
- All three packages currently select the policy that permits either 2FA or a
  granular access token with bypass 2FA.
- Review 204 cycle 1 corrects the stale ROADMAP gate, cycle 2 corrects review
  formatting and cycle 3 accepts the complete repeated read-only review with
  zero findings.
- Fresh post-preflight registry observation preserves core/base
  `next/latest: 0.4.1` and pilot `next/latest: 0.2.1`.
- No package setting, token, access, trusted publisher, alias, publication, Git
  or GitHub state changed.

### Next

- Decide only the core package's immediate mutation to “Require two-factor
  authentication and disallow bypass 2fa tokens.” Base Angular and Angular
  Aria remain separately gated.

## 2026-07-30 — Core latest transition observed

### Completed

- Ricard executed only the separately authorized core `latest` transition.
- Fresh authenticated observation returns core/base `next/latest: 0.4.1` and
  pilot `next/latest: 0.2.1`, closing the mixed window.
- A fresh core `@latest` tarball is 217599 bytes and byte-identical to the
  selected protected-main candidate, with SHA-512
  `7a2f641fbf6bea6f217987bd67883fa5e7654fd60f32db51b1d73998cb8e09f7885cf9bb5a02e046138d9d83558038b173490229a51da89bb6ea11bddffb6592`.
- All eight exact/`next`/`latest`/unqualified lower/current consumer
  invocations pass native and pilot partial compilation, typecheck, unit test,
  production build and Chromium E2E.
- Fresh audit verifies 15 registry signatures and 6 attestations.
- Review 203 cycle 1 corrects accepted review 202's stale pending outcome plus
  stale root onboarding and current-state preflight text.
- Review 203 cycle 2 repeats every applicable area with zero findings and
  then corrects the stale current objective before the complete cycle 3 review.
- Review 203 cycle 3 repeats every applicable area with zero findings and
  accepts checkpoint 14.
- Formatting, 296-document/963-link documentation, lint, 41 release-tooling
  tests, 23 public-policy tests, 777-file public-tree policy, workflow policy
  and diff checks pass.

### Next

- Decide only checkpoint 15's read-only package-access/token preflight. No
  restriction or token removal is authorized.

## 2026-07-30 — Base Angular latest transition observed

### Completed

- Ricard executed only the separately authorized base Angular `latest`
  transition.
- Fresh authenticated observation returns base Angular `next/latest: 0.4.1`,
  pilot `next/latest: 0.2.1` and core `next: 0.4.1`/`latest: 0.4.0`.
- A fresh base `@latest` tarball is 127734 bytes and byte-identical to the
  selected protected-main candidate, with SHA-512
  `016138d763fcee7e80eebb3a0c1f05e39d96efea94a07ada4a48f1c16e3550b27531ed8f70da3e3b51627f3a7fd89c98afcf6ec5ad0889d7ddde4e59024f961a`.
- Review 202 cycle 1 corrects one stale release-state date before the complete
  repeated review.
- Review 202 cycle 2 passes the technical matrix, then corrects one final stale
  current-state question before the complete cycle 3 review.
- Review 202 cycle 3 repeats all applicable areas with zero findings and accepts
  checkpoint 13.
- Formatting, 295-document/960-link documentation, lint, 41 release-tooling
  tests, 23 public-policy tests, 776-file public-tree policy, workflow policy
  and diff checks pass.

### Next

- Decide only
  `npm dist-tag add @rabassoft/schema-engine@0.4.1 latest`.

## 2026-07-30 — Pilot latest transition observed

### Completed

- Ricard authorized only the exact pilot `latest` mutation.
- Fresh observation before executing it already returned pilot
  `latest: 0.2.1`; this task did not repeat the command.
- Review 201 cycle 1 verified a fresh `@latest` download byte-identical to the
  selected 29281-byte candidate, then found three stale documentation/policy
  claims.
- After correcting all three findings, review 201 cycle 2 passed the automated
  matrix but found and corrected two final current-state summary
  inconsistencies.
- Review 201 cycle 3 then repeats every applicable area with zero findings and
  accepts checkpoint 12.
- Core/base `next` remain `0.4.1` and `latest` remain `0.4.0`. The planned
  one-edge mixed window is preserved and no coordinated default evidence is
  claimed.
- Formatting, 294-document/957-link documentation, lint, 41 release-tooling
  tests, 23 public-policy tests, 775-file public-tree policy, workflow policy
  and diff checks pass.

### Next

- Decide only
  `npm dist-tag add @rabassoft/schema-engine-angular@0.4.1 latest`.

## 2026-07-29 — Pilot latest preflight passed

### Completed

- Ricard separately authorized only checkpoint 12's read-only preflight.
- Review 200 cycle 1 verifies authenticated identity, all three exact candidate
  bytes, signatures/attestations, metadata/access, current aliases, applicable
  consumers and mixed-window recovery with zero findings.
- `next` remains core/base `0.4.1` and pilot `0.2.1`; `latest` remains
  core/base `0.4.0` and pilot `0.2.0`.
- No registry, access, trust, token, Git or GitHub mutation occurred.
- Formatting, 293-document/954-link documentation, lint, 41 release-tooling
  tests, 23 public-policy tests, 774-file public-tree policy, workflow policy
  and diff checks pass.

### Next

- Decide only the exact pilot `latest` command:
  `npm dist-tag add @rabassoft/schema-engine-angular-aria@0.2.1 latest`.

## 2026-07-29 — Pilot checkpoint 11 completed

### Completed

- Ricard completed browser 2FA for only pilot stage
  `86d03e2d-3630-459d-8805-122e972f34b5`.
- Pilot `0.2.1` is public exactly and under `next`; all three `latest` aliases
  remain on M21.
- Review 199 cycle 1 corrected the explicit M23 invocation and transitive
  Vitest/Rolldown `@emnapi/*` strict-peer drift in the ephemeral M20 consumer
  generator. Cycle 2 verifies candidate-byte identity, exports/styles, peers,
  source/license, signature, exact protected-main provenance and all four
  exact/`next` native/pilot lanes with zero findings.
- The consumer-harness correction changes no public package, dependency,
  declaration, runtime behavior or supported peer range.
- Formatting, 292-document/951-link documentation, lint, 41 release-tooling
  tests, 23 public-policy tests, 773-file public-tree policy, workflow policy
  and diff checks pass.

### Next

- Decide the separately gated read-only checkpoint-12 preflight for only the
  pilot `latest` transition.

## 2026-07-29 — Base checkpoint 10 completed

### Completed

- The first authorized base approval stopped before mutation on per-operation
  npm 2FA. Ricard restored the expired session and completed browser
  authentication for only stage `8e81ef31-188c-4f32-8140-a7ee6af237c7`.
- Base Angular `0.4.1` is public exactly and under `next`; `latest` remains
  `0.4.0`.
- Review 198 cycle 1 verifies candidate-byte identity, integrity, packed core
  peer `^0.4.0`, framework peers, runtime dependencies, repository/source/
  license, signature, SLSA provenance from exact protected `main@028a98c` and
  exact/`next` consumers at Angular 22.0.6/22.0.7 with zero findings.
- Formatting, 291-document/948-link documentation, lint, 41 release-tooling
  tests, 23 public-policy tests, 772-file public-tree policy, workflow policy
  and diff checks pass.
- Pilot stage `86d03e2d-3630-459d-8805-122e972f34b5` remains unchanged and
  unapproved.

### Next

- Decide 2FA approval of only the exact pilot stage
  `86d03e2d-3630-459d-8805-122e972f34b5`.

## 2026-07-28 — Core checkpoint 9 completed

### Completed

- Ricard authorized approval of only core stage
  `86becb8b-9722-4a2d-aa5e-06678893c50a`.
- Although the CLI ended with a post-consumption `E404`, fresh registry state
  proves core `0.4.1` is public exactly and under `next`; `latest` remains
  `0.4.0`.
- Review 197 cycle 1 corrects stale pre-publication documentation policy; cycle
  2 verifies candidate-byte identity, integrity, public access,
  repository/source/license, registry signature, SLSA provenance from exact
  protected `main@028a98c` and exact/`next` clean consumers with zero findings.
- Formatting, 290-document/945-link documentation, lint, 41 release-tooling
  tests, 23 public-policy tests, 771-file public-tree policy, workflow policy
  and diff checks pass.
- Base stage `8e81ef31-188c-4f32-8140-a7ee6af237c7` and pilot stage
  `86d03e2d-3630-459d-8805-122e972f34b5` remain unchanged and unapproved.

### Next

- Decide 2FA approval of only the exact base Angular stage
  `8e81ef31-188c-4f32-8140-a7ee6af237c7`.

## 2026-07-28 — Replacement checkpoint 8 completed

### Completed

- Ricard separately approved environment `npm-publish`; run `30377052519`
  completed `stage` job `90336699234` in 1m58s.
- Review 196 cycle 1 verifies three exact replacement stage IDs and downloads.
  Every tarball is byte-identical to the selected review 194/195 candidate.
- Packed manifests, licenses, package-local Corresponding Source, isolated
  source rebuilds and security/rights checks pass.
- Core/base `0.4.1` and pilot `0.2.1` remain unpublished; `next`/`latest`
  aliases remain on core/base `0.4.0` and pilot `0.2.0`.

### Next

- Decide 2FA approval of only core stage
  `86becb8b-9722-4a2d-aa5e-06678893c50a`.

## 2026-07-28 — Replacement workflow awaits environment approval

### Completed

- Ricard authorized exact `npm-publish.yml` dispatch with `release=m23` and
  `source_commit=028a98cfb1c96c821b6233c82f688a416e987656`.
- Run `30377052519` targets that exact protected-main SHA.
- `verify-release` job `90335307910` passed all steps in 5m04s.

### In progress

- Stage job `90336699234` is `waiting` for separate authenticated approval of
  environment `npm-publish`. No replacement stage exists.

### Next

- Decide only the environment approval. After approval, observe the run and
  inspect/download all three stages before any package approval.

## 2026-07-28 — Replacement checkpoint-8 gate accepted

### Completed

- Review 195 cycle 1 corrected formatting; cycle 2 passes with zero findings
  after all obsolete stages were rejected.
- Reobserved exact protected `main@028a98c`, workflow, environment, branch
  controls, three stage-only trust relations, package authority and empty
  stage/version state.
- A fresh exact-main clone reproduces review 194's three candidate hashes and
  passes frozen offline install, build, readiness, neutral dry runs and focused
  policy checks.
- No workflow dispatch, environment approval, stage, publication, alias or
  token mutation occurred.

### Next

- Decide the exact replacement `npm-publish.yml` dispatch on `main` with
  `release=m23` and
  `source_commit=028a98cfb1c96c821b6233c82f688a416e987656`.

## 2026-07-28 — All obsolete M23 stages rejected

### Completed

- With Ricard's exact authorization, permanently rejected only Angular Aria
  stage `de129160-ae80-4a15-8f43-dbc64a6f25fb`.
- All three obsolete stage IDs now return `E404`. Core/base `0.4.1` and pilot
  `0.2.1` remain unpublished.
- Public `latest` and `next` aliases remain core/base `0.4.0` and pilot
  `0.2.0`. No workflow dispatch, stage approval or publication occurred.

### Next

- Repeat the complete checkpoint-8 pre-dispatch read-only gate. Present the
  exact replacement workflow dispatch only after that gate passes.

## 2026-07-28 — Obsolete base Angular stage rejected

### Completed

- The first authorized rejection attempt ended with an npm browser-auth
  completion `E404`; read-only observation confirmed that no mutation occurred.
- Retried the same exact authorized action and permanently rejected base
  Angular stage `bd1e0399-d41a-405c-8b24-dcc9a63eb761`.
- Its authenticated stage view now returns `E404`. Base Angular `0.4.1`
  remains unpublished and `latest`/`next` remain `0.4.0`.
- Angular Aria stage `de129160-ae80-4a15-8f43-dbc64a6f25fb` remains observable
  with unchanged metadata. No other npm mutation occurred.

### Next

- Decide permanent rejection of only the obsolete Angular Aria stage.
  Replacement workflow dispatch remains a separate gate.

## 2026-07-28 — Obsolete core stage rejected

### Completed

- With Ricard's exact authorization, permanently rejected only core stage
  `a748719f-7fe6-4c79-ac23-61e3ee8ffb25`.
- Its authenticated stage view now returns `E404`. Core `0.4.1` remains
  unpublished and `latest`/`next` remain `0.4.0`.
- Base Angular stage `bd1e0399-d41a-405c-8b24-dcc9a63eb761` and Angular Aria
  stage `de129160-ae80-4a15-8f43-dbc64a6f25fb` remain observable with
  unchanged metadata. No other npm mutation occurred.

### Next

- Decide permanent rejection of only the obsolete base Angular stage. Angular
  Aria rejection and replacement workflow dispatch remain separate gates.

## 2026-07-28 — Obsolete npm stages reobserved

### Completed

- Restored authenticated npm access as `ricardrabasso`.
- Exact authenticated views and downloads reproduce review 189's three stage
  IDs, metadata, sizes, SHA-1 and SHA-512 values without registry mutation.
- All three downloaded tarballs still differ from review 194's corrected
  selected SHA-512 values. Core/base `0.4.1` and pilot `0.2.1` remain
  unpublished.
- Public `latest` and `next` aliases remain core/base `0.4.0` and pilot
  `0.2.0`.

### Next

- Decide permanent rejection of only obsolete core stage
  `a748719f-7fe6-4c79-ac23-61e3ee8ffb25`. Base/pilot rejection and replacement
  workflow dispatch remain separate gates.

## 2026-07-28 — Review 194 evidence delivered

### Completed

- PR #24 merged exact head `e1afca6` as protected `develop@4a244b9`.
- Required run `30339984396`, job `90213156210`, passed in 5m06s; post-merge
  run `30345205617`, job `90229681030`, passed in 4m06s.
- Exact `main@028a98c` remains the merge base and ancestor of `develop`;
  corrected selected candidate evidence and npm remain unchanged.

### Next

- Ricard runs `npm login`. Then reobserve all three stage lists and candidate
  hashes read-only before deciding rejection of only the obsolete core stage.

## 2026-07-28 — Corrected protected-main candidates selected

### Completed

- PR #21 delivered review 193 as protected `develop@ed1cd2d`. PR #22 promoted
  it as `main@028a98c`; required run `30317202034` and post-merge run
  `30317547283` passed.
- PR #23 reconciled `main` as protected `develop@0933924`; required run
  `30318254173` and post-merge run `30318718752` passed. The protected trees
  are identical and `main` is an ancestor of `develop`.
- Review 194 cycle 1 corrected the isolated Playwright browser setup and cycle
  2 corrected a broad stale-action guard match. Cycle 3 passes two clean
  generations from exact protected `main`, full
  package/source/lower-current consumer/security evidence and policy checks
  with zero findings.
- The corrected candidates are selected publishable evidence. No stage was
  approved or rejected and no npm mutation occurred.
- A final read-only `npm stage list` returned `E401`; a fresh `npm login` is
  required before stage reobservation or rejection.

### Next

- Deliver review 194 documentation to protected `develop`; after CI, reobserve
  exact refs, restore npm authentication and decide rejection of the obsolete
  core stage separately.

## 2026-07-28 — Review 192 evidence delivered; promotion gate reconciled

### Completed

- PR #20 merged exact head `dc8db91` as protected `develop@84d72f9`. Required
  CI run `30314144955`/job `90135998121` passed in 4m51s; post-merge run
  `30314737637`/job `90137806877` passed in 5m03s.
- Review 193 cycle 1 corrected the stale evidence-delivery next action. Cycle 2
  verifies exact refs, CI, contracts and the durable post-delivery promotion
  boundary with zero findings.
- `main`, npm and all three existing stages remain unchanged.

### Next

- Deliver this documentation-only reconciliation to `develop`; after its CI
  passes, reobserve exact refs and decide protected-main promotion separately.

## 2026-07-28 — R189-F01 protected-main promotion readiness accepted

### Completed

- PR #19 merged exact head `80916f8` as protected `develop@e99193b`; required
  CI run `30312801163`/job `90131912990` passed in 4m52s and post-merge run
  `30313179969`/job `90133059320` passed in 4m53s.
- Review 192 cycle 1 corrected stale evidence-delivery state and cycle 2
  corrected formatting. Cycle 3 corrected one ambiguous phrase and cycle 4
  corrected its table formatting. Cycle 5 corrected the evidence-delivery
  order. Cycle 6 verifies exact refs, seven-commit promotion payload, active
  no-bypass ruleset, CI, contract boundaries and documentation with zero
  findings.
- No `main` PR, promotion, reconciliation or npm mutation occurred. All three
  existing stages remain unapproved and unrejected.

### Next

- Obtain authorization for the documentation-only commit, push and PR of review
  192 evidence to `develop`. After CI/merge, reobserve its exact head and
  decide protected-main promotion separately. npm remains separate.

## 2026-07-28 — Review 191 evidence delivery authorized

### In progress

- Ricard authorized autonomous scoped commit, push and draft PR delivery of
  review 191 evidence into protected `develop`.
- The scope is documentation-only: review 191 and reconciled STATUS, WORKLOG,
  ROADMAP, Deferred, release notes, plan and documentation index.
- Promotion to `main` and every npm mutation remain excluded.

### Next

- Commit with Rabassoft authorship, push
  `codex/m23-r189-develop-evidence`, open its draft PR to `develop` and observe
  required CI without promoting `main`.

## 2026-07-28 — R189-F01 protected develop rebuild accepted

### Completed

- Review 191 cycle 1 corrected stale delivery wording and compacted STATUS.
  Cycle 2 passes with zero findings from exact protected `develop@5e60796`.
- Two complete generations are byte-identical and equal review 190's canonical
  values. Candidate evidence records exact `sourceCommit`; all three neutral
  dry-runs pass.
- Frozen offline install, complete build, three-package Corresponding Source,
  security/rights, formatting, documentation, lint, 41 release tests, 23
  public tests, public-tree, workflow and diff checks pass.
- No push, `main` promotion or npm mutation occurred. All three stages remain
  unapproved and unrejected.

### Next

- Obtain explicit authorization for the scoped commit, push and protected PR of
  this evidence into `develop`. Promotion to `main` remains a later separate
  gate.

## 2026-07-28 — R189-F01 protected develop rebuild started

### In progress

- Ricard accepted PR #18 and authorized its protected merge. It merged as
  `develop@5e60796ac694f1d610e449683284707e1774571b`.
- Post-merge CI run `30311703680`, job `90128528176`, passed every step in
  4m56s.
- Local branch `codex/m23-r189-develop-evidence` starts from that exact
  protected commit for two clean deterministic candidate generations.
- All three npm stages remain unapproved and unrejected. `main`, stage state
  and the registry remain untouched.

### Next

- Generate and compare two clean M23 candidate sets from exact protected
  `develop`, then repeat the scoped local review. Promotion to `main` remains a
  separate gate.

## 2026-07-28 — R189-F01 draft PR required CI passed

### Completed

- Draft PR #18 exact head
  `2765df143c7f06c1e2c0ca58c8feee34e38d684f` is two commits ahead and zero
  behind protected `develop`, with clean merge state.
- Required CI run `30310547997`, job `90124902584`, passed in 5m08s.
- The remote scope contains exactly the 21 reviewed M23/R186–R190 files. No
  merge or npm mutation occurred.

### Next

- Decide formal acceptance of draft PR #18 and whether to authorize its
  protected merge. Stage rejection, rebuild/reselection and another workflow
  dispatch remain separate later gates.

## 2026-07-28 — R189-F01 draft PR opened

### Completed

- Created Rabassoft commit `efd8edf` with the reviewed M23/R186–R190 scope and
  pushed branch `codex/m23-checkpoint5-closure`.
- Opened draft PR #18 against protected `develop`. The PR records the
  cross-platform gzip root cause, tooling-only impact and complete local
  verification.
- No merge or npm mutation occurred. All three stages remain unapproved and
  unrejected.

### Next

- Observe required CI on draft PR #18. Merge, stage rejection,
  rebuild/reselection and another workflow dispatch retain separate gates.

## 2026-07-28 — R189-F01 protected delivery authorized

### In progress

- Ricard authorized the scoped Rabassoft commit, push and draft PR to protected
  `develop` for the accumulated reviewed M23/R186–R190 correction.
- The delivery includes historical-consumer verification fixes, exact
  checkpoint state/evidence, deterministic gzip tooling/tests and its accepted
  review. No unrelated runtime or API change is included.
- All three npm stages remain unapproved and unrejected. Merge, stage rejection,
  rebuild/reselection and another workflow dispatch remain separate gates.

### Next

- Commit as `Rabassoft <ricard@rabassoft.com>`, push the current branch, open
  the draft PR to `develop` and observe required CI without merging.

## 2026-07-27 — R189-F01 local correction reviewed

### Completed

- Candidate packing now preserves the `pnpm pack` TAR and replaces only its
  platform-specific gzip wrapper with deterministic pure-JavaScript output.
- Added exact `fflate@0.8.3` as an MIT-licensed development-only tool and a
  regression covering platform variants, fixed header metadata, payload
  preservation and idempotence.
- Two full temporary M23 generations are byte-identical. Normalized copies of
  the prior protected-main candidates equal new local output for all three
  packages, proving exact TAR preservation.
- Review 190 cycles 1–2 corrected documentation-evidence link and public-tree
  counts. Cycle 3 passes with zero findings: frozen offline install,
  formatting, documentation, lint, build, typecheck, 689 workspace tests, 41
  release tests, 23 public tests, package/source/security, 764-file public-tree,
  workflow and diff checks pass.
- All three npm stages remain unapproved and unrejected. No selected evidence,
  commit, push, PR, workflow, package, alias, token or settings mutation
  occurred.

### Next

- Obtain explicit authorization for scoped commit, push and protected PR of the
  correction. Rebuild/reselection and every stage rejection remain separately
  gated.

## 2026-07-27 — R189-F01 deterministic gzip correction started

### In progress

- Ricard selected the recommended recovery: preserve exact `.tgz` byte identity
  and make candidate gzip generation platform-independent.
- Local tooling/tests/review are authorized. Stage rejection, commit, push,
  protected delivery and another workflow dispatch remain separately gated.
- All three current stages remain unapproved and unrejected.

### Next

- Implement deterministic gzip normalization, add cross-platform regression
  fixtures and repeat the complete local release-tooling review.

## 2026-07-27 — PLAN-025 checkpoint 8 blocked by gzip byte drift

### Observed

- Ricard separately authorized environment `npm-publish`; exact run
  `30304490264` then passed stage job `90106410134` in 2m4s.
- Three stages exist for core/base `0.4.1` and pilot `0.2.1`, created by GitHub
  Actions trusted automation with automatic provenance. None is approved or
  rejected.
- Authenticated views/downloads prove every staged `.tgz` differs in compressed
  size and SHA-512 from the selected candidate.
- Extracted trees and uncompressed TAR bytes are exact across every pair. The
  mismatch is isolated to macOS/Linux gzip compression; the workflow log proves
  it generated the bytes npm retained.
- Review 189 cycle 1 records R189-F01 and blocks checkpoint 8 before any package
  approval.
- Final formatting, 282-document/921-link documentation, 762-file public-tree
  and diff checks pass with the blocked state recorded.

### Next

- Decide the recovery. Recommendation: preserve exact byte identity, reject
  stages only after separate authorization, normalize gzip generation across
  platforms, deliver/reselect through protected branches and repeat staging.

## 2026-07-27 — PLAN-025 checkpoint 8 exact workflow dispatched

### In progress

- Ricard separately authorized and launched only the reviewed workflow
  dispatch.
- GitHub run `30304490264` uses exact
  `main@4bcb6eabed76d8bc2fa877236d10b7831cbb6f00`; `verify-release`
  job `90105269180` passed in 4m44s.
- Stage job `90106410134` is waiting on the only pending deployment,
  environment `npm-publish@18549660922`, with reviewer `rabassoft` and no wait
  timer.
- No environment approval, stage, package approval, publication, alias or token
  mutation is authorized yet.

### Next

- Obtain Ricard's separate immediate approval for only the pending
  `npm-publish` environment deployment. npm stage approvals remain later gates.

## 2026-07-27 — PLAN-025 checkpoint 8 pre-dispatch gate passed

### Verified

- Review 188 cycle 1 found only formatting drift in
  `deferred-decisions.md`; it was corrected and the complete review restarted.
- Cycle 2 verifies exact remote `main@4bcb6ea` and `develop@6d00ed0`, common
  tree `45da570`, active protected-main workflow blob `4287042`, exact
  `npm-publish` reviewer/branch policy and all three stage-only trust relations.
- All selected candidate tarballs match their exact protected-main evidence;
  readiness passes, all stage lists remain `[]`, package access remains only
  `ricardrabasso: read-write` and all M23 versions remain absent with E404.
- Formatting, 281-document/919-link documentation, lint, 40 release tests, 23
  public tests, 761-file public-tree, workflow, readiness, three
  tarball-evidence and diff checks pass.
- No workflow dispatch, environment approval, stage, package approval,
  publication, alias or token mutation occurred.

### Next

- Obtain separate immediate authorization for only the exact M23 workflow
  dispatch. Environment approval remains a later separate external action.

## 2026-07-27 — PLAN-025 checkpoint 7 completed

### Completed

- Ricard authorized only the Angular Aria stage-only trusted-publisher relation
  and reports that the exact command completed.
- Core and base Angular were already post-observed with their exact stage-only
  relations. No staging or other npm mutation is authorized.
- Ricard repeated all three trust observations. Every package matches the exact
  repository, workflow, environment and stage-only permission; none permits
  direct publication.
- External read-only checks confirm all stage lists remain `[]`, all package
  access remains only `ricardrabasso: read-write`, and core/base `0.4.1` plus
  pilot `0.2.1` remain absent with E404.
- Review 187 cycle 1 passes the complete seven-area checkpoint boundary with
  zero findings. Checkpoint 7 is complete; no stage, approval, publication,
  alias, token, GitHub setting or repository mutation occurred beyond the
  three separately authorized trust relations.

### Next

- Complete the read-only checkpoint-8 pre-dispatch gate, then request separate
  authorization for the exact workflow dispatch.

## 2026-07-27 — PLAN-025 checkpoint 7 base Angular relation verified

### Completed

- Ricard authorized only the base Angular stage-only trusted-publisher
  relation and reports that the exact command completed.
- Core was already post-observed with its exact stage-only relation. No Angular
  Aria trust mutation is authorized.
- Ricard completed all three post-observations. Core and base Angular match
  their exact repository, workflow, environment and stage-only permission;
  Angular Aria remains `[]`.
- No unrelated package or setting drift was reported.

### Next

- Obtain separate immediate authorization for only the Angular Aria stage-only
  trusted-publisher relation.

## 2026-07-27 — PLAN-025 checkpoint 7 core relation verified

### Completed

- Ricard authorized only the core-package stage-only trusted-publisher
  relation and reports that the exact `npm trust github` command completed.
- Repeated agent reads wait indefinitely for a fresh interactive 2FA
  confirmation and were cancelled without mutation.
- Ricard completed the three mandatory post-observations. Core matches the
  exact repository, workflow, environment and stage-only permission; base
  Angular and Angular Aria remain `[]`.
- No base Angular or Angular Aria trust mutation is authorized, and no
  unrelated package or setting drift was reported.

### Next

- Obtain separate immediate authorization for only the base Angular
  stage-only trusted-publisher relation.

## 2026-07-27 — PLAN-025 checkpoint 6 completed

### Observed

- Ricard authorized the external read-only npm/GitHub preflight; no trust,
  stage, approval, publication, alias, token or repository mutation was
  authorized or performed.
- Official npm requirements remain Node `22.14.0`/npm `11.5.1` for trusted
  publishing and npm `11.15.0` for staged publishing; exact Node `22.23.1` and
  npm `11.18.0` remain sufficient.
- GitHub is public with default `main`; remote refs remain exact at
  `main@4bcb6ea` and `develop@6d00ed0`, and the protected-main release workflow
  retains its exact stage-only OIDC shape.
- Anonymous npm reads return E404 for core/base `0.4.1` and pilot `0.2.1`.
- M19 exact immutable bytes and consumers pass. All M21 artifact verifiers
  confirm exact bytes/signatures/metadata and current aliases before reaching
  a local harness assertion.

### Corrected and verified

- Initial local `gh` and npm sessions required reauthentication before the
  authenticated preflight could continue.
- Review 186 cycle 1 found that PLAN-025's M19 alias commands conflicted with
  the accepted M21 alias transition, while the M21 consumer harness incorrectly
  required historical versions in current M23-prepared workspace manifests.
- Ricard approved the narrow correction. Candidate mode retains strict current
  manifest equality; registry-backed historical modes are independent, and the
  plan no longer treats moved M19 aliases as immutable M19 state.
- A first parallel retry collided on shared E2E port 4173. The complete
  corrected matrix was then restarted sequentially.
- Review 186 cycle 3 passes M19 exact plus M21 exact/`next`/`latest`/
  unqualified across bytes, signatures, aliases, lower/current native/pilot
  consumers, builds, tests and Chromium. Both contract findings are resolved.
- Ricard reauthenticated exact GitHub/npm identities. Cycle 4 verifies public
  package ownership/access, account 2FA, zero tokens/stages, exact aliases,
  ruleset/Actions/environment settings and zero Actions secrets/variables.
- Each `npm trust list` read requires a separate browser/2FA confirmation. One
  agent-started core query waited without approval and was cancelled without
  mutation.
- Ricard then ran all three package-specific trust reads sequentially with
  browser/security-key confirmation; core, base Angular and Angular Aria each
  returned exact `[]`.
- Review 186 cycle 5 repeated the complete checkpoint boundary with zero
  findings, resolved R186-F01 and accepted checkpoint 6. No trust, stage,
  approval, publication, alias, token, GitHub setting or repository mutation
  occurred.
- Final formatting, 279-document/915-link documentation, lint, 40 release
  tests, 23 public tests, 759-file public-tree, workflow and diff checks pass.

### Next

- Obtain immediate authorization for only the core-package checkpoint-7
  stage-only trusted-publisher relation. The other two packages remain
  separately gated.

## 2026-07-27 — PLAN-025 checkpoint 5 completed

### Completed

- Ricard authorized protected `develop`-to-`main` promotion, protected
  reconciliation back into `develop` and the exact clean rebuild; npm remains
  outside the authorization.
- Identified the checkpoint-4 closure documents and review 184 as a required
  protected-`develop` delivery precondition so the promoted source contains
  its own canonical state.
- Committed the exact eight-file closure as `7ff42dc`, pushed
  `codex/m23-checkpoint4-closure` and opened draft PR #14 into protected
  `develop`.
- Required CI `30250908564` passed in 3m51s; PR #14 then merged by squash as
  `develop@3ec69f3` and post-merge CI `30251210671` passed in 4m50s.
- Verified `main@7f22dbd` is an ancestor of exact `develop@3ec69f3` and opened
  draft promotion PR #15 with the required merge-commit topology.
- Detected that the promoted `STATUS.md` would have described PR #14 as
  pending. Kept PR #15 draft, delivered the durable correction through PR #16
  as `develop@e1b8349`, and passed required/post-merge CI.
- PR #15 reran required CI at the corrected head and merged with merge-commit
  topology as `main@4bcb6ea`; post-merge CI passed.
- PR #17 passed required CI and reconciled `main` into
  `develop@6d00ed0` with merge-commit topology; post-merge CI passed.
- Verified `main` is an ancestor of `develop` and both refs have exact tree
  `45da57055ade2bfb34d6b5acafbe1fd0d3d16a94`.
- Generated selected candidates twice from a clean checkout of exact protected
  `main@4bcb6ea`. Both generations and checkpoint-3/4 tarballs are
  byte-identical; evidence records that exact source commit.
- Corresponding Source, packed metadata/source, security, formatting,
  277-document/911-link documentation, workflow/public-tree policy, lint, 39
  release tests and 23 public/readiness/workflow tests pass.
- Review 185 cycle 1 recorded the corrected stale-state finding; closure
  validation found and corrected formatting drift; cycle 4 repeated all
  fifteen areas with zero findings and completed checkpoint 5.

### Next

- Obtain separate authorization for PLAN-025 checkpoint 6 read-only npm/GitHub
  preflight; no registry or repository mutation is authorized.

## 2026-07-27 — PLAN-025 checkpoint 4 completed

### Completed

- Ricard authorized the checkpoint-4 short-lived branch, scoped commit, push
  and protected PR; merge and the clean post-merge rebuild remain separately
  gated.
- Created `codex/m23-stage-only-publication` from the exact remote M22 squash
  `origin/develop@490c67a`.
- Confirmed that local `acc0d6c` and remote `490c67a` have the same tree, so the
  M23 branch preserves the reviewed worktree without duplicating the M22
  closure commit.
- Reviewed the exact 42-file scope against `origin/develop`; it contains only
  the accepted M23 documents, manifests, workflow and release tooling.
- Passed diff/format, 276-document/909-link documentation, workflow/public-tree
  policy, lint, 39 release tests, 23 public/readiness/workflow tests,
  metadata-only package comparison, packed-source verification and release
  security.
- Committed the exact scope as `38e3e07`, pushed
  `codex/m23-stage-only-publication` and opened draft PR #13 into protected
  `develop`.
- Added persistent delivery state as `1c9f14f`; required CI run `30223029548`
  passed at that PR head in 4m52s.
- The first push correctly failed closed while GitHub CLI was using
  `Ricard-Rabasso`; switched the active account to `rabassoft` as prescribed
  and the authorized push succeeded.
- Ricard separately authorized the ready transition and merge. PR #13 merged
  by squash as exact `develop@39a0d60`; post-merge CI run `30223266446` passed
  in 5m3s.
- Rebuilt from a clean checkout of the exact merge twice under Node `22.23.1`,
  npm `11.18.0` and pnpm `10.28.2`. Both clean generations and all three
  tarballs are byte-identical to checkpoint 3; evidence records the exact
  merge as both `baseCommit` and `sourceCommit`.
- Rebuilt all three Corresponding Source packages and passed lower/current
  native and Aria consumers, M20/SPEC-009 lanes, Chromium, packed-source,
  security, documentation, workflow and public-tree checks.
- Review 184 cycle 1 passed all twelve checkpoint areas with zero findings and
  completed checkpoint 4 without any `main` or npm action.

### Next

- Obtain separate authorization for PLAN-025 checkpoint 5 protected `main`
  promotion, reconciliation and exact clean rebuild; npm remains gated.

## 2026-07-25 — Isolated M22 closure delivered

### Completed

- Created `codex/m22-canonical-closure` at existing commit `acc0d6c` without
  switching away from the dirty M23 workspace.
- Pushed only that branch and opened draft PR #12 into protected `develop`.
- Verified that the PR contains the six M22 canonical-closure documentation
  files; no M23 worktree change was staged, committed or pushed.
- Required CI run `30168309902` passed in 5m10s; Ricard separately authorized
  ready transition and squash merge.
- PR #12 merged as `develop@490c67a`; post-merge CI `30168530231` passed in
  4m52s.
- Fetched the remote result and verified its tree exactly equals local
  `acc0d6c`. The M23 worktree remains uncommitted and unchanged.

### Next

- Obtain separate authorization for PLAN-025 checkpoint 4 branch, scoped
  commit, push and protected PR from `origin/develop@490c67a`.

## 2026-07-25 — PLAN-025 checkpoint 3 completed

### Completed

- Provisioned exact npm `11.18.0` and passed frozen offline installation against
  the populated global store; the restricted sandbox's implicit local store
  cannot materialize content and is not canonical project state.
- Ran the complete workspace, source, package, reference, browser and policy
  matrix before candidate generation.
- Generated core/base `0.4.1` and pilot `0.2.1` comparison candidates twice
  with identical SHA-512 values and `sourceCommit: null`.
- Generalized historical package/security verifiers for M23 and added an exact
  metadata-only comparison against selected M21 candidates. Inventories and
  every non-README/non-manifest byte remain identical.
- Rebuilt all three packages from Corresponding Source and passed lower/current
  native/pilot consumers, SPEC-009 behavior, M18 regressions, secrets/rights
  audit and workspace/neutral credential-free stage dry runs.
- Review 183 cycle 1 corrected four verifier/environment findings; cycle 2
  passed all sixteen checkpoint areas with zero unresolved findings.
- Performed no Git operation, real stage, registry write, GitHub action,
  approval, publication or provenance claim.

### Next

- Resolve the pre-existing local M22 closure commit `acc0d6c` through a
  separately authorized protected PR, then begin PLAN-025 checkpoint 4 from
  reconciled `develop`.

## 2026-07-25 — PLAN-025 checkpoint 2 completed

### Completed

- Prepared exact source-only core/base `0.4.1` and pilot `0.2.1` manifests,
  package-specific repository metadata, explicit peer floors and unchanged
  runtime/package contracts.
- Added truthful M23 release/onboarding state and made documentation checks
  reject wrong manifests, peers, repository paths and premature live
  provenance/publication claims.
- Converted the guarded GitHub workflow to exact npm `11.18.0`, complete verify
  coverage and deterministic tarball-only `npm stage publish`; direct publish,
  token fallback, cache and explicit provenance flags fail closed.
- Review 182 cycle 1 corrected five findings; cycle 2 passed all fourteen areas
  with zero unresolved findings. Formatting, docs, workflows, focused tests,
  public-tree policy, lint, package tests and typecheck pass.
- Generated no candidate and performed no Git/GitHub/npm mutation.

### Next

- After explicit external authorization, provision npm `11.18.0` and the
  missing pnpm offline-store material, then execute PLAN-025 checkpoint 3.

## 2026-07-25 — PLAN-025 checkpoint 1 completed

### Completed

- Added the frozen M23 package/tool/trust/order contract while preserving
  immutable M19/M21 descriptors and commands.
- Extended readiness and workflow policy for exact protected-main runtime
  identity, stage-only trust, no token fallback, exact tarballs and current
  manifests/workflow failing closed.
- Added deterministic future M23 dry-run preparation plus credential-free
  stage inspection, tarball hash/integrity, provenance/signature and no-drift
  evidence helpers.
- Review 181 cycle 1 corrected four policy/evidence/contract findings; cycle 2
  passed all twelve areas with zero unresolved findings. Focused tests,
  workflows, formatting, documentation, public-tree and diff checks pass.

### Next

- Implement and completely review PLAN-025 checkpoint 2 without generating
  candidates or performing Git/external actions.

## 2026-07-25 — PLAN-025 approved; checkpoint 1 started

### Completed

- Review 180 cycle 1 corrected five issues: exact-tarball staging,
  protected-main candidate selection, separate environment approval, the
  impossible source-SHA self-reference and missing executable M19/M21 live
  regressions.
- Cycle 2 repeated all eighteen areas with zero unresolved findings. PLAN-025
  revision 0 is Approved under the standing zero-finding rule.
- Approval authorizes only local checkpoint 1. No manifest, version, lockfile,
  workflow, candidate, Git, GitHub or npm action was authorized or performed.

### Next

- Implement and completely review PLAN-025 checkpoint 1.

## 2026-07-25 — M23 architecture accepted

### Completed

- Recorded Ricard's review-178 option A selection, promoting only M23 normative
  design.
- Drafted ADR-026 revision 1 and ADR-018 revision 7 for exact core/base `0.4.1`
  and pilot `0.2.1`, preserved `^0.4.0` peer floors, stage-only trust,
  dependency-first 2FA approvals, provenance and dependent-first aliases.
- Review 179 cycle 1 corrected four metadata/temporal/gate findings; cycle 2
  repeated all sixteen areas with zero unresolved findings. Both ADR revisions
  are Accepted under the standing zero-finding rule.
- No implementation, manifest, workflow, Git, GitHub or npm action was
  authorized or performed.

### Next

- Prepare and completely review PLAN-025.

## 2026-07-25 — D-043/M23 trusted-publication readiness reviewed

### Completed

- Compared the current fail-closed npm workflow, three public manifests and
  accepted ADR-010/018/026 boundaries with current official npm/GitHub/pnpm
  requirements.
- Review 178 cycle 2 passes with zero unresolved findings. It recommends
  option A: core/base `0.4.1` and pilot `0.2.1` as metadata-only PATCH releases,
  preserving `^0.4.0` peer floors and using a stage-only trusted publisher,
  package-by-package 2FA approval and automatic provenance.
- Kept options B (direct OIDC PATCH) and C (defer to a functional release)
  explicit. No option, version, ADR revision, manifest/workflow change,
  implementation or external action is promoted.

### Next

- Ricard selects review 178 option A, B or C. Option A is recommended.

## 2026-07-25 — PLAN-024/M22 protected closure published

### Completed

- Published the reviewed checkpoint-9 record through protected PR #9, squash
  `develop@049160e8`, required CI `30145579253` and post-merge CI
  `30146726717`.
- Promoted it through PR #10 and merge commit
  `main@7f22dbd03680f1195c5309427b5002bf447aace4`; required CI `30147039530`
  and post-merge CI `30147280131` passed.
- Reconciled `main` into `develop` through PR #11 and merge commit
  `develop@d4d44d43fcba4692baa0fdef6026793f4f93122f`; required CI
  `30147475634` and final push CI `30147686444` passed.
- Verified that `main` is an ancestor of `develop`, both branches have identical
  trees and the local `develop` baseline matched the exact remote head before
  this state-only documentation update. PLAN-024/M22 is now canonically
  complete. Package metadata, npm trusted publishing/provenance and
  private-backup deletion remain separately gated.

### Next

- Select and explicitly promote the next milestone or Deferred decision.

## 2026-07-22 — PLAN-024 checkpoint 9 and M22 completed locally

### Completed

- Repeated the final public-repository closure from a fresh anonymous clone and
  read-only APIs: sanitized history/content, Gitleaks, mapping, public access,
  GitHub controls, npm isolation and the complete verification matrix pass.
- Corrected live Angular tuple discovery to select the highest stable patch
  published coherently across all required Angular packages; added regression
  coverage for the observed staggered `22.0.8`/`22.0.7` publication.
- Reverified immutable M19 exact packages and all M21 exact/`next`/`latest`/
  unqualified consumers without npm or GitHub mutation. Stabilized the Angular
  reorder E2E on Beta's exact normalized identity after the closing matrix
  exposed its positional selector. Review 177 cycle 3 passes the corrected
  complete boundary with zero unresolved findings.
- Marked PLAN-024/M22 Completed with no active implementation task. The private
  recovery bundle and stash remain retained outside public refs; deletion and
  future package metadata/OIDC/provenance work remain separately gated.

### Next

- Publish this exact reviewed closure through the protected branch/PR flow to
  `develop`, promote it to `main` and reconcile `main` ancestry back into
  `develop`, each under its required explicit Git authorization.
- After protected publication, select and promote the next milestone or
  Deferred decision explicitly.

## 2026-07-22 — PLAN-024 checkpoint 8 completed

### Completed

- Published the cycle-10 closure through protected PR #3 and successful required
  and post-merge CI.
- Promoted `develop` through PR #4 using merge commit `bed5dfd`; required run
  `29933833612` and main push run `29934258635` passed.
- Reconciled `main` ancestry through PR #5 into `develop@c9b60f9`; required run
  `29934607607` and final push run `29935020561` passed.
- Verified identical long-lived trees, `main` ancestry inside `develop`, deleted
  short-lived branches and zero npm/settings/package/runtime drift. Review 176
  cycle 11 passes checkpoint 8 with zero unresolved findings.

### Next

- Obtain explicit authorization before beginning PLAN-024 checkpoint 9's full
  public-repository closure review.

## 2026-07-22 — PLAN-024 checkpoint 8 develop state closed

### Completed

- Published cycle-9 state as Rabassoft commit `1b8d48e` through protected PR #2.
- Required PR run `29916192003` passed in 4m55s; GitHub squash-merged exact
  `develop@5ffee20` and deleted the remote short-lived branch.
- Post-merge push run `29916533160` passed in 3m49s. Review 176 cycle 10 reports
  zero findings and no npm, setting, package or runtime mutation.

### Next

- Publish this cycle-10 closure follow-up, then promote the resulting exact
  `develop` tip to `main` with a protected merge commit and reconcile `main`
  ancestry back into `develop`, all under explicit authorization.

## 2026-07-22 — PLAN-024 checkpoint 8 published to protected develop

### Completed

- Published reviewed checkpoint-8 evidence as Rabassoft commit `e6bb6b5` on
  short-lived branch `codex/plan-024-checkpoint-8` and opened protected PR #1.
- Required PR run `29905263489` passed; after separate authorization GitHub
  squash-merged exact `develop@59f7122` and deleted the remote source branch.
- Push run `29912959904` passed its complete `verify` job in 4m58s. Review 176
  cycle 9 reports zero unresolved findings and no npm or setting mutation.

### Next

- Publish this state-only follow-up through a new protected PR into `develop`,
  then promote the exact integration tip to `main` and reconcile its merge
  ancestry back into `develop` under separate authorization.

## 2026-07-22 — PLAN-024 checkpoint 8 local evidence verified

### Completed

- Corrected review 176's authority summary to cover the separately authorized
  settings groups without broadening any authorization.
- Repeated the complete applicable local matrix: build, lint, strict types,
  workspace/reference tests, package/source smoke tests, release/publication
  tooling, public-tree policy, snippets, boundaries, docs, formatting,
  workflows and diff checks pass.
- Review 176 cycle 8 passes the complete settings and local evidence boundary
  with zero unresolved findings; npm and external settings were not mutated.

### Next

- Obtain explicit approval for the short-lived branch, reviewed commit/push and
  protected PR into `develop`; checkpoint 8 remains active until its evidence is
  published through the accepted protected flow.

## 2026-07-22 — PLAN-024 checkpoint 8 settings verified

### Completed

- Retained merge commits and squash merge, disabled rebase merge and enabled
  automatic deletion of merged short-lived branches under explicit approval.
- Reobserved the complete checkpoint-8 target: public/default/ref state,
  effective long-lived-branch rules, Actions/workflow permissions, protected
  environment without secrets, private reporting and merge topology.
- Review 176 cycle 7 passes the complete settings boundary with zero unresolved
  findings. No npm, trusted publisher, package, credential or release changed.

### Next

- Obtain explicit approval for the short-lived branch, reviewed commit/push and
  protected PR into `develop`; checkpoint 8 remains active until its evidence is
  published through the accepted protected flow.

## 2026-07-22 — PLAN-024 checkpoint 8 private reporting enabled

### Completed

- Reobserved disabled private vulnerability reporting plus exact refs, ruleset,
  Actions and environment state before the authorized mutation.
- Enabled only Private Vulnerability Reporting and verified it read-only.
- Confirmed Issues enabled and Discussions disabled already satisfy PLAN-024
  without mutation; every previous control and npm remain unchanged.
- Review 176 cycle 6 passes with zero unresolved findings.

### Next

- Obtain explicit approval for the final merge-settings group: retain merge and
  squash, disable rebase and delete merged short-lived branches.

## 2026-07-22 — PLAN-024 checkpoint 8 environment protected

### Completed

- Reobserved exact refs/ruleset/Actions controls, zero environments and sole
  eligible administrator `rabassoft`/`304027868` before the authorized mutation.
- Created `npm-publish` environment `18549660922` with required Rabassoft review,
  self-review allowed, zero delay and custom branch restrictions.
- Added exactly one deployment branch policy `55295302` for `main`; verified no
  environment secret or variable exists.
- Recorded GitHub's standard administrator-bypass availability without claiming
  or changing it; review 176 cycle 5 verifies zero unrelated drift.

### Next

- Obtain explicit approval to enable private vulnerability reporting; Issues
  and Discussions already match the accepted target without mutation.

## 2026-07-22 — PLAN-024 checkpoint 8 Actions restricted

### Completed

- Reobserved exact refs, active ruleset, workflow permissions and all six
  workflow action uses before the authorized mutation.
- Retained Actions enabled, changed to selected-use only and required full-SHA
  pinning.
- Disabled broad GitHub-owned and verified-creator allowances; allowed only the
  reviewed exact checkout/setup-node SHA identities used by both workflows.
- Review 176 cycle 4 verified exact policy/allowlist and zero drift in refs,
  ruleset, workflow permissions, repository features, environments, security or
  npm.

### Next

- Prepare and obtain explicit approval for the protected `npm-publish`
  environment group; apply and verify no other setting.

## 2026-07-22 — Local operator-documentation boundary established

### Completed

- Kept non-secret GitHub settings, rules/check IDs, action SHAs and verification
  evidence in public project documentation for reproducibility.
- Added ignored `.local-docs/` for optional owner-specific paths, recovery
  procedures and password-manager/security-key references; prohibited real
  credentials, OTPs, private keys and recovery codes.
- Added the stable agent rule that local notes are non-canonical and require
  explicit task-scoped authorization before reading.
- Added a public-tree policy regression that rejects `.local-docs/` if tracked;
  excluded it from routine documentation traversal and verified its starter
  runbook is ignored with `0700`/`0600` permissions.

### Next

- Resume the separately gated Actions selected-use/full-SHA mutation after this
  documentation boundary passes its complete review.

## 2026-07-22 — PLAN-024 checkpoint 8 branch protection applied

### Completed

- Reobserved exact refs/check identity and zero existing rulesets immediately
  before the explicitly authorized mutation.
- Created active repository ruleset `19534784`, targeting only `main` and
  `develop` with required PR, strict GitHub Actions `verify`, resolved
  conversations, zero approvals, merge/squash only and no deletion,
  force-push or bypass.
- Verified identical effective rules on both branches, unchanged exact refs and
  no drift in repository, Actions, environment, vulnerability or npm state.
- Confirmed workflow defaults already meet PLAN-024's read-only/no-PR-approval
  target without mutation. Review 176 cycle 2 passes with zero findings.

### Next

- Obtain explicit approval to restrict Actions to selected GitHub-owned actions
  with full-SHA pinning; apply and verify only that next group.

## 2026-07-22 — PLAN-024 checkpoint 8 read-only preflight

### Completed

- Published checkpoint-7 state commit `64a1d15` atomically to public
  `main`/`develop`; both resulting GitHub CI runs passed completely.
- Observed zero repository rulesets and no classic protection on either branch.
  Confirmed exact successful check `verify` from GitHub Actions integration
  `15368` and current ruleset availability for the public organization repo.
- Observed read-only workflow defaults with PR approvals disabled, Actions still
  allowing all actions without SHA enforcement, zero environments, disabled
  private vulnerability reporting and unchanged repository/merge features.
- Review 176 cycle 1 passed the full preflight with zero findings and selected
  one ruleset for both long-lived branches as the strongest available first
  mutation. No setting or npm mutation occurred.

### Next

- Obtain explicit approval for the exact
  `long-lived-branch-protection` ruleset, apply only that mutation and verify its
  effective rules before any later checkpoint-8 group.

## 2026-07-22 — PLAN-024 checkpoint 7 corrective closure completed

### Completed

- Atomically fast-forwarded authorized closure commit `4b729df` to public
  `main`/`develop`; both hosted CI runs exposed only the same 5-second timeout
  in the iterative deep-collection stress test.
- Applied the approved targeted 15-second timeout without changing test depth
  or assertions. Five focused repetitions and the complete local matrix passed;
  corrective commit `329d1a4` was atomically published to both aligned refs.
- Corrected GitHub CI runs `29883272610` and `29883272641` passed. A fresh
  credential-free clone selected exact `329d1a4`; Gitleaks scanned 70 commits,
  public-tree/history policies passed 743 files and 1,817 path/blob pairs, and
  documentation passed 266 files/877 links with zero findings.
- Review 175 cycle 6 closes checkpoint 7. Repository settings/features and npm
  bytes, aliases and absent repository metadata did not drift.

### Next

- Perform checkpoint 8's read-only capability/settings preflight, then present
  each setting mutation group independently for explicit approval.

## 2026-07-22 — PLAN-024 checkpoint 7 public transition verified

### Completed

- Published corrective commit `3b415350` atomically to aligned private
  `main`/`develop`; both GitHub CI runs passed before exposure.
- Changed only `rabassoft/schema-engine` visibility from private to public under
  Ricard's explicit checkpoint-7 authorization. Exact refs, default branch,
  tags, repository features, merge settings and Actions settings did not drift.
- Verified anonymous API/HTTP/Git access and a fresh credential-free clone.
  Gitleaks scanned 68 commits with no leak; public tree/history policies passed
  742 files and 1,802 path/blob pairs with zero findings.
- Verified root AGPL/governance, `.ai-docs`, references, 265 documents/875 links,
  unchanged M21 npm integrity/aliases/metadata and the complete clean-clone
  workspace/package/source/reference matrix.
- Review 175 cycle 1 reconciled stale current private-state documentation and
  added regression guards; cycle 2 clarified that local recovery-stash objects
  are not public refs; cycle 3 isolated ignored browser-cache signatures; cycle
  4 repeated the complete public boundary with zero unresolved findings.

### Next

- Obtain separate approval for the checkpoint-7 closure commit and atomic
  fast-forward of both still-unprotected public branches from exact lease
  `3b415350627fbac423ce806231315e475de98f72`; then reverify anonymously and stop
  before checkpoint 8 settings.

## 2026-07-22 — PLAN-024 checkpoint 7 corrective preflight

### Completed

- Ricard authorized checkpoint 7's sole private-to-public visibility mutation.
- The private preflight stopped before mutation because accepted ADR-026 still
  carried its obsolete pre-PLAN-024 implementation-authorization header.
- Ricard authorized the corrective commit/push. Updated only the ADR status and
  added an exact stale-claim regression to `docs:check`.
- Review 174 cycle 2 repeated authority, refs/privacy, policies, package/npm
  gates, documentation, workflows, public-tree and diff checks with zero
  unresolved findings. Visibility, settings and npm remain unchanged.

### Next

- Atomically publish the corrective commit to both aligned private branches,
  reobserve it, then execute the already authorized sole visibility mutation.

## 2026-07-22 — PLAN-024 checkpoint 6 transition verified

### Completed

- Reobserved exact old remote leases, private/default-main state, authenticated
  Rabassoft authority and deterministic sanitized baseline `1431e45`.
- Created and verified an owner-only complete old-lineage bundle with SHA-256
  `5815447d5f19edddaa4988ae8be1cc0c12d767bbc1e0d80f28952374ae3c1b4e`;
  preserved the dirty checkpoint reversibly outside public refs.
- Atomically replaced only remote `main`/`develop` under their exact leases;
  both now select `1431e45`, with zero tags, private visibility and unchanged
  default `main`. Anonymous Git access remains unavailable.
- Adopted the verified remote lineage locally. Review 173 cycle 1 repeated
  Gitleaks, public tree/history, workflow/tool/readiness checks and the complete
  matrix from a fresh remote clone, then corrected one stale active plan-index
  phrase. Cycle 2 corrected two stale pre-transition STATUS claims; cycle 3
  repeated the complete applicable review with zero unresolved findings.
- No visibility, GitHub setting, npm package/alias, trusted publisher or
  provenance state changed.
- Ricard authorized the single closure commit and its atomic fast-forward;
  review 173 cycle 4 verifies both private long-lived branches and the local
  checkout at that closure, completing checkpoint 6.

### Next

- Present and explicitly authorize checkpoint 7 before changing only repository
  visibility from private to public; all settings and npm remain gated.

## 2026-07-22 — PLAN-024 checkpoint 5 completed

### Completed

- Created one owner-only replacement specification for the classified
  `macos-home-path`, recorded only its SHA-256 and replaced it with
  `<local-home>/` without printing or committing the private source.
- Pinned git-filter-repo v2.47.0 produced identical 65-entry maps in two fresh
  mirrors: 60 IDs unchanged, three exact content substitutions and two
  parent-only changes with author/date/message/topology preserved.
- Generated the complete public old/new map and one deterministic
  self-identifying evidence commit selected by both candidate long-lived refs.
- Review 172 cycles 1–2 corrected a verifier assumption about parent-only
  commit changes and the evidence commit's self-inventory. Cycle 3 repeated
  continuity, scans and the complete clean-clone matrix with zero unresolved
  findings.
- Candidate history/tree policies and Gitleaks pass with zero findings; npm
  remains intentionally fail-closed. Current/remote refs, visibility, settings,
  packages and npm remain unchanged.

### Next

- Present and immediately authorize PLAN-024 checkpoint 6 before creating its
  private recovery bundle, cleaning/adopting the current checkout or atomically
  replacing the two remote refs.

## 2026-07-22 — PLAN-024 checkpoint 4 completed

### Completed

- Cloned the exact private remote into a fresh owner-only mirror, froze
  `main`/`develop` at `a324d830`/`a594f733` and passed strict Git integrity.
- Pinned Gitleaks scanned 65 commits/approximately 6.25 MB with full redaction
  and no leak. Independent path/content checks retained exactly the
  preclassified review-132 macOS path and found no other prohibited content.
- Classified intentional loopback development endpoints, public Rabassoft
  identity, test-only addresses, generated/artifact inventory, largest blobs,
  binary state, licenses/notices, dependency rights, `.ai-docs`, reference apps
  and public package boundaries.
- Froze deterministic parent, commit/tree/author and object/path inventory
  hashes for 65 commits, 968 trees and 1,745 blobs. Review 171 cycle 1 passed all
  nine layers with zero unresolved findings.
- Verified the remote still private with unchanged refs/default branch. No
  remote write, history rewrite, setting, package or npm mutation occurred.

### Next

- Present and explicitly authorize PLAN-024 checkpoint 5 before creating its
  owner-only replacement specification or deterministic local sanitized
  candidate.

## 2026-07-22 — PLAN-024 checkpoint 3 completed

### Completed

- Created and normally pushed private baseline commit `300eb78`, preserving
  `main`, private visibility, default branch and all GitHub/npm settings.
- Review 170 cycle 1 reproduced a clean-checkout workflow defect: lint ran
  before internal declarations existed. Added build-before-lint ordering and a
  static regression guard in normal corrective commit `a594f73`, without amend
  or force.
- Verified exact remote `develop`
  `a594f7333c99c1eb73fac8089ae68bb495d45bbb` from a new detached worktree.
  Gitleaks scanned 65 commits/approximately 6.25 MB with no leak; publication
  tool fixtures, twelve policy tests, expected fail-closed lanes and the full
  docs/build/lint/types/tests/package/source/reference matrix passed.
- Review 170 cycle 2 closed with zero unresolved findings. `main` remains
  `a324d830270cea30ed62b44fdb1af333e7c85a2d`; the repository remains private
  with `main` as default.

### Next

- Present and explicitly authorize PLAN-024 checkpoint 4 before creating a
  fresh remote mirror clone or running its bounded read-only audit.

## 2026-07-22 — PLAN-024 checkpoint 2 completed

### Completed

- Acquired official Gitleaks v8.30.1 and git-filter-repo v2.47.0 outside the
  repository, verified their release/digest identities and pinned official
  checkout v7.0.1/setup-node v7.0.0 to full commits.
- Added isolated tool fixtures proving redacted positive/clean Gitleaks behavior
  and two identical two-commit rewrites with complete maps, preserved metadata/
  topology and no unrelated content drift.
- Added read-only CI and manual protected npm workflows plus twelve focused
  tests/static guards for triggers, exact pins/counts, permissions, source
  identity, OIDC isolation, lifecycle-free installs and readiness/publication
  order.
- Review 169 cycle 1 corrected four fixture/static-policy findings. Later clean
  detached verification found and corrected build-before-lint ordering; cycle 3
  repeated the complete checkpoint with zero unresolved findings. Default
  Gitleaks scanned 64 commits/approximately 6.24 MB with no leak.
- Frozen install, expected history/npm fail-closed modes, docs, format, lint,
  strict types, complete workspace tests/builds, package/source, release
  tooling, snippets, boundaries, Angular/Standard units and diff checks pass.
- No repository remote clone, Git ref/history, GitHub/npm setting, package,
  commit, push or publication mutation occurred.

### Next

- Present and explicitly authorize PLAN-024 checkpoint 3 before creating the
  reviewed Rabassoft commit or pushing `develop` to the still-private origin.

## 2026-07-21 — PLAN-024 checkpoint 1 completed

### Completed

- Added public security, contribution and conduct policies plus root onboarding
  links without opening external code contributions or claiming a support SLA.
- Added tested prospective-tree and reachable-history policy scanners with
  redacted findings, stale-documentation guards and a pure fail-closed npm
  trusted-publishing readiness evaluator.
- Confirmed the 729-file current candidate tree has zero findings, while the
  current history intentionally fails exactly once on the already classified
  historical review-132 local path and current M21 metadata remains incapable
  of trusted publication.
- Review 168 cycles 1–2 corrected four scanner/link/lint/history-coverage
  findings; cycle 3 repeated the complete checkpoint boundary with zero
  unresolved findings.
- Full formatting, docs, lint, types, tests/builds, package, release-tooling,
  snippets, boundaries, Angular/Standard unit and diff checks pass. No workflow,
  external tool, network, Git/GitHub/npm mutation, commit or push occurred.

### Next

- Obtain explicit PLAN-024 checkpoint-2 authorization before downloading and
  verifying official Gitleaks/`git-filter-repo`, resolving full action SHAs,
  adding workflows or running the isolated tool fixtures.

## 2026-07-21 — PLAN-024 approved for M22

### Completed

- Drafted PLAN-024 revision 0 to deliver the selected sanitized public-history
  architecture without combining repository work with package release work.
- Split local policies/tooling, pinned-tool acquisition, private commit/push,
  fresh-mirror audit, deterministic candidate, destructive ref replacement/
  local adoption, public visibility, GitHub settings and final closure into
  separately gated checkpoints.
- Added exact old/new mapping, immutable-package-source, solo-maintainer,
  workflow non-publish, anonymous verification and post-public incident
  boundaries.
- Review 167 cycles 1–2 closed twelve findings; cycle 3 repeated all sixteen areas
  with zero findings and approved revision 0 under the standing authorization.
- Performed no implementation, tool download, network/Git/GitHub/npm mutation,
  commit or push.

### Next

- Execute only PLAN-024 checkpoint 1 locally, complete its review, then stop for
  explicit checkpoint-2 tool/network authorization.

## 2026-07-21 — M22 repository architecture accepted

### Completed

- Recorded Ricard's selection of review-165 option A: preserve sanitized
  reachable history and publish `.ai-docs` after complete classification and
  sanitization.
- Drafted ADR-026 revision 0 and coordinated ADR-018 revision 6 without
  changing runtime, packages, versions, history or remote state.
- Fixed public-content, old/new commit mapping, branch/governance,
  solo-maintainer approval, least-privilege Actions, OIDC/provenance and
  fail-closed plan boundaries against current official npm/GitHub requirements.
- Review 166 cycles 1–2 closed nine findings; cycle 3 repeated all fourteen
  areas with zero findings and accepted both ADRs under the standing review
  authorization.
- Preserved the unrelated `angular.json` analytics opt-out and performed no
  implementation, commit, push, rewrite, workflow, visibility/settings or npm
  mutation.

### Next

- Prepare and completely review PLAN-024. Implementation and every destructive,
  Git or external action remain inactive.

## 2026-07-21 — D-043 promoted for M22 normative design

### Completed

- Accepted D-043 as the next milestone candidate and reviewed its preparation
  boundary without changing GitHub, npm, history, packages or implementation.
- Inspected all 62 reachable commits, author identity, branch/tag topology,
  sensitive filenames, largest blobs and credential patterns; the heuristic
  scan found no secret material but did identify one historical local path.
- Classified the 235 tracked `.ai-docs` files, stale default branch, absent
  public policy files, unprotected branches and permissive Actions settings as
  explicit sanitization/governance inputs rather than publication blockers to
  bypass.
- Review 165 cycle 1 recorded three documentation/readiness findings; cycle 2
  repeated the full boundary with zero findings and promoted only M22 normative
  design. Publication as-is is rejected.
- Preserved the unrelated `angular.json` analytics opt-out and performed no
  commit, push, history rewrite, workflow, visibility/settings or registry
  mutation.

### Next

- Ricard selects review-165 option A (preserve sanitized history, recommended)
  or B (clean public lineage); then draft ADR-026 with a coordinated ADR-018
  revision.

## 2026-07-20 — PLAN-023/M21 final closure completed

### Completed

- Reverified npm registry/tooling, `ricardrabasso`, verified contact,
  write-protected 2FA, Rabassoft ownership and read-write authority without
  exposing credentials or mutating external state.
- Repeated selected/live M21 byte, integrity, signature, metadata, access,
  alias, peer, export, source/license and security checks plus immutable M19
  package/source evidence.
- Repeated the frozen workspace, 689 tests, builds, packages, artifacts,
  independent source reconstruction, security, snippets, 540 boundaries,
  Angular/Standard units and 14 Chromium cases.
- Repeated lower/latest M18/M20 candidate consumers and all eight exact/
  `next`/`latest`/unqualified lower/latest native/pilot registry matrices at
  Angular `22.0.6`/`22.0.7` plus Aria/CDK `22.0.5`; all passed.
- Review 164 cycle 1 recorded the restricted-sandbox esbuild abort and
  corrected stale active mixed-window wording in root onboarding and release
  notes. Cycle 2 corrected closing-document formatting; cycle 3 restarted all
  eighteen areas, mapped all 27 SPEC-009 rows and passed with zero findings.
- Marked PLAN-023 revision 0 and M21 Completed and reconciled STATUS, ROADMAP,
  Deferred, ADR/documentation indexes and release history. No commit, push,
  registry write, GitHub/repository action, provenance or Deferred promotion
  occurred.

### Next

- Prepare a read-only prioritization review and ask Ricard to select the next
  milestone or Deferred capability.

## 2026-07-20 — PLAN-023 checkpoint 10 coordinated defaults completed

### Completed

- The first authorized checkpoint-10 read observed core already at
  `next/latest: 0.4.0`; Ricard's prior “hecho” had corresponded to running the
  exact core dist-tag command before the separately gated preflight completed.
- Performed no rollback or further registry mutation and switched immediately
  to fail-closed post-transition verification.
- Verified core/base `next/latest: 0.4.0` and pilot
  `next/latest: 0.2.0`, with exact selected bytes, integrity, registry
  signatures, public access, maintainers, manifests, peers, exports,
  source/license and provenance-disabled settings unchanged.
- Serialized all eight exact/`next`/`latest`/unqualified lower/latest native
  and pilot M20 consumer matrices; partial compile, typecheck, unit test,
  production build and Chromium smoke passed at Angular `22.0.6`/`22.0.7` plus
  Aria/CDK `22.0.5`.
- Review 163 cycle 1 records the procedural deviation and stale active state;
  cycle 2 restored explicit pinned M19 core history; cycle 3 repeated all nine
  post-transition areas with zero findings.

### Next

- Stop for separate authorization of checkpoint 11's complete final closure
  review. No registry, GitHub, repository or Git mutation is authorized.

## 2026-07-20 — PLAN-023 checkpoint 9 base-latest transition completed

### Completed

- Ricard ran the exact separately approved command moving only
  `@rabassoft/schema-engine-angular@0.4.0` to `latest`.
- Verified base `next/latest: 0.4.0` resolves to the selected 126,564-byte
  artifact with exact integrity and npm signature.
- Reverified base public access, sole expected maintainer, AGPL, core peer
  `^0.4.0`, Angular peer ranges, root export, `sideEffects: false`,
  source/license and absent repository/provenance metadata.
- Confirmed pilot remains `next/latest: 0.2.0`, core remains
  `next: 0.4.0`, `latest: 0.3.0`, and no package byte, access, maintainer,
  alias or settings value changed beyond the approved base transition.
- Preserved the planned mixed-window boundary: no `latest` or unqualified
  consumer evidence was run or accepted. Review 161 exact/`next` evidence
  remains applicable.
- Review 162 cycle 1 reconciled expected stale pre-transition documentation;
  cycle 2 repeated all eight post-transition areas with zero findings.

### Next

- Stop for separate authorization of checkpoint 10's read-only core `latest`
  preflight. The core dist-tag mutation and every other external action remain
  separately gated.

## 2026-07-20 — PLAN-023 checkpoint 9 pre-transition gate completed

### Completed

- Reproved npm `10.9.8`, the official registry, `ricardrabasso`, verified
  `ricard@rabassoft.com`, write-protected 2FA, Rabassoft owner authority and
  read-write access to all three public packages without recording credentials.
- Reverified all three exact M21 artifacts byte-for-byte with selected
  evidence, exact integrity, registry signatures, maintainers and AGPL; base
  `0.4.0` retains core `^0.4.0`, Angular `>=22.0.6 <23.0.0`, `tslib`, its exact
  root export and `sideEffects: false`.
- Confirmed the checkpoint-8 mixed state exactly: all three `next` aliases
  resolve to M21, pilot `latest: 0.2.0`, and core/base `latest: 0.3.0`.
- Serialized exact and `next` lower/latest M20 native/pilot consumers passed
  partial compile, typecheck, unit test, production build and Chromium smoke at
  Angular `22.0.6`/`22.0.7` plus Aria/CDK `22.0.5`.
- Review 161 cycle 1 corrected one overbroad ROADMAP stale-state expression;
  cycle 2 corrected review formatting; cycle 3 corrected a required release
  marker; cycle 4 stabilized the second literal marker; cycle 5 repeated all
  eight areas with zero findings. No dist-tag, package setting, GitHub,
  repository, provenance or Git mutation occurred.

### Next

- Stop for immediate approval of only
  `npm dist-tag add @rabassoft/schema-engine-angular@0.4.0 latest`. Core and
  every other external action remain separately gated.

## 2026-07-20 — PLAN-023 checkpoint 8 pilot-latest transition completed

### Completed

- Ricard ran the exact separately approved command moving only
  `@rabassoft/schema-engine-angular-aria@0.2.0` to `latest`.
- Verified pilot `next/latest: 0.2.0` resolves to the selected 28,618-byte
  artifact with exact integrity and npm signature.
- Reverified pilot public access, sole expected maintainer, AGPL, base peer
  `^0.4.0`, Angular/Aria/CDK ranges, root/styles exports, side effect,
  source/license and absent repository/provenance metadata.
- Confirmed core/base remain `next: 0.4.0`, `latest: 0.3.0` and no package byte,
  access, maintainer, alias or settings value changed beyond the approved pilot
  transition.
- Preserved the planned mixed-window boundary: no `latest` or unqualified
  consumer evidence was run or accepted. Review 159 exact/`next` evidence
  remains applicable.
- Review 160 cycle 1 corrected one overbroad ROADMAP stale-state expression;
  cycle 2 corrected the canonical release-review marker; cycle 3 repeated all
  eight post-transition areas with zero findings.

### Next

- Stop for separate authorization of checkpoint 9's read-only base Angular
  `latest` preflight. The base dist-tag mutation and every other external
  action remain separately gated.

## 2026-07-20 — PLAN-023 checkpoint 8 pre-transition gate completed

### Completed

- Reproved npm `10.9.8`, the official registry, `ricardrabasso`, verified
  `ricard@rabassoft.com`, write-protected 2FA, Rabassoft owner authority and
  read-write access to all three packages without recording credentials.
- Reverified the three exact M21 artifacts byte-for-byte with selected evidence,
  exact integrity, registry signatures, public access, maintainers, AGPL,
  manifests/peers/exports/styles/source and absent repository/provenance.
- Reverified immutable exact M19 bytes and defaults: core/base `latest: 0.3.0`
  and pilot `latest: 0.1.0`; M21 remains core/base `next: 0.4.0` and pilot
  `next: 0.2.0` with no settings drift.
- Serialized exact and `next` lower/latest M20 native/pilot consumers pass
  partial compile, typecheck, unit test, production build and Chromium smoke at
  Angular `22.0.6`/`22.0.7` plus Aria/CDK `22.0.5`. One transient registry
  `ENOTFOUND` retried successfully without affecting resolution.
- Review 159 cycle 1 passed all nine areas with zero findings. No dist-tag,
  package setting, GitHub, repository or provenance mutation occurred.

### Next

- Stop for immediate approval of only
  `npm dist-tag add @rabassoft/schema-engine-angular-aria@0.2.0 latest`. Base/
  core aliases and every other mutation remain separately gated.

## 2026-07-20 — PLAN-023 checkpoint 7 live pilot completed

### Completed

- Ricard ran the exact approved neutral publish command for
  `@rabassoft/schema-engine-angular-aria@0.2.0` under `next` without provenance.
- Verified the public artifact byte-for-byte against the selected 28,618-byte
  candidate, including exact SHA-512/integrity and npm registry signature.
- Verified public access, sole expected maintainer, AGPL license, exact base
  peer `^0.4.0`, Angular/Aria/CDK ranges, root/styles exports, styles/source
  boundary and absent repository/provenance metadata.
- Observed all three M21 packages exact and under `next`; core/base `latest`
  remain `0.3.0` and pilot `latest` remains `0.1.0`.
- Serialized exact and `next` lower/latest M20 consumers pass partial compile,
  typecheck, unit test, production build and Chromium smoke in native and pilot
  lanes at Angular `22.0.6`/`22.0.7` plus Aria/CDK `22.0.5`.
- Review 158 cycle 1 corrected three stale documentation-check/onboarding rules;
  cycle 2 repeated all ten areas with zero findings. No later registry, alias,
  setting, GitHub, repository or provenance mutation occurred.

### Next

- Stop for separate authorization of checkpoint 8's read-only pilot-`latest`
  preflight. The dist-tag mutation and every other alias/settings action remain
  separately gated.

## 2026-07-20 — PLAN-023 checkpoint 7 pre-publication gate completed

### Completed

- Reproved npm identity `ricardrabasso`, verified email, write-protected 2FA,
  Rabassoft owner authority and read-write access to all three packages without
  recording credentials.
- Downloaded live core/base `0.4.0` and confirmed byte identity, signatures,
  source/license metadata, `next: 0.4.0` and `latest: 0.3.0`.
- Verified selected pilot `0.2.0` at 28,618 bytes with exact SHA-512/integrity,
  source commit `07755b4`, base peer `^0.4.0`, frozen Angular/Aria/CDK ranges,
  root/styles exports and complete Corresponding Source.
- Confirmed pilot `0.2.0` returns `E404`; pilot remains public with
  `next`/`latest: 0.1.0` and no unrelated package setting changed.
- Lower/latest clean native and pilot consumers pass with the public core/base
  pair and selected pilot at Angular `22.0.6`/`22.0.7` plus Aria/CDK `22.0.5`.
  The isolated credential-free dry run reports 28,618 bytes, 15 files and exact
  integrity.
- Review 157 cycle 1 found a procedural fixed-port collision when lower/latest
  Chromium matrices ran concurrently. Cycle 2 serialized both complete matrices
  and passed all nine areas with zero findings. No publish, dist-tag, setting,
  GitHub, repository or provenance mutation occurred.

### Next

- Stop for immediate approval of only
  `npm publish ./rabassoft-schema-engine-angular-aria-0.2.0.tgz --access public
--tag next --provenance=false`. Every alias/settings action remains
  separately gated.

## 2026-07-20 — PLAN-023 checkpoint 6 live base Angular completed

### Completed

- Ricard ran the exact approved neutral publish command for
  `@rabassoft/schema-engine-angular@0.4.0` under `next` without provenance.
- Downloaded the public artifact unauthenticated and proved byte identity with
  the selected candidate: 126,564 bytes and exact SHA-512/integrity.
- Verified npm signature, public access, sole expected maintainer, AGPL license,
  exact ESM manifest, core peer `^0.4.0`, Angular peers, source boundary and
  absent repository/provenance metadata.
- Observed core/base `next: 0.4.0`, core/base `latest: 0.3.0` and unchanged
  pilot `next`/`latest: 0.1.0`.
- Exact and `next` clean consumers resolve the public core/base pair, compile
  and execute at Angular `22.0.6` and `22.0.7`.
- Review 156 cycle 1 corrected stale pre-publication documentation, ambiguous
  M19/M21 source attribution and an outdated Angular-endpoint description;
  cycle 2 repeated all ten areas with zero findings. No later registry, alias,
  setting, GitHub, repository or provenance mutation occurred.

### Next

- Stop for separate authorization of checkpoint 7's read-only pilot preflight.
  Pilot publication and every alias/settings action remain separately gated.

## 2026-07-20 — PLAN-023 checkpoint 6 pre-publication gate completed

### Completed

- Reproved npm identity `ricardrabasso`, verified email, write-protected 2FA
  and Rabassoft owner authority without recording credentials.
- Downloaded live core `0.4.0` again and confirmed byte identity, signature,
  source/license metadata, `next: 0.4.0` and `latest: 0.3.0`.
- Verified selected base Angular `0.4.0` at 126,564 bytes with exact SHA-512,
  source commit `07755b4`, core peer `^0.4.0`, aligned Angular peers and frozen
  Corresponding Source harness.
- Confirmed base `0.4.0` returns `E404`; base remains
  `next`/`latest: 0.3.0` and pilot remains `next`/`latest: 0.1.0`.
- Lower/latest-compatible clean native consumers pass with live core and the
  selected base tarball. Its credential-free isolated publish dry run reports
  126.6 kB, 114 files and exact integrity.
- Review 155 cycle 1 passed all nine areas with zero findings. No publish,
  dist-tag, setting, GitHub, repository or provenance mutation occurred.

### Next

- Stop for immediate approval of only
  `npm publish ./rabassoft-schema-engine-angular-0.4.0.tgz --access public --tag
next --provenance=false`. Pilot and every alias/settings action remain
  separately gated.

## 2026-07-20 — PLAN-023 checkpoint 5 live core completed

### Completed

- Ricard ran the exact approved neutral publish command for
  `@rabassoft/schema-engine@0.4.0` under `next` without provenance.
- Downloaded the public artifact unauthenticated and proved byte identity with
  the selected candidate: 218,187 bytes, exact SHA-512/integrity and 88 files.
- Verified npm signature, public access, sole expected maintainer, AGPL license,
  exact manifest/source boundary and absent repository/provenance metadata.
- Observed only core `next` move to `0.4.0`; core `latest` remains `0.3.0`, base
  remains `next`/`latest: 0.3.0` and pilot remains
  `next`/`latest: 0.1.0`.
- Exact and `next` core consumers compile and execute; both lower/latest-
  compatible Angular checks pass with the selected local base candidate.
- Review 154 cycle 1 corrected stale pre-publication docs and an unsafe mixed
  core/base `@next` onboarding example; cycle 2 corrected stale active
  documentation/link counts; cycle 3 corrected two remaining active routing/
  plan-header phrases; cycle 4 removed volatile active documentation/link
  counts. Cycle 5 passed all ten areas with zero findings. No later registry,
  GitHub, repository or provenance mutation occurred.

### Next

- Stop for separate authorization of checkpoint 6's read-only base Angular
  preflight. Base publication retains a later independent immediate gate.

## 2026-07-20 — PLAN-023 checkpoint 5 pre-publication gate completed

### Completed

- Ricard restored npm authentication; `npm whoami` now returns
  `ricardrabasso`, the verified email is `ricard@rabassoft.com`, 2FA is
  `auth-and-writes` and that account is Rabassoft owner with `read-write`
  authority over all three packages.
- Confirmed public access, the sole expected maintainer, AGPL licensing,
  signatures and absent repository/provenance metadata for the existing line.
- Confirmed exact M21 absence: core/base `0.4.0` and pilot `0.2.0` each return
  `E404`; no version or alias was created.
- Downloaded and verified immutable M19 bytes with both aliases: core/base
  remain `next`/`latest: 0.3.0`, pilot remains `next`/`latest: 0.1.0`.
- Rechecked selected core size, SHA-512, manifest, source/license boundary and
  exact source commit `07755b4cbe31098f86099db38c65930d52772fb5`.
- The first neutral rehearsal encountered only the pre-existing global-cache
  ownership problem. A fresh temporary cache plus empty user configuration
  accepted the exact command under `--dry-run` without credentials or registry
  mutation.
- Review 153 cycle 3 repeated all nine areas with zero findings. No publish,
  dist-tag, setting, GitHub, repository or provenance mutation occurred.

### Next

- Stop for immediate approval of only
  `npm publish ./rabassoft-schema-engine-0.4.0.tgz --access public --tag next
--provenance=false`. Later packages and every alias/settings action remain
  separately gated.

## 2026-07-20 — PLAN-023 checkpoint 5 preflight paused at authentication

### Observed

- Ricard authorized the external read-only core `0.4.0` publication preflight.
- npm CLI is `10.9.8` and `npm config get registry` confirmed exactly
  `https://registry.npmjs.org/`.
- `npm whoami`, profile, organization and package-access reads returned `E401`
  because the local npm session is invalid.
- The preflight stopped before package metadata, versions or tags were queried.
  No login, credential change, publication, dist-tag, setting or other registry
  mutation was attempted.

### Next

- Ricard runs `npm login --registry=https://registry.npmjs.org/` locally and
  confirms completion. Then resume the already authorized read-only preflight
  from identity; core publication remains separately gated.

## 2026-07-20 — PLAN-023 checkpoint 4 completed

### Completed

- Reviewed and committed 128 M20/M21 files as
  `07755b4cbe31098f86099db38c65930d52772fb5` with identity
  `Rabassoft <ricard@rabassoft.com>`; the independent `angular.json` analytics
  opt-out remained excluded.
- Pushed that exact commit to private `origin/develop`; local HEAD and the
  remote-tracking ref agree.
- Reinstalled a detached clean worktree from the frozen lockfile and offline
  store, then repeated artifacts, source reconstruction, security and neutral
  candidate dry runs.
- The clean core/base `0.4.0` and pilot `0.2.0` tarballs are byte-identical to
  checkpoint-3 inputs. Selected evidence records exact `baseCommit`,
  `sourceCommit`, sizes, SHA-512/integrity and `neutralDryRun: true`.
- Review 152 cycle 1 corrected missing ignored historical baselines in the
  clean environment; cycle 2 reconciled stale pre-selection documentation;
  cycle 3 passed the complete applicable review with zero findings.
- No registry read/write, authentication, publication, dist-tag, Git tag,
  GitHub Release, repository setting or provenance action occurred.

### Next

- Stop for separate checkpoint 5 authorization before the read-only npm
  preflight. Core publication retains its later independent immediate gate.

## 2026-07-20 — PLAN-023 checkpoint 3 completed

### Completed

- Repeated the frozen workspace, build, 689-test, package, artifact, source,
  security, reference and lower/latest native/pilot consumer matrix.
- Mapped all 27 SPEC-009 conformance rows plus its Public/Internal migration
  inventory without changing the completed M20 contract.
- Prepared the three ignored M21 dirty-tree candidates twice with identical
  sizes and SHA-512; evidence records Node/npm/pnpm, exact integrity,
  `sourceCommit: null` and no local username.
- Original and fresh neutral-directory basename-relative publish dry runs pass
  with `--access public --tag next --provenance=false` and no registry write.
- Review 151 cycle 1 found only stale pre-candidate active documentation; cycle
  2 repeated the complete applicable review and passed with zero findings.
- No lockfile, Git, registry, authentication, publication, tag or other external
  action occurred.

### Next

- Stop for explicit PLAN-023 checkpoint 4 authorization before scoped diff,
  commit/private push and clean committed-tree byte comparison.

## 2026-07-20 — PLAN-023 checkpoint 2 completed

### Completed

- Added candidate-truthful M21 `0.4.0` release notes with the exact core/base
  `0.4.0` plus pilot `0.2.0` line, complete SPEC-009 Public migration,
  compatibility, live-state model and immutable recovery.
- Reconciled root/package onboarding so source manifests remain distinct from
  the verified public M19 `0.3.0`/`0.3.0`/`0.1.0` line.
- Extended documentation checks to fail closed on stale source truth,
  premature publication/aliases, wrong versions/peers/orders, obsolete
  compatibility, Stable conflation and public-repository/provenance claims.
- Review 150 cycle 1 corrected ROADMAP source truth, exact recovery detail and
  semantic manifest/style verification; cycles 2–4 corrected stale selected-
  candidate wording and its exact artifact marker; cycle 5 passed all twelve
  areas with zero findings.
- Formatting/docs/lint, 23 tooling tests, three package-smoke tests, M19
  baseline and M21 packed/private-M18 checks pass. No candidate, lockfile, Git,
  registry or external action occurred.

### Next

- Execute and completely review PLAN-023 checkpoint 3 locally. Checkpoint 4,
  commit/push and every registry action remain separately gated.

## 2026-07-20 — PLAN-023 checkpoint 1 completed

### Completed

- Added the exact frozen M21 descriptor, manifest versions and packed peer
  contract for core/base `0.4.0` and pilot `0.2.0`.
- Generalized repeat-release evidence, package specifiers, source/security and
  M20 candidate/live consumer tooling while preserving M19 commands/history.
- Added a byte-identical M19 artifact/source/security baseline and exact M21
  candidate, exact, `next`, `latest` and unqualified script surfaces.
- Review 149 cycle 1 corrected a stale pilot smoke version, peer/link
  allowlisting and the offline-store execution environment; cycle 2 passed all
  twelve areas with zero findings.
- Formatting/docs/lint/typecheck/build, 689 tests, 23 tooling tests, package/
  dependency/artifact/source/security checks and lower/latest M20 native/pilot
  consumers pass. No lockfile, candidate, `.release/0.4.0`, Git or npm change
  occurred.

### Next

- Implement and completely review PLAN-023 checkpoint 2. Candidate preparation,
  checkpoint 4, Git and every registry action remain out of scope.

## 2026-07-20 — PLAN-023 revision 0 approved

### Completed

- Drafted the exact M21 delivery contract for core/base `0.4.0` and pilot
  `0.2.0`, preserving completed M20 and immutable M19 history.
- Fixed local/external authorization zones, dependency-first `next`, pilot/
  base/core `latest`, exact M19 baseline and credential-free recovery commands.
- Review 148 cycle 1 corrected four script, recovery, command-format and
  registry-baseline findings; cycle 2 repeated all sixteen areas and passed
  with zero findings.
- Approved local checkpoints 1–3 only. No implementation, manifest, lockfile,
  candidate, Git, npm or other external state changed.

### Next

- Implement and completely review PLAN-023 checkpoint 1. Checkpoint 4, Git and
  every registry action remain separately gated.

## 2026-07-20 — ADR-018 revision 5 accepted

### Completed

- Revised ADR-018 only for the exact M21 three-established-package release:
  core/base `0.4.0`, pilot `0.2.0` and Schema Engine peers `^0.4.0`.
- Fixed dependency-first `next` and pilot/base/core `latest` ordering with
  immutable partial-failure and recovery rules.
- Preserved licensing, Corresponding Source, private-repository metadata, 2FA,
  Experimental APIs, frozen compatibility ranges and external gates.
- Review 147 cycles 1–4 corrected authority metadata, credential-free recovery
  requirements, stale active state and formatting; cycle 5 repeated all
  fifteen areas and passed with zero findings.
- No manifest, lockfile, version, peer, dependency, candidate, implementation,
  Git, npm or other external state changed.

### Next

- Prepare and completely review PLAN-023. Its approval is required before local
  implementation; Git and npm actions remain separately gated.

## 2026-07-20 — M21 coordinated M20 release design promoted

### Completed

- Ricard selected review-145 option A: deliver completed M20 before another
  functional or framework milestone.
- Review 146 cycles 1–2 found six current-state/index gaps, two formatting
  defects and one stale phase statement; cycle 3 repeated fourteen areas and
  passed with zero findings.
- Promoted only ADR-018 revision 5 design for core/base Angular `0.4.0` and
  Angular Aria `0.2.0`, with Schema Engine peers `^0.4.0` and unchanged
  Angular/Aria/CDK ranges.
- Fixed ADR-018's stale M19 implementation-status metadata without changing its
  accepted revision 4 decision. Reconciled STATUS, ROADMAP, Deferred and
  indexes with the selected M21 gate.
- No manifest, lockfile, package, version, dependency, candidate,
  implementation, Git, npm or other external state changed.

### Next

- Draft and completely review ADR-018 revision 5. A release plan remains
  unauthorized until the ADR is accepted after a zero-finding pass.

## 2026-07-19 — Post-M20 milestone-selection review prepared

### Completed

- Compared the remaining demand-driven Deferred candidates against accepted
  contracts, restart conditions, product value, Public/package impact,
  maintenance cost and external gates.
- Review 145 cycle 1 found only review-record formatting; cycle 2 repeated the
  complete selection review and passed ten areas with zero findings, leaving
  every candidate unpromoted.
- Identified three coherent leading paths: coordinated Experimental delivery of
  M20, a first React adapter/reference shell, or a narrow static JSON Schema
  composition slice.
- Recommended delivering the already reviewed M20 value first because source
  Public Experimental behavior currently exceeds the published package line.
  No version, dependency, architecture, implementation, Git, registry or other
  external action was selected.

### Next

- Ricard selects path A, B, C or explicitly names another Deferred product
  priority. The selection authorizes only its promotion-readiness review.

## 2026-07-19 — PLAN-022 and M20 completed

### Completed

- Repeated the entire frozen PLAN-022 matrix under Node 22.23.1/pnpm 10.28.2,
  including workspace, package/source/artifact/security, M18/M20 lower/latest
  native/pilot and both independent reference browser lanes.
- Audited raw/normalized/manual contracts, diagnostics, stable keys/IDs,
  text/state/lifecycle, Public/Internal boundaries, package manifests, Deferred
  exclusions and the complete tracked/untracked dirty tree.
- Review 144 cycle 3 passed fourteen final areas and all 27 SPEC-009 rows with
  zero findings. Frozen install, 689 workspace tests, 562 focused core/base/
  Aria tests, 120 reference unit tests and 14 Chromium tests pass.
- Marked PLAN-022 revision 0 and M20 complete; reconciled SPEC/ADR indexes,
  ROADMAP, Deferred, onboarding and package README state. No dependency,
  version, release, Git, registry or other external mutation occurred.

### Next

- Prepare a post-M20 milestone-selection review over remaining demand-driven
  Deferred candidates; Ricard must choose the next product priority before any
  promotion, architecture or implementation begins.

## 2026-07-19 — PLAN-022 checkpoint 7 completed

### Completed

- Extended only the exact Public package/declaration allowlists and added a
  package-importing external Angular renderer consumer over the widened domain.
- Added dedicated frozen lower/latest M20 native and Angular Aria pilot clean
  consumers with partial declarations, strict types, DOM, production builds
  and Chromium from current temporary workspace tarballs.
- Preserved frozen M18/M19 regressions and added an explicit offline upper
  version to the general clean-consumer verifier; no registry/release mutation
  was used as evidence.
- Review 143 corrected narrowing, stable-identity location, format/lint,
  allowlist, offline-consumer and review-record formatting defects across four
  complete applicable restarts; cycle 5 passed all areas and all 27 SPEC-009
  rows with zero findings.
- Formatting, docs, lint, types, 689 tests, builds, package/source/artifact/
  security checks, 8 snippets, 540 boundaries, 120 reference unit tests and 14
  Chromium tests pass. Manifests, lockfile, versions and release state remain
  unchanged.

### Next

- Execute and completely review PLAN-022 checkpoint 8: repeat the entire frozen
  matrix and audit contracts, lifecycle, packages, Deferred scope, docs and the
  complete dirty-tree diff before completing M20.

## 2026-07-19 — PLAN-022 checkpoint 6 completed

### Completed

- Proved the unchanged four rank-`10` Angular Aria registrations over the exact
  shared recursive-local scenario and widened object/template domain.
- Added ordinary/item/template ID, native-equivalent semantics, locale,
  movement, removal/reinsertion and invalid-identity lifecycle evidence.
- Added a package-importing external renderer declaration consumer without
  exposing owner, item, snapshot or runtime state.
- Review 142 cycle 1 passed ten areas with zero findings. Base/pilot types and
  partial compilation, two Aria tests, dependency/package gates, snippets and
  the Angular reference production build pass; Aria production/package/style/
  lockfile diffs remain empty.

### Next

- Implement and completely review PLAN-022 checkpoint 7: exact Public/package
  allowlists, dedicated frozen offline M20 consumers and all 27 SPEC rows.

## 2026-07-19 — PLAN-022 checkpoint 5 completed

### Completed

- Added the exact private recursive-local scenario with ordinary object,
  item-root and nested object-template presentation plus two stable items.
- Implemented an independent recursive Standard projection with exact concrete
  IDs, per-item state, static label caching, reconciliation and teardown.
- Preserved focused Standard buffers across movement while restoring rejected
  intentions immediately; enabled existing embedded item actions only for the
  new scenario so browser evidence exercises movement.
- Added native Angular and Standard unit/DOM/Chromium parity evidence over the
  same authored input. Review 141 cycle 3 passed ten areas with zero findings;
  catalog, types, builds, snippets, 79 reference unit tests and 14 Chromium
  tests pass.

### Next

- Implement and completely review PLAN-022 checkpoint 6: Angular Aria local
  owner conformance, semantic equivalence and custom-renderer declarations.

## 2026-07-19 — PLAN-022 checkpoints 3–4 completed

### Completed

- Widened the existing Public Angular container definition/model/tester and
  entry/panel outlet domains to the exact generic core node/template union.
- Added only Internal static/concrete owner, definition/snapshot, stable address,
  generic claim, diagnostics and ID plumbing; no Public symbol or provider was
  introduced.
- Switched ordinary object, item-root and object-template hosts from direct
  child loops to their required local forests while preserving their fixed
  labels, support text, issues and actions.
- Added exact local IDs, static label-result reuse, local diagnostic context and
  retained move/remove/reinsert state/lifecycle coverage.
- Review 139 cycle 1 passed eight checkpoint-3 areas; review 140 cycle 2 passed
  ten checkpoint-4 areas with zero findings after correcting one semantic test
  expectation. Base Angular build/types and 106 tests pass.

### Next

- Implement and completely review checkpoint 5: the neutral recursive-local
  scenario, independent Standard projection and Angular/Standard semantic
  parity.

## 2026-07-19 — PLAN-022 checkpoints 1–2 completed

### Completed

- Implemented generic core presentation contracts and the explicit template
  alias while retaining unparameterized root compatibility.
- Compiled authored/default ordinary object, item-root and object-template
  forests with exact owner-local diagnostics, fallback, keys and deep freezing.
- Added valid/invalid serialized fixtures plus programmatic local safety,
  identity, manual-key, traversal, frozen-context and non-invocation coverage.
- Migrated repository-authored core manual definitions and generalized manual
  validation without changing runtime, operation, scope, validation, snapshot,
  value, baseline or collection-identity contracts.
- Review 137 cycle 2 passed ten checkpoint-1 areas and review 138 cycle 2 passed
  eight checkpoint-2 areas with zero findings after complete correction/review
  restarts. Core types, build, package smoke, 453 tests, conformance and diff
  checks pass.

### Next

- Implement and completely review PLAN-022 checkpoint 3: widen only the
  accepted Angular generic SPI and add Internal concrete-owner projection
  context without switching object/item host projection yet.

## 2026-07-19 — PLAN-022 revision 0 approved

### Completed

- Mapped accepted SPEC-009 to eight bounded core, Angular native, Standard,
  Angular Aria, package/consumer and final-review checkpoints.
- Review 136 replaced indirect M18/M19 consumer evidence with dedicated
  current-workspace lower/latest M20 lanes; cycle 2 passed fifteen areas with
  zero findings and approved revision 0.
- Reconciled current-state, roadmap, Deferred and documentation indexes. No
  code, dependency, version, Git or external action occurred before approval.

### Next

- Implement and completely review PLAN-022 checkpoint 1: generic core
  contracts, local compiler normalization/diagnostics and fixtures.

## 2026-07-19 — SPEC-009 v0.1.0 accepted

### Completed

- Defined optional local object/item presentation grammar with exact direct
  ownership, local order conflict, immutable defaults and atomic fallback.
- Closed the defaulted generic node/template definitions, owner-qualified
  static keys, manual-definition context and exact concrete stable-item IDs.
- Specified per-item state/lifecycle, mounted descendants, text-result reuse,
  minimal Angular SPI migration and mandatory native/Aria/Standard evidence.
- Review 135 cycle 1 corrected formatting/indexing and three wording defects;
  cycle 2 corrected accepted SPEC-008/SPEC-009 authority wording; cycle 3
  corrected stale current-gate language; cycle 4 reconciled root onboarding;
  cycle 5 corrected stale review authority/evidence wording; cycle 6 repeated
  all fourteen areas with zero findings and accepted v0.1.0.
- Reconciled STATUS, ROADMAP, Deferred/SPEC/ADR/documentation indexes and links.
  No plan, code, dependency, version, Git or external action occurred.

### Next

- Draft and completely review PLAN-022 for the accepted M20 contract before
  implementation.

## 2026-07-19 — ADR-025 revision 0 accepted

### Completed

- Designed one defaulted generic presentation family with an explicit template
  specialization and required local forests on nested object/item definitions.
- Fixed owner-local membership, qualified static keys, stable item-instance
  DOM/state identity, local fallback/manual validation and static text reuse.
- Widened only the accepted Angular SPI's generic node domain while retaining
  all item/snapshot/application authority in its Internal scoped context.
- Review 134 cycle 1 corrected the template text-definition domain and local
  section diagnostic identity; cycle 2 closed the provider/tester diagnostic
  ambiguity and malformed review row; cycle 3 corrected stale STATUS authority;
  cycle 4 repeated thirteen areas with zero findings and accepted ADR-025
  revision 0.
- Reconciled STATUS, ROADMAP, Deferred/ADR/documentation indexes and links. No
  SPEC, plan, code, dependency, version, Git or external action occurred.

### Next

- Draft and completely review SPEC-009 under accepted ADR-025 before preparing
  any implementation plan.

## 2026-07-19 — D-011/M20 local-layout promotion accepted

### Completed

- Reviewed the accepted nested-object, collection, presentation and Angular
  container contracts plus the implemented core/Angular/Standard seams.
- Accepted review 133 cycle 3 with zero findings, promoting only static local
  presentation forests over direct nested-object and item-template children.
- Kept data/runtime/scope authority unchanged and preserved workflow, actions,
  conditions, general theming, later frameworks and release work as Deferred.
- Recorded M20 as design-only in STATUS, ROADMAP, the Deferred register and the
  documentation index; no SPEC, plan, code, Git or external action occurred.

### Next

- Draft and completely review ADR-025, closing the recursive root/template type
  model, owner-qualified identity/fallback and Angular SPI migration before any
  SPEC-009 preparation.

## 2026-07-19 — PLAN-021 and M19 completed

### Completed

- Completed checkpoint 11 after review 132 cycle 4 repeated all eighteen
  final-release areas and all 22 SPEC-008 rows with zero findings.
- Recovered the exact frozen non-interactive install through the validated
  global offline pnpm store with zero downloads and no lifecycle scripts.
- Reconciled stale private/partial M19 language across active onboarding,
  release, roadmap, deferred and index documents; added fail-closed stale-state
  checks without rewriting historical WORKLOG entries.
- Reverified the byte-identical public core/base `0.3.0` and pilot `0.1.0`
  line, complete local/reference/candidate/live matrices and exact/
  `next`/`latest`/unqualified resolution without registry or Git mutation.
- Marked PLAN-021 revision 0 and M19 Completed with no active implementation
  task.

### Next

- Decide which Deferred capability or framework target, if any, to promote as
  the next milestone. No implementation, Git or external action is active.

## 2026-07-19 — PLAN-021 checkpoint 10 completed

### Completed

- Ricard moved only core `latest` to the exact inspected `0.3.0`, closing the
  planned mixed window.
- Reverified exact three-package bytes, integrity/signatures, public access,
  maintainers, metadata and coordinated aliases: core/base
  `next/latest: 0.3.0`, pilot `next/latest: 0.1.0`.
- Lower `22.0.6` and latest-compatible `22.0.7` native/pilot consumers pass
  strict installation, partial compilation, types, unit behavior, production
  build and Chromium through both `latest` and unqualified resolution.
- Review 131 cycle 1 passed all nine areas with zero findings; no unrelated
  registry or Git mutation occurred.

### Next

- Stop with no active implementation task for separate authorization of
  checkpoint 11's read-only complete final closure.

## 2026-07-19 — PLAN-021 checkpoint 10 pre-transition gate passed

### Completed

- Reverified npm identity, exact three-package bytes/integrity/signatures and
  the exact core default-transition target.
- Confirmed the checkpoint 9 mixed window remains unchanged: core
  `next: 0.3.0`, `latest: 0.2.0`; base `next/latest: 0.3.0`; pilot
  `next/latest: 0.1.0`.
- Reverified core public access, maintainer, manifest, source/license and absent
  repository/provenance. Review 130 cycle 1 passed all seven areas with zero
  findings; no registry mutation occurred.

### Next

- Ricard manually executes only
  `npm dist-tag add @rabassoft/schema-engine@0.3.0 latest`. After success,
  verify aliases/bytes before running `latest` and unqualified consumers.

## 2026-07-19 — PLAN-021 checkpoint 9 completed

### Completed

- Ricard moved only base Angular `latest` to the exact inspected `0.3.0`.
- Reverified base bytes, integrity/signature, access, maintainer, manifest,
  peers, source/license and absent repository/provenance.
- Confirmed pilot remains `next/latest: 0.1.0` and core remains
  `next: 0.3.0`, `latest: 0.2.0`; no unrelated registry drift occurred.
- Preserved the intentional dependent-first mixed window without running or
  accepting `latest`/unqualified consumer evidence. Review 129 cycle 1 passed
  all seven areas with zero findings.

### Next

- Stop with no active implementation task for separate authorization of
  checkpoint 10's read-only core default-transition preflight.

## 2026-07-19 — PLAN-021 checkpoint 9 pre-transition gate passed

### Completed

- Reverified npm identity, exact three-package bytes/integrity/signatures and
  the intended dependent-first base Angular transition target.
- Confirmed all three `next` aliases are exact, pilot `latest` is `0.1.0` and
  both established core/base `latest` aliases remain `0.2.0`.
- Reverified base public access, maintainer, manifest, peers, source/license and
  absent repository/provenance.
- Exact and `next` lower `22.0.6` and latest-compatible `22.0.7` native/pilot
  matrices pass through Chromium. Review 128 cycle 1 passed all eight areas
  with zero findings. No registry mutation occurred.

### Next

- Stop for immediate approval of only
  `npm dist-tag add @rabassoft/schema-engine-angular@0.3.0 latest`. After
  success, verify the intentional mixed window before checkpoint 10.

## 2026-07-19 — PLAN-021 checkpoint 8 completed

### Completed

- Reobserved pilot `next` and `latest` resolving to the exact inspected
  `0.1.0`; selected the no-write retention branch required by PLAN-021.
- Reverified exact public bytes, integrity, signature, access, maintainer,
  manifest, peers, root/style exports, license and absent repository/provenance.
- Confirmed core/base tags remain `next: 0.3.0` and `latest: 0.2.0` with no
  unrelated registry drift.
- Review 127 cycle 1 corrected deferred-register formatting; cycle 2 repeated
  all seven areas with zero findings. No `dist-tag`, publication, settings or
  Git mutation occurred.

### Next

- Stop with no active implementation task for separate authorization of
  checkpoint 9's read-only base Angular default-transition preflight.

## 2026-07-19 — PLAN-021 checkpoint 7 completed

### Completed

- Ricard published the exact selected Angular Aria pilot `0.1.0` under `next`.
- Unauthenticated evidence proves the public 28,192-byte tarball matches source
  commit `ce3ef3d`, SHA-512/integrity and signature; access, maintainer, peers,
  exports, six CSS properties, license/source and absent repository/provenance
  match the reviewed candidate.
- Observed `next: 0.1.0` and npm's automatically established
  `latest: 0.1.0` without tag mutation. Core/base stay `next: 0.3.0` and
  `latest: 0.2.0`.
- Corrected the live consumer runner so frozen tuple selection does not force
  offline registry installation; candidate mode remains offline.
- Exact and `next` lower `22.0.6` and latest-compatible `22.0.7` native/pilot
  lanes pass partial compilation, types, unit behavior, production build and
  Chromium. Review 126 cycles 2–3 corrected closing-document formatting and an
  ambiguous public-source line; cycle 4 repeated all nine areas with zero
  findings.

### Next

- Stop with no active implementation task for separate authorization of
  checkpoint 8's read-only pilot `latest` observation and retention branch.
  No registry or Git mutation is authorized.

## 2026-07-19 — PLAN-021 checkpoint 7 pre-publication gate passed

### Completed

- Reverified authenticated identity, organization ownership,
  `auth-and-writes` 2FA, live core/base exact bytes and coordinated `next`
  aliases; both established `latest` aliases remain `0.2.0`.
- Confirmed the pilot package remains absent and the selected 28,192-byte
  candidate is byte-reproducible with SHA-512 `4a1be718…58d54b8`, exact peers,
  root/style exports and six CSS properties.
- Repeated artifact/isolation/security checks and the offline Corresponding
  Source rebuild with zero downloads.
- Extended the consumer runner to accept a selected pilot tarball only in
  exact/`next` modes, then passed lower `22.0.6` and latest-compatible `22.0.7`
  native/pilot lanes in both modes through Chromium.
- Review 125 cycle 1 corrected the missing hybrid runner mode and recovered the
  neutral dry run from a root-owned global npm cache. Cycle 2 ran closing checks
  from the wrong directory; cycle 3 then found the stale previous documentation
  count; cycle 4 then exposed the stale review heading. Cycle 5 reconciled it,
  separated both contexts and repeated all nine areas with zero findings. No
  registry write occurred.

### Next

- Stop for immediate approval of only
  `npm publish ./rabassoft-schema-engine-angular-aria-0.1.0.tgz --access public --tag next --provenance=false`.
  After success, verify the pilot completely before checkpoint 8.

## 2026-07-19 — PLAN-021 checkpoint 6 completed

### Completed

- Ricard published the exact selected base Angular `0.3.0` candidate under
  `next`.
- Unauthenticated verification proves the public 122,465-byte tarball exactly
  matches source commit `ce3ef3d`, SHA-512/integrity and one npm signature;
  repository/provenance remain absent and access/maintainer are correct.
- Core/base both report `next: 0.3.0` and unchanged `latest: 0.2.0`; the Angular
  Aria pilot package remains absent.
- Exact and `next` live native consumers pass core execution plus strict base
  compilation at Angular `22.0.6` and `22.0.7`, including signature audits.
- Review 124 cycle 1 found and corrected stale current-state publication gates;
  cycle 2 passed all nine post-publication areas with zero findings. No
  pilot/tag/settings/GitHub/repository mutation occurred.
- Closing formatting, 204-file/698-link documentation checks, lint, all 13
  release-target tests and diff checks pass.

### Next

- Stop for explicit PLAN-021 checkpoint 7 authorization to run only the
  read-only Angular Aria pilot preflight. Pilot publication remains a later
  immediate gate.

## 2026-07-19 — PLAN-021 checkpoint 6 pre-publication gate passed

### Completed

- Reverified live core exact/`next` `0.3.0`, unchanged core `latest: 0.2.0`,
  absent base `0.3.0`, unchanged base tags and absent pilot package.
- Confirmed the selected 122,465-byte base candidate's SHA-512/integrity,
  source commit `ce3ef3d`, core peer `^0.3.0`, aligned Angular peers,
  distribution isolation and license/source contents.
- Rebuilt core/base Corresponding Source offline with the validated local pnpm
  store and zero downloads after the incomplete default store was rejected.
- Repeated clean lower Angular `22.0.6` and latest-compatible `22.0.7`
  consumers against live core plus the selected base candidate.
- Repeated the exact neutral basename-relative base dry run. Review 123 cycles
  1–2 recovered the store and narrowed one stale-state false positive; cycle 3
  passed all eight pre-publication areas with zero findings.
- No registry write or tag/access/provenance/GitHub/repository mutation
  occurred.

### Next

- Stop for immediate approval of only
  `npm publish ./rabassoft-schema-engine-angular-0.3.0.tgz --access public --tag next --provenance=false`.
  After success, verify base completely before checkpoint 7.

## 2026-07-19 — PLAN-021 checkpoint 5 completed

### Completed

- Ricard published the exact selected core `0.3.0` candidate under `next`.
- Unauthenticated verification proves the public 213,647-byte tarball exactly
  matches source commit `ce3ef3d`, SHA-512/integrity and one npm signature;
  repository/provenance remain absent and access/maintainer are correct.
- Core reports `next: 0.3.0` and unchanged `latest: 0.2.0`; base Angular stays
  wholly at `0.2.0` and the pilot name remains absent.
- Corrected the clean-consumer runner to permit live core specifiers while base
  Angular remains a selected tarball, then repeated exact and `next` lanes.
- Both lanes compile/execute core and base candidate consumers at Angular
  `22.0.6` and current latest-compatible `22.0.7`.
- Review 122 cycles 1–2 corrected the live-specifier runner and stale current
  state; cycle 3 passed all nine post-publication areas with zero findings. No
  other package, tag, access/provenance, GitHub or repository state changed.

### Next

- Stop for explicit PLAN-021 checkpoint 6 authorization to run the read-only
  base Angular preflight. Its publication remains a later immediate gate.

## 2026-07-19 — PLAN-021 checkpoint 5 pre-publication gate passed

### Completed

- Resumed after Ricard restored npm authentication; npm `10.9.8`, exact
  official registry and `ricardrabasso` identity pass.
- Verified `rabassoft` owner membership, `auth-and-writes` 2FA, read/write
  existing package authority and ability to create the absent scoped pilot.
- Confirmed all three target versions absent; core/base contain only `0.1.0`
  and `0.2.0`, with both `next`/`latest` aliases still at `0.2.0`.
- Reverified public `0.2.0` bytes against the frozen baseline and selected core
  `0.3.0` bytes/hash/integrity/source commit `ce3ef3d` locally.
- Repeated the exact basename-relative neutral core dry run. Review 121 cycle 2
  passed all nine pre-publication areas with zero findings.
- No package, tag, access, provenance, GitHub or other external state changed.

### Next

- Stop for immediate approval of only
  `npm publish ./rabassoft-schema-engine-0.3.0.tgz --access public --tag next --provenance=false`.
  After success, verify core completely before checkpoint 6.

## 2026-07-19 — PLAN-021 checkpoint 5 preflight paused at authentication

### Observed

- Ricard authorized the external read-only core publication preflight.
- `npm config get registry` confirmed exactly
  `https://registry.npmjs.org/`.
- `npm whoami` returned `E401 Unauthorized`; the preflight stopped fail-closed
  before organization, ownership, versions, tags or package metadata queries.
- No login, credential change, publication, dist-tag or other registry write
  was attempted.

### Next

- Ricard runs `npm login --registry=https://registry.npmjs.org/` locally and
  confirms completion; then resume the already authorized read-only preflight.

## 2026-07-19 — PLAN-021 checkpoint 4 completed

### Completed

- Reviewed and staged the exact 99-file M18/M19 scope while excluding the
  unrelated `angular.json` CLI analytics opt-out.
- Created private source commit `ce3ef3dd3f9154c95896bcefa22e31b4f293eda0`
  as `Rabassoft <ricard@rabassoft.com>` and pushed it to `origin/develop` after
  switching GitHub CLI to the `rabassoft` account.
- Rebuilt from the clean source commit with `pnpm prepare:release`; builds,
  frozen `0.2.0`, M19 artifacts, offline Corresponding Source, security and
  original/neutral dry runs pass.
- Proved all three clean candidates byte-identical to their checkpoint 3
  inputs and selected the same exact sizes, SHA-512/integrity and neutral
  basenames with `sourceCommit: ce3ef3d…`.
- Review 120 cycles 1–2 corrected the closing dirty-state description and one
  stale pre-commit verification; cycle 3 passed all eight areas with zero
  findings. No npm registry
  read/write, publication, tag/settings mutation, Git tag, GitHub Release or
  repository-setting action occurred.
- Restored `angular.json` unchanged. Checkpoint 4 closure documentation and its
  stale-state validation remain uncommitted because no second commit was
  authorized.

### Next

- Stop for explicit PLAN-021 checkpoint 5 authorization to run the read-only
  core registry preflight. Core publication requires a separate immediate
  approval after the preflight passes.

## 2026-07-19 — PLAN-021 checkpoint 3 completed

### Completed

- Completed the frozen local M19 matrix: offline install, formatting, docs,
  lint, types, 668 tests, builds, package/consumer/artifact/source/security,
  snippets, import boundaries and both independent Chromium lanes.
- Split frozen local consumer tuples from registry-backed live tuple resolution;
  lower Angular `22.0.6` and latest-compatible `22.0.7`, both with Aria/CDK
  `22.0.5`, pass native and pilot lanes offline.
- Generated the three dirty-tree candidates twice with identical bytes and
  SHA-512 hashes, rebuilt them from Corresponding Source and passed original
  plus fresh neutral-directory dry runs. Evidence records `sourceCommit: null`.
- Made reference E2E execution use the ignored workspace Playwright cache
  deterministically without tracking browser binaries.
- Review 119 cycles 1–4 corrected tuple-boundary, neutral-rehearsal, cache,
  stale-document, formatting and final future-state findings. Cycle 5 repeated fourteen areas and
  all 22 SPEC-008 rows with zero findings.
- No Git operation, registry access, authentication, publication or tag/settings
  mutation occurred.

### Next

- Stop for explicit PLAN-021 checkpoint 4 authorization to review the scoped
  diff, exclude unrelated changes unless selected, commit, push privately and
  rebuild/compare from the exact clean commit.

## 2026-07-19 — PLAN-021 checkpoint 2 completed

### Completed

- Added candidate-state `0.3.0` release notes with the exact three-package
  matrix, complete SPEC-008 Public migration, compatibility, installation,
  pilot composition/style, licensing/source and exclusion boundaries.
- Reconciled root, core, Angular and pilot onboarding with the private source
  candidates while preserving the truthful published `0.2.0` history.
- Made documentation validation consume the exact M19 descriptor across all
  three manifests and reject stale candidate, version, publication, provider,
  provenance and package-surface claims.
- Review 118 cycle 1 corrected six documentation/validation findings; cycle 2
  corrected one exact-version/stale-check coverage finding; cycle 3 repeated
  all ten areas with zero findings.
- Documentation, formatting, lint, release tooling, artifact, isolation,
  security, diff and offline frozen source-build checks pass. No candidate was
  selected and no Git, registry or npm action occurred.

### Next

- Execute PLAN-021 checkpoint 3: complete local gate, deterministic inspected
  artifacts, neutral-path dry runs and full implementation review. Perform no
  Git or registry action.

## 2026-07-19 — PLAN-021 checkpoint 1 completed

### Completed

- Added one validated deeply frozen M19 descriptor for exact core/base `0.3.0`
  and pilot `0.1.0` identities, dependency order, packed peers and filenames.
- Made packing, artifact/source/security checks, candidate metadata, future
  live verification and candidate/exact/next/latest/unqualified consumers
  consume the descriptor and fail on mixed or unexpected lines.
- Added twelve focused tests and closed candidate evidence to exact toolchain,
  commit, byte, SHA-512, integrity and non-credential fields.
- Preserved the historical coordinated tooling and byte-identical public
  `0.2.0` baseline independently from mutable tags and M19.
- Review 117 cycle 1 corrected six implementation findings; cycle 2 repeated
  all ten areas with zero findings. Artifact/source/security checks pass, with
  source builds using cached content and zero downloads.
- No production contract, selected candidate, commit, push, registry access or
  npm mutation occurred.

### Next

- Implement PLAN-021 checkpoint 2 candidate-state `0.3.0` release notes,
  onboarding/manifests and stale-document checks. Perform no Git or external
  action.

## 2026-07-19 — PLAN-021 revision 0 approved

### Completed

- Drafted the eleven-checkpoint M19 delivery contract for exact core/base
  `0.3.0` and pilot `0.1.0` candidates.
- Separated local preparation, clean Git evidence, dependency-first `next`
  publication, observed pilot default and dependent-first base/core `latest`.
- Added exact immutable recovery for every partial package/tag state and full
  post-write identity, byte, signature, metadata, source and drift checks.
- Review 116 cycle 1 corrected six registry-baseline, external-read, post-write,
  first-package-identity, mixed-window and closing-document findings. Cycle 2
  corrected one stale plan-state header; cycle 3 repeated fourteen areas and
  closing documentation with zero findings.
- Approved PLAN-021 revision 0 for local checkpoints 1–3 only. No
  implementation, commit, push, registry access or npm mutation occurred.

### Next

- Implement PLAN-021 checkpoint 1: validated unequal-version three-package
  release descriptor and focused tooling tests, preserving the frozen public
  `0.2.0` regression. Perform no Git or external action.

## 2026-07-19 — ADR-018 revision 4 accepted

### Completed

- Generalized publication architecture from the two original packages to the
  exact accepted M19 core/base `0.3.0` plus pilot `0.1.0` line.
- Fixed dependency-first publication under `next`, dependent-first base/core
  `latest`, first-pilot alias observation and immutable partial recovery.
- Reconciled current official npm CLI behavior with prior registry evidence:
  plans must observe rather than assume an initial `latest`.
- Preserved package-local Corresponding Source, AGPL/commercial rights,
  write-protected 2FA, private repository/no provenance and immediate approval
  before every external mutation.
- Review 115 cycles 1–2 corrected six normative findings; cycles 3–4 corrected
  closing-state documentation and repeated all thirteen areas with zero
  findings. ADR-018 revision 4 is Accepted.

### Next

- Draft and completely review PLAN-021. Do not implement, commit, push, access
  registry state or mutate npm before the plan and its later gates authorize
  each action.

## 2026-07-19 — M19 release promotion readiness accepted

### Completed

- Selected a coordinated Experimental release of core/base Angular `0.3.0`
  plus Angular Aria pilot `0.1.0` before another functional milestone.
- Review 114 cycle 1 found five stale current-state phrases; cycle 2 repeated
  twelve areas with zero findings and promoted only the exact release boundary
  for normative design.
- Confirmed SPEC-008 and ADR-010 already govern versions, peers, behavior and
  independent SemVer; no new behavioral SPEC or ADR-010 revision is needed.
- Identified ADR-018 revision 3's exact two-package limitation. Revision 4 must
  admit the pilot and close dependency order, mandatory `latest`, partial
  failure and immutable recovery before PLAN-021.
- Preserved D-043, repository visibility/OIDC/provenance, commit, push and every
  npm action as separately inactive or gated.

### Next

- Draft and completely review ADR-018 revision 4. Do not prepare PLAN-021 or
  perform any external action before that ADR is accepted.

## 2026-07-18 — PLAN-020 and M18 completed

### Completed

- Ran the frozen offline install and complete checkpoint-8 verification matrix.
- Repeated all fourteen final implementation-review areas and reconciled all 22
  SPEC-008 rows; review 113 cycle 2 closed with zero findings after correcting
  one current-state wording issue from cycle 1.
- Verified core 444, validator 7, catalog 38, base Angular 103, Angular
  reference 25, Standard 50 and pilot 1 tests, plus both reference Chromium
  lanes and native/pilot lower/latest clean consumers.
- Marked PLAN-020 revision 0 and M18 complete without publication, tag,
  repository, commit or push action. The unrelated `angular.json` analytics
  opt-out remains outside the plan.

### Next

- Select the next demand-driven milestone candidate through a separate
  prioritization and promotion-readiness decision; no implementation task is
  active.

## 2026-07-18 — PLAN-020 checkpoint 7 completed

### Completed

- Executed the separately authorized registry-backed latest-compatible gate.
- Resolved exact Angular core/forms/build/CLI/compiler `22.0.7` and Angular
  Aria/CDK `22.0.5`, including the exact Aria CDK peer patch.
- Passed strict install, partial compilation, strict types, DOM, production
  build and Chromium in independent native and pilot clean consumers.
- Review 112 cycle 1 reconciled lower/latest, artifacts, source, security,
  workspace/browser regression and all 22 rows with zero findings.

### Next

- Execute PLAN-020 checkpoint 8 final frozen install, complete repeated review
  and M18 persistent-state reconciliation; do not publish, commit or push.

## 2026-07-18 — PLAN-020 checkpoint 7 local pre-network gate ready

### Completed

- Added explicit private core/base `0.3.0` plus pilot `0.1.0` artifact,
  SemVer-rewrite, inventory, isolation, security and Corresponding Source gates.
- Added a frozen standalone source-build harness for the pilot and proved all
  three packages rebuild offline with declarations/exports/behavior equal to
  shipped output.
- Added separate clean lower-bound native and pilot projects. Both pass exact
  peer installation, partial compilation, strict types, DOM, production build
  and Chromium at Angular `22.0.6`; the pilot uses exact Aria/CDK `22.0.5`.
- Corrected the published `0.2.0` regression so it verifies the frozen
  byte-identical tarballs instead of attempting to relabel `0.3.0` sources.
- Review 111 cycles 1–2 found the stale regression and two unformatted
  persistent-state files; cycle 3 repeated all twelve local areas, the 22-row
  applicable evidence and complete verification with zero findings.

### Next

- Obtain separate network authorization and run
  `pnpm test:consumer:m18:latest`; inspect the resolved Angular/Aria/CDK tuple
  and complete checkpoint 7 only if both latest clean consumers pass.

## 2026-07-18 — PLAN-020 checkpoint 6 completed

### Completed

- Implemented exactly four rank-10/priority-0 pilot registrations behind the
  sole Public provider function; all implementation classes remain Internal.
- Composed only tabs with Angular Aria wrap/roving/follow-focus and preserved
  content. Section, accordion and grid retain native accepted semantics and
  exact Public base-outlet projection.
- Added the opt-in host-scoped stylesheet with exactly six Public properties and
  exact defaults, no reset/global/import/JS side effect and usable unstyled
  behavior.
- Review 110 cycle 1 corrected package-smoke formatting; cycle 2 repeated all
  eleven areas with zero findings. All workspace and pilot build/type/test/
  package/dependency/boundary/documentation gates pass.

### Next

- Prepare PLAN-020 checkpoint 7 local coordinated artifacts, source/package
  allowlists and lower-bound clean consumers; stop before registry-backed
  latest-compatible consumer resolution for separate authorization.

## 2026-07-18 — PLAN-020 checkpoint 5 completed

### Completed

- Resolved only Angular Aria/CDK `22.0.5` for the isolated pilot with scripts
  disabled; one new lock importer and the exact two package/snapshot entries
  were added over the existing Angular `22.0.6` toolchain.
- Verified Aria's exact CDK `22.0.5` peer, MIT licenses, absence of lifecycle
  scripts and the accepted dependency graph through a repeatable package gate.
- Review 109 cycle 1 repeated all ten checkpoint areas with zero findings.
  Formatting, lint, docs, strict types, all builds/tests/package smokes,
  dependency and boundary gates pass. Pilot behavior remains unimplemented.

### Next

- Execute PLAN-020 checkpoint 6: four rank-10 pilot registrations, selective
  Angular Aria tabs, native pilot section/accordion/grid and the exact
  six-property opt-in stylesheet; repeat its complete review to zero findings.

## 2026-07-18 — PLAN-020 checkpoint 5 pre-network gate reached

### Completed

- Moved only core/base source manifests to the coordinated private `0.3.0`
  candidate line while preserving published/release-facing `0.2.0` state.
- Added the non-private `@rabassoft/schema-engine-angular-aria@0.1.0` package
  skeleton with ESM partial compilation, exact root/style export map, peer and
  runtime metadata, legal/source documents and an intentionally empty Public
  declaration before checkpoint-6 implementation.
- Added empty-surface package smoke and extended public import/manifest boundary
  verification to the third package. Core/base contain no pilot, Aria, CDK or
  style reference and `pnpm-lock.yaml` remains unchanged.
- Review 108 cycles 1–2 corrected a trailing LICENSE byte and an explicit Node
  URL import. Cycle 3 repeated all ten local areas with zero findings.
- Formatting, lint, docs, strict types, seven-project build, all package smokes,
  all existing unit suites, 12 boundary self-tests and the live 3-public-package
  boundary audit pass. No network, dependency resolution, implementation,
  publication, commit or push occurred.

### Next

- Obtain separate authorization and run the exact PLAN-020 checkpoint 5
  `pnpm --filter @rabassoft/schema-engine-angular-aria add ...` command, then
  inspect the one-importer lock diff, exact Aria/CDK graph, peer patch, licenses
  and lifecycle metadata before completing the checkpoint.

## 2026-07-18 — PLAN-020 checkpoint 4 completed

### Completed

- Added the private `advanced-presentation` catalog scenario composing section,
  nested tabs, accordion and grid over unchanged controlled data and operations.
- Added an independent direct-core Standard DOM projection with exact IDs,
  semantics, keyboard behavior, mounted hidden descendants, target-local state,
  responsive grid fallback, local text fallback and idempotent teardown.
- Projected the same authored scenario through the native Angular reference
  without sharing target components, controllers, CSS or lifecycle behavior.
- Review 107 cycles 1–4 corrected snapshot-only text re-resolution, an undefined
  Standard CSS property, incomplete advanced Chromium reset/replacement evidence
  and one strict-test unused field. Cycle 5 repeated all twelve areas with zero
  findings.
- All workspace unit suites pass at core 444, validator 7, catalog 38, base
  Angular 103, Angular reference 25 and Standard 50 tests. Formatting, lint,
  strict types, both production builds, package/artifact checks, snippets, 490
  boundaries and Chromium Standard 6/6 plus Angular 8/8 pass. No package,
  version, dependency, external action or push entered checkpoint 4.

### Next

- Prepare PLAN-020 checkpoint 5 locally: core/base `0.3.0` manifests and the
  private-first pilot `0.1.0` package skeleton. Stop before the separately gated
  Angular Aria/CDK network dependency command.

## 2026-07-18 — PLAN-020 checkpoint 3 completed

### Completed

- Added exactly nine Public Experimental base Angular container-SPI symbols and
  kept resolver, tokens, context, IDs, host factories and native classes
  Internal.
- Added descriptor-safe copied/frozen registration validation, deterministic
  rank/priority/order selection, four mandatory native fallbacks and complete
  form-projection blocking for provider configuration defects.
- Added native section, tabs, accordion and grid hosts with exact immutable
  models, depth-first cached text resolution, IDs, roles, relationships,
  keyboard/state behavior, mounted hidden descendants and responsive grid
  semantics.
- Added exact-object child claims, completeness audits, later removal/
  replacement invalidation, nearest panel/container failure ownership,
  independent sibling continuation and exact-once cleanup.
- Review 106 cycles 1–2 corrected a runtime import cycle, stale failure tests,
  advanced text order, post-audit lifecycle enforcement, Internal declaration
  leakage and packed inventory. Cycle 3 repeated all twelve areas with zero
  findings.
- Core remains green at 24 files/444 tests. Base Angular build, strict types,
  scoped lint/format, package smoke, packed candidates and all 13 files/102
  tests pass. Full-workspace lint now stops only at the expected pending
  checkpoint 4 Standard projection branch. The unrelated `angular.json`
  setting, manifests, versions, dependencies, external actions, commit and push
  remain untouched.

### Next

- Execute PLAN-020 checkpoint 4: independent Standard projection and one shared
  Angular/Standard advanced scenario, followed by a complete repeated review to
  zero findings.

## 2026-07-18 — PLAN-020 checkpoint 2 completed

### Completed

- Extended the shared iterative manual FormDefinition validator with exactly
  the eight SPEC-008 advanced-presentation reasons and no new Public symbol.
- Enforced descriptor-safe exact shapes, keys, bounded spans, global container
  and owner-local panel namespaces, active-cycle detection, presented-node
  identity and exact numeric index paths with deterministic first-defect
  precedence.
- Proved every new reason through both runtime and operation envelopes,
  including frozen/copied locators and non-invocation of validator, managed-data
  and effect logic.
- Proved presentation independence for controlled value/baseline, snapshots,
  validation inputs/issues, dirty/touched/focused state, scopes, primitive
  operations and stable collection identity/movement.
- Review 105 cycles 1–2 found two missing hostile/non-invocation evidence cases;
  cycle 3 repeated all ten areas with zero findings. Core build, strict types,
  scoped lint/format, package smoke and diff checks pass; all 24 core files and
  444 tests pass. Public contracts, Angular, Standard, manifests, versions,
  dependencies, external actions, commit and push remain untouched.

### Next

- Execute PLAN-020 checkpoint 3: Public base Angular container SPI, provider/
  claim machinery and mandatory native projection, followed by a complete
  repeated checkpoint review to zero findings.

## 2026-07-18 — PLAN-020 checkpoint 1 completed

### Completed

- Added the thirteen exact Public Experimental core advanced-presentation
  contracts and widened only the three unions accepted by SPEC-008.
- Extended root presentation compilation with iterative, descriptor-safe tabs,
  accordion, panel, grid and grid-item inspection; exact global/owner-local
  identity; closed diagnostics; atomic default-forest fallback; and immutable
  exact-key normalization retaining presented-node identity.
- Added exhaustive programmatic coverage for diagnostic families,
  deterministic order/precedence, accessors, sparse arrays, cycles, reuse,
  1,500-level depth, prototype-sensitive/whitespace/lone-surrogate IDs and
  exact freezing, plus valid/invalid serializable conformance fixtures.
- Added root type assertions and built-package smoke evidence. Review 104
  cycles 1–2 found three evidence/lint issues; cycle 3 repeated all ten areas
  with zero findings.
- Core build, strict types, scoped lint/format, package smoke, emitted
  declarations and diff checks pass; all 23 core test files and 429 tests pass.
  Runtime/manual definitions, Angular, Standard, manifests, versions,
  dependencies, the unrelated `angular.json` change, external actions, commit
  and push remain untouched.

### Next

- Execute PLAN-020 checkpoint 2: manual FormDefinition validation and runtime
  invariance, followed by a complete repeated checkpoint review to zero
  findings.

## 2026-07-18 — PLAN-020 revision 0 approved

### Completed

- Converted accepted SPEC-008 into eight bounded M18 checkpoints covering core
  grammar/compiler, manual/runtime invariance, base Angular SPI/native hosts,
  independent Standard/reference evidence, exact version/dependency gates, the
  sole Angular Aria pilot, clean consumers and final repeated review.
- Mapped all 22 required conformance rows to checkpoint evidence and preserved
  every runtime, application, deferred-target and release boundary.
- Corrected four cycle-1 findings: fixed the exact pilot dependency command and
  lock scope, separated Standard local text failures from Angular diagnostics,
  separated private `0.3.0`/`0.1.0` evidence from published `0.2.0` scripts and
  gated every registry/network action.
- Review 103 cycle 2 repeated all fourteen areas with zero findings. PLAN-020
  revision 0 was approved under the standing authorization; no implementation,
  dependency, version, external action, commit or push was performed. The
  unrelated `angular.json` analytics setting remains untouched.

### Next

- Execute PLAN-020 checkpoint 1: core Public contracts, compiler normalization,
  diagnostics and conformance fixtures; repeat the complete checkpoint review
  until zero findings.

## 2026-07-18 — SPEC-008 v0.1.0 accepted

### Completed

- Converted accepted ADR-023/024 into the normative M18 contract for static
  root tabs, accordion and logical grid without changing runtime/application
  authority or activating any deferred layout behavior.
- Closed raw/normalized contracts, exact keys and object identity,
  descriptor-safe diagnostics/atomic fallback, manual-definition reasons and
  target-owned state, mounted lifecycle, grid, accessibility and host failures.
- Closed the nine-export Angular container SPI, immutable provider resolver,
  exact claims/diagnostics, mandatory native fallback and no selected-host
  retry.
- Fixed exactly one Angular Aria 22 pilot, selective primitive use, isolated
  `0.1.0` package, core/base Angular `0.3.0` compatibility line, six opt-in CSS
  properties/defaults and Experimental support tiers.
- Required independent private Standard and shared-scenario evidence without a
  Public Standard adapter or shared target implementation.
- Review 102 cycles 1–4 found twenty normative/documentation gaps; cycle 5
  repeated all twelve areas with zero findings. SPEC-008 v0.1.0 was accepted
  under the standing authorization. No plan, code, dependency, version,
  external action, commit or push was performed; the unrelated `angular.json`
  change remains untouched.

### Next

- Draft and completely review PLAN-020. Do not implement before explicit plan
  approval.

## 2026-07-18 — ADR-024 revision 1 accepted

### Completed

- Compared current Angular Aria, Angular Material, PrimeNG and spartan/ui
  candidates using primary documentation, package metadata and distributed
  declarations; selected exactly Angular Aria 22 as the sole pilot.
- Fixed the nine-export Public Experimental Angular container SPI, Internal
  provider/claim machinery, deterministic fallback/failure behavior and exact
  child projection/lifecycle boundary without changing core authority.
- Fixed the future isolated `@rabassoft/schema-engine-angular-aria` package,
  exact Angular/Aria/CDK compatibility, six kit-local CSS properties, opt-in
  theme ownership and Experimental support tiers.
- Kept native section/tabs/accordion/grid registrations mandatory and retained
  every broader kit, generic-token, cross-framework, legacy-major,
  implementation, dependency and publication capability as Deferred.
- Review 101 cycles 1–3 found six design/documentation gaps; cycle 4 repeated
  all eleven areas with zero findings. ADR-024 revision 1 was accepted under
  the standing authorization. No code, dependency, external action, commit or
  push was performed; the unrelated `angular.json` change remains untouched.

### Next

- Draft and completely review SPEC-008. Do not draft PLAN-020 or implement
  before the SPEC is accepted.

## 2026-07-18 — Narrow D-025 Angular container-kit slice promoted

### Completed

- Reviewed accepted ADR-023 against the current Angular leaf provider/fixed
  host architecture, independent Standard projection and private duplicated
  reference themes.
- Promoted only an Angular Public + Experimental presentation-container seam
  for `section` plus tabs/accordion/grid, dependency-free native fallback and
  one isolated optional UI-library pilot.
- Kept core, Standard, React/Vue, generic tokens/CSS, complete field kits,
  multiple pilots, Stable support, publication and implementation inactive.
- Reconciled the old “Stable kit” trigger: no kit is Stable, so review 100
  permits only architecture and a privately verifiable Experimental pilot,
  avoiding a circular prerequisite without claiming existing support.
- Review 100 cycles 1–3 found eight scope/evidence/state gaps; cycle 4 repeated
  all twelve areas with zero findings. No contract, code, dependency, external
  action, commit or push was performed; `angular.json` remains untouched.

### Next

- Draft and completely review ADR-024, comparing current Angular UI-library
  candidates through primary sources and selecting exactly one pilot. Do not
  draft SPEC-008 or change code before acceptance.

## 2026-07-18 — ADR-023 revision 1 accepted

### Completed

- Drafted the narrow M18 architecture for static root tabs, accordions and
  logical grid over the accepted immutable presentation forest.
- Fixed target-owned initial/interaction/replacement state, always-mounted
  hidden panel subtrees, bounded source-order grid placement and safe
  one-column fallback without core breakpoints or UI-library metadata.
- Closed raw/normalized Public Experimental inventory, deterministic identity,
  descriptor-safe validation, text order/fallback, exact DOM tuples,
  accessibility and target-host failure envelopes.
- Review 099 cycles 1–2 found five documentation/design gaps; revision 1 closed
  them and cycle 3 repeated all ten areas with zero findings.
- Accepted ADR-023 revision 1 under the standing authorization. No SPEC, plan,
  code, dependency, external action, commit or push was performed; the
  unrelated `angular.json` change remains untouched.

### Next

- Conduct and completely review D-025 promotion readiness. Stop M18 before
  SPEC-008 if evidence is insufficient; a ready result may authorize only a
  separate architecture ADR.

## 2026-07-18 — D-011/M18 narrow layout slice promoted for design

### Completed

- Accepted review 098 after its corrected cycle 2 repeated all twelve areas
  with zero findings.
- Promoted only static root presentation tabs, accordions and logical grid from
  D-011 for ADR-023, preserving exact-once form-node identity, application and
  runtime authority, target-owned visual state and independent Angular +
  Standard evidence.
- Kept wizards, actions, scopes, conditions, nested/item layout, arbitrary
  breakpoints, controlled or persisted layout state, React/Vue and all other
  unlisted D-011/D-012 capabilities Deferred.
- Retained D-025 as a conditional separate readiness and ADR gate after
  ADR-023: an unready result stops M18 before SPEC-008/PLAN-020.
- Reconciled STATUS, ROADMAP, the documentation index, onboarding summary and
  Deferred register. This was documentation-only promotion work; no contract,
  code, external action, commit or push was performed. The unrelated
  `angular.json` change remains untouched.

### Next

- Draft ADR-023 and repeat its complete review until a pass has zero findings;
  do not draft SPEC-008, activate D-025 or change code before acceptance.

## 2026-07-18 — Integration examples explained in both reference shells

### Completed

- Added an ordered controlled-integration reading path to the Angular and
  Standard Integration tabs without changing any extracted snippet.
- Explained what every Angular state/decision/template excerpt demonstrates
  and which state, decision, persistence and mutation responsibilities remain
  with the application.
- Explained Standard compilation, runtime creation, snapshot/operation
  subscriptions, controlled operation application and deterministic cleanup
  individually, including failure and ownership boundaries.
- Kept metadata, templates/DOM and explanatory styling independently owned by
  each target under ADR-021; extended parity evidence for the common
  explanation vocabulary.
- Review 097 cycle 2 passed all ten areas with zero findings. Eight snippets,
  Angular unit/DOM 24/24 and Chromium 8/8, Standard unit/DOM 47/47 and Chromium
  6/6, strict types, lint/format, builds and diff checks pass.
- No commit or push was performed; the unrelated `angular.json` change remains
  untouched.

### Next

- Select the next milestone explicitly from the remaining Deferred register,
  then complete its promotion/design/plan gates before implementation.

## 2026-07-18 — Standard/Angular reference experience parity maintained

### Completed

- Preserved ADR-021 target independence while duplicating Angular's requested
  visible labels, control hierarchy and semantic visual language in Standard.
- Moved Standard theme selection into the header, replaced locale/visibility/
  decision selects with accessible state buttons and added coherent app-owned
  stable-team aggregate controls backed only by Public runtime intentions.
- Retained independently tested generic renderer collection controls while the
  reference shell hides them in favor of the equivalent aggregate laboratory.
- Added a test-only cross-target parity matrix for requested texts and nineteen
  semantic token values; no shared component, template, controller or CSS was
  introduced.
- Corrected unsafe team reads and a stale 17-versus-22 boundary-fixture count;
  review 096 cycle 3 repeated ten areas with zero findings.
- Standard unit/DOM 47/47, Chromium 6/6, strict types, lint/format, 12/12
  boundary fixtures, 431 imports and diff checks pass. No commit or push was
  performed; the unrelated `angular.json` change remains untouched.

### Next

- Select the next milestone explicitly from the remaining Deferred register,
  then complete its promotion/design/plan gates before implementation.

## 2026-07-18 — PLAN-018 revision 1 / D-046 / M16 completed

### Completed

- Repeated the complete checkpoint-8 authority, architecture, controlled
  lifecycle, normalized DOM, configuration, UX, accessibility, snippet,
  browser, release-isolation, documentation and diff review.
- Corrected manual theme ownership so Light/Dark covers and cleans up the whole
  document rather than only application cards; unit and Chromium evidence
  compare page and surface colors.
- Repeated frozen install, format/docs/lint/types, 590 unit/DOM tests, 431
  boundaries, Angular Chromium 8/8 and Standard Chromium 6/6 after correction.
- Repeated package smokes, exact 0.2.0 artifacts, Corresponding Source rebuilds,
  release security and clean consumers without Public/release drift.
- Final review 095 cycle 2 passed all fourteen areas and the full matrix with
  zero findings; PLAN-018 revision 1, D-046 and M16 are complete.

### Next

- Select the next milestone explicitly from the remaining Deferred register,
  then complete its promotion/design/plan gates before implementation.

## 2026-07-18 — PLAN-018 checkpoint 7 completed

### Completed

- Added an independent loopback-only Standard Playwright/Chromium lane covering
  all six scenarios, representative interactions, controlled decisions,
  configuration lifecycle, Ajv, tabs/copy/themes and repeated replacement.
- Verified 390 px and 200% reflow, keyboard/focus/status behavior and explicit
  non-certification boundaries while reusing the ignored installed browser.
- Corrected pending-operation DOM stability after Chromium exposed a lost-click
  path on form-control blur; focused unit evidence and the repeated 6/6 browser
  lane now pass.
- Repeated unchanged Angular Chromium 8/8 plus package, artifact, Corresponding
  Source, security and clean-consumer gates without Public or release drift.
- Updated root onboarding with independent Standard build/unit/E2E/dev commands
  and ports; review 094 cycle 2 repeated twelve areas with zero findings.

### Next

- Execute PLAN-018 checkpoint 8: final repeated implementation review and full
  verification to zero findings, then complete PLAN-018/M16.

## 2026-07-18 — PLAN-018 checkpoint 6 completed

### Completed

- Reorganized the Standard reference into scenario, simultaneous preview/
  editable schemas and lower observable-evidence regions with no redundant
  headings or mutually exclusive workspace tabs.
- Added independent accessible Schema/UI Schema and five-panel evidence tabs,
  keyboard roving focus, initially open Value disclosure and deterministic
  teardown.
- Added safe JSON/TypeScript highlighting, copy feedback, exact integration
  excerpts, responsive target-owned Auto/Light/Dark styling and reduced-motion
  behavior.
- Refactored snippet extraction into a declarative two-target inventory,
  preserved Angular output byte-for-byte and build-checks five exact Standard
  markers in the committed generated module.
- Expanded Standard evidence to 44 tests, extractor evidence to five tests and
  boundaries to 429 imports; review 093 cycle 1 repeated twelve areas with zero
  findings.

### Next

- Implement PLAN-018 checkpoint 7: independent Standard Chromium, complete
  release isolation and current onboarding/documentation reconciliation.

## 2026-07-18 — PLAN-018 checkpoint 5 completed

### Completed

- Added the exact five private Standard CodeMirror/highlighting dependencies
  with zero downloads and importer-only manifest/lockfile ownership.
- Added direct labelled JSON editors with controlled synchronization, line
  numbers, focus and deterministic idempotent teardown.
- Added copied original/active configuration, exact drafts/results, Validate,
  Apply, Cancel, Restore, configuration-preserving Reset and scenario selection
  with fresh runtime epochs and active-schema Ajv.
- Added inline destructive confirmation, stale invalidation, cancellation focus
  return, success status focus and distinct syntax/compiler/runtime/validation
  provenance.
- Expanded Standard evidence to 35 tests and boundaries to 417 imports; package,
  artifact, source, security and clean-consumer gates pass without Public drift.
- Corrected boundary ordering and success-focus behavior; review 092 cycle 2
  repeated twelve areas with zero findings.

### Next

- Implement PLAN-018 checkpoint 6: simultaneous workspace/evidence parity,
  syntax/copy/themes and exact multi-target Standard snippets.

## 2026-07-18 — PLAN-018 revision 1 approved

### Completed

- Ricard formally approved PLAN-018 revision 1 after review 091 cycle 3 passed
  all fourteen areas with zero findings.
- Authorized checkpoints 5–8 for private Standard editors/configuration,
  workspace parity/snippets, Chromium/isolation and final repeated review.
- Preserved completed checkpoints 1–4 and kept Public contracts, future
  frameworks, D-013, persistence, hosting, release and publication outside M16.
- Reconciled PLAN, review, ROADMAP, D-046, README and STATUS without starting
  implementation or mutating dependencies.

### Next

- Authorize and run only PLAN-018 section 15.2's exact private Standard
  dependency command; stop if the lockfile changes beyond importer ownership.

## 2026-07-18 — PLAN-018 revision 1 proposed and reviewed

### Completed

- Drafted four remaining M16 checkpoints that preserve completed checkpoints
  1–4 and deliver Accepted ADR-021 revision 1 without reimplementation.
- Fixed the exact five private Standard CodeMirror/highlighting dependencies,
  importer-only lock expectation and separate dependency-mutation gate.
- Fixed Validate/Apply/Cancel/Restore/Reset, active-schema Ajv, complete runtime
  recreation and D-013 isolation plus simultaneous workspace/evidence parity.
- Closed exact boundary allowlists/negative fixtures and five Standard snippet
  IDs with an app-local generated target while preserving Angular output.
- Corrected both tooling omissions plus the revision-0 approval-date ambiguity
  and repeated the complete review; review 091 cycle 3 passed all fourteen
  areas with zero findings.

### Next

- Decide formal approval of PLAN-018 revision 1. If approved, obtain the
  separate checkpoint 5 dependency-mutation gate before implementation.

## 2026-07-18 — ADR-021 revision 1 accepted

### Completed

- Ricard formally accepted ADR-021 revision 1 after review 090 cycle 3 passed
  all twelve areas with zero findings.
- Made cross-target reference experience and editable-configuration parity
  authoritative for M16 while retaining independent Angular and Standard
  components, lifecycle, controller state and CSS.
- Reconciled the ADR/index, D-046, ROADMAP, STATUS, WORKLOG and documentation
  review state without changing code or Public contracts.
- Kept PLAN-018 revision 0 as the approved implementation contract and paused
  checkpoint 5 because its read-only configuration scope is stale.

### Next

- Draft and completely review PLAN-018 revision 1 before requesting approval
  to resume checkpoint 5.

## 2026-07-17 — ADR-021 revision 1 proposed and reviewed

### Completed

- Committed PLAN-018 checkpoints 1–4 and completed PLAN-019/M17 as `0eecde0`
  (`feat: add standard reference foundation and Ajv validator`), excluding the
  unrelated user-owned `angular.json` analytics change.
- Drafted ADR-021 revision 1 to require one recognizable Angular/Standard
  reference experience: simultaneous preview/configuration, all evidence tabs,
  editable Schema/UI Schema, syntax presentation, copy, themes and responsive
  accessibility.
- Preserved target independence: Standard owns direct CodeMirror/DOM/lifecycle/
  CSS implementation; no shared controller, component/style package, Public
  contract or future framework target is introduced.
- Fixed exact Validate/Apply/Cancel/Restore/Reset semantics, complete runtime
  recreation and active-schema Ajv validation while keeping D-013 Deferred.
- Corrected the initially incomplete evidence-tab list and missing
  ADR-022/SPEC-007/D-013 metadata, repeated the complete review and passed
  review 090 cycle 3 with zero findings.

### Next

- Decide formal acceptance of ADR-021 revision 1. If accepted, draft and
  completely review PLAN-018 revision 1 before implementing checkpoint 5.

## 2026-07-17 — PLAN-019/M17 reusable validator completed

### Completed

- Added private `@rabassoft/schema-engine-validator-ajv` with one Experimental
  factory, exact Ajv 8.20.0/Draft 2020-12 behavior, weak cache and immutable
  normalized issues.
- Migrated Angular and Standard runtime validation from fixed scenario logic to
  the reusable integration while retaining catalog validators as fixtures.
- Added lazy Angular pre-bootstrap loading to restore the 1 MB initial budget
  and exact root development ownership for Angular/Vite virtual-root resolution.
- Corrected stale scenario-validation assertions; edited `maxLength` evidence
  now passes unit and Chromium flows.
- Review 089 cycle 2 passed the complete matrix with zero findings; PLAN-019
  revision 1 and D-047/M17 are complete without Public package drift.

### Next

- Resume Approved PLAN-018 checkpoint 5 for the Standard reference workspace
  UX, build-checked snippet and active validation evidence.

## 2026-07-17 — D-047/M17 validator delivery authorized

### Completed

- Promoted one private reusable synchronous Draft 2020-12 Ajv integration after
  review 082 cycle 1 passed with zero findings.
- Accepted ADR-022 revision 0 and SPEC-007 v0.1.0 after reviews 083–084 passed
  completely with zero findings.
- Approved PLAN-019 revision 0 for package foundation, Angular integration,
  Standard integration and final repeated review.
- Fixed exact Ajv 8.20.0 ownership, non-mutating options, weak identity cache,
  immutable issue normalization and publication/deferred boundaries.

### Next

- Implement PLAN-019 checkpoint 1 with the exact offline dependency mutation.

## 2026-07-17 — PLAN-018 checkpoint 4 completed

### Completed

- Added identity-keyed collection/item bindings with stable DOM reconciliation
  and deterministic cleanup of removed controls.
- Added normalized generic insertion drafts, nested item materialization and
  Public item edit/insert/move/remove intentions without scenario semantics.
- Verified confirmed focus behavior plus atomic stale/incompatible pending
  collection decisions against complete application-owned roots.
- Expanded Standard evidence to 25 tests covering all six catalog scenarios;
  corrected duplicate IDs and scenario-specific insertion after cycle 1.
- Review 081 cycle 2 passed format/lint/types, core/catalog/Angular/Standard
  suites, builds, 389 boundaries and Public isolation with zero findings.
- Accepted the new product demand for reusable synchronous JSON Schema
  validation; PLAN-018 checkpoint 5 is paused until separate promotion and
  architecture/contract gates complete.

### Next

- Perform promotion-readiness review for the reusable JSON Schema validator/Ajv
  integration before resuming PLAN-018 checkpoint 5.

## 2026-07-17 — PLAN-018 checkpoint 3 completed

### Completed

- Added a private stable DOM renderer consuming only normalized Public
  definitions, snapshots and runtime intentions.
- Built semantic labelled primitives, nested fieldsets and static presentation
  sections with in-place canonical-key reconciliation and deterministic cleanup.
- Added private localized number buffers, explicit clear/null actions and
  visible distinctions for missing, null, false, empty string and zero.
- Added eight focused DOM/main tests, bringing Standard evidence to 16 tests;
  corrected selectors, native enum events and incomplete-number handling after
  the first review.
- Review 080 cycle 2 passed format/lint/types, core/catalog/Angular/Standard
  tests, builds, 388 boundaries and Public isolation with zero findings.

### Next

- Implement PLAN-018 checkpoint 4: stable identity-keyed collections and full
  interactive scenario coverage.

## 2026-07-17 — PLAN-018 checkpoint 2 completed

### Completed

- Added the private Standard composition root with copied immutable controlled
  roots, Public compilation/runtime creation and observable failure diagnostics.
- Implemented exact confirm/reject/pending decisions, later pending resolution,
  stale/incompatible history and complete-root external updates without
  constructing operations or optimistic values.
- Added reset, complete baseline commit, locale and validation-visibility
  actions plus one idempotent binding/subscription/runtime cleanup path.
- Added eight focused state/lifecycle tests; corrected reset mode and cleanup
  idempotence after the first review.
- Review 079 cycle 2 passed format/lint/types, core/catalog/Angular/Standard
  tests, builds, 383 boundaries and Public isolation with zero findings.

### Next

- Implement PLAN-018 checkpoint 3: stable normalized DOM projection for
  primitives, nested objects, presentation groups and nullable leaves.

## 2026-07-17 — PLAN-018 checkpoint 1 completed

### Completed

- Added exact root Vite 8.1.4 ownership and the private
  `@schema-engine-internal/reference-standard` buildable skeleton consuming only
  Public core and the neutral catalog.
- Added strict TypeScript/Vite/Vitest configuration, loopback dev/build scripts,
  minimal semantic bootstrap and a 92.55 kB production bundle.
- Extended boundaries to three private projects and added Standard framework/
  export rejection fixtures; 378 imports and 11 verifier tests pass.
- Proved catalog watch rebuilds trigger Vite reloads without physical source
  imports, and corrected the first review's missing `vite/client` types.
- Review 078 cycle 2 passed frozen install, format/lint/types/unit/build,
  snippets, Angular/Public regression, watch and isolation with zero findings.

### Next

- Implement PLAN-018 checkpoint 2: controlled Standard application ownership,
  operation decisions and idempotent runtime/subscription lifecycle.

## 2026-07-17 — PLAN-018 approved for Standard/DOM delivery

### Completed

- Sequenced the private Standard/DOM shell into seven checkpoints: foundation,
  controlled lifecycle, normalized DOM projection, collections, reference UX,
  Chromium/isolation and final repeated review.
- Fixed exact Vite ownership, scripts, ports, file boundaries, evidence matrix,
  verification order and stop conditions.
- Preserved existing Angular commands and package/release consumers as
  independent evidence that the Standard workspace app cannot replace.
- Review 077 cycle 1 repeated twelve plan areas with zero findings and
  PLAN-018 revision 0 is Approved for checkpoints 1–7.
- The exact Vite dependency mutation, any browser download/replacement, commit,
  push and external actions retain separate gates.

### Next

- After explicit authorization, run the exact Vite dependency command, inspect
  its manifest/lock diff and execute checkpoint 1.

## 2026-07-17 — ADR-021 Standard/DOM architecture accepted

### Completed

- Fixed `apps/reference-standard` as a private direct-core consumer with no
  Angular/framework dependency or publishable adapter boundary.
- Selected exact root Vite 8.1.4 tooling, independent build/ports and strict
  package/release isolation.
- Defined shell-owned controlled state, runtime/subscription cleanup,
  normalized incremental DOM projection, all six scenarios and build-checked
  Standard integration snippets.
- Review 076 cycle 1 repeated ten architectural areas with zero findings and
  ADR-021 revision 0 is Accepted.
- Acceptance authorizes preparing/reviewing PLAN-018 only; implementation,
  dependencies, commit, push and external actions remain unauthorized.

### Next

- Draft PLAN-018, repeat its complete review until zero findings and require a
  separate approval before implementation.

## 2026-07-17 — D-046/M16 Standard/DOM boundary promoted for design

### Completed

- Confirmed that the Public core root already exposes the compiler, controlled
  runtime, operations, snapshots and subscriptions required by a direct
  Standard/DOM consumer.
- Selected one private `apps/reference-standard` shell consuming only Public
  core and the neutral catalog, without a new adapter, package or Public API.
- Required independent DOM ownership, all six catalog scenarios,
  build-checked snippets and target-specific unit/build/Chromium evidence.
- Review 075 cycle 1 repeated ten promotion areas with zero findings and
  promotes D-046 only for ADR-021 preparation.
- React, Vue, D-026, D-035, D-043, D-045, implementation, dependencies,
  hosting, publication, commit and push remain unauthorized.

### Next

- Draft ADR-021 and repeat its complete review until one pass produces zero
  findings before considering PLAN-018.

## 2026-07-17 — Reference workspace hierarchy corrected

### Completed

- Integrated the selected scenario's summary and explanation beneath its
  selector and removed the separate explanation card.
- Retained `Reference scenario`, `Interactive consumer` and
  `Observable evidence` as the sole semantic group headings, removing their
  redundant secondary titles.
- Opened State/Value by default while leaving Baseline value and the other
  native inspector disclosures collapsed.
- Review 074 cycle 1 passed hierarchy, accessibility, visual, behavioral,
  build, Chromium 8/8, boundary and Public-isolation checks with zero findings.
- No Public contract, deferred capability, commit, push, publication or
  external setting changed.

### Next

- Choose one concrete demand-backed deferred capability and perform its
  promotion-readiness review before architecture or implementation work.

## 2026-07-17 — Sober theme system completed

### Completed

- Replaced the accent-heavy light-only shell with a custom semantic token layer
  and visible Auto/Light/Dark preference without adopting Pico, Simple.css or
  another CSS framework.
- Removed the background gradient, category stripes/markers and deep shadows;
  unified cards, forms, tabs, statuses and focus around a restrained
  slate/indigo hierarchy.
- Corrected the first dark review's low-contrast fallback CodeMirror tokens
  with one shared custom syntax theme for JSON, TypeScript and Angular template
  examples.
- Review 073 cycle 2 passed light/dark visual inspection, automatic preference,
  390 px/200% behavior, 23 Angular-reference tests, 35 catalog tests, 369
  boundaries, production build and Chromium 8/8 with zero findings.
- No Public contract, deferred capability, framework CSS dependency, commit,
  push, publication or external setting changed.

### Next

- Choose one concrete demand-backed deferred capability and perform its
  promotion-readiness review before architecture or implementation work.

## 2026-07-17 — Simultaneous preview/schema layout completed

### Completed

- Removed the mutually exclusive Form preview/Schemas outer tabs introduced by
  the preceding follow-up and deleted their redundant application state.
- Rendered application controls and Form preview continuously in the left
  column and Schema/UI Schema editing continuously in the right column, with
  Observable Evidence below the complete workspace.
- Added a responsive one-column fallback while retaining only the meaningful
  Schema document and Evidence tab sets.
- Review 072 cycle 2 passed wide visual inspection, direct edit/apply workflow,
  390 px/200% reflow, 22 Angular-reference tests, 35 neutral-catalog tests, the
  939.81 kB production build, Chromium 7/7, boundaries and Public-isolation
  checks with zero findings.
- No Public contract, deferred capability, accepted plan, commit, push,
  publication or external setting changed.

### Next

- Choose one concrete demand-backed deferred capability and perform its
  promotion-readiness review before architecture or implementation work.

## 2026-07-17 — Reference workspace follow-up completed

### Completed

- Merged the former Interactive consumer and Configuration areas into one
  full-width Consumer workspace with Form preview/Schemas views and retained
  Observable Evidence as the following independent region.
- Added language-aware read-only TypeScript/Angular-template highlighting and
  accessible exact-copy controls for Integration excerpts, editable JSON
  drafts and serialized inspector evidence.
- Kept the language tooling in a deferred 142.74 kB chunk after the first
  static attempt exceeded the initial limit; the final 940.61 kB initial bundle
  remains below its 1 MB error budget.
- Review 071 cycle 2 repeated the applicable authority, hierarchy,
  highlighting/copy, accessibility, regression, browser, visual and isolation
  areas with zero findings. Scoped tests pass 22 Angular-reference tests, 35
  catalog tests, Chromium 7/7, three snippets, 359 boundaries and nine boundary
  verifier tests.
- No Public contract, deferred capability, accepted document, commit, push,
  publication or external setting changed.

### Next

- Choose one concrete demand-backed deferred capability and perform its
  promotion-readiness review before architecture or implementation work.

## 2026-07-17 — PLAN-017 completed

### Completed

- Completed all six checkpoints of the private reference workspace UX and
  configuration laboratory: accessible tabs/cards, CodeMirror JSON editors,
  safe draft state machine, diagnostics, focus/reset behavior and full
  responsive/isolation regression.
- Final review 070 cycle 1 repeated authority, dependency, UI, state,
  diagnostics, accessibility, runtime, browser, package, consumer,
  documentation and diff areas from the beginning with zero findings.
- Final matrix passes frozen install, format/docs/lint/types, 535 unit tests, 14
  tooling tests, snippets, 348 boundaries, production build, Chromium 6/6,
  packages/artifacts/source/security and clean 22.0.6/22.0.7 consumers.
- Public source/manifests/exports/versions remain unchanged. The private build's
  915.88 kB size emits a documented warning but stays below its 1 MB limit.
- No active implementation task, blocker, commit, push, publication or external
  setting mutation remains from this plan.

### Next

- Choose one concrete demand-backed deferred capability and perform its
  promotion-readiness review before architecture or implementation work.

## 2026-07-17 — PLAN-017 checkpoint 5 completed

### Completed

- Exercised all six scenarios, two tab sets, editors, diagnostics, confirmation,
  operation modes, inspectors and snippets in Chromium 6/6.
- Proved 390 px and 200% reflow without global overflow and a visible 3 px focus
  ring; visual inspection confirmed wide-layout hierarchy.
- Review 069 found and corrected sub-3:1 control/editor borders; general
  boundaries now measure 3.16:1 and interactive/editor boundaries 4.76:1.
- Frozen install, format/docs/lint/types, 535 unit tests, 14 tooling tests,
  snippets, 348 boundaries, build, packages, exact artifacts, source rebuilds,
  security and clean consumers pass after the correction.
- Public source/manifests/exports/versions have no diff. No commit, push,
  publication or external-setting mutation occurred.

### Next

- Execute PLAN-017 checkpoint 6: repeat the complete implementation review and
  verification matrix from the beginning, then close only on zero findings.

## 2026-07-17 — PLAN-017 checkpoint 4 completed

### Completed

- Added deterministic application syntax and unchanged Public compiler
  diagnostic rows with severity, code, message, paths and safe editor focus.
- Renamed scenario validation evidence and added the edited-schema caveat
  without changing the selected scenario validator.
- Documented Reset/Cancel/Restore scopes, completed inline confirmation focus
  entry/return and retained stale-confirmation dismissal.
- Proved actual collection draft inputs reset after Reset and a real scenario
  leave/return cycle.
- Review 068 corrected focus trigger plumbing, visible reset evidence and one
  stale browser diagnostic expectation, then passed cycle 2 with zero findings.
- Lint, strict types, 21 app tests, docs/diff checks and Chromium 5/5 pass. No
  Public, Git, publication or external-setting mutation occurred.

### Next

- Execute PLAN-017 checkpoint 5: full UX, accessibility and release-isolation
  regression.

## 2026-07-17 — PLAN-017 checkpoint 3 completed

### Completed

- Added independent copied original/active configuration, exact Schema/UI
  Schema drafts, draft-result state and a runtime epoch per scenario.
- Implemented non-mutating Validate, fresh-compile Apply, stale-safe loss
  confirmation, Cancel and original Restore with complete runtime replacement.
- Preserved the complete compile input, routed form and scenario validation
  through active schema, and verified warnings as successful diagnostics.
- Review 067 corrected lost collection policy, the private dev-prebundle graph
  and repeated original serialization, then passed cycle 2 with zero findings.
- Strict types, lint, 20 app tests, snippets, production build, expanded
  boundaries and Chromium 5/5 pass. The private bundle's non-blocking 750 kB
  warning remains below its 1 MB error limit; Public packages are unchanged.
- No commit, push, publication or external setting mutation occurred.

### Next

- Execute PLAN-017 checkpoint 4: diagnostic routing, honest validation/reset
  guidance and complete visible reset/focus behavior.

## 2026-07-17 — PLAN-017 checkpoint 2 completed

### Completed

- Rebuilt the Angular reference shell as semantic scenario, explanation, form
  preview, Configuration and Evidence cards with two independent accessible tab
  sets and all ten inspectors grouped by meaning.
- Added state/configuration/runtime/diagnostic visual accents with redundant
  labels, visible focus, responsive two-to-one-column behavior and contained
  long content.
- Review 066 corrected a clipped `Integration` tab and stale linear-shell
  browser assertions, then passed cycle 2 with zero findings after real visual
  inspection and complete repetition.
- Fourteen unit tests, Chromium 4/4 including 390 px keyboard/reflow, strict
  types, lint, snippets, production build, boundaries, docs/format and diff
  checks pass. Public packages remain unchanged.
- No commit, push, publication or external setting mutation occurred.

### Next

- Execute PLAN-017 checkpoint 3: configuration draft, validation and runtime-
  replacement application state.

## 2026-07-17 — PLAN-017 checkpoint 1 completed

### Completed

- Installed exact private `codemirror@6.0.2` and
  `@codemirror/lang-json@6.0.2` with pnpm 10.28.2 after Ricard authorized the
  external gate; no Public dependency changed.
- Added Internal accessible tab and controlled JSON-editor primitives with
  deterministic relationships, full tab keyboard behavior, labelled CodeMirror
  lifecycle ownership and focused tests.
- Extended the exact private boundary verifier and added a negative test for an
  unapproved editor dependency. It verifies 20 targets and 346 imports.
- Review 065 removed deprecated `::ng-deep`, repeated the complete checkpoint
  review and passed cycle 2 with zero findings. Frozen install, format/docs/
  lint/types, 14 app tests, eight boundary tests and the official Node 22.23.1
  production build pass.
- No commit, push, publication or Public change occurred. The unrelated Angular
  analytics diff remains untouched.

### Next

- Execute PLAN-017 checkpoint 2: workspace structure and visual system.

## 2026-07-17 — PLAN-017 revision 0 approved

### Completed

- Ricard explicitly approved PLAN-017 revision 0 after review 064 cycle 3
  passed all twelve areas with zero findings.
- Authorized checkpoints 1–6 within the private Angular reference-shell
  boundary. No Public contract, deferred capability or release state changed.
- Per the approved plan, the exact CodeMirror dependency installation remains a
  separate external execution gate. No implementation, install, Git or external
  action occurred in this approval checkpoint.

### Next

- Obtain authorization for the exact PLAN-017 section 3 dependency command,
  then execute checkpoint 1.

## 2026-07-17 — PLAN-017 drafted and completely reviewed

### Completed

- Drafted PLAN-017 revision 0 for the private Angular reference workspace:
  semantic cards, two accessible tab sets, responsive layout, CodeMirror JSON
  Schema/UI Schema editing and safe validate/apply/cancel/restore behavior.
- Preserved D-011/D-012 shell-only boundaries and D-013 by requiring complete
  runtime replacement after a successful Apply; no Public contract or deferred
  capability changed.
- Review 064 corrected an edited-schema validation overclaim and required
  accessible loss confirmation for Apply/Restore, then repeated all twelve
  areas. Cycle 3 passed with zero findings.
- Recorded the known collection-draft Reset correction in the plan. No
  implementation, dependency installation, Git, publication or external action
  occurred; the unrelated Angular analytics diff remains untouched.

### Next

- Decide whether to approve PLAN-017 revision 0. After approval, checkpoint 1
  still requires separate authorization for the exact CodeMirror install.

## 2026-07-17 — PLAN-016 and M15 completed

### Completed

- Completed checkpoints 1–8: exact private workspace/toolchain, descriptor-safe
  neutral catalog, six SPEC-001–006 scenarios, application-owned Angular 22
  integration, semantic UI, build-checked snippets and one Chromium smoke lane.
- Extended isolation across private/Public manifests, export targets, imports,
  artifacts and clean consumers. Public core/Angular source, contracts,
  manifests, exports, versions and verified `0.2.0` tarballs remain unchanged.
- Review 063 corrected the stale D-044 checkpoint, ADR index authorization and
  final active-state wording, then repeated the complete review. Cycle 2 passed
  with zero findings and closed PLAN-016 revision 0 and M15/D-044.
- The final matrix passes frozen install, format/docs/lint/types, 525 unit and
  ten tooling tests, production/reference builds, Chromium, package/artifact/
  source/security checks and clean Angular `22.0.6`/`22.0.7` consumers.
- No commit, push, publication, hosting or external setting mutation occurred.

### Next

- Select a concrete demand-backed deferred capability and perform its own
  promotion-readiness review. D-045 stays Deferred until target majors or an
  enterprise consumer are concrete.

## 2026-07-17 — PLAN-016 checkpoint 7 completed

### Completed

- Extended isolation checks to two private and two Public projects, every
  package files/export target, reverse dependencies and generated/browser/app
  paths. Seven boundary tests inspect 20 manifest targets and 334 imports.
- Corrected root onboarding to record live `0.2.0`, exact reference commands,
  prerequisites, application-owned controlled state and explicit non-claims.
- Excluded the ignored local Playwright cache from lint traversal. Public core
  and Angular source/manifests/exports/versions remain unchanged.
- Review 062 cycle 2 repeated the complete matrix with zero findings: frozen
  install, docs/format/lint/types, 525 unit tests, ten script tests, Chromium,
  package/artifact/source/security checks and clean Angular `22.0.6`/`22.0.7`
  consumers all pass.

### Next

- Execute checkpoint 8: repeat the complete authority, implementation,
  isolation and persistent-state review before closing PLAN-016/M15.

## 2026-07-17 — PLAN-016 checkpoint 6 completed

### Completed

- Added one Chromium Playwright project with loopback serving, fresh CI server,
  failure-only diagnostics and no video, cross-browser or certification claim.
- Installed Playwright Chromium/Chrome for Testing `149.0.7827.55` revision
  `1228`, headless shell `1228` and FFmpeg `1011` in ignored local cache state
  after the default cache proved unwritable; no `sudo` or tracked binary was
  introduced.
- Added three smoke tests covering all six scenarios, inspectors, immediate/
  reject/pending/stale decisions, reset/baseline/dirty, locale/visibility,
  nested/collection/nullable behavior, roles, names, groups and keyboard use.
- Review 061 corrected missing visible explanations, cache ownership handling
  and three inaccurate interaction assumptions. Cycle 3 repeated the full
  review with zero findings; two consecutive fresh-server runs passed 3/3.

### Next

- Execute checkpoint 7: extend isolation verification and run the full package,
  artifact, source, security, consumer and documentation regression matrix.

## 2026-07-17 — PLAN-016 checkpoint 5 completed

### Completed

- Added semantic navigation, application/decision/collection controls, status,
  inspector disclosures, pressed state, explicit labels and readable styling
  while preserving Public native renderer accessibility.
- Added three exact marked source regions, deterministic write/check extraction
  and one imported generated excerpts module. App builds now fail if it is
  stale; final PLAN-016 root/app script literals are present.
- Seven script tests cover boundary policy plus duplicate/missing/empty/nested/
  unclosed markers, line endings, idempotence, no source rewriting and stale
  source. Eleven app tests cover all six scenarios, shell semantics, collection
  actions and excerpt provenance.
- Review 060 corrected generator formatting, JIT query metadata, stale-source
  proof, the final e2e script, same-component coverage and pending accessible
  names. Cycle 3 repeated the full review with zero findings.
- Full build/tests pass with 400 core, 79 Angular, 35 catalog and eleven app
  tests; boundary verification inspects 332 imports without Public changes.

### Next

- Execute checkpoint 6 step 1: configure the single Chromium lane, then stop at
  the explicit `pnpm exec playwright install chromium` external gate.

## 2026-07-17 — PLAN-016 checkpoint 4 completed

### Completed

- Added a focused standalone Angular reference-form component whose signals own
  complete roots, locale, visibility, selected scenario, decision mode and
  immutable operation history.
- Scenario selection compiles through the Public compiler before mounting the
  Public `schemaForm`; immediate, reject, multi-pending, stale and incompatible
  flows use only Public operations and preserve application ownership.
- Added reset, whole-baseline commit and deterministic inspector panels for all
  required schema/state/definition/snapshot/diagnostic/issue/history evidence.
- Review 059 corrected the app TestBed setup, presentation-only input metadata,
  explicit standalone declarations, reset/pending immutability and the Angular
  testing-entry boundary rule. Cycle 3 repeated the full review with zero
  findings.
- Full build/tests pass with 400 core, 79 Angular, 35 catalog and eight app
  tests; four boundary tests inspect 330 imports without Public package changes.

### Next

- Execute checkpoint 5 only: shell UI/accessibility, collection controls and
  deterministic generated snippets from marked build-checked source.

## 2026-07-17 — PLAN-016 checkpoint 3 completed

### Completed

- Added exactly six neutral scenarios for controlled primitives, nested
  objects, stable collections, local definitions, static presentation groups
  and nullable leaves.
- All eleven closed feature tags have unique named ownership. Transition
  evidence covers decisions, full controlled roots, stable operations/issues,
  missing-ancestor blocking and nullable presence distinctions.
- Every scenario compiles without diagnostics through the Public compiler,
  replays through Public operations, receives exact schema identity at its
  deterministic validator and preserves immutable reset sources.
- Review 058 corrected strict array narrowing, explicit transition inventory,
  blocked-ancestor diagnostic specificity and repeated transition validation.
  Cycle 3 repeated the full review with zero findings.
- Full build/tests pass with 400 core, 79 Angular and 35 catalog tests; four
  boundary tests inspect 312 imports without Public package changes.

### Next

- Execute checkpoint 4 only: application-owned Angular signals, compile/reset,
  explicit operation decisions and deterministic inspectors.

## 2026-07-17 — PLAN-016 checkpoint 2 completed

### Completed

- Added the private generic scenario contract, closed feature vocabulary,
  metadata/source-free expected operation type and stable issue/explanation
  evidence.
- Added iterative descriptor-safe JSON-compatible copy/freeze, a fresh frozen
  validator wrapper and deterministic `ReferenceCatalogAuthoringError`
  failures with reason, path and optional scenario identity.
- Fifteen catalog tests cover all thirteen failure reasons, hostile descriptors,
  sparse arrays, cycles, symbols, proxies, hostile names, deep immutability,
  non-retention and the no-compile/no-apply/no-validation authoring boundary.
- Review 057 corrected catalog-level proxy inspection, transition-shape
  coverage, strict typing, private relative-import analysis and lint findings.
  Cycle 3 repeated the full review with zero findings.
- Full build/tests pass with 400 core, 79 Angular and 15 catalog tests; four
  boundary tests inspect 285 imports without Public package changes.

### Next

- Execute checkpoint 3 only: author the exact six neutral scenarios and prove
  Public compilation, deterministic validation and complete capability coverage.

## 2026-07-17 — PLAN-016 checkpoint 1 completed

### Completed

- Added exact Angular CLI/build `22.0.6` and Playwright `1.61.1`, five-workspace
  frozen resolution, two exact private app manifests and browser-only official
  Angular application/dev-server targets.
- The minimal standalone shell consumes core, Angular adapter and catalog only
  through package roots. Boundary verification covers 279 imports and public
  package manifests remain unchanged.
- A real catalog edit and revert each triggered catalog incremental compilation
  plus Angular dev-server rebuild. Recursive production build, strict types,
  lint and focused boundary tests pass.
- Review 056 corrected side-effect/deep-import analysis, Angular app compilation,
  sandbox IPC diagnosis and generated-cache lint ownership. Cycle 4 repeated
  the complete gate with zero findings.

### Next

- Execute checkpoint 2 only: Internal catalog contract, descriptor-safe
  copy/freeze, validator wrapper and deterministic authoring failures.

## 2026-07-17 — PLAN-016 approved; checkpoint 1 opened

### Approved

- Ricard explicitly approved PLAN-016 revision 0 after review 055 cycle 5
  passed twelve areas with zero findings.
- Approval activates only checkpoints 1–8 for the private neutral catalog and
  first Angular 22 shell. Standard/DOM, React, Vue, legacy Angular, persistence,
  hosting, publication and Public contract changes remain outside scope.
- The exact dependency installation and Chromium download remain explicit
  execution gates. Git and every other external/settings action remain
  separately unauthorized.

### In progress

- Checkpoint 1 begins with the pinned dependency gate, manifest/lockfile
  inspection, private workspace skeletons, official Angular builder and package
  boundary verification.

## 2026-07-17 — PLAN-016 reviewed and awaiting approval

### Reviewed

- PLAN-016 revision 0 defines eight buildable checkpoints for workspace/tooling,
  safe catalog authoring, six scenarios, Angular ownership, UI/snippets,
  Chromium smoke, release isolation and final repeated review.
- Angular CLI/build are pinned to `22.0.6`; Playwright is pinned to `1.61.1`.
  Dependency installation and the Chromium binary download remain separate
  external execution gates with exact commands and no lifecycle/CI cache.
- Review 055 corrected formatting, literal scripts, linked-catalog development,
  snippet freshness, clean-checkout focused commands and ambiguous Git wording.
  Cycle 5 repeated twelve areas with zero findings.

### Decision pending

- PLAN-016 is reviewed but not approved. No implementation, dependency/browser
  install, Git, publication, hosting or external settings action is authorized.

### Next

- Ricard decides whether to approve PLAN-016 revision 0 for checkpoints 1–8;
  the two external install gates and all Git actions remain separately gated.

## 2026-07-17 — ADR-020 accepted; PLAN-016 preparation opened

### Accepted

- ADR-020 revision 0 closes all nine M15 architecture questions with a private
  buildable neutral catalog, a first standalone Angular 22 shell, explicit
  application-owned controlled state, six initial scenarios, generated
  build-checked snippets and one Playwright/Chromium smoke boundary.
- Review 054 corrected formatting plus five build, evidence, ownership,
  pending-operation and zoneless-authority ambiguities. Cycle 3 repeated ten
  areas with zero findings and found no Public contract or deferred-scope
  conflict.
- Workspace interaction remains distinct from package/tarball/npm clean
  consumers. Standard/DOM, React, Vue, hosting and Angular before 19 remain
  gated or Deferred.

### Next

- Draft and completely review PLAN-016. No implementation, dependency install,
  Git or external action is authorized by ADR acceptance.

## 2026-07-16 — D-044/M15 promotion review accepted

### Accepted

- Review 053 cycle 1 corrected three authority, durable-deferral and
  alternatives-rationale findings. Cycle 2 repeated ten areas with zero
  findings and promoted D-044 only for ADR-020 normative design.
- Accepted-state cycle 3 corrected three tense/state/count findings. Cycle 4
  then found and corrected one residual Candidate/pre-selection label inside
  the active D-044 register. Cycle 5 repeated the complete review and
  reconciliation with zero findings. Format, docs across 114 Markdown
  files/461 links, active-state and diff checks pass.
- The accepted boundary contains a private neutral scenario catalog, a first
  independently built Angular 22 shell, workspace development and separate
  clean tarball/npm compatibility evidence. Playwright/Chromium is the selected
  real-browser smoke class.
- Standard/DOM, React, Vue and later shells remain gated. D-045 records future
  enterprise-oriented Angular versions before 19 without selecting a floor,
  package family or compatibility claim.

### Next

- Draft and completely review ADR-020. PLAN-016 and implementation remain
  unauthorized until their later explicit gates.

## 2026-07-16 — D-044 reframed as a multi-framework reference platform

### Decision recorded

- Ricard directed the future demonstration work to cover every supported target:
  standard/no-framework, Angular, React, Vue and later adapters.
- D-044/M15 now proposes a private framework-neutral scenario catalog with one
  independent shell per supported target. Angular remains the only first shell
  candidate because it is the currently Accepted adapter.
- Shared scenarios may own fixtures, values, expected operations/issues and
  explanatory metadata, but not runtime semantics or a cross-framework UI
  abstraction. Standard/DOM and later framework shells remain gated by their
  own accepted integration boundaries.

### Next scope

- Complete the D-044 promotion-readiness review before drafting ADR-020 or
  PLAN-016. No adapter, application or public contract was activated.

## 2026-07-16 — PLAN-015 completed; D-044/M15 registered

### Completed

- Ricard moved core `latest` to `0.2.0`; core and Angular `next`/`latest` now
  resolve to the coordinated verified pair.
- Exact, `@next`, `@latest` and unqualified clean consumers pass at Angular
  `22.0.6` and `22.0.7`. Review 052 passed the complete final release review
  with zero findings and completed PLAN-015 revision 0.

### Next scope

- Registered D-044/M15 as Candidate for a maintained Angular reference,
  consumption and demonstration application.
- No architecture or implementation is active. The exact next action is its
  promotion-readiness review before ADR-020 or PLAN-016.

## 2026-07-16 — PLAN-015 Angular latest verified

### Verified

- Ricard moved Angular `latest` to verified `0.2.0`; Angular `next` remains
  `0.2.0`.
- Core remains `next: 0.2.0` and `latest: 0.1.0`; no other tag or settings drift
  occurred. Review 051 passed with zero findings.
- No consumer evidence was accepted from the planned mixed-tag window.

### Next

- Stop for separate immediate approval to move core `latest` to `0.2.0`.

## 2026-07-16 — PLAN-015 Angular latest paused at interactive 2FA

### Observed

- The authorized Angular `latest` command reached npm, which rejected it with
  `EOTP` before mutation.
- Immediate checks confirm both `latest` aliases remain `0.1.0` and both
  `next` aliases remain `0.2.0`.

### Next

- Ricard runs the same exact Angular tag command interactively with the
  configured Security Key; Codex then verifies it before the core gate.

## 2026-07-16 — PLAN-015 Angular latest authorized

### Authorization

- Ricard explicitly authorized moving only
  `@rabassoft/schema-engine-angular@0.2.0` to `latest`.
- Core `latest`, Git and settings mutations remain unauthorized.

### Next

- Execute and verify the exact Angular tag mutation, then stop before the
  separate core `latest` gate.

## 2026-07-16 — PLAN-015 checkpoint 6 completed

### Published and verified

- Ricard published selected Angular `0.2.0` from neutral `/private/tmp`; npm
  Angular `next` now resolves to `0.2.0` while `latest` remains `0.1.0`.
- Downloaded bytes exactly match the selected 93133-byte SHA-512. Peer,
  integrity, signature, AGPL/source, absent provenance/repository and neutral
  public path metadata pass.
- Exact and `@next` paired consumers pass at Angular `22.0.6` and `22.0.7`.
  Review 050 closed checkpoint 6 and checkpoint 7 preflight with zero findings.

### Next

- Stop for immediate approval to move Angular `latest` to `0.2.0`; core
  `latest` remains separately gated.

## 2026-07-16 — PLAN-015 checkpoint 6 paused at interactive 2FA

### Observed

- The authorized neutral-path Angular publication reverified the selected
  SHA-512 and reached npm, which rejected it with `EOTP` before publication.
- Immediate checks confirm Angular `0.2.0` remains absent and its
  `next`/`latest` tags remain at `0.1.0`; no registry mutation occurred.

### Next

- Ricard executes the same exact command from the neutral directory and
  authenticates with the configured Security Key; Codex then performs all live
  verification.

## 2026-07-16 — PLAN-015 checkpoint 6 Angular publication authorized

### Authorization

- Ricard explicitly authorized the single exact neutral-path publication of
  `@rabassoft/schema-engine-angular@0.2.0` with public access, `next` and no
  provenance.
- Every `latest`, Git and settings mutation remains outside this authorization.

### Next

- Execute the exact Angular command and immediately verify immutable public
  bytes, metadata, tags, path disclosure and clean exact/`next` consumers.

## 2026-07-16 — PLAN-015 checkpoint 6 preflight passed

### Verified

- Angular `0.2.0` remains absent; its selected 93133-byte SHA-512, packed peer,
  artifacts, AGPL/source and isolated frozen rebuilds pass.
- Exact core plus local Angular candidate consumers pass on Angular `22.0.6`
  and `22.0.7`; the neutral-path exact Angular command passes its dry-run.
- Review 049 passed the complete preflight with zero findings and no external
  mutation.

### Next

- Stop for separate immediate approval of Angular `0.2.0` under `next`.

## 2026-07-16 — PLAN-015 checkpoint 5 completed

### Published and verified

- Ricard published the selected core `0.2.0` from neutral `/private/tmp`; npm
  `next` now resolves to `0.2.0` while `latest` remains `0.1.0`.
- Downloaded bytes exactly match the selected 200245-byte SHA-512. Integrity,
  registry signature, AGPL/source, absent provenance/repository and neutral
  public path metadata pass.
- Exact core and lower/upper Angular candidate consumers pass. Review 048
  closed the complete checkpoint with zero findings.

### Next

- Execute checkpoint 6 Angular publication preflight and stop before its
  separately gated registry write.

## 2026-07-15 — PLAN-015 checkpoint 5 paused at interactive 2FA

### Observed

- The authorized neutral-path core publication reverified the selected SHA-512
  and reached npm, which rejected it with expected `EOTP` before publication.
- Immediate read-only checks confirm core `0.2.0` remains absent and its
  `next`/`latest` tags remain at `0.1.0`; no registry mutation occurred.

### Next

- Ricard executes the same exact command with a current OTP from the neutral
  directory and reports success; Codex then performs all live verification.

## 2026-07-15 — PLAN-015 checkpoint 5 core publication authorized

### Authorization

- Ricard explicitly authorized the single exact neutral-path publication of
  `@rabassoft/schema-engine@0.2.0` with public access, `next` and no provenance.
- Angular publication, all dist-tag mutations, Git actions and settings changes
  remain outside this authorization.

### Next

- Execute the exact core command and immediately verify immutable public bytes,
  metadata, tags, path disclosure and clean exact/`next` consumers.

## 2026-07-15 — PLAN-015 checkpoint 5 preflight passed

### Verified

- npm CLI `10.9.8` targets the official registry; authenticated user
  `ricardrabasso` owns organization `rabassoft`, with verified email and
  `auth-and-writes` 2FA.
- Both exact `0.2.0` versions are absent; core and Angular `next`/`latest`
  remain at `0.1.0`, whose immutable live bytes pass verification.
- The neutral-path core candidate remains 200245 bytes with SHA-512
  `155ae047…d13e028a`; the exact publication command passed its final dry-run.
- Review 047 repeated the full preflight boundary with zero findings. No token,
  OTP or registry write occurred.

### Next

- Stop for immediate explicit approval of the exact core `0.2.0` publication
  under `next` with no provenance.

## 2026-07-15 — PLAN-015 checkpoint 4 completed

### Completed

- Committed the reviewed release preparation as `ce53dc1` and pushed it to
  private `origin/develop`; local and remote-tracking commits matched.
- Rebuilt from the clean committed tree and selected candidates whose bytes and
  SHA-512 values exactly matched the pre-commit evidence.
- Reverified both hashes and successful basename-relative npm dry-runs from the
  fresh neutral path `/tmp/rabassoft-release-0.2.0.6bKsP2`.

### Review and verification

- Review 046 passed the complete authorization, commit, provenance,
  reproducibility, neutral-path, command and external-boundary review with zero
  findings.
- Core remains 200245 bytes with SHA-512 `155ae047…d13e028a`; Angular remains
  93133 bytes with SHA-512 `aa035adb…165a5154`.
- No Git tag, GitHub Release, npm publication, dist-tag or settings mutation
  occurred.
- Checkpoint closure documentation remains intentionally uncommitted because
  the authorization covered the selected source commit and its private push,
  not a second Git mutation.

### Next

- Run checkpoint 5 read-only registry/identity preflight, then stop for
  immediate approval of the exact core `0.2.0` publication command.

## 2026-07-15 — PLAN-015 checkpoint 4 authorized

### Authorization

- Ricard explicitly authorized one commit, its private `develop` push and the
  clean-commit candidate rebuild/comparison required by PLAN-015 checkpoint 4.
- Git tags, GitHub Releases and every npm authentication/settings/publication/
  dist-tag mutation remain outside this authorization.

### Next

- Commit the reviewed tree, push the exact commit privately, rebuild from clean
  and reject any unexplained candidate-byte difference.

## 2026-07-15 — PLAN-015 checkpoint 3 completed locally

### Completed

- Passed the full frozen release, package, source, consumer, licensing and
  security matrix for coordinated local `0.2.0`.
- Confirmed both exact versions absent from npm and both `next`/`latest` aliases
  still at the compatible live `0.1.0` pair.
- Generated deterministic ignored pre-commit candidates and repeated exact
  basename-relative dry-runs from a neutral `/tmp` path with identical hashes.

### Review and correction

- Review 045 cycles 1–3 corrected five findings covering checkpoint formatting,
  immutable package wording, registry-signature evidence, STATUS placement and
  exact core target documentation.
- Cycle 4 repeated the complete technical gate with zero findings; cycle 5
  corrected the closing link count and repeated documentation/state checks with
  zero findings.

### Verification

- Frozen install, formatting, 106-document/451-link checks, lint, types, 400
  core plus 79 Angular tests, build, package, consumer, artifact, isolated
  source and security checks pass.
- Core SHA-512 is `155ae047…d13e028a`; Angular SHA-512 is
  `aa035adb…165a5154`. They remain pre-commit evidence with null source commit.
- No commit, push, publication, dist-tag or other external mutation occurred.

### Next

- Decide whether to authorize checkpoint 4 commit/private push and clean-commit
  rebuild. No npm write is included.

## 2026-07-15 — PLAN-015 checkpoint 2 completed

### Implemented

- Bumped both publishable manifests to coordinated `0.2.0`; Angular retains
  source `workspace:^`/`workspace:*` and packs `^0.2.0`/`0.2.0`.
- Updated active onboarding and added candidate-state `0.2.0` release notes
  with exact nullable/text migrations, compatibility and exclusions.
- Added owned declaration evidence for core nullable/text and Angular text
  contracts without changing production behavior.

### Review and verification

- Review 044 cycle 1 corrected barrel-versus-owner declaration inspection;
  cycle 2 repeated the full checkpoint with zero findings.
- Formatting, 104-document/450-link checks, tooling tests, lint, types, builds,
  package smoke, artifacts and diff checks pass. Offline lockfile reconciliation
  caused no dependency drift.
- No accepted candidate, commit, push or registry mutation occurred.

### Next

- Execute checkpoint 3 complete local release gate and neutral-path rehearsal.

## 2026-07-15 — PLAN-015 checkpoint 1 completed

### Implemented

- Added explicit coordinated release-version parsing and focused mismatch
  tests, version-aware candidate/artifact/source tooling and target live/tag
  verification modes.
- Separated immutable exact `0.1.0` metadata/bytes/consumer verification from
  mutable `next`/`latest` assertions.
- Added conditional documentation checks for the future active `0.2.0` state.

### Review and verification

- Review 043 cycle 1 found and corrected missing stale-documentation ownership;
  cycle 2 repeated the complete checkpoint review with zero findings.
- Formatting, 102-document/449-link checks, lint, focused tests, build,
  `0.1.0` artifacts, historical exact live bytes and clean core/lower/upper
  Angular consumers pass.
- Manifests, lockfile, versions and external state remain unchanged.

### Next

- Execute PLAN-015 checkpoint 2 local `0.2.0` state and migration docs.

## 2026-07-15 — PLAN-015 revision 0 approved

### Decision

- Ricard formally approved PLAN-015 revision 0 after review 042 cycle 2 passed
  all ten areas with zero findings.
- Approval authorizes only local checkpoints 1–3, beginning with version-aware
  release tooling while package manifests remain `0.1.0`.
- Checkpoint 4 commit/push and every npm authentication, publication, dist-tag,
  settings or recovery mutation remain separately gated.

### Next

- Execute checkpoint 1 and repeat its complete review until zero findings.

## 2026-07-15 — PLAN-015 drafted and completely reviewed

### Draft

- Drafted PLAN-015 revision 0 for coordinated Public + Experimental + Active
  core and Angular `0.2.0`, the ADR-010 MINOR delivery of completed local M14.
- Defined version-aware tooling, exact migrations, deterministic licensed
  candidates, neutral publication paths, clean Git rebuild and separately
  approved core/Angular publication and `latest` transition checkpoints.
- Preserved immutable `0.1.0`, private GitHub/no provenance, D-043 and every
  post-M14 deferred boundary.

### Review and correction

- Review 042 cycle 1 corrected five issues: pre-bump target ordering, mutable
  historical tag assertions, source peer/dev workspace precision, premature
  live release-note wording and implicit `latest` commands.
- Cycle 2 repeated all ten plan areas with zero findings and no unresolved
  change request or documentation conflict.

### Verification

- Formatting, documentation across 102 Markdown files and 449 local links,
  active version/tooling searches and diff checks pass.
- Package manifests remain `0.1.0`; no candidate, commit, push, authentication,
  publication, dist-tag or external mutation occurred.

### Next

- Decide whether to formally approve PLAN-015 revision 0. Approval would cover
  only local checkpoints 1–3; every Git and registry action stays separately
  gated.

## 2026-07-15 — M14 coordinated release planning authorized

### Decision

- Authorized preparation and complete review of PLAN-015 for a coordinated
  Experimental release of the completed local M14 changes.
- Selected core and Angular `0.2.0` as the plan target: both affected packages
  are live at `0.1.0`, and ADR-010 requires an incompatible Experimental change
  to use at least MINOR, never PATCH.
- Kept plan approval, manifest/version changes, candidate preparation,
  publication and every external mutation outside this authorization.

### State

- Live core and Angular `0.1.0` remain immutable and pre-M14.
- No implementation task is active and there is no blocker or open policy
  question before drafting the plan.

### Next

- Draft PLAN-015 revision 0, then correct and repeat its complete review until
  one pass has zero findings.

## 2026-07-15 — PLAN-014 and M14 completed locally

### Completed

- Completed checkpoints 1–6 of PLAN-014 revision 0 and the promoted D-009/M14
  nullable primitive-leaf implementation.
- Delivered exact compiler normalization, required/manual contracts, strict
  definition-aware null operations/runtime and accessible Angular native
  intention/status behavior.
- Retained all exclusions, application ownership, validator authority,
  renderer selection, exports, packages and deferred boundaries.

### Final review and correction

- Review 041 cycle 1 found that exact nullable object/array attempts needed to
  preserve their existing container-position blocking diagnostics.
- Added a descriptor-safe exclusion discriminator and focused root, object,
  array, item-root and identity tests; also made non-nullable external-null and
  keyboard activation evidence explicit.
- Cycle 2 repeated the complete implementation review with zero findings.

### Verification

- Frozen install, formatting, documentation across 100 Markdown files and 441
  local links, lint, typecheck, build, 400 core tests and 79 Angular tests pass.
- Both package smoke, packed artifacts, isolated source rebuilds, repository
  consumer and clean core/lower/upper Angular 22 consumers pass.
- Manifests, dependencies, peers, lockfile, versions, exports and published
  `0.1.0` bytes remain unchanged; no external mutation occurred.

### Next

- Decide whether to authorize a separate coordinated MINOR release plan for
  the completed local M14 changes. Do not select a version or publish without
  that separate approval.

## 2026-07-15 — PLAN-014 checkpoint 5 completed

### Completed

- Mapped all 23 SPEC-006 groups to named passing compiler, operations/runtime,
  Angular, declaration, package and regression evidence.
- Added package smoke coverage for nullable compilation/application and
  verified declarations, export/allowlist stability and both package smokes.
- Documented the coordinated required manual-definition and Angular-text source
  migrations while distinguishing local M14 source from live pre-M14 `0.1.0`.
- Reconciled current onboarding, roadmap, deferred and implementation-plan
  state without selecting a version or rewriting historical release evidence.

### Review

- Review 040 cycle 1 repeated the complete evidence, package, consumer,
  migration and release-boundary review with zero findings.

### Verification

- Frozen install, formatting, documentation across 99 Markdown files and 441
  local links, lint, typecheck, build, 398 core tests and 79 Angular tests pass.
- Both package smoke, packed artifacts, isolated source rebuilds, repository
  consumer and clean core/lower/upper Angular consumers pass.
- The initial sandboxed reinstall lacked network after recreating
  `node_modules`; the exact lockfile install and isolated checks passed with
  authorized network and no lockfile change.

### Next

- Execute PLAN-014 checkpoint 6: inspect the complete authority, production/
  test diff, declarations, packages, documentation and deferred boundaries;
  correct and repeat until one full cycle has zero findings.

## 2026-07-15 — PLAN-014 checkpoint 4 completed

### Implemented

- Added required Angular set-null/null-value texts with exact resolver order,
  neutral sources, failure handling and empty snapshot values.
- Added deterministic action/status IDs and native nullable projection for
  string, number/integer and boolean without changing renderer registration.
- Implemented focus-before-null output, visible non-live confirmed-null status,
  exact described-by order, retained clear and controlled Signal Forms buffers.
- Added DOM-state, accessibility, resolver, locale, focus, no-emission,
  edit-after-null and non-nullable external-null regressions.

### Review and correction

- Review 039 cycle 1 found that confirmed-null projection initially lacked an
  explicit nullable-capability gate; it was corrected in both DOM and
  described-by paths.
- Cycle 2 repeated all six checkpoint areas with zero findings.

### Verification

- Formatting, documentation across 98 Markdown files and 441 local links,
  lint, typecheck, build, 398 core tests, 79 Angular tests, both package smoke
  suites and diff checks pass.
- Registrations, providers, exports, manifests, versions, publication and
  external actions remain unchanged.

### Next

- Begin PLAN-014 checkpoint 5 with the complete evidence map, declarations,
  packages, artifacts, source and clean-consumer verification plus migration
  documentation.

## 2026-07-15 — PLAN-014 checkpoint 3 completed

### Implemented

- Retained the validated nullable capability in managed direct and collection
  template metadata.
- Definition-aware direct/deep and item-relative sets now accept null only for
  nullable leaves while preserving the two existing diagnostic families.
- Controlled runtime requests emit the existing frozen null intentions without
  optimistic projection; raw operations remain structural and unchanged.
- Added focused missing/null/primitive, expectation, stale/no-op, removal,
  ancestor, dirty, validator-identity and controlled-emission evidence.

### Review

- Review 038 cycle 1 repeated all six checkpoint areas with zero findings and
  no unresolved change request.

### Verification

- Formatting, documentation across 97 Markdown files and 441 local links,
  lint, typecheck, build, 398 core tests, 76 Angular tests, both package smoke
  suites and diff checks pass.
- Angular production behavior, public shapes, versions, publication and
  external actions remain unchanged.

### Next

- Begin PLAN-014 checkpoint 4 with text projection, deterministic IDs,
  accessible native actions/status and controlled Signal Forms reconciliation.

## 2026-07-15 — PLAN-014 checkpoint 2 completed

### Implemented

- Added the exact descriptor-safe two-member primitive-plus-null classifier to
  the existing direct and collection-template leaf traversal.
- Valid arrays in either order now normalize to the existing primitive kind
  plus frozen `nullable: true` at direct, nested, template and referenced paths.
- Added the closed `UNSUPPORTED_FIELD_TYPE` failure catalog, provenance,
  branch stopping, identity-policy ownership and nullable-string enum exclusion.
- Added serializable conformance coverage and programmatic descriptor,
  accessor, hostile-hook, extra-key, immutability and no-retention tests.

### Review

- Review 037 cycle 1 repeated all seven checkpoint areas with zero findings.
- Broad fixture regeneration introduced only formatting churn outside the new
  fixture; it was removed before the reviewed diff.

### Verification

- Formatting, documentation across 96 Markdown files and 441 local links,
  lint, typecheck, build, 389 core tests, 76 Angular tests, both package smoke
  suites and diff checks pass.
- Operations/runtime still reject null as a primitive value; Angular null
  intention/status, versions, publication and external actions remain inactive.

### Next

- Begin PLAN-014 checkpoint 3 with definition-aware direct/deep and collection
  null operations plus controlled runtime transitions.

## 2026-07-15 — PLAN-014 checkpoint 1 completed

### Implemented

- Added required Public Experimental `BaseFieldDefinition.nullable` and the
  `set-null`/`null-value` text members without adding exports.
- Scalar direct, nested, template and referenced compiler output now owns
  frozen `nullable: false`; type arrays remain unsupported.
- Manual primitive nodes/templates now require an own boolean and reject
  `nullable: true` with non-empty choices using exact direct/template locators.
- Operations preserve `INVALID_FORM_DEFINITION`; runtime creation preserves the
  exact `INVALID_RUNTIME_OPTIONS` wrapper and stops before validation.
- Migrated all repository definitions, generators and fixtures to canonical
  false and added focused hostile/descriptor/diagnostic tests.

### Review and corrections

- Review 036 cycle 1 found and corrected a false secondary leaf-projection
  diagnostic after either new capability defect.
- The diff review restored two unrelated compact fixture parameter records
  changed by broad regeneration.
- Cycle 2 repeated all eight checkpoint areas with zero findings.

### Verification

- Formatting, documentation across 95 Markdown files and 441 local links,
  lint, typecheck, build, 364 core tests, 76 Angular tests, both package smoke
  suites, focused nullable tests, recursive JSON definition audit and diff
  checks pass.
- Type arrays, null operation compatibility, Angular null projection, versions,
  publication, external actions, commit and push remain inactive.

### Next

- Begin PLAN-014 checkpoint 2 with the exact descriptor-safe nullable type-array
  classifier, diagnostics and propagation.

## 2026-07-15 — PLAN-014 formally approved

### Decision

- Ricard formally approved PLAN-014 revision 0 after review 035 cycle 3 passed
  all ten acceptance areas with zero findings.
- Approval authorizes only checkpoints 1–6 and their stated verification and
  stop conditions.

### Boundary

- No implementation started during this approval checkpoint.
- Version selection, release preparation, publication, external mutations,
  Stable promotion, commit and push remain unauthorized.

### Verification

- Formatting, documentation across 94 Markdown files and 440 local links,
  active-state reference search and diff checks pass.

### Next

- Begin checkpoint 1 with required nullable/text contracts, canonical
  `nullable: false`, exact manual-definition validation and repository fixture
  migration. Type arrays and null operations remain inactive until their later
  checkpoints.

## 2026-07-15 — PLAN-014 drafted and completely reviewed

### Completed

- Drafted PLAN-014 revision 0 from Accepted SPEC-006 v0.1.1 and the inspected
  completed M13 core, Angular, package and consumer paths.
- Defined six dependency-gated checkpoints for contracts/manual definitions,
  compiler normalization, operations/runtime, Angular projection, package/
  consumer evidence and final repeated implementation review.
- Mapped all 23 SPEC-006 scenario groups and fixed the Public/Internal,
  Experimental migration, MINOR-not-PATCH and immutable published `0.1.0`
  boundaries.

### Review

- Review 035 cycle 1 found formatting; cycle 2 found three authority, migration
  and accessibility precision defects.
- After correction, cycle 3 repeated all ten acceptance areas with zero
  findings and no documentation conflict.

### Verification

- `pnpm format:check`, `pnpm docs:check` across 94 Markdown files and 439 local
  links, and `git diff --check` pass after final current-state reconciliation.
- No implementation, version, release preparation, external mutation, commit
  or push occurred.

### Next

- Formally approve or reject PLAN-014 revision 0. Checkpoint 1 remains
  unauthorized until that explicit decision.

## 2026-07-15 — SPEC-006 accepted after conflict resolution

### Completed

- Committed the accepted M14 promotion/architecture as `e6d801b`.
- Compared ADR-019 operation rules with Accepted SPEC-003 and the current
  collection-operation implementation before drafting SPEC-006.

### Conflict

- ADR-019 revision 0 assigns non-nullable `set-item-value null` to
  `INCOMPATIBLE_OPERATION_VALUE`; SPEC-003 requires
  `INCOMPATIBLE_COLLECTION_OPERATION_VALUE` with `reason: 'leaf-type'`.
- No SPEC or code was changed and PLAN-014 remains unauthorized.

### Resolution

- Ricard approved preserving the collection-specific diagnostic.
- ADR-019 revision 1 corrected only that sentence; review 033 cycle 1 found a
  formatting defect, cycle 2 repeated all six areas with zero findings and the
  revision was accepted.

### Specification and review

- Drafted SPEC-006 with the exact nullable-leaf schema, normalized/manual
  definitions, direct and collection operation families, controlled runtime,
  Angular Signal Forms projection, accessibility, diagnostics and conformance
  boundary.
- Review 034 found ten contract/document defects in cycles 1–2, one stale
  accepted-ADR revision reference in cycle 3 and stale onboarding state in
  cycle 5. Every correction restarted the complete applicable review.
- Cycle 6 repeated all twelve review areas and accepted-state reconciliation
  with zero findings. Ricard's standing authorization accepted SPEC-006
  v0.1.1 and authorized preparation and review of PLAN-014 only.

### Verification

- `pnpm format:check`, `pnpm docs:check` across 92 Markdown files and 419 local
  links, and `git diff --check` pass after acceptance-state reconciliation.
- No code, plan, version, publication, Stable API or implementation change was
  made.

### Next

- Draft and completely review PLAN-014 against SPEC-006 v0.1.1. Explicit plan
  approval remains required before implementation.

## 2026-07-15 — D-009/M14 promotion accepted

### Completed

- Reviewed accepted schema, definition, operation, runtime, nested/collection/
  reference and Angular contracts against the current implementation.
- Review 031 cycle 1 found two closing state-document defects and cycle 2 found
  imprecise verification chronology. After correction, cycle 3 repeats all
  eight areas and documentation checks with zero findings. It recommends a
  closed nullable primitive-leaf slice, not general unions.
- Ricard formally accepted review 031 and promoted only that slice for M14
  normative design.
- Acceptance reconciliation initially changed D-001 instead of D-009 and kept
  the pre-acceptance link count. Both defects were corrected before the full
  documentation verification was repeated with zero findings.
- Ricard approved the required normalized boolean, common Angular null action
  and unchanged renderer registrations. ADR-019 revision 0 and ADR-005 revision
  4 were drafted; review 032 cycle 1 found eight issues, all corrected, and
  cycle 2 repeated ten areas with zero findings before coordinated acceptance.
- Final acceptance reconciliation found and corrected the ADR index still
  reporting revision 3 before the complete documentation checks were repeated.

### Verification

- Review 032 cycle 2 passes all ten joint architecture areas with zero findings.
- Formatting, documentation across 89 Markdown files and 400 local links, and
  diff checks pass; code and package artifacts are unchanged.

### Boundary

- D-009 is Promoted for design but remains unimplemented.
- ADR-019 revision 0 and ADR-005 revision 4 are Accepted for design. SPEC-006
  preparation is authorized; PLAN-014 and implementation remain unauthorized.

### Next

- Draft and completely review SPEC-006; do not prepare PLAN-014 or code.

## 2026-07-15 — Post-commit ROADMAP consistency repaired

### Completed

- Created M13 closure commit `5127a7c` with Rabassoft attribution.
- During next-milestone assessment, found and corrected the post-G0 ROADMAP
  preamble that still claimed no publication was authorized or completed.

### Verification

- The correction changes no milestone, deferred state or package contract.
- Formatting, documentation links and diff checks pass.

### Next

- Select the next milestone from product demand and the deferred register; no
  capability is promoted by this assessment.

## 2026-07-15 — M13 completed; repository automation deferred as D-043

### Decision

- Ricard approved ADR-018 revision 3 and PLAN-013 revision 4: the verified
  interactive 2FA publications close M13 without a private-repository trusted
  publisher.
- D-043 now keeps repository sanitization/publication, public metadata, OIDC,
  staged approval, token restrictions and provenance as one deferred decision.

### Verification

- Review 028 cycle 8, review 029 cycle 14 and review 030 cycle 31 repeat their
  complete applicable areas with zero findings.
- Core and Angular `0.1.0` remain exact, signed, source-complete and live under
  recommended `next` plus mandatory Experimental `latest`.
- No workflow, GitHub/npm setting, repository visibility, commit or push was
  created or changed.

### Next

- Select the next milestone from demand and the deferred register; D-043 is not
  promoted by completing M13.

## 2026-07-15 — Angular published and checkpoint 7 conflict identified

### Completed

- Published `@rabassoft/schema-engine-angular@0.1.0` under recommended `next`;
  mandatory `latest` aliases the same Experimental version.
- Added repeatable live Angular metadata/hash/signature and lower/upper Angular
  consumer verification. The registry tarball is byte-identical to accepted
  SHA-512 `35f7f33a…2ebd56a` and the complete repeated checkpoint 6 review has
  zero findings.
- Repeated frozen install, format/docs/lint/types/tests/build, packages,
  artifacts, consumers, Corresponding Source, release security, live core and
  diff checks successfully.

### Findings

- npm trusted publishing requires an exact GitHub `repository.url`; the
  accepted contract forbids advertising the private repository. Checkpoint 7
  cannot complete without a normative decision.
- Public npm version metadata generated `_resolved`/`_from` from the local
  publish path. They are absent from tarballs and contain no credential or Git
  URL, but the immutable versions retain the local username/workspace path.

### Next

- Select and approve the checkpoint 7 policy: preferably defer trusted
  publishing until the repository passes sanitization and becomes public, then
  revise ADR-018/PLAN-013 before any external setting change.

## 2026-07-15 — Angular private sync and final preflight completed

### Completed

- Created state commit `6f13987` and pushed private `develop` through that
  checkpoint without changing repository visibility.
- Repacked Angular from the clean synchronized commit; SHA-512 remains
  `35f7f33a…2ebd56a` and the ignored manifest records source `6f13987`.
- Repeated exact source reconstruction, live-core lower/upper Angular consumers,
  core live verification, unauthenticated name availability, npm identity and
  exact public/`next`/no-provenance dry-run.

### Verification

- Every final prepublication check passes and Angular remains absent (`E404`).
- No npm package/settings mutation or GitHub visibility change occurred.

### Next

- Request immediate approval for the exact irreversible Angular publish
  command. Mandatory `latest` will be treated only as an Experimental alias.

## 2026-07-15 — Private Angular release path selected

### Decision

- Ricard selected the recommended path: keep GitHub private, sync the accepted
  evidence privately and publish Angular without provenance under PLAN-013.
- Public-repository sanitization/publication remains a separate future
  milestone and is not silently combined with M13.

### Next

- Commit current state, push private `develop`, rebuild/reverify the exact
  Angular candidate from the clean commit and stop for immediate approval of
  the exact npm publication command.

## 2026-07-15 — Checkpoint 6 committed; public readiness not established

### Completed

- Created local commit `f661f84` for checkpoint 6 verification tooling/state
  using `Rabassoft <ricard@rabassoft.com>`; no push occurred.
- Evaluated whether the repository satisfied ADR-018's condition for public
  visibility without changing GitHub or npm.

### Findings

- GitHub remains PRIVATE with default branch `main` at the initialization line;
  local release evidence is not yet on private origin.
- Seventy-seven `.ai-docs` files remain tracked, Issues is enabled despite the
  current no-public-issue policy, and community/security contribution boundaries
  have not been reviewed.
- The required full reachable-history sanitization review has not occurred.
  Current tracked-path/security checks do not substitute for that review.

### Next

- Ricard chooses between publishing Angular under the already accepted
  private/no-provenance path or authorizing a new public-repository sanitization
  milestone first. Do not change visibility or publish Angular by inference.

## 2026-07-15 — PLAN-013 checkpoint 6 Angular candidate accepted

### Completed

- Committed the accepted core/policy checkpoint locally as `102be1c` with
  Rabassoft attribution; no push occurred.
- Packed Angular alone twice from that clean commit with byte-identical SHA-512
  `35f7f33a…2ebd56a`.
- Extended source and clean-consumer tooling to verify an exact Angular tarball
  against canonical/live core while preserving default modes.
- Review 030 cycle 21 repeated the complete applicable matrix with zero
  findings and accepted the corrected Angular candidate.

### Verification

- Exact Angular source reconstruction, inventory/security and npm dry-run pass.
- Lower/upper Angular `22.0.6` consumers compile/execute with live core `0.1.0`.
- Full format/docs/lint/type/test/build/package/artifact/source/consumer/security
  matrix, legacy verifier modes and live core verification pass.
- No push, Angular publication or npm/GitHub settings mutation occurred.

### Next

- Obtain authorization to commit checkpoint 6 verification evidence, then
  separately push private `develop` before requesting exact Angular publication.

## 2026-07-15 — PLAN-013 checkpoint 5 accepted

### Completed

- Added unauthenticated live-core verification for metadata, mandatory tags,
  license/provenance, exact tarball bytes and clean exact/`next` consumers.
- Corrected five verifier/fixture issues and repeated the full check after each;
  review 030 cycle 15 then passed completely with zero findings.
- Accepted core `0.1.0` publication/live verification under ADR-018 revision 2
  and PLAN-013 revision 3.

### Verification

- Live core bytes equal canonical SHA-512 `dceb432e…fdb310e`; `next` and
  mandatory Experimental `latest` both resolve to `0.1.0`.
- Exact and `@next` consumers install, typecheck and execute without credentials.
- Format/docs/lint/types, 359 core plus 76 Angular tests, build, package,
  consumer, artifacts, isolated source/clean consumers, security and diff gates
  pass.

### Next

- Obtain authorization for a local commit, then rebuild/review the corrected
  Angular candidate from that clean commit. Push and Angular publication remain
  separately gated.

## 2026-07-15 — Mandatory latest policy accepted

### Completed

- Ricard accepted npm's mandatory `latest` as a registry alias to the same
  explicitly Experimental version, with `next` remaining recommended.
- Accepted ADR-018 revision 2 after review 028 cycle 6 and PLAN-013 revision 3
  after review 029 cycle 12; both complete repeated reviews have zero findings.
- Reconciled indexes, roadmap/deferred state, onboarding and release/package
  documentation without promoting any API or support policy to Stable.

### Verification

- The revised authority preserves exact package/version, licensing/source,
  private-repository/no-provenance and external-approval boundaries.
- The immutable live core tarball is not overwritten or unpublished; its stale
  no-`latest` README sentence is transparently superseded in release notes.
- Angular remains unpublished and unauthorized.

### Next

- Complete the full applicable review and unauthenticated live core
  tarball/install verification; then rebuild/review the corrected Angular
  candidate before its separate external gate.

## 2026-07-15 — Mandatory latest creates normative conflict

### Completed

- Ricard attempted the narrowly proposed removal of core's unintended `latest`
  tag; npm returned `E400` and retained both tags.
- Diagnosed the registry contract against official npm documentation: every
  package metadata document must define `latest`, even though alternate tags
  such as `next` can coexist.

### Conflict

- ADR-018 and PLAN-013 require no `latest`, which is infeasible for the live npm
  package. No document silently overrides the accepted decision.
- Core remains live and immutable at `0.1.0`; Angular remains unpublished.

### Next

- Decide whether to revise the accepted release contract so mandatory `latest`
  may alias the explicitly Experimental core release. Do not unpublish core,
  publish Angular or retry tag/settings mutations before that decision.

## 2026-07-15 — Core live; unintended latest tag blocks verification

### Completed

- Ricard supplied the private OTP locally and npm accepted the already
  authorized exact core publication.
- Unauthenticated metadata confirms `@rabassoft/schema-engine@0.1.0`,
  `AGPL-3.0-only` and the expected tarball integrity.

### Finding

- npm automatically assigned both `next: 0.1.0` and `latest: 0.1.0` on first
  publication, despite the explicit `--tag next` command.
- `latest` conflicts with ADR-018 and PLAN-013. Verification stopped before
  live consumers; Angular remains unpublished.

### Next

- Obtain immediate approval to remove only the unintended core `latest`
  dist-tag, then repeat complete unauthenticated metadata/tarball/consumer
  verification. Do not unpublish core or publish Angular.

## 2026-07-15 — Core publication stopped at OTP gate

### Completed

- Ricard explicitly authorized only the exact verified core `0.1.0` tarball
  under public `next` with provenance disabled.
- Rechecked its canonical SHA-512 and source commit, then invoked the authorized
  command against the official registry.
- npm returned `EOTP` before package creation; no OTP was requested from or
  exposed to Codex.

### Verification

- An unauthenticated exact-version lookup after the attempt still returns
  `E404`, confirming no core package was created.
- Angular, npm settings, tags, GitHub Release and visibility remain untouched.

### Next

- Ricard retries the same authorized core command locally with a private OTP.
  Verify the live package immediately after success; do not publish Angular.

## 2026-07-15 — PLAN-013 checkpoint 5 identity accepted

### Completed

- Confirmed npm CLI identity `ricardrabasso`; Ricard clarified that `rabassoft`
  is the newly created organization/scope rather than the human username.
- Verified read-only that `ricardrabasso` owns organization `rabassoft`, the
  confirmed email is verified and 2FA mode is `auth-and-writes`.
- Corrected PLAN-013 as revision 2 and repeated its full eight-area review plus
  the complete applicable implementation review with zero findings.
- Confirmed both exact `0.1.0` package names remain absent and both candidate
  hashes still match checkpoint 4.

### Verification

- `npm whoami` returns `ricardrabasso`; organization membership returns owner.
- The organization package list is empty; unauthenticated registry reads return
  `E404` for core and Angular.
- No npm package setting, publish, tag, GitHub Release or visibility mutation
  occurred.

### Next

- Request immediate approval for the exact verified core publication command.
  Angular publication and all settings remain separately gated.

## 2026-07-15 — PLAN-013 checkpoint 4 private push completed

### Completed

- Aborted the accidental merge of the obsolete pre-amend remote commit instead
  of combining incompatible checkpoint states.
- Ricard replaced remote `develop` with the final verified checkpoint commit
  `7f5fcdf` using `--force-with-lease`.
- Local `develop` and `origin/develop` now point to the same final commit.

### Verification

- Git reports a clean aligned branch, no unmerged paths and full commit
  `7f5fcdfe952cae5fd0322c5e942c2ff335465c52` on both refs.
- The commit retains `Rabassoft <ricard@rabassoft.com>` attribution.
- npm `10.9.8` targets the official registry and the two candidate hashes still
  match checkpoint 4; read-only `npm whoami` returns expected `ENEEDAUTH`.
- No tag, GitHub Release, npm login, package setting or registry write occurred.

### Next

- Ricard performs interactive npm login/2FA outside repository files. Then run
  checkpoint 5's read-only identity, security, registry, availability and core
  candidate-hash checks; stop before core publication approval.

## 2026-07-15 — PLAN-013 checkpoint 4 local commit

### Completed

- Ricard explicitly authorized a local commit, not push.
- Committed the complete verified PLAN-013 preparation on `develop` using
  `Rabassoft <ricard@rabassoft.com>`.
- Rebuilt from the clean committed tree; the ignored candidate manifest records
  the exact `sourceCommit` and preserves the deterministic core/Angular hashes.

### Verification

- The clean-tree release build repeats artifact/security checks and both npm
  dry-runs successfully.
- The Git worktree is clean apart from ignored local candidates. After the
  amend, `origin/develop` was observed at pre-amend commit `1e71ce6`; local and
  remote are one commit ahead/behind and require explicit reconciliation.
- No push, tag, credential, npm login, registry write or visibility change
  occurred.

### Next

- Choose between replacing the obsolete pre-amend remote commit with
  force-with-lease or preserving it with a follow-up history, then authorize
  that external action. npm identity/publication remain separate checkpoints.

## 2026-07-15 — PLAN-013 local preparation completed

### Completed

- Completed checkpoint 3's full local matrix, rights/security audit, isolated
  source builds and npm dry-runs without authentication or registry writes.
- Isolated npm's empty user configuration and cache after the first dry-run
  exposed a global-cache permission dependency; review 030 cycle 5 repeated the
  complete gate with zero findings.
- Produced identical hashes across two consecutive preparations:
  - core SHA-512
    `dceb432ed1ee4bed4740134e52d1dc5896bb62a5cad9f0e763692e19ef1a0f3076b7f5ee22f9046c82bc2d0cb2d8dafc2253cf5ed970caefa93930280fdb310e`;
  - Angular SHA-512
    `ef1e491da53f88596bcc4ab2e9472d1d1dd0b7dca02c383a750a74e5302779973ecd0e8c4d1a67e2ea4f0e03b9d2219a16d946bd3ffaf21f0e10a26afa4b1507`.
- Stopped at PLAN-013 checkpoint 4; commit and push remain unauthorized.

### Verification

- Frozen install, format, docs, lint, typecheck, 359 core plus 76 Angular tests,
  build, package smoke, repository/clean consumers and artifact checks pass.
- Both source harnesses rebuild warning-free from extracted tarballs and match
  shipped root declarations, exports and behavior.
- Security audit covers tracked/packed secrets, sensitive paths, personal tax
  or address patterns, distributed private links and source authorship.
- npm `10.9.8` dry-runs both public `0.1.0` candidates with `next` and no
  provenance using Node `22.23.1` and pnpm `10.28.2`.
- No credential, registry, visibility, Git tag, commit or push action occurred.

### Next

- Request explicit authorization for the checkpoint 4 private commit and push;
  then rebuild from the clean commit and make those hashes canonical.

## 2026-07-15 — PLAN-013 checkpoint 2 completed

### Completed

- Removed `private` only from the two package manifests and added the exact
  `AGPL-3.0-only`, holder/contact, public access, `next` and no-provenance
  metadata; the workspace root remains private.
- Updated root/package READMEs and release notes for the public Experimental
  channel, dual-license explanation, private-repository source policy,
  compatibility, no `latest`, no SLA and contribution/issue-tracker limits.
- Extended artifact checks to reject private candidates, workspace specifiers,
  inaccessible repository metadata, missing public fields or false provenance.
- Review 030 cycle 3 passed the complete checkpoint review with zero findings.

### Verification

- Package smoke, repository consumer, packed artifact and isolated frozen
  source-rebuild checks pass.
- Formatting, documentation across 86 Markdown files and 384 local links,
  lint and diff checks pass.
- Versions, exports, dependencies, peers, runtime behavior and API stability
  remain unchanged. No credential, registry, visibility, Git tag, commit or
  push action occurred.

### Next

- Run PLAN-013 checkpoint 3's complete local release gate and repeated review.

## 2026-07-15 — PLAN-013 checkpoint 1 completed

### Completed

- Added the unmodified official GNU AGPL v3 text at root and in both packages;
  all three copies share SHA-256
  `0d96a4ff68ad6d4b6f1f30f713b18d5184912ba8dd389f86aa7710db079abcb0`.
- Added exact package notices and copyright/SPDX headers to all 30 owned
  production source files.
- Included preferred source plus frozen package-local build harnesses in both
  still-private package inventories.
- Corrected four implementation-review findings covering header placement,
  TypeScript 6 configuration, core-tarball integrity cycles and Angular
  verifier isolation.
- Review 030 cycle 2 repeated all eight checkpoint areas with zero findings.

### Verification

- Isolated clean core-first source reconstruction passes without workspace
  input or warnings; shipped/rebuilt declarations, root exports and executable
  behavior match.
- Artifact inventories, frozen source locks, notices and source headers pass.
- Formatting, documentation across 85 Markdown files and 382 local links,
  lint, typecheck, 359 core plus 76 Angular tests and diff checks pass.
- Both publishable manifests remain `private: true`; no credential, registry,
  visibility, Git tag, commit or push action occurred.

### Next

- Implement PLAN-013 checkpoint 2 public candidate metadata and documentation
  locally; publication remains unauthorized.

## 2026-07-15 — PLAN-013 approved

### Completed

- Ricard explicitly confirmed `ricard@rabassoft.com` as the public commercial
  and security contact for npm metadata, README and NOTICE.
- Repeated all eight PLAN-013 review areas after cycle 1 corrections; review
  029 cycle 2 passed with zero findings and no unresolved change request.
- Accepted PLAN-013 revision 0 under the standing authorization. Only
  reversible local preparation is active; commit, push, credentials and every
  registry mutation remain separately gated.
- During the first implementation step, found and corrected an ordering
  conflict between the checkpoint 1 source-tarball gate and checkpoint 2
  `files` allowlist. Review 029 cycle 4 then repeated all eight areas with zero
  findings and accepted PLAN-013 revision 1.

### Verification

- The repeated review reconciles ADR-018, ADR-013, ADR-010, ADR-009,
  D-034/D-040, package boundaries, npm security and persistent state.
- No manifest, source, credential, registry, Git tag, visibility, commit or
  push change occurred during approval.

### Next

- Implement PLAN-013 checkpoint 1 locally, then run its gate and complete
  repeated review before advancing.

## 2026-07-15 — PLAN-013 review cycle 1

### Completed

- Confirmed npm user `rabassoft` as the intended `@rabassoft` scope owner and
  drafted PLAN-013 revision 0 without authorizing implementation or any remote
  action.
- Reviewed the complete plan across eight areas and recorded review 029 cycle
  1 with four findings.
- Corrected the source reconstruction contract to use extracted package-local
  frozen build harnesses, fixed the exact npm CLI/security evidence gate and
  reconciled the stale D-040 current-work text.
- Kept public use of `ricard@rabassoft.com` unresolved instead of inferring a
  privacy-sensitive decision.

### Verification

- `pnpm format:check`, `pnpm docs:check` and `git diff --check` pass.
- Documentation checks cover 81 Markdown files and 382 local links.
- No manifest, source, credential, registry, Git tag, visibility, commit or
  push change occurred.

### Next

- Confirm or replace the public commercial/security contact, then repeat the
  complete PLAN-013 review until one cycle has zero findings.

## 2026-07-15 — D-034/D-040 promoted for normative design

### Completed

- Selected `AGPL-3.0-only` or a separate paid commercial license for Schema
  Engine's dual-license direction.
- Identified Ricardo Rabassó Rodríguez, operating as Rabassoft, as legal rights
  holder and selected the exact public copyright notice.
- Kept the GitHub repository private pending a separate complete sanitization
  review; public packages must independently provide Corresponding Source.
- Completed review 027 cycle 2 with zero findings and promoted D-034/D-040 only
  for normative M13 design.
- Corrected six ADR-018 review/closing-state findings covering source-file
  notices, private-repository provenance and final state reconciliation; review
  028 cycle 4 closed with zero findings.
- Accepted ADR-018 revision 1 under the standing authorization without changing
  manifests, license files, credentials, tags, visibility or remote state.

### Verification

- Documentation consistency, formatting and diff checks pass after ADR-018
  acceptance across 79 Markdown files and 374 local links.

### Next

- Prepare and review PLAN-013 without executing any external mutation.

## 2026-07-15 — PLAN-012 and M12 completed

### Completed

- Completed all five PLAN-012 checkpoints and the narrow D-042 static neutral
  presentation-group slice under accepted ADR-017 and SPEC-005 v0.1.1.
- Added the exact seven Public core presentation symbols, immutable compiler
  normalization and manual-definition checks without changing runtime data,
  validation, operations, scopes or controlled ownership.
- Added fixed Internal Angular section projection with accessible markup,
  deterministic IDs, locale-aware text, failure isolation and lifecycle
  cleanup, without adding a Public Angular symbol.
- Completed review 026 after correcting four stale current-state documentation
  findings, two formatting findings and one closing evidence-count finding;
  cycle 6 closed with zero findings after the full matrix passed in cycle 3.

### Verification

- Frozen-lockfile installation, 359 core and 76 Angular tests, full build and
  type checks, package smoke, packed artifacts, repository consumer and clean
  core/lower/upper Angular 22.0.6 consumers pass.
- Documentation checks pass across 76 Markdown files and 360 local links;
  lint, formatting and `git diff --check` pass.
- Manifests, dependencies, versions, lockfile, publication state and Stable
  classification are unchanged; D-011, D-012 and D-040 remain Deferred.

### Next

- Select a deferred capability for a new promotion-readiness assessment. No
  implementation or publication task is active.

## 2026-07-15 — PLAN-012 checkpoint 4 completed

### Completed

- Mapped and exercised all 18 SPEC-005 scenario areas across focused tests,
  serializable fixtures, inherited regression suites and package consumers.
- Extended packed-artifact inventory and declaration checks for the one new
  Internal core module and exactly seven new Public core symbols.
- Extended the repository Angular consumer with a real static section and the
  clean Angular consumer source with presentation compilation.
- Added explicit runtime/operation/scope/schema-identity invariance evidence and
  package-smoke default-forest identity checks.
- Kept Angular section helpers absent from the root declaration and confirmed
  deep imports remain blocked.

### Verification

- 359 core and 76 Angular tests, full build/typecheck, package smoke, repository
  consumer, packed artifacts, docs, lint, formatting and diff checks pass.
- `CI=true pnpm install --frozen-lockfile` passes; clean core and Angular 22.0.6
  lower/upper consumers build and execute successfully.
- Manifests, dependencies, versions, publication state and lockfile are
  unchanged.

### Next

- Execute PLAN-012 checkpoint 5 and repeat the complete implementation review
  until one cycle passes with zero findings.

## 2026-07-15 — PLAN-012 checkpoint 3 completed

### Completed

- Changed `SchemaFormDirective` to project the normalized presentation forest
  while preserving the existing runtime snapshot and controlled-state model.
- Added one fixed Internal recursive section outlet/host and factory with exact
  `fieldset`/`legend` markup, collision-free IDs and no Public Angular export.
- Added immutable locale-aware section text contexts and exact exception,
  non-string and blank-result fallback diagnostics.
- Added creation/binding failure isolation, partial-host destruction, sibling
  continuation and accepted-definition replacement cleanup.
- Corrected a review finding where locale context replacement recreated legacy
  renderers; locale now reprojections text without changing renderer identity.

### Verification

- All 76 Angular tests pass (68 inherited plus 8 focused section tests); full
  workspace typecheck, lint, formatting and diff checks pass.
- Existing leaf/object/collection/item projection, focus and Signal Forms
  ownership suites remain unchanged and green; Angular root exports are
  unchanged.

### Next

- Execute PLAN-012 checkpoint 4: complete all scenario evidence and the full
  declaration/package/artifact/repository/clean-consumer matrix.

## 2026-07-15 — PLAN-012 checkpoint 2 completed

### Completed

- Added iterative descriptor-safe inspection of root UI `presentation` with
  the complete `INVALID_UI_PRESENTATION` family, deterministic paths/order and
  no accessor execution or caller-value retention.
- Added exact-node immutable normalization for flat/nested sections, canonical
  keys and order independent from `nodes`/`fields`.
- Implemented atomic default fallback and kept independent unknown UI warnings
  and nested object/array/item rejection from corrupting valid root grouping.
- Covered every accepted reason plus sparse/accessor/cyclic/reused/deep input,
  hostile names/IDs, root object/collection atomicity and nested locations.
- Added serializable valid/fallback conformance fixtures and corrected the
  normalization builder to remain iterative and linear.

### Verification

- All 358 core tests pass; full workspace build/typecheck, lint, formatting and
  diff checks pass.
- Repeated inspection of SPEC-005 scenarios 1–10 and the scoped production/test
  diff found zero remaining checkpoint-2 findings.

### Next

- Execute PLAN-012 checkpoint 3: fixed Internal Angular section projection,
  text resolution, accessibility, lifecycle and failure isolation.

## 2026-07-15 — PLAN-012 checkpoint 1 completed

### Completed

- Added the exact seven SPEC-005 Public core symbols, optional raw
  `UiSchema.presentation`, required normalized `FormDefinition.presentation`
  and the widened text-resolution union.
- Made every successful compilation emit a deeply frozen default wrapper forest
  with exact root-node identity, including the empty-root case.
- Added iterative descriptor-safe manual-definition validation for all nine
  accepted presentation reasons and propagated immutable presentation locators
  through runtime and operation diagnostics.
- Migrated repository manual definitions, compiler expectations and operation
  fixtures without changing runtime/data expectations; corrected the fixture
  generator to preserve collection-policy inputs.
- Added focused default, identity, immutability, reason, cycle and fail-fast
  evidence. Root UI presentation inspection remains intentionally inactive.

### Verification

- All 340 core tests pass; full workspace build/typecheck, lint, formatting and
  diff checks pass.
- Emitted root declarations contain exactly the seven accepted new symbols.
  Package manifests, dependencies, versions and lockfile are unchanged.

### Next

- Execute PLAN-012 checkpoint 2: root descriptor-safe presentation inspection,
  diagnostics, normalized sections and atomic fallback.

## 2026-07-15 — PLAN-012 revision 1 approved

### Completed

- Approved PLAN-012 revision 1 under Ricard's standing authorization after
  review 025 cycle 2 passed all ten areas with zero findings.
- Authorized checkpoints 1–5 in order and activated checkpoint 1 only.
- Reconciled PLAN/review status, ROADMAP, deferred register and canonical state
  without changing code or Public contracts yet.

### Verification

- Documentation checks pass for 75 Markdown files and 358 local links; full
  formatting and diff checks pass.

### Next

- Implement checkpoint 1 contracts, default compiler forest, manual validation
  and repository migration; keep UI presentation inspection inactive.

## 2026-07-15 — PLAN-012 revision 1 prepared and reviewed

### Completed

- Prepared five fail-closed delivery checkpoints covering contracts/defaults,
  compiler normalization, Angular projection, evidence/packages and final
  repeated review.
- Mapped all 18 SPEC-005 scenario groups to focused and full evidence.
- Corrected review 025 cycle 1's two findings by moving default compiler output
  into checkpoint 1 and prohibiting Angular root-export changes.
- Repeated all ten plan-review areas in cycle 2 with zero findings.

### Verification

- Plan links, authority, checkpoint dependencies, Public inventory, commands,
  diff boundaries, formatting and documentation consistency were checked.
- No code, Public contract, dependency, package or publication changed.

### Next

- Approve PLAN-012 revision 1 under the standing authorization, then execute
  checkpoints 1–5 consecutively to zero findings.

## 2026-07-15 — SPEC-005 v0.1.1 accepted

### Completed

- Corrected four cycle 1 findings covering the root accessor case, unknown-key
  fallback, item UI paths and manual frozen-input ambiguity.
- Repeated all ten SPEC review areas in review 024 cycle 2 with zero findings.
- Accepted SPEC-005 v0.1.1 under Ricard's standing authorization without
  widening ADR-017 or D-042.
- Reconciled the SPEC index, guides, deferred register, ROADMAP and canonical
  state; authorized PLAN-012 preparation/review only.

### Verification

- Documentation checks pass for 73 Markdown files and 347 local links; full
  formatting and diff checks pass.
- No plan, code, Public contract, dependency, package, publication or Stable
  classification changed.

### Next

- Prepare and repeatedly review PLAN-012 before approval or implementation.

## 2026-07-15 — SPEC-005 v0.1.0 drafted

### Completed

- Drafted the exact observable D-042 contract under accepted ADR-017.
- Closed root UI grammar, exact-once normalized identity, immutable default and
  atomic fallback forests, section keys and deterministic inspection.
- Defined `INVALID_UI_PRESENTATION`, manual-definition reasons, section text
  projection, DOM/accessibility and fixed-host failure behavior.
- Preserved runtime, scopes, operations, validation, renderer ownership and all
  D-011/D-012 exclusions.
- Added 18 mandatory conformance areas and an exact ADR-009 migration inventory.

### Verification

- SPEC links, index, Draft wording, architecture traceability, formatting and
  scoped diff were checked after drafting.
- No plan, code, Public contract, dependency, package or publication changed.

### Next

- Complete and repeat the SPEC-005 review to zero findings; accept it only if
  it remains inside ADR-017/D-042.

## 2026-07-15 — ADR-017 accepted

### Completed

- Applied Ricard's standing authorization after ADR-017 revision 0 completed a
  full zero-finding review.
- Marked ADR-017 Accepted and reconciled review 023, the ADR index, root guide,
  D-042 register, ROADMAP and canonical current state.
- Authorized drafting and reviewing the M12 SPEC only; no plan, Public contract
  change or implementation is active.
- Preserved D-011/D-012 and every nested/item grouping, advanced layout, state,
  action, generated-scope, custom-container and publication exclusion.

### Verification

- Documentation consistency, links, accepted/proposed wording, global ADR
  sequence, formatting and scoped diff were checked after acceptance.
- No SPEC, plan, code, Public contract, dependency, package, publication or
  Stable classification changed.

### Next

- Draft and repeatedly review the M12 SPEC for D-042 before accepting it or
  preparing an implementation plan.

## 2026-07-15 — ADR-017 drafted and reviewed

### Completed

- Drafted ADR-017 revision 0 for D-042's root-only static neutral presentation
  groups.
- Chose a required identity-consistent presentation forest that wraps every
  root form node exactly once and permits nested static sections without
  changing the managed data tree.
- Closed root-only membership, section identity/order, descriptor-safe atomic
  fallback, localized accessible labels, fixed Angular projection and the
  ADR-009 Public/Internal migration inventory.
- Kept nested/item grouping, layout state, advanced containers, actions,
  generated scopes and all remaining D-011/D-012 capabilities Deferred.
- Review 023 cycle 1 found stale ROADMAP/root-guide wording about ADR-017's
  existence and next gate; corrected it and repeated the complete review.
- Review 023 cycle 2 found that the active deferred-register summary omitted
  D-041/D-042; corrected the summary/history and repeated the complete review.
- Review 023 cycle 3 passed all eight required areas with zero findings;
  ADR-017 remains Proposed pending formal acceptance.

### Verification

- ADR links, global sequence, formatting, deferred boundaries, Public inventory
  and scoped diff were checked after the zero-finding review.
- No SPEC, plan, code, Public contract, dependency, package, publication or
  Stable classification changed.

### Next

- Decide formal acceptance of ADR-017 revision 0. Acceptance may authorize
  drafting the M12 SPEC only.

## 2026-07-15 — Review 022 accepted and D-042 promoted

### Completed

- Ricard formally accepted review 022's split recommendation.
- Created D-042 and promoted only static neutral presentation groups to M12
  normative design.
- Kept grids, tabs, accordions, wizards, slots, actions, responsive behavior,
  conditional visibility, custom container renderers, adapter capability
  negotiation and declarative scopes outside D-042.
- Kept D-011 and D-012 Deferred and reconciled the accepted review, deferred
  register, ROADMAP, index and canonical current state.
- Reserved ADR-017 as the next architecture document without drafting it or
  activating a SPEC, plan, Public contract change or implementation.

### Verification

- Documentation formatting, links, accepted/promotion wording, global D/ADR
  sequences and the scoped diff were checked after reconciliation.
- No SPEC, ADR, plan, code, Public contract, dependency or package changed.

### Next

- Draft ADR-017 for D-042's normalized static presentation-group model and its
  exact accepted decision questions before any SPEC or plan.

## 2026-07-15 — M12/D-011/D-012 promotion readiness evaluated

### Completed

- Evaluated D-011 and D-012 against accepted SPEC-001/002/003, applicable ADRs,
  Public contracts, compiler normalization, runtime scopes and Angular hosts.
- Confirmed that nested structure, normalized node trees, stable targets,
  application-owned scopes and fixed framework projection are available.
- Identified that these foundations are not a neutral layout contract and that
  D-012's dependency on advanced UI Schema remains unsatisfied.
- Added review 022, recommending a new narrow static-presentation-group slice
  while keeping the remainder of D-011 and all of D-012 Deferred.
- Reconciled the review index, ROADMAP, deferred register and canonical current
  state without promoting a capability or authorizing architecture,
  specification, planning or implementation.

### Verification

- The scoped repeat audit found no contract conflict and confirmed D-042 is the
  next available global identifier while D-011/D-012 remain Deferred.
- Documentation checks pass across 69 Markdown files and 321 local links; full
  repository formatting and the scoped diff check also pass.
- No accepted SPEC, ADR, Public contract, dependency, package or code changed.

### Next

- Decide whether to accept review 022's split. Only acceptance may create and
  promote D-042 and authorize drafting the M12 architecture ADR.

## 2026-07-15 — PLAN-011 and M11 completed

### Completed

- Reviewed the entire PLAN-011/M11 authority, implementation, diagnostics,
  19-scenario evidence, declarations, packages, consumers, documentation and
  deferred boundaries in review 021.
- Corrected cycle 1's policy-provenance finding: item reference chains now end
  before array-level missing-policy diagnostics and remain attached only to
  item-dependent semantic policy failures.
- Added exact regressions for an inline array with referenced `items`, a
  referenced array, and applicable item-dependent policy provenance.
- Repeated the complete review in cycle 2 with zero findings, completing all
  five PLAN-011 checkpoints and M11.
- Reconciled SPEC/ADR/plan indexes, ROADMAP, D-041, release/package/root guides
  and persistent state to the completed implementation without changing
  accepted contracts.

### Verification

- Frozen-lockfile installation passed with the unchanged dependency graph.
- All 328 core and 68 Angular tests pass.
- Formatting, documentation, lint, full typecheck/build, package smoke,
  repository consumer, exact packed artifacts and diff checks pass.
- Isolated core and lower/upper Angular 22.0.6 consumers build from private
  local `0.1.0` tarballs; deep imports remain blocked.
- Root declarations/exports, Public contracts, manifests, dependencies,
  lockfile, publication state and Stable classification remain unchanged.

### Next

- No implementation task is active. Evaluate M12 promotion readiness for
  D-011/D-012 before any architecture, SPEC, plan or implementation work.

## 2026-07-15 — PLAN-011 checkpoint 4 completed

### Completed

- Mapped every one of the 19 SPEC-004 scenarios to serializable conformance,
  focused compiler/resolver or hostile programmatic evidence.
- Covered every invalid/unresolved reason, precedence, registry ordering and
  laziness, supported position, use-site normalization, cycle domain,
  provenance exclusion, branch stopping and depth-5,000 behavior.
- Proved the runtime validator receives the exact original referenced schema
  object and existing runtime/operation/Angular paths consume only normalized
  definitions.
- Updated core package smoke and isolated core/lower/upper Angular 22 consumers
  to compile/use referenced definitions through unchanged root imports.
- Added the new Internal module to the exact tarball allowlist and explicit
  guards preventing its types from entering root declarations.
- Reconciled current implementation documentation while keeping M11 incomplete
  until the final checkpoint 5 review.

### Verification

- Core tests pass 326/326 and Angular tests pass 68/68.
- Formatting, documentation, lint, full typecheck/build/test, package smoke,
  repository consumer, packed artifact and diff checks pass.
- Isolated core and lower/upper Angular 22 clean consumers build successfully;
  deep imports remain blocked.
- The first complete matrix found three strict-lint matcher issues and the next
  artifact pass found the expected Internal module absent from its allowlist;
  both were corrected and the applicable full matrix repeated successfully.
- No Public signature/export, runtime/operation/Angular production behavior,
  manifest, dependency, lockfile, publication or Stable classification changed.

### Next

- Execute PLAN-011 checkpoint 5: complete diff/declaration review, full matrix
  and repeated implementation review until one complete cycle has zero
  findings; then close M11 with no active task.

## 2026-07-15 — PLAN-011 checkpoint 3 completed

### Completed

- Integrated `$defs` inspection and root/non-root `$ref` classification into
  the existing compiler after dialect and policy-exterior processing.
- Normalized resolved primitive, object, array, item-root and item-descendant
  targets independently at each managed use site without exposing resolver
  metadata or changing Public contracts.
- Added canonical target-path cycle tracking separately from active raw-object
  containment tracking and preserved legal acyclic target reuse.
- Added exact target document paths, use-site data/template paths and immutable
  outermost-to-innermost reference provenance while excluding independent UI,
  policy-exterior and unused-policy diagnostics.
- Corrected two inaccurate expectations from the first focused test run; no
  compiler behavior correction was required by that run.

### Verification

- Repeated focused reference tests pass 56/56 and all core tests pass 304/304.
- Core typecheck, build and package smoke pass.
- Documentation consistency, formatting, lint, local links and diff checks
  pass.
- No Public contract/export, runtime, operation, Angular production file,
  manifest, dependency, lockfile, publication or Stable classification changed.

### Next

- Complete PLAN-011 checkpoint 4 with all 19 conformance/evidence rows,
  validator identity, runtime/operation/Angular/package regressions and clean
  consumers; keep checkpoint 5 inactive until this matrix is green.

## 2026-07-15 — PLAN-011 checkpoint 2 completed

### Completed

- Extended the Internal `schema-reference` module with lazy `$defs`
  exterior/entry inspection and ordered continuation after invalid entries.
- Added exact fragment-only decoding, single UTF-8 percent-decoding, RFC 6901
  token decoding, `$defs` scope enforcement and structural external-URI
  classification without browser/Node URL APIs.
- Added iterative mechanical target traversal through own enumerable data
  descriptors, canonical textual array-index handling and exact decoded-prefix
  failures without executing accessors.
- Preserved exact schema identity, immutable target/reference provenance,
  hostile `__proto__` handling and depth-5,000 traversal.
- Corrected the first focused-run findings so failing sparse/non-enumerable/
  accessor array tokens remain strings and inherited-member evidence uses an
  ordinary object.
- Kept compiler/root keyword behavior unchanged; `$defs`/`$ref` remain
  behaviorally inactive until checkpoint 3.

### Verification

- Repeated checkpoint-focused tests pass 49/49 and all core tests pass 297/297.
- Core typecheck, build and package smoke pass.
- Documentation consistency, formatting, lint, local links and diff checks
  pass.
- No Public contract/export, compiler behavior, runtime, operation, Angular
  production file, manifest, dependency, lockfile, publication or Stable
  classification changed.

### Next

- Implement PLAN-011 checkpoint 3 compiler integration for reference
  classification, target normalization, cycles, global ordering and provenance;
  do not begin checkpoint 4 until focused integrated evidence is green.

## 2026-07-15 — PLAN-011 approved; checkpoint 1 completed

### Completed

- Ricard formally approved PLAN-011 revision 0 after review 020 cycle 1 passed
  all ten acceptance areas with zero findings.
- Added an Internal `schema-reference` module for copied/frozen document paths,
  reference chains, resolved cursors and diagnostic target/first/chain paths.
- Preserved the exact caller schema object without cloning or freezing it and
  kept the module absent from the root Public export.
- Added four focused tests for caller mutation, nested isolation, hostile/lone
  surrogate segments, exact schema identity and frozen diagnostic provenance.
- Kept compiler/keyword behavior unchanged, so `$defs`/`$ref` remain inactive;
  checkpoint 2 has not started.

### Verification

- Four focused tests and all 252 core tests pass.
- Core typecheck, build and package smoke pass.
- Documentation consistency, formatting, lint, local links and diff checks
  pass.
- No Public contract/export, runtime, operation, Angular production file,
  manifest, dependency, lockfile, publication or Stable classification changed.

### Next

- Implement PLAN-011 checkpoint 2 Internal `$defs` exterior/index,
  URI-fragment/JSON Pointer decoding and mechanical target resolution; do not
  integrate or activate compiler reference behavior before checkpoint 3.

## 2026-07-15 — PLAN-011 complete review passed

### Completed

- Reviewed PLAN-011 revision 0 completely against SPEC-004 v0.1.1, ADR-016,
  ADR-005 revision 3, ADR-009, the accepted baselines and D-007/D-014/D-041.
- Inspected the M10 compiler, diagnostic/immutable helpers, Public contracts,
  conformance harness, package scripts and clean-consumer boundary.
- Confirmed one concrete evidence row for each of the 19 SPEC scenarios, five
  ordered checkpoints and objective completion/stop conditions.
- Complete review cycle 1 passed all ten acceptance areas with zero findings,
  requested corrections or documentation conflicts.
- Kept PLAN-011 Proposed and implementation inactive pending Ricard's separate
  formal approval decision.

### Verification

- Documentation consistency, formatting, lint, all local links and diff checks
  passed.
- Review 020 records the ten-area matrix and current-implementation fit.
- No production code, Public contract, dependency, package, publication or
  Stable classification changed.

### Next

- Decide formal approval of PLAN-011 revision 0; do not start checkpoint 1
  unless Ricard approves it explicitly.

## 2026-07-15 — PLAN-011 revision 0 drafted

### Completed

- Inspected the accepted SPEC-004 v0.1.1 contract, ADR-016, ADR-005 revision 3,
  ADR-009 and the completed M10 compiler/test/package boundaries.
- Drafted PLAN-011 revision 0 with a zero-signature Public migration, Internal
  registry/decoder/cursor boundary and five gated implementation checkpoints.
- Mapped all 19 SPEC-004 conformance scenarios to exact fixture/programmatic,
  hostile/deep, validator, package and clean-consumer evidence.
- Fixed expected production diff and stop conditions so runtime, operations,
  Angular production, Public contracts, manifests, dependencies, publication
  and deferred D-007/D-014 behavior remain closed.
- Reconciled SPEC metadata, ROADMAP, D-041, onboarding and canonical status with
  the Proposed plan while keeping implementation inactive.

### Verification

- Documentation consistency, formatting, lint, local-link and diff checks
  passed.
- PLAN-011 links resolve and its 19 scenario rows, five checkpoints, complete
  matrix and repeated-review gate are explicit.
- No production code, Public contract, dependency, package, publication or
  Stable classification changed.

### Next

- Review PLAN-011 revision 0 completely against every accepted authority and
  the current implementation; repeat after corrections until a complete cycle
  passes with zero findings, then decide approval separately.

## 2026-07-15 — SPEC-004 accepted and current documentation reconciled

### Completed

- Formally accepted SPEC-004 v0.1.1 after review 019 cycle 5 passed all ten
  areas with zero findings; changed acceptance/gate metadata without altering
  its normative contract.
- Corrected the stale `0.1.0` release claim so it records completed M1–M10, G0
  and all seven PLAN-010 checkpoints while keeping unimplemented SPEC-004
  behavior outside the candidate.
- Tightened ROADMAP's M10 completion and M11 next gate, and replaced ADR-016's
  completed follow-up header with the current plan/implementation boundary.
- Reconciled current indexes, onboarding documents and D-041 with accepted
  SPEC-004 and the next PLAN-011 preparation/review gate.
- Extended `docs:check` to reject the identified stale M10 release/roadmap and
  ADR-016 authorization phrases.

### Verification

- Documentation consistency, formatting, lint, local-link and diff checks
  passed.
- SPEC metadata, indexes, onboarding summaries, release scope, roadmap and
  ADR-016 current headers agree on the accepted gate and inactive
  implementation.
- No production code, normative SPEC content, dependency, package,
  publication, Stable classification, commit or push changed.

### Next

- Draft PLAN-011 for SPEC-004 v0.1.1, review it completely and repeat review
  after corrections until a full cycle passes with zero findings; do not
  implement before explicit plan approval.

## 2026-07-14 — SPEC-004 complete review passed

### Completed

- Reviewed SPEC-004 completely against ADR-016, ADR-005 revision 3, all
  accepted SPECs, ADR-009, D-007/D-014/D-041 and the primary standards.
- Corrected six cycle-1 contract/evidence findings in Draft v0.1.1: array
  element bounds, root `$ref` order, `$defs` continuation, cycle locator,
  supported-position coverage and direct standards references.
- Cycle 2 found and corrected a stale Draft version in canonical state and
  extended `docs:check` to compare accepted/proposed SPEC metadata with source
  files and onboarding indexes.
- Cycle 3 found and corrected the omitted SPEC-004 entry in the dedicated SPEC
  index and made `docs:check` validate that index without parsing it as a SPEC.
- Cycle 4 found and corrected cross-entry state/version matching in the SPEC
  index check.
- Repeated complete cycle 5 passed all ten review areas with zero findings or
  documentation conflicts.
- Kept SPEC-004 Draft and left acceptance, planning and implementation inactive.

### Verification

- Documentation metadata, formatting, lint, all local links and diff checks
  passed.
- Review 019 records all nine corrections and the zero-finding cycle 5.
- No production code, Public signature, dependency, package, publication or
  Stable state changed.

### Next

- Decide formal acceptance of SPEC-004 v0.1.1; do not prepare an implementation
  plan unless Ricard accepts it explicitly.

## 2026-07-14 — SPEC-004 v0.1.0 drafted

### Completed

- Drafted the observable same-document static `$defs`/`$ref` extension required
  by accepted ADR-016 and ADR-005 revision 3.
- Closed registry/reference catalogs, fragment and JSON Pointer parsing,
  mechanical target traversal, normalization, provenance, cycle domains,
  ordering and branch stopping.
- Defined exact diagnostic families and nineteen conformance groups without
  adding a Public symbol or changing an existing signature.
- Corrected the ADR index's stale completed follow-up gate and reconciled the
  documentation index, onboarding README, roadmap, deferred register and live
  status.
- Kept SPEC-004 Draft and every plan, implementation, package, publication and
  Stable gate inactive.

### Verification

- Documentation consistency, formatting, lint, local-link and diff checks
  passed.
- Drafting consistency against all accepted SPECs, ADR-016, ADR-005 revision 3
  and D-041 passed; formal complete review remains pending.
- No production code, dependency, manifest, package or Public signature changed.

### Next

- Perform and record the complete SPEC-004 review; repeat it after every
  correction until a full cycle passes with zero findings before deciding
  acceptance.

## 2026-07-14 — Stable AI guidance realigned

### Completed

- Removed current milestone, version and schema-shape duplication from the
  stable `AGENTS.md` and `HANDOFF.md` operating guidance.
- Made `STATUS.md` and Accepted SPECs the explicit sources for recovering active
  scope, and clarified full-document and read-only review behavior.
- Reconciled root/documentation indexes and ROADMAP with completed M10 and the
  accepted narrow D-041 M11 architecture.
- Compacted the live task-document map and removed ephemeral ahead/push claims
  from canonical project state.
- Added `pnpm docs:check` to validate stable-guide purity, accepted SPEC versions
  and local Markdown targets.

### Verification

- Documentation consistency, formatting, lint and diff checks passed.
- A repeated complete review of the stable guides, onboarding indexes, current
  status and M11 roadmap scope passed with zero findings.
- No architecture, public contract, production code, dependency, package,
  publication or Stable state changed.

### Next

- Draft and completely review SPEC-004 before preparing any M11 implementation
  plan.

## 2026-07-14 — ADR-005 revision 3 accepted

### Decision

- Ricard formally accepted ADR-005 revision 3 after review 018 cycle 2 passed
  all ten areas with zero findings.
- Recorded section 12 as Accepted normative M11 design and kept sections 1–11
  as the implemented M1–M10 behavioral authority.
- Authorized drafting and reviewing SPEC-004 only; no plan, implementation,
  package, publication or Stable change is active.
- Prepared the complete accumulated M11 documentation checkpoint for commit
  with the configured Rabassoft author identity.

### Verification

- Documentation formatting, local links, active-state consistency and
  `git diff --check` pass.
- No code, test, manifest, dependency, peer/export, lockfile, package,
  publication or Stable state changed.

### Next

- Draft SPEC-004 with the observable D-041 behavior required by accepted
  ADR-016 and ADR-005 revision 3, then review it completely before acceptance
  or any implementation plan.

## 2026-07-14 — ADR-005 revision 3 complete review passed

### Review and corrections

- Reviewed proposed ADR-005 revision 3 completely against its ten acceptance
  areas, accepted ADR-016, SPEC-001/002/003, applicable ADRs, primary URI/JSON
  Pointer standards and deferred boundaries.
- Cycle 1 found six insufficiently closed areas covering malformed `$defs`
  stopping/provenance, URI grammar/precedence, decoded fragment form, reason
  reachability and unresolved target/public-diagnostic semantics.
- Corrected every finding without widening D-041 or changing accepted M1–M10
  behavior.
- Repeated the complete review; cycle 2 passed all ten areas with zero findings.
  Added review 018 while revision 3 remains Proposed pending Ricard's formal
  decision.

### Verification

- Documentation formatting, all 63 Markdown files/290 local links,
  active-state consistency and `git diff --check` pass.
- No code, test, manifest, dependency, peer/export, lockfile, package,
  publication or Stable state changed.

### Next

- Decide formally whether to accept, correct or reject ADR-005 revision 3.
  Acceptance would authorize drafting SPEC-004 only.

## 2026-07-14 — ADR-016 accepted and ADR-005 revision 3 proposed

### Decision and drafting

- Ricard formally accepted ADR-016 after review 017 cycle 2 passed all eight
  areas with zero findings.
- Recorded ADR-016 as Accepted; its only authorized follow-up is preparation
  and review of ADR-005 revision 3.
- Drafted ADR-005 revision 3 as Proposed with the closed D-041 `$defs`/local
  `$ref` catalog, pointer traversal, diagnostics, cycle identities, provenance,
  ordering and Public/Internal inventory.
- Preserved ADR-005 revision 2 as current behavioral authority and authorized
  no SPEC-004, plan, implementation, package, publication or Stable change.

### Verification

- Documentation formatting, all 62 Markdown files/283 local links,
  active-state consistency and `git diff --check` pass.
- No code, test, manifest, dependency, peer/export, lockfile, package,
  publication or Stable state changed.

### Next

- Review ADR-005 revision 3 completely across its ten acceptance areas, correct
  every finding and repeat until a zero-finding cycle permits a separate formal
  acceptance decision.

## 2026-07-14 — ADR-016 complete review passed

### Review and corrections

- Reviewed proposed ADR-016 completely against its eight acceptance areas,
  accepted SPEC-001/002/003, ADR-005/009/014, review 016 and the deferred
  boundaries.
- Cycle 1 found five insufficiently closed contract areas: `$defs`/`$ref`
  inspection order, safe pointer traversal, reference-versus-object cycle
  identity, provenance scope/order and the ADR-009 diagnostic inventory.
- Corrected every finding without widening D-041, changing accepted authority
  or authorizing implementation.
- Repeated the complete review; cycle 2 passed all eight areas with zero
  findings. Added review 017 as acceptance evidence while ADR-016 remains
  Proposed pending Ricard's formal decision.

### Verification

- Documentation formatting, all 62 Markdown files/281 local links,
  active-state consistency and `git diff --check` pass.
- No code, test, manifest, dependency, peer/export, lockfile, package,
  publication or Stable state changed.

### Next

- Decide formally whether to accept, correct or reject ADR-016. Acceptance
  would authorize drafting ADR-005 revision 3 only.

## 2026-07-14 — M11 promotion accepted and ADR-016 proposed

### Decision and drafting

- Ricard formally accepted review 016 and the split of same-document static
  reference resolution from D-007.
- Created D-041 as Promoted for narrow normative design; D-007 remains Deferred
  and D-014 remains Research outside the transferred Internal responsibility.
- Drafted ADR-016 Proposed for root `$defs`, fragment-only `$ref` by JSON
  Pointer, Internal resolved cursors, exact provenance and deterministic
  cycle/sharing behavior.
- Kept Public compiler signatures and `FormDefinition` unchanged by default;
  ADR-005 revision 2 remains authoritative until a later accepted revision 3.

### Verification

- Documentation formatting, local links, active-state consistency and
  `git diff --check` pass.
- No code, test, manifest, dependency, peer/export, lockfile, package,
  publication or Stable state changed.

### Next

- Review ADR-016 completely across its eight acceptance areas, correct all
  findings and repeat until a zero-finding cycle before formal acceptance.

## 2026-07-14 — M11 promotion-readiness review completed

### Review

- Evaluated D-014 and D-007 restart conditions against accepted Draft 2020-12
  policy, completed M9/M10 models and the current compiler pipeline.
- Confirmed D-014 is ready for a narrow promotion decision, but D-007 cannot be
  promoted wholesale because the required resolution layer does not exist.
- Recommended separating same-document `$defs` + static fragment `$ref`
  resolution into a new identifier, with an Internal resolver and unchanged
  Public `FormDefinition` by default.
- Kept D-014 Research and D-007 Deferred pending Ricard's explicit acceptance,
  correction or rejection; no ADR, SPEC, plan or implementation was activated.

### Verification

- Documentation formatting, 60 Markdown files/267 local links, state
  consistency and `git diff --check` pass.
- No product, manifest, dependency, peer/export, lockfile, publication or
  Stable state changed.

### Next

- Decide review 016 formally. If accepted, register/promote only the narrow
  static local-reference slice and draft ADR-016 before later normative work.

## 2026-07-14 — PLAN-010 checkpoint 7 and M10 completed

### Review and corrections

- Reviewed the complete M10 implementation diff, all 12 SPEC-003 scenario
  areas, declarations, packages, consumers and deferred boundaries against the
  accepted SPECs, ADRs and PLAN-010.
- Cycle 1 found no product or contract defect. It found stale active M10 state
  in SPEC/ADR headers, indexes, ROADMAP, PLAN-010 and delivery registers.
- Corrected only those current-state conflicts, added review 015 and repeated
  the complete review; cycle 2 passed with zero findings.

### Verification

- `CI=true pnpm install --frozen-lockfile`, formatting, lint, typecheck, builds
  and `git diff --check` pass.
- All 248 core and 68 Angular tests pass (316 total).
- Package smoke, built consumer, exact private artifacts and clean core plus
  Angular 22.0.6 lower/upper consumers pass.
- All 59 Markdown files and 263 local links resolve. No manifest, version,
  dependency, peer/export, lockfile, publication or Stable state changed.

### Next

- Review M11 promotion readiness by evaluating D-014 and D-007 together before
  drafting normative or implementation documents.

## 2026-07-14 — PLAN-010 checkpoint 6 completed

### Implementation

- Migrated repository/package README files and private `0.1.0` candidate notes
  to the accepted homogeneous object-collection boundary and exact exclusions.
- Extended core/Angular package smoke, declaration inventory, built consumer
  and clean consumers through collection compilation, stable reads/requests,
  fixed Angular projection and controlled operation application.
- Kept collection/item hosts and text/lifecycle helpers Internal while checking
  the complete accepted Public collection type and Angular method inventory.
- Corrected ordinary `set-value`/`remove-value` definition validation for mixed
  forms containing valid collection nodes; added a focused regression test.

### Review and verification

- Repeated review corrected ambiguous “nested array” documentation and the
  clean-consumer operation narrowing after the mixed-form defect was fixed.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, builds and
  `git diff --check` pass; all 248 core and 68 Angular tests pass (316 total).
- `pnpm test:package`, `pnpm test:consumer`, exact-inventory
  `pnpm test:artifacts` and `pnpm test:consumer:clean` pass, including clean
  core plus Angular 22.0.6 lower/upper consumers.
- All 58 Markdown files and 262 local links resolve. No manifest, version,
  dependency, peer/export, lockfile, publication or Stable state changed.

### Next

- Execute PLAN-010 checkpoint 7: complete scenario matrix, declaration and
  full-diff review, correct every finding and repeat until zero findings.

## 2026-07-14 — PLAN-010 checkpoint 5 completed

### Implementation

- Added fixed Internal Angular collection and item hosts with stable-keyed
  views, stable leaf addresses and existing primitive renderer/Signal Form
  buffers; arrays never enter renderer selection.
- Added semantic collection/item legends, localized adjacent remove/move
  controls, exact stable instance IDs and invalid-identity subtree suppression.
- Routed item leaf value/remove/focus/blur intentions through stable addresses
  while preserving absolute routing for non-collection fields.
- Preserved renderer and DOM focus ownership across confirmed movement,
  restored removal focus to next/previous/collection legends and destroyed
  removed or partial descendants deterministically.
- Isolated ordinary collection, identity, issue, item-action and item-issue
  text identities so reprojection retains hosts, renderers and presentation
  buffers; synchronous host failures stop only their own subtree.

### Review and verification

- Focused evidence covers semantic/ID relationships, stable operations,
  controlled rejection, renderer reuse/destruction, all focus fallbacks,
  invalid identity, exact text order/fallback, locale reprojection and both
  collection/item host failure boundaries.
- Review corrected transitive template renderer types, positional number
  diagnostics, independent text-reprojection identities and an unintended new
  tarball artifact caused by a separate Internal helper module.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, builds and
  `git diff --check` pass; all 247 core and 68 Angular tests pass (315 total).
- `pnpm test:package`, `pnpm test:consumer`, exact-inventory
  `pnpm test:artifacts` and `pnpm test:consumer:clean` pass, including clean
  core plus Angular 22.0.6 lower/upper consumers. The first clean-consumer run
  failed only because sandbox DNS was blocked; the authorized retry passed.
- No root export, manifest, version, dependency, peer/export, lockfile,
  publication or Stable state changed.

### Next

- Execute PLAN-010 checkpoint 6: root declarations, package smoke,
  documentation, exact artifact allowlists and built/clean consumer migration.

## 2026-07-14 — PLAN-010 checkpoint 4 completed

### Implementation

- Activated recoverable descriptor-safe current/baseline collection identity
  inspection and atomic managed-accessor rejection before validator execution.
- Added immutable array, item and template-instance snapshots, dynamic leaf
  projection, stable and positional reads, identity-based reconciliation and
  complete observable-state structural sharing.
- Activated all five controlled collection intentions, stable focus/blur,
  missing-path start/end insertion, positional validation assignment and
  collection/item/node scopes with visibility and touched reset behavior.
- Kept application state authoritative, numeric paths observation-only, core
  framework-neutral and Angular collection/item hosts inactive until checkpoint 5.

### Review and verification

- Repeated review corrected fixed-order hostile action diagnostics, deep
  recursive snapshot construction, missing-ancestor materialization, vanished
  interaction cleanup, dynamic array scopes, fine-grained sharing, exact
  incompatible blocking paths, dirty ownership and definition/item/template
  accessor order.
- Added focused evidence for all request variants, invalid/recovering identity,
  current-before-baseline diagnostics, positional issue fallbacks, hostile
  descriptors, depth-1,200 item trees, controlled confirmation and immutable
  replacement sharing.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, both builds,
  `git diff --check` and all 58 Markdown files/262 local links pass; all 247
  core and 59 Angular tests pass (306 total).
- `pnpm test:package`, `pnpm test:consumer`, exact-inventory
  `pnpm test:artifacts` and `pnpm test:consumer:clean` pass, including clean
  core plus Angular 22.0.6 lower/upper consumers. No manifest, version,
  dependency, peer/export, lockfile, publication or Stable state changed.

### Next

- Execute PLAN-010 checkpoint 5: Internal Angular collection/item/text
  projection, stable views, actions, accessibility, focus/lifecycle/failure
  behavior and focused tests.

## 2026-07-14 — PLAN-010 checkpoint 3 completed

### Implementation

- Widened `FormOperation` to the five accepted stable collection variants and
  added descriptor-safe fixed-order parsing with the exact collection shape,
  managed-path, compatibility and stale diagnostic families.
- Implemented schema-neutral and definition-aware stable-identity application
  for item leaf set/remove plus item insert/remove/move, including complete
  identity scans, stable anchors, expectation semantics and successful
  already-satisfied move no-effects.
- Preserved atomicity, opaque inserted item references, unaffected item/object
  references and off-path descriptors while cloning only the ancestor chain
  and affected array. Start/end insertion alone can materialize a missing
  compatible collection path.
- Kept collection runtime snapshots, requests, validation/interaction and
  Angular collection hosts inactive for their later checkpoints.

### Review and verification

- Added focused hostile-object and immutable-effect tests plus JSON fixtures
  for all five variants; review corrected leaf-value and anchor precedence,
  positional leaf diagnostics, iterator safety and the Angular test narrowing
  required by the now-complete Public operation union.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, both builds and
  `git diff --check` pass.
- All 207 core and 59 Angular tests pass (266 total).
- `pnpm test:package`, `pnpm test:consumer`, exact-inventory
  `pnpm test:artifacts` and `pnpm test:consumer:clean` pass with clean core and
  Angular 22.0.6 consumers.
- No manifest, version, dependency, peer/export, lockfile, publication or
  Stable state changed.

### Next

- Execute PLAN-010 checkpoint 4: collection external-state identity
  inspection, runtime snapshots/sharing/reads, requests,
  validation/scopes/interaction and runtime fixtures.

## 2026-07-14 — PLAN-010 checkpoint 2 completed

### Implementation

- Added descriptor-safe exterior collection-policy parsing, canonical path
  indexing and exact missing/unused/semantic identity diagnostics without
  retaining or invoking caller objects.
- Extended iterative schema traversal with supported arrays, inline object
  items, identity exclusion, nested object/primitive descendants, cycle safety
  and explicit nested-array stopping.
- Added structural array/item UI traversal, identity-entry rejection, exact
  array/template paths and immutable `ArrayNodeDefinition` plus static item
  template construction; global fields remain non-collection leaves only.
- Activated `ArrayNodeDefinition` only in `FormNodeDefinition`. Existing M9
  operations/runtime still reject collection definitions until their approved
  checkpoints and no Angular collection host was added.

### Review and verification

- Repeated review corrected M9 array fixture migration, matched-policy handling
  for invalid `items`, non-array `items` classification, array/item UI cycles,
  item-root diagnostic ordering and deep/independent array coverage.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, both builds and
  `git diff --check` pass.
- All 189 core and 59 Angular tests pass (248 total), including the new compiler
  conformance fixture and depth-1,200 item template.
- `pnpm test:package`, `pnpm test:consumer`, `pnpm test:artifacts` and
  `pnpm test:consumer:clean` pass with clean core and Angular 22.0.6 consumers.
- No manifest, version, dependency, peer/export, lockfile, publication or
  Stable state changed.

### Next

- Execute PLAN-010 checkpoint 3: implement the five collection operations and
  pure/form helper diagnostics, descriptor behavior and fixtures.

## 2026-07-14 — PLAN-010 checkpoint 1 completed

### Implementation

- Added the accepted framework-neutral collection policy, structural UI,
  template, definition, address, snapshot, operation, scope and text contract
  shapes and their root type exports.
- Added descriptor-safe address copying and tagged canonical collection keys,
  plus iterative manual collection-definition/template validation with exact
  reasons and frozen locators behind a separate Internal entry.
- Migrated the declaration-only Angular object/array text diagnostic branch and
  the exact private tarball allowlist without activating compiler, operation,
  runtime or Angular collection-host behavior.
- Added focused contract, hostile-address and manual-definition tests. Review
  corrected projection-locator coverage, exact item-member defect
  classification, the sparse-array fixture and premature acceptance of
  collection definitions by existing M9 runtime/operation consumers.

### Verification

- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, builds and
  `git diff --check` pass.
- All 177 core and 59 Angular tests pass (236 total).
- `pnpm test:package`, `pnpm test:consumer`, `pnpm test:artifacts` and
  `pnpm test:consumer:clean` pass; clean core and Angular 22.0.6 lower/upper
  consumers build from the private local `0.1.0` tarballs.
- The initial clean-consumer attempt failed only because sandbox DNS could not
  reach npm; the authorized network retry passed. No manifest, version,
  dependency, peer/export, lockfile, publication or Stable state changed.

### Next

- Execute PLAN-010 checkpoint 2: collection policies, array/item/structural-UI
  compilation, immutable templates and compiler/manual-definition conformance
  fixtures.

## 2026-07-14 — PLAN-010 revision 0 approved

### Approval

- Ricard formally approved PLAN-010 revision 0 after complete review cycle 1
  passed all nine areas with zero findings and no documentation conflict.
- Approval authorizes exactly checkpoints 1–7 and their verification/stop
  conditions. Checkpoint 1 has not started.
- Primitive/nested arrays, tuples, refs/composition, generated/editable
  identity, factories/defaults, batches/optimism, layout, custom collection
  renderers, persistence, Stable promotion and publication remain unauthorized.

### State synchronization and verification

- Updated SPEC-003, PLAN/review metadata, README, ROADMAP, D-006 and STATUS to
  distinguish approved-but-not-started implementation from completed work.
- `pnpm format:check`, `git diff --check` and documentation links pass; no code,
  package, manifest, dependency, peer, lockfile or publication state changed.

### Next

- Start PLAN-010 checkpoint 1 with Public neutral contracts/exports and shared
  Internal collection address/definition-validation helpers, then verify it
  before checkpoint 2.

## 2026-07-14 — SPEC-003 accepted; PLAN-010 proposed and reviewed

### Acceptance

- Ricard formally accepted SPEC-003 v0.1.2 after complete review cycle 3 passed
  all six areas with zero findings and no documentation conflict.
- Acceptance authorizes preparation/review of PLAN-010 only; implementation,
  Stable promotion and publication remain separate gates.

### PLAN-010

- Drafted PLAN-010 revision 0 with seven ordered checkpoints covering Public
  contracts, compiler, operations, runtime, Angular, packages and final closure.
- Mapped all 12 SPEC-003 conformance scenarios to concrete fixture,
  programmatic, declaration, package and clean-consumer evidence.
- Complete review cycle 1 passed all nine areas with zero findings; the plan
  remains Proposed and implementation is not authorized.
- Corrected one stale ROADMAP sentence that still called completed PLAN-009
  checkpoint 7 pending.

### Verification and next

- `pnpm format:check`, `git diff --check` and documentation links pass; all 58
  Markdown files have 262 valid local link targets.
- Decide formal approval or rejection of PLAN-010 revision 0. Do not start
  checkpoint 1 before explicit approval.

## 2026-07-14 — ADR-015 revision 4 accepted; SPEC-003 cycle 3 passed

### Acceptance and correction

- Ricard formally accepted ADR-015 revision 4 after its complete review passed
  all six areas with zero findings.
- Corrected F-007 in SPEC-003 Draft v0.1.2 by widening only
  `ObjectTextResolutionContext.node` to
  `ObjectFieldDefinition | ArrayNodeDefinition` and closing the exact ordinary
  array-node text/issue behavior.
- Preserved all collection-specific contexts, existing text semantics,
  framework ownership and deferred boundaries.

### Repeated review

- Repeated the complete SPEC-003 review against SPEC-001/SPEC-002, ADR-005
  revision 2, ADR-015 revision 4 and D-006/M10.
- Cycle 3 passed all six areas with zero findings and no documentation
  conflict; F-001 through F-007 are closed.
- `pnpm format:check` and `git diff --check` pass. SPEC-003 remains Draft;
  PLAN-010 and implementation remain unauthorized.

### Next

- Decide formal acceptance or rejection of SPEC-003 Draft v0.1.2. Review
  completion does not accept the SPEC.

## 2026-07-14 — ADR-015 revision 4 proposed and review passed

### Proposal

- Widened only `ObjectTextResolutionContext.node` from
  `ObjectFieldDefinition` to
  `ObjectFieldDefinition | ArrayNodeDefinition` so collection ordinary texts
  and own issues can use the Public `TextResolver` truthfully.
- Named the transitive `TextResolutionContext`/`TextResolver.resolve()` Public
  delta without adding a symbol or changing any text member, source, fallback,
  diagnostic or projection order.
- Kept fixed collection-node projection Internal and preserved revisions 1–3,
  all deferred boundaries and every later authorization gate.

### Review and verification

- Completed all six revision 4 review areas in cycle 1 with zero findings and
  no documentation conflict.
- `pnpm format:check`, `git diff --check` and the documentation link check pass;
  all 56 Markdown files have 249 valid local link targets.
- SPEC-003 remains unchanged at Draft v0.1.1; PLAN-010 and implementation
  remain unauthorized.

### Next

- Decide formal acceptance or rejection of ADR-015 revision 4. A passing review
  does not accept the proposal.

## 2026-07-14 — ADR-015 revision 3 accepted; SPEC-003 cycle 2 found F-007

### Acceptance and corrections

- Ricard formally accepted ADR-015 revision 3 after its zero-finding complete
  review.
- Corrected all six SPEC-003 cycle-1 findings in Draft v0.1.1: exact policy
  identity names, item issue resolution, item leaf/text declarations, stable
  focus/blur, closed collection diagnostics and manual/external runtime safety.
- Preserved every operation discriminant, controlled-state rule, Angular
  ownership boundary and deferred exclusion.

### Repeated review

- Cycle 2 confirmed all six corrections across the complete review matrix.
- Found F-007: collection-node label/description/hint/tooltip and own issues
  cannot be represented by accepted object or collection text contexts.
- Recommended narrow ADR-015 revision 4 widening only
  `ObjectTextResolutionContext.node` to object or array definitions and naming
  the exact transitive Public delta.

### Next

- Decide whether to prepare ADR-015 revision 4. SPEC-003 remains Draft;
  PLAN-010 and implementation remain unauthorized.

## 2026-07-14 — ADR-015 revision 3 proposed and review passed

### Proposal

- Added only the missing item-root `issue` branch to
  `CollectionTextMember`/`CollectionTextResolutionContext`.
- Reused the accepted `issue.fallbackMessage ?? issue.code` source, blank issue
  result semantics and resolver isolation from field/object issue projection.
- Named every transitive Public Experimental change and kept the fixed Angular
  item text projector Internal.

### Review

- Completed all six revision 3 review areas in cycle 1 with zero findings and
  no documentation conflict.
- Confirmed no identity, operation, snapshot, validation assignment, scope,
  Angular ownership, package, stability or deferred boundary changed.
- Revision 3 remains Proposed; review does not constitute formal acceptance.

### Next

- Decide formal acceptance or rejection of ADR-015 revision 3. SPEC-003
  corrections and repeated review remain paused until that decision.

## 2026-07-14 — SPEC-003 complete review cycle 1 found six issues

### Review

- Reviewed the complete Draft against SPEC-001/SPEC-002, ADR-015 revision 2,
  ADR-005 revision 2, the D-006/M10 boundary, declaration-ready contracts and
  authorization gates.
- Recorded six findings: policy identity names were narrowed beyond the ADRs;
  item-root issues lack a legal text context; item leaf/text signatures are not
  declaration-ready; focus/blur lack stable item addressing; collection
  operation diagnostics remain open; and manual-definition/external-tree
  safety is underspecified.
- Confirmed the remaining template/instance, identity, traversal, operation,
  controlled-state, Angular ownership and deferred-boundary areas are aligned.

### Conflict

- ADR-015 revision 2 exposes item-root validator issues but its closed Public
  `CollectionTextResolutionContext` has no `issue` branch. SPEC-003 cannot fix
  this without silently changing an Accepted Public contract.
- Recommended a narrow ADR-015 revision 3 adding only item-root issue text
  resolution and its exact Public inventory delta.

### Next

- Decide whether to prepare ADR-015 revision 3. SPEC-003 corrections and the
  repeated complete review remain paused; PLAN-010 and implementation are
  unauthorized.

## 2026-07-14 — SPEC-003 Draft v0.1.0 prepared

### Result

- Drafted the complete observable M10 contract for homogeneous inline-object
  collections with application-owned stable string identity.
- Consolidated accepted schema/UI/policy, template/instance, path/address,
  snapshot, dirty/interaction, five-operation, validation/scope, text, Angular
  and exact Public Experimental migration decisions.
- Closed proposed policy, invalid-identity, unaddressable-action, operation,
  text and fixed-host diagnostics for subsequent complete review.
- Preserved primitive/nested arrays, tuples, refs/composition,
  defaults/factories, optimistic/batch behavior, layout, publication and Stable
  promotion as inactive.
- Corrected the deferred register's stale next-work pointer from preparing
  already accepted ADR-015 to reviewing SPEC-003.

### Verification

- Documentation formatting, local links and diff checks are recorded in the
  current `STATUS.md` checkpoint.
- No implementation, package, manifest, lockfile or accepted contract changed.

### Next

- Perform a complete SPEC-003 review, apply corrections and repeat the full
  review until one cycle passes with zero findings. Acceptance, PLAN-010 and
  implementation remain separate later gates.

## 2026-07-14 — ADR-005 revision 2 accepted

### Decision

- Ricard accepted ADR-005 revision 2 after cycle 3 passed all nine review areas
  with zero findings.
- Revision 1 remains the implemented M1–M9 authority; accepted revision 2 adds
  only the narrow M10 array/item/identity schema and structural UI design.
- Acceptance authorizes preparing SPEC-003 as a separate task. It does not
  authorize PLAN-010, implementation, packages, Stable promotion or
  publication.

### Next

- Draft SPEC-003 for the complete observable M10 behavior and its exact
  relationship to SPEC-001/SPEC-002, ADR-015 revision 2 and ADR-005 revision 2.

## 2026-07-14 — ADR-005 revision 2 complete review passed

### Review and corrections

- Completed three full review cycles across all nine revision 2 acceptance
  areas.
- Cycle 1 corrected policy branch stopping, incompatible keyword diagnostics
  and exact structural UI shape/cycles/paths/order.
- Cycle 2 restored the accepted `INCOMPATIBLE_SCHEMA_KEYWORD` parameter
  envelope without composite aliases.
- Cycle 3 passed all nine areas with zero findings and no documentation
  conflict.

### State

- ADR-005 revision 1 remains Accepted and authoritative for implemented M1–M9.
- Revision 2 remains Proposed and is ready for formal acceptance or rejection.
- No SPEC, plan, implementation, package, Stable or publication gate changed.

### Next

- Decide formal acceptance of ADR-005 revision 2. Acceptance would authorize
  preparing SPEC-003 as the next separate task only.

## 2026-07-14 — ADR-015 revision 2 accepted

### Resolution

- Added only `ArrayUiSchema`, `ItemUiSchema` and the transitive
  `UiNodeSchema`/UI input migration omitted by revision 1's exact Public
  inventory.
- Confirmed schema-kind-directed interpretation, framework-neutral ownership
  and exclusion of identity, actions, layout, renderer authority and every
  other deferred capability from UI Schema.
- The complete six-area review passed with zero findings and Ricard authorized
  and accepted the narrow revision 2 correction.
- The conflict blocking ADR-005 revision 2 review is resolved; no SPEC, plan,
  implementation or publication is authorized.

### Next

- Resume the complete ADR-005 revision 2 review and repeat it after any
  correction until zero findings.

## 2026-07-14 — ADR-005 revision 2 drafted; UI inventory conflict found

### Result

- Preserved ADR-005 revision 1 as the Accepted authority for implemented
  M1–M9 behavior and added revision 2 only as a Proposed M10 section.
- Defined the narrow supported `type: "array"`/single inline object `items`
  catalog, mandatory direct identity schema, descriptor-safe traversal,
  active-ancestry cycles, template-relative diagnostic paths and deterministic
  order.
- Added minimal structural `ArrayUiSchema`/`ItemUiSchema` metadata without item
  action text, identity editing, cardinality or layout semantics.
- Kept primitive/nested arrays, tuples, all other array keywords, refs,
  composition, defaults/factories, implementation and publication inactive.

### Conflict

- The cross-document check found that accepted ADR-015 revision 1 declares an
  exact Public migration inventory but omits `ArrayUiSchema`, `ItemUiSchema` and
  the `UiNodeSchema` change required by this draft.
- Reviewing or accepting ADR-005 revision 2 as written would therefore create a
  silent Public-contract change contrary to ADR-009 and ADR-015.
- Recommended resolution: prepare a narrowly scoped ADR-015 revision 2 adding
  only the missing UI migration inventory, repeat its complete review and seek
  explicit acceptance before resuming ADR-005 revision 2 review.

### Verification

- Documentation formatting, all 50 Markdown files, 231 local links and diff
  verification pass.
- No SPEC, plan, package, manifest, lockfile or implementation changed.

### Next

- Decide whether to prepare the recommended narrow ADR-015 revision 2. ADR-005
  revision 2 review remains paused until the Public UI inventory conflict is
  resolved.

## 2026-07-14 — ADR-015 revision 1 accepted

### Decision

- Ricard accepted ADR-015 revision 1 after cycle 4 passed all nine review areas
  with zero findings.
- The accepted decision fixes application-owned stable string identity,
  template/instance separation, stable addresses, five item intentions,
  snapshots/scopes and fixed Angular ownership for M10 normative design.
- Acceptance authorizes preparation and review of ADR-005 revision 2 only; it
  does not authorize SPEC-003, PLAN-010, implementation or publication.

### Next

- Prepare ADR-005 revision 2 for the narrow M10 array-schema traversal and
  compatibility policy while preserving accepted revision 1 for implemented
  M9 behavior.

## 2026-07-14 — ADR-015 complete review passed

### Review and corrections

- Completed four full ADR-015 review cycles across all nine acceptance areas.
- Cycle 1 corrected seven findings covering ADR-014 key/DOM compatibility,
  self-contained operations, exact item-leaf variants, missing-array insertion,
  dirty aggregation, Angular accessibility/focus/failure behavior and the
  Public migration inventory.
- Cycle 2 corrected three transitive findings covering static versus dynamic
  leaf projections, item-root lookup typing, opaque inserted-item ownership and
  runtime materialization below missing ancestors.
- Cycle 3 corrected one sequence conflict that prematurely authorized SPEC-003
  before acceptance of ADR-005 revision 2.
- Repeated the complete review after each correction set; cycle 3 exposed the
  final sequence conflict and cycle 4 then passed all nine areas with zero
  findings and no documentation conflict.

### State

- ADR-015 is Proposed revision 1 and ready for formal acceptance or rejection.
- No SPEC, accepted ADR, plan, implementation, package or publication state
  changed.
- Implementation remains blocked by accepted ADR-015, ADR-005 revision 2,
  SPEC-003 and an explicitly approved PLAN-010.

### Verification

- Documentation formatting, all 50 Markdown files and 228 local links, and diff
  checks pass.
- The scoped working tree contains only ADR-015/review/current-state
  documentation.

### Next

- Decide formal acceptance of ADR-015 revision 1. If accepted, prepare ADR-005
  revision 2 next without drafting SPEC-003 or implementing arrays.

## 2026-07-14 — ADR-015 revision 0 proposed

### Result

- Drafted ADR-015 as the first normative M10 decision under the accepted D-006
  boundary, without changing a SPEC, plan, package or implementation.
- Selected a direct required application-owned string property declared by a
  neutral collection policy; identity is non-editable instance metadata rather
  than an index, callback, UI option or runtime-generated value.
- Separated immutable item templates, positional data paths and stable item
  addresses; proposed identity/anchor-based leaf, insert, remove and move
  operations with controlled confirmation and no batches or optimism.
- Defined array/item snapshots, dirty and interaction reconciliation,
  validation/scopes, fixed accessible Angular ownership and the required
  Experimental API migration families.
- Preserved primitive/nested arrays, tuples, refs/composition, defaults,
  advanced layouts, publication and every other deferred boundary.

### Verification

- Documentation formatting, all 49 Markdown files and 226 local links, and diff
  checks pass.
- No code, manifest, lockfile, package, SPEC, accepted ADR or plan changed.

### Next

- Perform a complete ADR-015 review across all nine acceptance areas; apply
  corrections and repeat the full review until it has zero findings before
  deciding acceptance.

## 2026-07-14 — D-006/M10 promotion accepted

### Decision

- Ricard explicitly accepted the zero-finding M10 promotion review.
- D-006 moves from Deferred to Promoted for normative design work under the
  narrow homogeneous inline-object list and application-owned stable string
  identity boundary.
- Acceptance authorizes drafting ADR-015, ADR-005 revision 2 and SPEC-003 in
  order; it does not approve PLAN-010, implementation or publication.

### Next

- Draft ADR-015 for collection templates/instances, identity, paths,
  operations, snapshots/scopes and Angular ownership without changing code.

## 2026-07-14 — D-006/M10 promotion boundary reviewed

### Result

- Confirmed that M9 completion satisfies D-006's resumption condition.
- Passed the promotion review with a narrow recommendation: homogeneous arrays
  of inline object items with mandatory stable string identity owned by the
  application.
- Kept primitive/nested arrays, tuples, positional/runtime-generated identity,
  schema-default insertion, batches, advanced layouts and publication outside
  the proposed M10 boundary.
- Defined the mandatory sequence ADR-015, ADR-005 revision 2, SPEC-003 and
  reviewed/approved PLAN-010 before any implementation.

### State

- D-006 remains Deferred pending Ricard's explicit acceptance of the promotion
  review. No architecture, Public contract, code or package behavior changed.

### Next

- Accept or reject the M10 promotion review. Acceptance authorizes normative
  drafting only, never implementation.

## 2026-07-14 — PLAN-009 checkpoint 7 and M9 completed

### Review and corrections

- Reviewed the complete PLAN-009 implementation against SPEC-001/SPEC-002,
  ADR-005/ADR-014, all 15 conformance scenarios, declarations, packages and
  deferred boundaries through repeated full-review cycles.
- Corrected stale nested-object prohibitions and inactive-M9 statements in
  recovery guidance, ROADMAP and ADR indexes/state summaries.
- Closed evidence gaps for every nested primitive kind, zero-leaf object
  presence/dirty, class-instance ancestors, validation-driven sibling sharing,
  complete lookup behavior and recursive Angular locale/replacement lifecycle.
- The final complete review passed with zero findings; PLAN-009 and M9 are
  completed without activating M10 or publication.

### Verification

- Frozen-lockfile installation, format, lint, typecheck, both builds and
  `git diff --check` pass.
- All 171 core and 59 Angular tests pass (230 total).
- Package smoke, built consumer and exact private artifact inventory pass.
- Clean core plus Angular 22.0.6 lower/upper consumers pass against local
  tarballs.
- Root declarations match the accepted migration; manifests, versions,
  dependencies, peers/exports, lockfile, publication state and Stable
  classification are unchanged.

### Next

- Decide whether to promote D-006/M10 through a separate review. Arrays remain
  Deferred and no implementation task is active.

## 2026-07-14 — PLAN-009 checkpoint 6 completed

### Delivery

- Migrated core package smoke to nested declarations, both node/field lookup
  methods and controlled deep set/remove operations through the package root.
- Migrated the built Angular consumer and clean core/Angular consumers to a
  two-object-depth form, automatic `SchemaFormDirective` projection, localized
  object text, canonical accessible IDs and deep controlled operations.
- Updated root/package READMEs and private `0.1.0` candidate notes to describe
  the accepted SPEC-002 boundary and its Experimental source migration.
- Replaced permissive artifact matching with exact per-package file inventories
  and declaration checks for accepted Public exports, retained Angular
  component metadata and absence of Internal root exports.

### Verification

- Format, lint, typecheck, both builds and `git diff --check` pass.
- All 46 Markdown files have valid local link targets.
- All 164 core and 58 Angular tests pass (222 total).
- Package smoke, built consumer and exact private artifact checks pass.
- Clean core plus Angular 22.0.6 lower/upper consumers pass after the expected
  restricted-network failure and authorized npm-connected rerun.
- Manifests, dependency/peer/export policy, versions, lockfile, publication
  state and Stable classification remain unchanged.

### Pending

- Start only PLAN-009 checkpoint 7: rerun the complete matrix, inspect the
  whole implementation diff and declarations, correct every finding and repeat
  review/checks until zero findings.

## 2026-07-14 — PLAN-009 checkpoint 5 completed

### Delivery

- Converted `SchemaFormDirective` from a standalone directive to the accepted
  standalone attribute component while retaining its selector, class, inputs,
  outputs, injection role and root export.
- Added Internal node outlets and fixed semantic object hosts that project the
  last accepted definition/snapshot tree atomically, recurse in normalized
  order and isolate synchronous object-host creation/binding failures.
- Added immutable object text projection, full canonical node IDs and
  accessible fieldset/legend/description/hint/tooltip/issues structure.
- Delegated leaves to the existing renderer lifecycle; incompatible ancestors
  now disable native Signal Forms controls and suppress every native/custom
  intention while missing ancestors remain interactive.

### Tests and consumer migration

- Removed manual leaf loops from repository consumers and migrated existing
  directive/native expectations to automatic projection and canonical IDs.
- Added nested Angular coverage for semantic order, deep controlled operations,
  missing/incompatible branches, custom-output suppression, object text
  diagnostics, hostile/lone-surrogate IDs, simultaneous forms, lifecycle
  isolation and rejected replacement atomicity.
- Locked component metadata and absence of Internal object/node symbols from
  the package root.

### Verification

- Format, lint, typecheck, both builds and `git diff --check` pass.
- All 164 core and 58 Angular tests pass (222 total).
- Package smoke and built-consumer checks pass; root exports, manifests,
  dependencies, peer ranges and lockfile are unchanged.

### Pending

- Start only PLAN-009 checkpoint 6 with the complete package declaration/docs,
  release-note, artifact and clean-consumer migration.

## 2026-07-14 — PLAN-009 checkpoint 4 completed

### Delivery

- Replaced flat runtime lookup and snapshot construction with iterative nested
  definition indexes, full canonical paths and one immutable node tree whose
  primitive projection preserves exact leaf identity.
- Added shared manual-definition validation and descriptor-safe managed data
  inspection; accessors fail creation/update before validation while missing
  and incompatible business data retain their accepted presence semantics.
- Implemented deep operations and interaction under missing/incompatible
  ancestors, external focus reconciliation, recursive dirty/valid/touched/
  focused state, nearest-object issue assignment and expanding object scopes.
- Preserved controlled-state behavior, listener isolation, unrelated subtree
  sharing and the inactive Angular projection boundary.

### Tests and fixtures

- Migrated the runtime tests to the recursive definition contract and added
  nested tree/projection, presence, action, accessor, issue, scope, focus and
  structural-sharing coverage.
- Added nested missing-operation, incompatible-action and object-scope JSON
  conformance fixtures plus a 1,000-level finite runtime construction/query.

### Verification

- Format, lint, typecheck, both builds and `git diff --check` pass.
- All 164 core and 50 Angular tests pass (214 total).
- Package smoke, built-consumer and exact private artifact allowlist checks
  pass.
- No dependency, manifest, lockfile, publication, deferred boundary or Angular
  projection behavior changed.

### Pending

- Start only PLAN-009 checkpoint 5 with recursive Angular 22 projection and
  consumer migration over the accepted nested runtime.

## 2026-07-14 — PLAN-009 checkpoint 3 completed

### Delivery

- Generalized operation paths to non-empty immutable string-only deep paths and
  retained exact validation ordering for malformed envelopes and expectations.
- Added iterative descriptor-safe ancestor/terminal traversal, missing-branch
  materialization for set, incompatible-ancestor diagnostics and accessor
  rejection without getter execution.
- Added bottom-up root-to-leaf cloning that preserves source prototypes,
  off-path descriptors/references and concurrent compatible branch state;
  removal does not create or prune ancestors.
- Integrated the shared nested-definition validator with first-defect runtime
  behavior plus ordered independent-defect collection for form operations,
  exact leaf membership, object-target rejection and primitive compatibility.

### Tests and fixtures

- Migrated all form-operation fixtures to the recursive definition contract and
  made the JSON harness restore only the tree/projection identity that JSON
  cannot encode.
- Replaced the former deep-path rejection fixture with deep set/remove success
  cases and added nested form, object-target and incompatible-ancestor fixtures.
- Added programmatic coverage for materialization, no pruning, accessors,
  arrays/null/primitives, descriptor/prototype preservation, sharing, invalid
  definitions, safe diagnostics and a 1,500-segment path.

### Verification

- Format, lint, typecheck, both builds and `git diff --check` pass.
- All 154 core and 50 Angular tests pass (204 total).
- Package smoke, built consumer and exact private artifact allowlist checks
  pass; manifests, dependencies and lockfile are unchanged.

### Pending

- Start only PLAN-009 checkpoint 4 with nested runtime validation, snapshots,
  actions, scopes and structural sharing. Do not start Angular projection.

## 2026-07-14 — PLAN-009 checkpoint 2 completed

### Delivery

- Replaced the flat-only schema pass with an explicit work-stack traversal for
  recursive inline object schemas, complete deep paths and sibling-local
  required sets.
- Added descriptor-safe structural inspection, ordinary-object enforcement,
  active-ancestry schema/UI cycle diagnostics and sibling identity reuse.
- Added iterative structural UI traversal with recursive text precedence,
  incompatibility diagnostics, local order and normalized object nodes.
- Built the recursive immutable definition and its depth-first primitive leaf
  projection with exact shared leaf references; made deep freezing iterative
  and descriptor-safe.

### Tests and fixtures

- Added valid two-depth and malformed nested compiler conformance fixtures and
  migrated the former object-as-unsupported fixture to the still-deferred array
  type.
- Added focused tests for every current leaf family, nested UI order/text/enum,
  schema and UI cycles, sibling reuse, accessor non-execution, frozen identity
  and a 1,500-level finite schema.
- Preserved the complete flat compiler suite and delayed deep operations,
  nested runtime and Angular recursive projection to checkpoints 3–5.

### Verification

- Format, lint, typecheck, both builds and `git diff --check` pass.
- All 141 core and 50 Angular tests pass (191 total).
- Package smoke, built consumer and exact private artifact allowlist checks
  pass; manifests, dependencies and lockfile are unchanged.

### Pending

- Start only PLAN-009 checkpoint 3 with descriptor-safe iterative deep
  structural operations and focused operation fixtures. Do not start nested
  runtime or Angular recursive projection.

## 2026-07-14 — PLAN-009 checkpoint 1 completed

### Delivery

- Added and root-exported the accepted Public core recursive definition/UI,
  object/blocked presence, node snapshot, object text and node lookup contracts.
- Added Internal descriptor-safe path helpers and an iterative nested-definition
  validator for cycles, reused identity, duplicate paths, node invariants and
  exact leaf projection identity without retaining caller containers.
- Added the minimal flat compiler/runtime bridge required by the new surface:
  canonical JSON path keys, identity-linked `nodes`/`fields`, leaf `nodeKind`
  and `getNodeSnapshot()` behavior. Recursive compilation remains checkpoint 2.
- Kept the current flat Angular DOM ID behavior through local names; the
  accepted collision-safe nested ID migration remains checkpoint 5.

### Tests and fixture review

- Added five focused contract/helper tests, including accessor non-execution,
  cycles, reuse, projection mismatch and a 1,500-level iterative tree.
- Migrated only serializable flat compiler/runtime expected fixtures to the new
  contract after focused assertions passed, formatted them and reviewed that no
  input fixture changed.
- Updated core and Angular typed test snapshots plus package smoke coverage for
  identity-linked nodes and `getNodeSnapshot()`.

### Verification

- Format, lint, typecheck, both builds and `git diff --check` pass.
- All 134 core and 50 Angular tests pass (184 total).
- Package smoke, built consumer and private artifact allowlist checks pass.
- The first clean-consumer attempt lacked npm DNS in the restricted sandbox;
  the authorized rerun passed core plus Angular 22.0.6 lower/upper consumers.
- No manifest, dependency, lockfile, publication or Stable API classification
  changed.

### Pending

- Start only PLAN-009 checkpoint 2 with iterative recursive schema compilation
  and focused schema fixtures before structural UI traversal. Do not start deep
  operations, nested runtime or Angular recursive projection.

## 2026-07-14 — PLAN-009 revision 1 approved

### Approval

- Ricard explicitly approved PLAN-009 revision 1 after repeated complete review
  2 passed all 12 delivery areas and nine acceptance criteria with zero
  findings.
- The approval satisfies the final M9 implementation gate and authorizes only
  the seven ordered checkpoints and boundaries recorded by the plan.

### State and boundaries

- No checkpoint started during this approval task; the active implementation
  plan remains None until checkpoint 1 begins.
- No product source, public declaration, package manifest, dependency or
  lockfile changed.
- Arrays, refs/composition, advanced layout, batches, dynamic definitions,
  custom object containers, publication and Stable promotion remain inactive.

### Pending

- Start only PLAN-009 checkpoint 1 in a separate task: activate M9, add the
  Public core contracts and shared nested-definition/path helpers, and keep the
  focused build/typecheck baseline green.

## 2026-07-14 — PLAN-009 revision 1 passed repeated complete review

### Plan and first review

- Drafted PLAN-009 as the implementation, migration and verification contract
  for the accepted M9 nested-object boundary.
- Complete review 1 found four delivery gaps: rejected Angular input could split
  definition/snapshot projection, not every neutral tree walk prohibited
  unbounded recursion, the directive-to-component metadata migration lacked
  exact declaration evidence, and ID/object-host assertions were incomplete.
- Advanced the proposal to revision 1 with all four corrections; no accepted
  behavior or public symbol changed.

### Repeated review and boundary

- Restarted the complete review against accepted SPEC-001 v0.1.15, SPEC-002
  v0.1.2, ADR-005 revision 1, ADR-014 revision 2, renderer/API ADRs and deferred
  decisions.
- All 12 delivery areas and nine plan acceptance criteria passed with zero
  findings, requested corrections or documentation conflicts.
- PLAN-009 remains Proposed pending Ricard's explicit approval. M9
  implementation, publication, Stable promotion and every external deferred
  capability remain inactive.

### Verification and pending

- Documentation was formatted and checked for links, authority/state
  consistency and whitespace; no product source, declaration, manifest,
  dependency or lockfile changed.
- Explicitly approve PLAN-009 revision 1 or return it for correction. If
  approved, start only checkpoint 1 in a separate task.

## 2026-07-14 — ADR-014 revision 2 and SPEC-002 v0.1.2 accepted

### Acceptance

- Ricard explicitly accepted ADR-014 revision 2 after its complete ten-area
  review passed with zero findings.
- Ricard then explicitly accepted SPEC-002 v0.1.2 after its repeated 16-area
  review passed with zero findings.
- The ordered acceptance makes the clarified nested-object architecture and
  observable M9 extension authoritative.

### Authorization and boundaries

- The M9 normative gate is complete and PLAN-009 may now be prepared.
- No implementation plan is approved and M9 implementation remains inactive.
- Public changes remain Experimental + Active; no package publication, Stable
  promotion, array/ref/composition/layout/batch/dynamic-definition capability
  or other deferred work was activated.
- Unchanged SPEC-001 v0.1.15 behavior and ADR-005 revision 1 remain
  authoritative alongside the accepted M9 extension.

### Verification

- Formatting, all 44 Markdown files and 196 local links, acceptance/state
  consistency and `git diff --check` pass.
- No product source, public declaration, package manifest, dependency or
  lockfile changed; PLAN-009 remains absent and implementation inactive.

### Pending

- Draft PLAN-009 as the exact implementation and verification contract.
- Repeat its complete review after every correction and do not implement M9
  before explicit plan approval.

## 2026-07-14 — SPEC-002 corrections applied; repeated review 2 passed

### Corrections

- Ricard approved all six findings from complete SPEC review 1.
- Proposed ADR-014 revision 2 as a narrow clarification: missing-ancestor
  branches allow set/focus/blur and no-effect remove, while incompatible-ancestor
  branches suppress every mutation and interaction intention.
- Advanced SPEC-002 to Draft v0.1.2 with closed runtime-action diagnostics,
  recursive UI incompatibility diagnostics, object text failure diagnostics,
  the exact `getNodeSnapshot()` signature, cross-field structural sharing and
  native/custom renderer behavior.
- Expanded required conformance coverage from 12 to 15 scenarios.

### Repeated review

- Reviewed all ten ADR-014 areas for proposed revision 2 and all 16 SPEC-002
  areas after correction.
- Both complete reviews passed with zero findings, requested corrections or
  documentation conflicts.
- ADR-014 revision 2 remains Proposed and SPEC-002 remains Draft; neither was
  silently accepted.

### Verification

- Formatting, all 44 Markdown files and 196 local links, authority/state
  consistency and `git diff --check` pass.
- No product source, public declaration, package manifest, dependency or
  lockfile changed.

### Boundaries and pending

- SPEC-001 v0.1.15 remains authoritative behavior. PLAN-009 is not drafted and
  M9 implementation remains inactive.
- Arrays, refs/composition, layout, batches, dynamic definitions, custom object
  containers, Stable promotion and publication remain inactive.
- The exact next action is explicit acceptance or rejection of ADR-014 revision
  2, followed—if accepted—by explicit acceptance or rejection of SPEC-002 Draft
  v0.1.2.

## 2026-07-14 — SPEC-002 complete review 1 found six issues

### Review result

- Completed the separate full review of SPEC-002 Draft v0.1.1 against accepted
  SPEC-001 v0.1.15, ADR-014 revision 1, ADR-005 revision 1, applicable renderer,
  Angular/API decisions and deferred boundaries.
- Review 1 does not pass. SPEC-002 remains Draft and cannot be accepted until a
  repeated complete review reaches zero findings.
- Recorded six findings covering blocked runtime-action diagnostics, recursive
  UI incompatibility diagnostics, object text failure diagnostics, the exact
  `getNodeSnapshot()` signature, cross-field validation structural sharing and
  blocked-presence custom-renderer behavior.

### Conflict and boundaries

- Missing-ancestor leaves are explicitly allowed to emit set/focus/blur, while
  the ADR-014/SPEC-002 migration wording can suppress intentions for all blocked
  presence. Because ADR-014 is Accepted, the clarification requires explicit
  approval and a reviewed ADR revision rather than a silent SPEC edit.
- The promoted nested-object boundary otherwise remains coherent. Arrays,
  refs/composition, layout, batches, dynamic definitions, custom object
  containers, Stable promotion and publication remain inactive.
- No product source, public declaration, package manifest, dependency, lockfile
  or accepted behavior changed during the review.

### Verification

- Formatting, all 44 Markdown files and 195 local links, authority/state
  consistency and `git diff --check` pass.
- SPEC-002 remains Draft v0.1.1, PLAN-009 is not drafted and no M9
  implementation task is active.

### Pending

- Ricard must approve, revise or reject the six recommended corrections.
- If approved, clarify ADR-014, advance SPEC-002 to Draft v0.1.2 and repeat the
  full review after correction. Do not draft PLAN-009 or implement M9 yet.

## 2026-07-14 — ADR-014 revision 1 and ADR-005 revision 1 accepted

### Decision

- Ricard followed the zero-finding joint review 3 recommendation and explicitly
  accepted ADR-014 revision 1 and ADR-005 revision 1 coordinately.
- The normalized nested-object/deep-path architecture and recursive inline
  Draft 2020-12 policy are now authoritative M9 design decisions.
- Acceptance provides normative alignment only: it does not accept SPEC-002,
  approve PLAN-009, authorize code changes or activate publication.

### Authority and boundaries

- SPEC-001 v0.1.15 remains the behavioral source of truth and nested objects
  remain unsupported until SPEC-002 passes its separate review and acceptance.
- D-014 now records the accepted narrow tree/projection choice while retaining
  all broader intermediate-model questions as Research.
- Arrays, refs/composition, layout, batches, dynamic definitions and all other
  deferred capabilities remain inactive.

### Verification

- Formatting, all 43 Markdown files and 190 local links, accepted-state and
  authority consistency, and `git diff --check` pass.
- No product source, public declaration, package manifest, dependency or
  lockfile changed.
- SPEC-002 remains Draft; PLAN-009 and M9 implementation remain inactive.

### Pending

- Perform the separate complete review of SPEC-002 Draft v0.1.1 and repeat
  after every correction until zero findings.
- Do not draft PLAN-009 or implement M9 before SPEC-002 is explicitly accepted.

## 2026-07-14 — M9 acceptance sequence corrected; joint review 3 passed

### Correction

- The formal acceptance audit found a circular process sentence: proposed
  ADR-005 tied its authority to SPEC-002, while SPEC-002 requires both ADRs to
  be accepted before its separate review.
- Ricard approved the minimal correction. ADR-005 now coordinates its explicit
  acceptance with ADR-014 and places SPEC-002 review/acceptance afterward.
- No architectural decision, observable behavior, API, deferred boundary or
  implementation authorization changed.

### Repeated review

- Repeated the complete joint review across all ten ADR-014 and eight ADR-005
  acceptance areas after the process correction.
- Review 3 passed with zero findings, requested corrections or documentation
  conflicts.
- ADR-014 revision 1 and ADR-005 revision 1 remain Proposed and are technically
  ready for coordinated explicit acceptance.

### Verification

- Formatting, all 43 Markdown files and 190 local links, active-state and
  acceptance-sequence consistency, and `git diff --check` pass.
- No product source, public declaration, package manifest, dependency or
  lockfile changed.
- Neither ADR, SPEC-002, PLAN-009 nor M9 implementation was activated.

### Boundaries and pending

- SPEC-002 remains Draft v0.1.1; PLAN-009 and M9 implementation remain
  inactive.
- The exact next action is explicit acceptance or rejection of both ADRs,
  followed—if accepted—by the separate complete SPEC-002 review.

## 2026-07-14 — M9 ADR corrections applied; repeated review 2 passed

### Decision and corrections

- Ricard approved all ten corrections from joint review 1, including blocked
  presence for descendant objects and bounded Angular creation/binding failure
  isolation.
- Advanced ADR-014 to revision 1 and SPEC-002 to Draft v0.1.1; corrected only
  the Proposed revision 1 section of ADR-005 and preserved accepted sections
  1–9.
- Closed total DOM identity, on-path descriptors, dirty/focus behavior, the
  Internal Angular host mechanism, exact API migration, nested keyword
  classification, diagnostic contracts, D-014 traceability and terminal-only
  concurrency consequences.

### Repeated review

- The first correction check repaired root-enum classification, directive
  creation wording, transitive API inventory and the reused-node diagnostic
  reason without changing scope.
- Repeated the complete joint review after those repairs.
- Review 2 passed all ten ADR-014 and eight ADR-005 acceptance areas with zero
  findings or requested corrections.

### Boundaries

- ADR-014 revision 1 and ADR-005 revision 1 remain Proposed pending explicit
  acceptance; SPEC-002 remains Draft and M9 implementation remains inactive.
- Arrays, refs/composition, layout, batches, dynamic definitions, publication
  and all unrelated deferred capabilities remain inactive.

### Verification

- Formatting, all 43 Markdown files and 190 local links, active-state
  consistency and `git diff --check` pass.
- No product source, public declaration, package manifest, dependency or
  lockfile changed.
- The final repeated joint review has zero findings; neither ADR was silently
  accepted.

### Pending

- Explicitly accept or reject both ADR proposals.
- If accepted, review SPEC-002 Draft v0.1.1 separately and completely before
  preparing PLAN-009.

## 2026-07-14 — M9 joint ADR formal review 1 completed

### Review result

- Formally reviewed ADR-014 revision 0 and proposed ADR-005 revision 1 against
  their acceptance matrices, SPEC-001/SPEC-002, ADR-007/008/009 and deferred
  boundaries.
- Review 1 does not pass and neither proposal is accepted.
- Recorded ten findings covering DOM identity totality, descriptors, blocked
  dirty, focus reconciliation, Angular isolation, public API inventory, nested
  keyword classification, diagnostics, D-014 traceability and concurrency
  trade-offs.

### Passed boundaries

- The promoted inline-object/current-leaf boundary remains coherent.
- Framework neutrality, controlled state, structural UI grouping and
  terminal-only operation direction remain viable.
- Arrays, refs/composition, layouts, scopes metadata, batches, dynamic
  definitions, custom object renderers, publication and licensing remain
  inactive.

### Verification

- Formatting, all 43 Markdown files and 190 local links, active-state
  consistency and `git diff --check` pass.
- No product source, public declaration, package manifest, dependency or
  lockfile changed.
- No proposed decision text was changed; all ten review findings remain open.

### Pending

- Ricard must approve or revise the ten recommended corrections.
- After correction, increment ADR-014 to revision 1 and SPEC-002 to Draft
  v0.1.1, then repeat the complete joint review until zero findings.

## 2026-07-14 — D-005 promoted and M9 normative drafts prepared

### Decision

- Ricard explicitly accepted the M9 promotion review.
- D-005 is Promoted for design under the reviewed inline-object/current-leaf
  boundary; M9 implementation remains inactive.
- The acceptance authorizes normative drafting only, not PLAN-009, code changes
  or publication.

### Drafted

- Proposed ADR-014 revision 0 for the normalized node tree, identity-linked
  leaf projection, canonical keys, deep operations, branch state, scopes and
  fixed Angular object hosts.
- Proposed ADR-005 revision 1 while preserving sections 1–9 as the Accepted
  baseline; the proposal adds recursive inline traversal, cycle handling and
  deterministic deep diagnostics.
- Drafted SPEC-002 v0.1.0 as the non-authoritative observable M9 extension to
  SPEC-001.

### Drafting corrections

- Distinguished focus/touched behavior below missing versus incompatible
  ancestors and disabled incompatible Angular branches.
- Required deterministic non-blank object labels, including blank property-name
  fallback.
- Added active-ancestry cycle handling for recursive UI Schema.
- Reused existing definition and accessor diagnostic envelopes instead of
  introducing overlapping codes.
- Rejected managed accessors in external value/baseline trees before validation
  while retaining incompatible data properties as business state.

### Verification

- Formatting, all 42 Markdown files and 187 local links, state consistency and
  `git diff --check` pass.
- No product source, public declaration, package manifest, dependency or
  lockfile changed.
- The cross-document drafting review was repeated after corrections without a
  remaining drafting inconsistency; formal ADR review 1 is still pending.

### Pending

- Formally review ADR-014 revision 0 and ADR-005 revision 1 together, repeat
  after every correction until zero findings, then review SPEC-002.
- Do not draft PLAN-009 or implement M9 before all three normative documents are
  accepted.

## 2026-07-14 — D-005/M9 promotion boundary reviewed

### Completed

- Reviewed full SPEC-001 v0.1.15, ADR-005 and applicable accepted ADRs against
  the root-only compiler, operations, runtime and Angular adapter.
- Confirmed that D-005's resumption condition is satisfied and that nested
  objects are eligible for explicit promotion, but did not promote or activate
  M9.
- Defined the smallest coherent boundary as recursive inline objects with the
  current primitive leaves and string-only deep paths.
- Kept arrays, references/composition, advanced layouts, declarative scopes,
  batches, dynamic definitions, plugins and publication outside M9.
- Identified nine required decision areas and the document sequence ADR-014,
  ADR-005 revision 1, SPEC-002 and PLAN-009.

### Findings

- Implementation is normatively blocked until SPEC-002 is accepted because
  SPEC-001 explicitly excludes nested objects and deep operations.
- ADR-005 requires review when objects are promoted; its recursive inspection
  and diagnostic policy must be resolved before implementation.
- No documentation conflict exists while D-005 remains Candidate and M9 stays
  inactive.

### Verification

- Repeated the complete promotion review after corrections; the final pass has
  zero findings or requested changes.
- Formatting, all 40 Markdown files and 172 local links, state consistency and
  `git diff --check` pass.
- No product source, public API, manifest, dependency, lockfile or accepted
  decision changed.

### Pending

- Ricard must accept or reject the reviewed promotion boundary. Acceptance may
  promote D-005 for design work but will not authorize implementation.

## 2026-07-14 — PLAN-008 and M8 completed

### Completed

- Prepared both packages as private independent `0.1.0` local candidates.
- Moved core from Angular runtime dependencies to peer + dev dependency and
  aligned Angular peers to `>=22.0.6 <23.0.0` without upgrading dependencies.
- Added package-local Experimental/no-distribution READMEs and candidate release
  notes with the exact compatibility matrix.
- Added deterministic tarball allowlist/manifest checks and isolated core,
  Angular lower and Angular upper consumers using strict peers and pnpm 10.28.2.
- Resolved the upper stable Angular endpoint as `22.0.6`, equal to the lower
  endpoint, and verified the aligned tuple in both consumers.
- Completed PLAN-008 revision 2 and M8 without publishing, distributing,
  licensing, changing product source or promoting API stability.

### Corrections and final review

- Added `rxjs@7.8.2` only to the temporary Angular consumers to satisfy
  Angular's own strict peer contract.
- Corrected the consumer's typed parent injector, credential sanitization, pnpm
  assertion and stale root version text.
- Repeated the complete matrix after corrections; the final review has zero
  findings or requested changes.

### Verification

- Frozen install, format, lint, typecheck, 179 tests, builds, package smoke,
  existing consumer, artifact checks and all three clean consumers pass.
- Tarballs contain only package manifest, README and allowed `dist` output;
  transformed manifests contain no `workspace:` specifier.
- Lower/upper evidence is Angular `22.0.6`, resolved 2026-07-14 from public npm
  metadata with aligned Angular packages and no credentials.
- No remote mutation, external tarball distribution, registry configuration,
  license, provenance, tag or GitHub Release occurred.

### Pending

- Review the D-005/M9 nested-object promotion boundary. D-040 remains Deferred
  until publication is explicitly requested.

## 2026-07-14 — PLAN-008 revision 2 approved and M8 started

### Decision

- Ricard explicitly approved PLAN-008 revision 2 after its second repeated
  review passed with zero findings.
- M8 implementation is active only for private local `0.1.0` candidates,
  artifact verification and the clean-consumer matrix.
- Publication, external distribution, license, registry writes, credentials,
  provenance, tags and Stable API promotion remain unauthorized.

### Pending

- Implement PLAN-008 steps 2–6 and close M8 only after the complete matrix and
  final repeated review pass.

## 2026-07-14 — ADR-013 accepted and PLAN-008 revision 2 reviewed

### Completed

- Recorded Ricard's explicit acceptance of ADR-013 revision 1 without changing
  manifests or activating M8.
- Formally reviewed PLAN-008 against accepted ADR-009/010/013, the manifests,
  artifact boundary, clean-consumer matrix, D-034/D-040 and publication safety.
- Corrected public read-only registry access, the exact stable upper Angular
  endpoint, strict isolated peer installation and local no-distribution
  documentation.
- The first repetition found four stale `latest patch` phrases; revision 2
  normalizes them and the second complete repetition passes all eight areas.
- PLAN-008 remains Proposed revision 2; review completion does not approve it or
  activate M8.

### Verification

- Documentation formatting, all 36 Markdown documents and 168 local links,
  state/revision consistency and `git diff --check` pass.
- No manifest, dependency, lockfile, product source, export, version,
  publication setting or API stability state changed.

### Pending

- Ricard must explicitly approve PLAN-008 revision 2 before M8 implementation
  can begin.

## 2026-07-14 — ADR-013 revision 1 passed formal review

### Completed

- Reviewed ADR-013 against SPEC-001, ADR-006/009/010, current manifests,
  D-034/D-040, M8 scope and publication safety.
- Corrected three findings: read-only registry access versus remote mutation,
  the exact stable upper Angular version rule, and the no-license/no-external-
  distribution boundary for local tarballs.
- Repeated all eight areas successfully. ADR-013 remains Proposed revision 1;
  the review does not accept it, approve PLAN-008 or activate M8.

### Verification

- Documentation formatting, all 36 Markdown documents and 168 local links,
  review/state consistency and `git diff --check` pass.
- No manifest, dependency, lockfile, product source, export, version,
  publication setting or API stability state changed.

### Pending

- Ricard must explicitly accept ADR-013 revision 1 before PLAN-008 receives its
  formal review.

## 2026-07-14 — M8 scope reviewed and ADR-013/PLAN-008 drafted

### Completed

- Committed completed PLAN-007/M7 as `d90a834` with Rabassoft authorship.
- Reviewed M8 against SPEC-001, ADR-006/009/010, D-028/D-029 and the real
  package manifests and build outputs.
- Drafted ADR-013 and PLAN-008 revision 0 for private `0.1.0` candidate
  tarballs, exact peer metadata, artifact inspection and clean consumers at the
  Angular 22 lower and latest-in-range endpoints.
- Identified the current core dependency placement and Angular lower peer bound
  as the two manifest conflicts M8 must correct; no manifest was changed.
- Registered actual publication as D-040 so license, registry, access,
  provenance, credentials, tags and automation remain explicitly deferred.
- Corrected stale root README and non-normative SPEC prose that still described
  M7 as pending.

### Review and verification

- The initial eight-area M8 scope review passes without an unresolved drafting
  finding; it does not accept ADR-013, approve PLAN-008 or activate M8.
- Documentation formatting and `git diff --check` pass.
- All 36 Markdown documents and 168 local links resolve.
- Package manifests, dependencies, lockfile, runtime source, exports, versions,
  publication settings and API stability remain unchanged in this planning
  checkpoint.

### Pending

- Formally review ADR-013 revision 0 and repeat after any correction until a
  complete pass has zero findings. PLAN-008 review and approval follow only
  after the ADR is accepted.

## 2026-07-14 — PLAN-007 and M7 completed

### Completed

- Added the Public + Experimental `clear` text member and required Angular
  `clearLabel` with exact non-blank fallback diagnostics.
- Added presence-driven localized clear buttons, deterministic label/action IDs,
  accessible names, and focus-before-remove behavior to all four native
  renderers.
- Pinned outlet outputs to captured field/runtime identities, reconciled
  same-runtime focused detach, and deactivated bindings before destruction so
  stale callbacks cannot target a replacement field or runtime.
- Covered missing, falsy, required, incompatible, enum, numeric-empty,
  controlled confirmation/rejection, pointer/keyboard, focus/touched, locale,
  lifecycle, custom renderer, package, and built-consumer behavior.
- Completed PLAN-007 revision 2 and M7 without promoting APIs to Stable or
  activating another deferred capability.

### Verification

- Frozen installation passed with the lockfile unchanged after network access
  restored the local dependency tree.
- Formatting, lint, typecheck, 129 core tests, 50 Angular tests, both builds,
  package smoke, and the built-package consumer pass.
- Declaration inspection shows only `FieldTextMember: 'clear'` and required
  `AngularFieldTextSnapshot.clearLabel`; entry points and export maps are
  unchanged.
- Core isolation, Angular Signal Forms imports, dependency/package boundaries,
  all 34 Markdown files and 156 local links, and `git diff --check` pass.
- The final full review was repeated after correcting its only lint finding and
  completed with zero findings or requested changes.

### Pending

- Select and review the next post-M7 milestone. M8 remains a proposal and does
  not authorize publication.

## 2026-07-14 — PLAN-007 revision 2 approved and M7 started

### Decision

- Ricard explicitly approved PLAN-007 revision 2 after its corrected second
  review completed with zero findings.
- M7 implementation begins with the neutral and Angular clear-text contracts;
  every other deferred capability remains inactive.
- The persistent delivery workflow now requires complete review repetition
  after every correction until a full pass produces no findings or requested
  changes; only then may work be approved or completed.

### Boundary

- Approval authorizes only PLAN-007's six steps and exact production boundary.
- It does not authorize publication, new dependencies, new entry points, or API
  promotion to Stable.

### Pending

- Implement, test, and verify M7 before marking PLAN-007 or the milestone
  complete.

## 2026-07-14 — PLAN-007 revision 2 passed second review

### Completed

- Repeated the full PLAN-007 review independently, emphasizing outlet lifecycle,
  focus/blur ordering, public declarations, and transition races.
- Found that existing output callbacks resolve the current reactive field path,
  so an old renderer event could target an incoming field during replacement.
- Corrected the plan to capture field path and runtime identity per
  `ComponentRef` and use that identity for all four outputs and focus cleanup.
- Repeated all eight formal areas successfully. PLAN-007 remains Proposed
  revision 2 and M7 implementation remains inactive.

### Verification

- Documentation formatting, local links, revision/approval state,
  contract-consistency and stale-path searches, product-diff scope, and
  `git diff --check` pass.
- No product code, accepted SPEC/ADR, public declaration, package, dependency,
  lockfile, or publication setting changed.

### Pending

- Explicitly approve PLAN-007 revision 2 or return it for correction. Do not
  implement M7 before approval.

## 2026-07-14 — PLAN-007 revision 1 passed formal review

### Completed

- Reviewed PLAN-007 against all eight areas, SPEC-001 v0.1.15, ADR-009/012,
  completed PLAN-004/005/006, current declarations, text projection, outlet,
  native renderers, and controlled runtime boundaries.
- Corrected the complete clear-text diagnostic shape, including its existing
  fallback message.
- Closed the focus-destruction gap with a private same-runtime outlet rule that
  blurs the previously bound focused path before detach while preventing stale
  paths from reaching a replacement runtime.
- Repeated all eight areas successfully. PLAN-007 remains Proposed revision 1;
  review completion does not approve or activate M7 implementation.

### Verification

- Documentation formatting, local links, proposal/review/approval state,
  contract-consistency searches, product-diff scope, and `git diff --check`
  pass.
- No product code, accepted SPEC/ADR, public declaration, package, dependency,
  lockfile, or publication setting changed.

### Pending

- Explicitly approve PLAN-007 revision 1 or return it for correction. Do not
  implement M7 before approval.

## 2026-07-14 — PLAN-007 drafted for M7 review

### Completed

- Drafted PLAN-007 as Proposed against SPEC-001 v0.1.15, ADR-009, ADR-012
  revision 1, and the existing core/Angular contracts.
- Fixed the exact public Experimental text extensions, clear-text diagnostic,
  focus-before-output ordering, deterministic accessible IDs, per-renderer
  behavior, controlled confirmation/rejection, implementation boundary, tests,
  and package/declaration checks.
- Confirmed that M7 reuses the existing `remove-value`, runtime request, Angular
  output, and outlet flow without authorizing a new core or public action
  contract.

### Verification

- Documentation formatting, local links, plan/state consistency, product-diff
  scope, and `git diff --check` pass.
- No product code, accepted SPEC/ADR, package, dependency, lockfile, or
  publication setting changed.

### Pending

- Review PLAN-007's eight formal areas, apply any corrections, repeat the
  checklist, and explicitly approve it before implementation.

## 2026-07-14 — ADR-012 accepted and D-010 promoted to M7

### Decision

- Ricard accepted ADR-012 revision 1 after its three review corrections and
  successful repetition of all eight acceptance criteria.
- D-010 is Promoted and M7 has an accepted architectural boundary for explicit
  native field clearing.
- SPEC-001 advances to Accepted v0.1.15 with normative clear text, controlled
  removal, native renderer, focus, accessibility, diagnostic, API, and M7
  acceptance contracts.
- Acceptance authorizes preparation of PLAN-007, not implementation,
  publication, new core operations, or API promotion to Stable.

### Verification

- Formatting, all Markdown links, accepted/proposed state consistency, version
  consistency, and `git diff --check` pass.
- No product code, executable public contract, package, dependency, or lockfile
  changed.

### Pending

- Draft, review, and approve PLAN-007 before implementing M7.

## 2026-07-14 — ADR-012 revision 1 passed formal review

### Completed

- Reviewed ADR-012 against its eight acceptance criteria and the current
  operation, runtime, renderer, text, focus, declaration, ADR, and SPEC
  boundaries.
- Required and incorporated three precisions: focus is requested before the
  synchronous remove output; deterministic label/action IDs define the
  accessible name; and clear-text diagnostics plus the required snapshot-member
  migration are exact.
- Repeated all eight areas successfully: core reuse, required/validation,
  presence, controlled flow, focus/accessibility, localization, public API, and
  exclusions.
- Kept ADR-012 Proposed revision 1, D-010 Candidate, and M7 inactive pending an
  explicit acceptance decision.

### Verification

- Formatting, all 33 Markdown documents and their 149 local links,
  state-consistency searches, and `git diff --check` pass.
- No code, accepted SPEC/ADR, public contract, package, dependency, or lockfile
  changed.

### Pending

- Explicitly accept or reject ADR-012 revision 1. Acceptance would promote
  D-010/M7 and authorize SPEC synchronization, not implementation.

## 2026-07-14 — ADR-012 proposed for explicit native field clearing

### Completed

- Reviewed D-010 against accepted SPEC-001, ADR-009/011, PLAN-004/005/006, the
  existing `remove-value` operation, runtime action, Angular renderer contract,
  text projection, and all four native renderers.
- Drafted ADR-012 as Proposed with a narrow M7 boundary: reuse `removeValue`,
  preserve controlled confirmation/rejection, distinguish falsy values from
  missing, permit required-field removal, and add an accessible localizable
  native action.
- Kept the core operation/runtime unchanged and limited the proposed public
  contract change to `FieldTextMember: 'clear'` and
  `AngularFieldTextSnapshot.clearLabel`, both Experimental under ADR-009.
- Recorded focus integrity, TextResolver fallback, package/declaration checks,
  and type-specific behavior as mandatory PLAN-007 evidence.

### Verification

- Documentation formatting, local links, status consistency, and
  `git diff --check` pass.
- No code, SPEC, accepted ADR, package, public API, dependency, or lockfile was
  changed.

### Pending

- Review ADR-012's eight acceptance criteria. D-010 remains Candidate and M7
  remains inactive until explicit acceptance.

## 2026-07-14 — G0 passed and SPEC-001 v0.1.14 accepted

### Completed

- Repeated the complete end-to-end review of corrected SPEC-001 v0.1.14 against
  accepted plans, applicable ADRs, public contracts, implementation,
  declarations, deferred boundaries, and executable evidence.
- Confirmed that D-038/D-039 resolve the two unimplemented helper promises
  without promoting them and that `SubscribeResult` matches PLAN-003 and every
  executable public surface.
- Found no new or remaining normative, evidence, implementation, declaration,
  ADR, plan, or deferred-boundary issue.
- Completed G0 and marked SPEC-001 v0.1.14 Accepted without promoting any API to
  Stable or activating a post-G0 milestone.

### Verification

- `pnpm format:check`, `pnpm lint`, and `pnpm typecheck` passed.
- `pnpm test` passed: 14 files and 176 tests (129 core, 47 Angular).
- Both builds, `pnpm test:package`, and `pnpm test:consumer` passed.
- Declaration, package-boundary, framework-boundary, local-link, and diff checks
  passed; no product, package, dependency, or lockfile change was introduced.

### Pending

- Decide whether to promote D-010 as M7 or explicitly select another proposed
  post-G0 milestone before preparing any ADR or implementation plan.

## 2026-07-14 — G0 normative findings resolved in documentation

### Completed

- Applied Ricard's approved disposition of G0-F001 and removed the unimplemented
  `commitScopeToBaseline()` promise from the prototype contract while keeping
  baseline ownership in the application; recorded the future helper as D-038.
- Applied the approved disposition of G0-F002 and documented the implemented
  metadata-only treatment of `default`; recorded explicit default application
  as D-039 without introducing `applySchemaDefaults()`.
- Applied the approved disposition of G0-F003 by aligning SPEC-001 subscriptions
  with PLAN-003 and the executable `SubscribeResult` public contract.
- Advanced SPEC-001 and its index to Draft v0.1.14. No product code, public API,
  dependency, package, lockfile, or deferred implementation changed.

### Verification

- Formatting and `git diff --check` pass.
- All 32 Markdown documents and 143 local links resolve.
- Targeted searches confirm the prototype no longer promises either deferred
  helper and the runtime subscription signature matches `SubscribeResult`.

### Pending

- Repeat the G0 end-to-end acceptance review against corrected SPEC-001 Draft
  v0.1.14 and mark it Accepted only if no finding remains.

## 2026-07-14 — G0 verification passed; acceptance blocked

### Completed

- Repeated the full G0 verification successfully: frozen install, format, lint,
  typecheck, 176 tests, package builds and smoke tests, consumer test,
  declarations, public surfaces, architectural boundaries, links, and diff
  integrity.
- Reviewed SPEC-001 Draft v0.1.13 end to end against accepted plans, public
  contracts, implementation, declarations, and evidence.
- Recorded three blocking normative findings in the G0 evidence document:
  G0-F001 for missing `commitScopeToBaseline()`, G0-F002 for missing
  `applySchemaDefaults()`, and G0-F003 for the `Unsubscribe`/`SubscribeResult`
  conflict.

### Verification

- `CI=true pnpm install --frozen-lockfile` passed with the lockfile unchanged;
  198 packages were reused and none downloaded.
- Formatting, linting, typecheck, 14 test files and 176 tests passed (129 core,
  47 Angular).
- Both package builds, package smoke tests, and the built-package consumer
  passed; declarations and package boundaries remained intact.
- All 32 Markdown documents and 141 local links passed; `git diff --check`
  passed before recording this documentation checkpoint.

### Pending

- Decide and approve the separate disposition of G0-F001, G0-F002, and G0-F003
  before changing SPEC-001 or implementation behavior.
- Repeat G0 after those conflicts are resolved; SPEC-001 remains Draft v0.1.13.

## 2026-07-14 — G0 minimal Angular consumer passed

### Completed

- Added a reproducible `pnpm test:consumer` command that builds both public
  packages before running the consumer integration.
- Added a consumer host that imports only the core and Angular package roots,
  compiles a root schema with all four primitive kinds, renders native controls,
  applies an emitted `set-value`, and confirms the external value.
- Kept the test under the existing Angular package so package self-resolution
  loads `dist` without adding a workspace package, dependency, or lockfile entry.

### Verification

- `pnpm test:consumer` passed: both package builds plus 1 test file and 1 test.
- `pnpm lint` and `pnpm typecheck` passed for the workspace.
- The consumer contains no workspace `src` import and no product source, public
  contract, dependency, lockfile, version, or publication setting changed.

### Pending

- Run the complete frozen-install, format, test, package, declaration, boundary,
  link, and diff verification required by G0.
- Review SPEC-001 end to end before acceptance.

## 2026-07-14 — G0 acceptance evidence matrix completed

### Completed

- Mapped all 22 SPEC-001 walking-skeleton acceptance criteria to direct tests,
  conformance fixtures, implementation boundaries, or package evidence.
- Found no acceptance-criterion evidence gap during the inventory; kept the
  distinction between mapped evidence and a passing G0 execution.
- Added a persistent G0 review document with fail-closed assessments and the
  remaining gate requirements.

### Verification

- Formatting, all 32 Markdown files and their local links, state consistency,
  and `git diff --check` pass for the documentation-only matrix checkpoint.
- No code, public contract, package, dependency, lockfile, publication setting,
  or deferred capability changed.

### Pending

- Implement and run the minimal Angular consumer against built package entry
  points, without workspace `src` imports.
- Repeat full verification and review SPEC-001 end to end before acceptance.

## 2026-07-14 — G0 formal prototype closure approved

### Decision

- Ricard explicitly approved G0 as the active post-M6 review gate.
- G0 is limited to acceptance evidence for the already implemented SPEC-001
  boundary: the 22-criterion matrix, a minimal Angular consumer, full
  verification, and an end-to-end specification review.
- Acceptance is fail-closed: any finding keeps SPEC-001 Draft and becomes
  separate work before the review can be repeated.
- The approval does not change behavior, promote public APIs to Stable, prepare
  publication, activate M7-M12, or promote a deferred decision.

### Verification

- Formatting, all local Markdown links, state consistency, and
  `git diff --check` pass for the approval checkpoint.

### Pending

- Prepare the G0 evidence matrix mapping all 22 SPEC-001 acceptance criteria to
  existing evidence or an explicit gap.

## 2026-07-14 — Post-M6 state and proposed roadmap clarified

### Completed

- Synchronized STATUS with pushed revision `180fe87`, where `develop` and
  `origin/develop` now coincide, without changing executable code.
- Replaced the obsolete M1-only root README description with the implemented
  M1-M6 core, Angular 22, native renderer, package, and deferred boundaries.
- Corrected the present-tense SPEC-001 lifecycle narrative to record M6 as
  completed while preserving Draft v0.1.13 and its historical version entry.
- Added a proposed G0/M7-M12 dependency order to ROADMAP and cross-referenced it
  from the deferred register without approving, activating, or promoting any
  future item.

### Verification

- Formatting, local Markdown links, stale M6/M1/checkpoint references, and
  `git diff --check` pass for the documentation-only checkpoint.
- The prior M6 code verification remains unchanged: 175 tests, builds, package
  smoke, declaration inspection, and architectural boundary checks passed.

### Pending

- Review and explicitly approve whether G0 formal prototype closure becomes the
  next active effort; the roadmap proposal alone authorizes no implementation.

## 2026-07-14 — M6 closure committed

### Completed

- Committed the reviewed PLAN-006 step-6 implementation, zoneless post-render
  correction, full integration/package coverage, and M6 lifecycle closure as
  `feat(angular): complete string enum support`.
- Used repository identity `Rabassoft <ricard@rabassoft.com>` and performed no
  push.
- Synchronized the compact project checkpoint within the same final commit so
  the repository closes M6 with a clean working tree and no active task.

### Verification

- The committed scope is the previously accepted 10-file diff and retains the
  completed frozen-install, formatting, linting, type-checking, 175-test,
  build, package-smoke, declaration, boundary, link, and diff verification.

### Pending

- Select and approve the next milestone separately; no deferred capability is
  active.

## 2026-07-14 — Final M6 diff review passed

### Completed

- Re-reviewed the complete uncommitted PLAN-006 step-6 implementation,
  post-render correction, integration coverage, package smoke changes, and M6
  lifecycle documentation.
- Confirmed that the Angular change affects only controlled presentation-token
  reconciliation after dynamic options render and does not alter core state,
  validation, operations, or deferred scope.
- Found no correctness, accessibility, lifecycle, public-surface, test,
  documentation, or diff-integrity issue requiring correction.

### Verification

- The preceding final acceptance remains current: frozen installation,
  formatting, linting, type checking, 175 tests, builds, package smoke,
  declaration and boundary inspection, 31 Markdown links, and diff checks all
  passed.
- `git diff --check` passes after the review checkpoint update.

### Pending

- Commit the reviewed step-6 and M6 closure diff only when explicitly
  requested; select the next milestone separately.

## 2026-07-14 — PLAN-006 and M6 completed

### Completed

- Executed PLAN-006 step 7 final acceptance after reading the complete approved
  plan and reviewing the uncommitted step-6 correction and coverage diff.
- Confirmed the complete M6 pipeline from direct string `enum` and optional
  `enumLabels` through immutable choices, runtime structural validation,
  resolved choice texts, ranked renderer selection, and the controlled native
  select.
- Inspected generated core and Angular declarations: the expected neutral
  contracts and `SchemaStringEnumRendererComponent` are exported from existing
  roots, while registration and token helpers remain internal.
- Repeated all eight acceptance areas and found no remaining scope, contract,
  diagnostic, structural-safety, control, accessibility, Angular, package, or
  delivery finding.
- Marked PLAN-006 and ROADMAP milestone M6 completed and synchronized the
  promoted D-008 entry without changing SPEC-001 Draft v0.1.13 or ADR-011.

### Verification

- `CI=true pnpm install --frozen-lockfile` passed with all 198 packages reused
  and no lockfile change.
- Workspace formatting, linting, type checking, builds, and package smoke
  passed.
- The full suite passed: 13 files and 175 tests, comprising 129 core and 46
  Angular tests.
- Core declarations expose `StringChoiceDefinition`, `choices`, `enumLabels`,
  and exclusive choice text contexts; Angular declarations expose frozen choice
  labels and the fixed `schema-string-enum-renderer` component metadata.
- Core retains zero runtime dependencies and no framework, RxJS, DOM, or browser
  import; Angular Forms imports remain limited to `@angular/forms/signals`.
- No raw schema reaches a renderer or tester, no enum-membership business
  validation entered operations/runtime actions/Signal Forms/select, and all
  deferred exclusions remain inactive.
- No dependency, lockfile, version, peer range, entry point, export map,
  publication setting, or generated-output tracking changed.
- All 31 Markdown links resolve and `git diff --check` passes.

### Pending

- Review and commit the verified step-6 and M6 closure diff when explicitly
  requested; select the next milestone separately.

## 2026-07-13 — M6 PLAN-006 step 6 completed

### Completed

- Added resolver coverage for ordinary and enum strings plus consumer
  overrides at rank 10, equal rank 20 with registration order, rank 20 with
  positive priority, and rank 21.
- Exercised the select through `SchemaFormDirective`, the field outlet,
  `AngularRendererResolver`, and Angular component creation rather than direct
  construction.
- Covered missing, external out-of-enum, empty, whitespace, first/later choice,
  rejection, external confirmation, locale, focus, blur, issues, and controlled
  no-optimistic-mutation behavior.
- Verified the disabled placeholder sentinel, labels, description, hint,
  tooltip, deterministic IDs, `aria-describedby`, `aria-invalid`,
  `aria-required`, issue live region, and `focusBoundControl()` delegation.
- Verified standard and explicit zoneless TestBed configurations, malformed and
  out-of-range token isolation, component/view destruction, and listener
  cleanup.
- Extended package smoke to require the Public Experimental component export
  while keeping registration and token helpers absent from the package root.
- Corrected initial zoneless selection by moving controlled token reset to an
  Angular post-render write phase, after the dynamic options are present.

### Verification

- Workspace formatting, linting, type checking, builds, and package smoke
  passed.
- The full suite passed: 13 files and 175 tests, comprising 129 core and 46
  Angular tests.
- Generated declarations expose the component with selector
  `schema-string-enum-renderer` and do not expose registration or token helpers
  from the Angular root.
- Core remains framework-neutral with zero runtime dependencies; Angular Forms
  imports remain limited to Signal Forms.
- Initial render, reconciliation, rejection, locale, blur, out-of-enum data,
  malformed tokens, and destruction emit no unintended operation.
- No dependency, lockfile, version, peer range, publication setting, raw schema
  renderer input, business validation, or deferred capability changed.
- All 31 Markdown links resolve and `git diff --check` passes.

### Pending

- Execute PLAN-006 step 7 final acceptance, declaration review, and M6
  lifecycle closure.

## 2026-07-13 — M6 PLAN-006 step 5 completed

### Completed

- Added standalone Public Experimental
  `SchemaStringEnumRendererComponent` at the fixed module and selector and
  exported it through the existing Angular root entry point.
- Reused M5's native semantic structure, deterministic IDs, resolved texts,
  issue presentation, focus/blur outputs, accessibility attributes, and
  renderer interface.
- Bound the select to one private string-valued Angular 22 Signal Forms leaf;
  the empty internal token represents missing/out-of-enum and positional
  `choice:<index>` tokens represent exact domain choices, including `""`.
- Reconciled the presentation token from controlled snapshots without emitting
  and emitted only the exact domain string selected by a valid user token.
- Added the descriptor-safe `native-string-enum` registration at rank 20 and
  priority 0 while retaining the generic string rank-10 fallback and the single
  immutable ADR-007 registration sequence.
- Added focused tests for specialization, ordinary-string fallback,
  inherited/accessor safety, the disabled sentinel, token order, empty domain
  strings, and controlled reconciliation.

### Verification

- Workspace formatting, linting, type checking, builds, and package smoke
  passed.
- The full suite passed: 13 files and 172 tests, comprising 129 core and 43
  Angular tests.
- Core remains framework-neutral with zero runtime dependencies; Angular Forms
  imports remain limited to Signal Forms.
- The select receives only normalized choices and resolved texts, performs no
  business validation or optimistic mutation, and exposes no token helper from
  the Angular root entry point.
- No dependency, lockfile, package version, peer range, publication setting, or
  deferred capability changed.
- All 31 Markdown links resolve and `git diff --check` passes.

### Pending

- Implement PLAN-006 step 6 integration, accessibility, resolver,
  controlled-state, zoneless, and package-surface coverage.

## 2026-07-13 — M6 PLAN-006 step 4 completed

### Completed

- Extended `FieldTextMember` with `choice` and made regular, choice, and issue
  resolution contexts structurally exclusive; choice contexts carry the exact
  immutable source choice.
- Added always-present frozen `choiceLabels` to Angular text snapshots and
  projected own data-descriptor choices after ordinary field texts and before
  issues.
- Preserved source labels when choice resolution throws, returns a non-string,
  or returns a blank string, emitting one exact frozen runtime warning per
  failing choice in definition order.
- Preserved the outlet's field/form/locale/issues text identity: unrelated
  snapshot changes do not repeat choice work or diagnostics, while locale
  changes reproject labels without replacing the renderer.
- Added focused public-contract, direct projector, fallback, diagnostic,
  descriptor-safety, ordering, immutability, identity, and locale tests.

### Verification

- Workspace formatting, linting, type checking, builds, and package smoke
  passed.
- The full suite passed: 12 files and 169 tests, comprising 129 core and 40
  Angular tests.
- Core remains framework-neutral with zero runtime dependencies; Angular Forms
  imports remain limited to Signal Forms.
- Text projection performs no enum-membership validation, no native select or
  renderer registration entered step 4, and no dependency or package surface
  setting changed.
- All 31 Markdown links resolve and `git diff --check` passes.

### Pending

- Implement PLAN-006 step 5: add the native select component and its provider
  registration.

## 2026-07-13 — M6 PLAN-006 step 3 completed

### Completed

- Replaced the boolean runtime definition check with a two-pass result that
  first validates the complete historical base shape and only then inspects
  string choices.
- Accepted absent or inherited `choices` and valid caller-owned frozen choices
  without cloning or freezing manual definitions.
- Added descriptor-safe rejection for own choices accessors, non-array and empty
  values, sparse/accessor indices, non-object/array entries, missing/inherited/
  accessor members, non-string or duplicate values, and non-string/blank labels.
- Preserved the existing base-definition diagnostic for every unrelated shape
  failure, including when an earlier field exposes malformed choices.
- Ensured malformed choices produce exactly one frozen
  `INVALID_RUNTIME_OPTIONS` diagnostic with
  `expected: 'valid FormDefinition with string choices'` before invoking the
  external validator.
- Confirmed runtime creation and controlled updates accept missing and
  out-of-enum strings when the external validator allows them.
- Added operation tests proving `applyOperation()` and `applyFormOperation()` do
  not execute or inspect accessor-shaped `choices`; no operation production code
  changed.

### Verification

- Workspace formatting, linting, type checking, builds, and package smoke
  passed.
- The full suite passed: 11 files and 165 tests, comprising 129 core and 36
  Angular tests.
- Focused coverage includes 15 malformed choices shapes, getter suppression,
  base-error precedence, frozen diagnostics, inherited absence, caller
  ownership, validator suppression, and out-of-enum controlled flow.
- Core remains framework-neutral with zero runtime dependencies; Angular Forms
  imports remain limited to Signal Forms.
- No dependency, lockfile, package version, public contract, operation contract,
  deferred capability, or Angular behavior changed.
- All 31 Markdown links resolve and `git diff --check` passes.

### Pending

- Implement PLAN-006 step 4: extend neutral text contracts and Angular choice
  projection with focused tests.

## 2026-07-13 — M6 PLAN-006 step 2 completed

### Completed

- Added `enum` to the supported direct string-field keyword set while retaining
  root `enum`/`const` as unsupported, `format` as ignored, and non-string enums
  as incompatible.
- Added internal `absent`, `valid`, and `schema-blocked` enum states so malformed
  schema branches retain their errors without producing derived UI cascades.
- Implemented descriptor-safe enum inspection for outer values and every array
  index, collecting sparse, accessor, non-string, and repeated-value errors in
  deterministic index order without executing getters.
- Implemented descriptor-safe `enumLabels` parsing, exact compatibility and
  unknown-label diagnostics, and suppression below invalid/missing schema
  candidates.
- Constructed ordered immutable choices with opaque custom labels, exact domain
  strings, and visible JSON-literal fallbacks for blank values.
- Added all 13 PLAN-006 compiler conformance fixtures plus focused tests for
  exact comparison, multiple duplicates, sparse/accessor values, ignored
  branches, input preservation, deep immutability, and deterministic behavior.
- Replaced the historical unsupported-`enum` fixture with `const`, which remains
  unsupported after the accepted enum subset was implemented.

### Verification

- Frozen installation, workspace formatting, linting, type checking, builds,
  and package smoke passed without a dependency or lockfile change.
- The full suite passed: 11 files and 159 tests, comprising 123 core and 36
  Angular tests.
- All 43 compiler fixtures passed, including the 13 new enum fixtures.
- Core contains no Angular, RxJS, DOM, or browser import and still has zero
  runtime dependencies; Angular Forms imports remain Signal Forms-only.
- Searches confirmed that operations, runtime, and Angular do not enforce enum
  membership or inspect choices in step 2.
- All 31 Markdown links resolve and `git diff --check` passes.

### Pending

- Implement PLAN-006 step 3: validate manually supplied choices at runtime
  creation and prove the existing operation boundary does not inspect them.

## 2026-07-13 — Persistent context workflow compacted

### Completed

- Reduced `STATUS.md` to a compact canonical checkpoint containing only the
  current phase, objective, active task, latest outcomes, exact next action,
  blockers, open questions, verification, and task-document map.
- Replaced the historical state duplication in `HANDOFF.md` with a stable
  context-recovery procedure suitable for a fresh Codex task.
- Updated `AGENTS.md` to load the compact status completely and select only the
  task-relevant SPEC, ADR, plan, deferred-decision, and worklog sections.
- Preserved every existing append-only worklog entry and documented targeted
  latest-entry and historical-search reads.
- Kept the current M6 state, SPEC-001 Draft v0.1.13, approved PLAN-006 revision
  1, deferred boundaries, and uncommitted step-1 implementation unchanged.
- Left `ROADMAP.md`, SPECs, ADRs, plan contracts, production code, and package
  configuration unchanged by this documentation-memory repair.

### Verification

- Repository formatting passed.
- Every local link in all 31 Markdown files resolved.
- Searches confirmed that current objective, in-progress state, latest work,
  exact next action, and blockers are owned only by `STATUS.md`.
- `STATUS.md`, `HANDOFF.md`, and `AGENTS.md` now total about 1,700 words, down
  from about 5,600, while the complete append-only history remains available.
- `git diff --check` passed.

### Pending

- Implement PLAN-006 step 2 exactly as recorded in `STATUS.md`.

## 2026-07-13 — M6 PLAN-006 step 1 completed

### Completed

- Marked M6 active under approved PLAN-006 revision 1.
- Added public experimental `StringChoiceDefinition` with readonly `value` and
  `label` members.
- Extended `StringFieldDefinition` with optional readonly `choices` and
  `FieldUiSchema` with optional readonly `enumLabels`.
- Re-exported `StringChoiceDefinition` from the existing core root entry point
  without adding an entry point, export-map change, dependency, or Stable API.
- Added a focused contract test that imports all three extended contracts from
  the public core index and fixes their readonly TypeScript shapes.

### Verification

- Workspace formatting, lint, typecheck, and builds passed, including Angular
  partial compilation.
- The full suite passed: 11 files and 141 tests, comprising 105 core and 36
  Angular tests.
- Package smoke passed for both public root entry points.
- Generated declarations expose `StringChoiceDefinition`, `choices`, and
  `enumLabels` from the expected public modules.
- All 31 local Markdown files resolve their local links and `git diff --check`
  passes.
- No compiler parsing, runtime validation, Angular code, or deferred capability
  entered step 1.

### Pending

- Implement PLAN-006 step 2: enum keyword classification, descriptor-safe enum
  and `enumLabels` parsing, immutable choice construction, conformance fixtures,
  and cascade-suppression tests.

## 2026-07-13 — PLAN-006 revision 1 approved

### Completed

- Recorded the user's explicit approval of PLAN-006 revision 1 after its
  repeated eight-area review passed without a remaining finding.
- Promoted the plan's exact normative contracts for string enums,
  `enumLabels`, immutable choices, manual-definition validation, choice text
  projection, diagnostics, and the native Angular select to SPEC-001 Draft
  v0.1.13.
- Synchronized the plan, SPEC index, architecture README, ROADMAP, STATUS,
  WORKLOG, and HANDOFF while keeping M6 planned but inactive.
- Left production code, package versions, publication settings, API stability,
  and D-010/D-024/D-036/D-037 plus all other deferred decisions unchanged.

### Verification

- Confirmed PLAN-006 is Approved revision 1 and SPEC-001 plus its index and
  HANDOFF consistently report Draft v0.1.13.
- Confirmed M6 remains inactive and the next action starts with PLAN-006 step 1.
- Ran formatting, local Markdown-link validation, active-state searches, and
  `git diff --check`; no code test was required for this documentation-only
  approval task.

### Pending

- Begin M6 by marking the implementation task and milestone active, then add
  the neutral string-choice contracts, UI metadata extension, root exports, and
  focused contract tests from PLAN-006 step 1.

## 2026-07-13 — PLAN-006 revision 1 review corrections completed

### Completed

- Added `schema-blocked` enum state and exact UI cascade behavior, preserving
  independent outer `enumLabels` shape errors without derived compatibility or
  member diagnostics below blocked schema branches.
- Completed the choice `TEXT_RESOLUTION_FAILED` contract with frozen data path,
  absent document path, per-choice ordering, projection identity, and one-time
  diagnostic-batch forwarding.
- Fixed the public renderer selector as `schema-string-enum-renderer`, its exact
  native module path, package export smoke assertion, and Angular TestBed/resolver
  creation boundary.
- Added cascade-specific fixture and focused-test requirements and marked
  PLAN-006 revision 1.
- Repeated all eight formal checklist areas with no remaining finding; kept M6
  inactive and PLAN-006 Proposed pending explicit approval.

### Verification

- Rechecked the corrected plan against current compiler cascade behavior,
  ADR-005/007/008/009/011, PLAN-002/005, Angular text projection, public package
  boundaries, and current Angular 22 select/FormField documentation.
- Confirmed consistent Proposed revision 1 state across PLAN-006, README,
  ROADMAP, STATUS, WORKLOG, and HANDOFF.
- Ran formatting, local Markdown-link validation, state searches, and
  `git diff --check`; no code test was required for documentation-only changes.

### Pending

- Explicitly approve or revise PLAN-006 revision 1. Approval may promote its
  exact contracts to SPEC-001 Draft v0.1.13 before implementation.

## 2026-07-13 — PLAN-006 second formal review completed

### Completed

- Re-reviewed proposed PLAN-006 against compiler cascade behavior, ADR-011,
  Angular public metadata, and current official Angular 22 Signal Forms docs.
- Confirmed that `[formField]` supports native selects with dynamic options and
  that the selected Signal Forms boundary remains viable.
- Found three required corrections: model schema-blocked enum states without
  derived UI cascades; complete choice text diagnostic paths/frequency; and fix
  the public component selector, module, and safe package test boundary.
- Recorded the findings in PLAN-006 without applying their substantive fixes.
- Kept PLAN-006 Proposed revision 0, SPEC-001 Draft v0.1.12, and M6 inactive.

### Verification

- Rechecked all eight plan areas and confirmed that scope, controlled state,
  validation ownership, tokens, ranks, deferred exclusions, dependencies, and
  tooling remain otherwise sound.
- Ran formatting, local Markdown-link validation, state consistency searches,
  and `git diff --check`; no code test was required for the documentation-only
  review.

### Pending

- Apply all three corrections, publish PLAN-006 revision 1, and repeat the
  eight checklist areas before considering approval.

## 2026-07-13 — PLAN-006 proposed and formally reviewed

### Completed

- Reviewed accepted ADR-011 against the implemented compiler, runtime creation,
  operations, Angular text projection, renderer resolver, native Signal Forms
  controls, package surfaces, and test infrastructure.
- Drafted proposed PLAN-006 for string enum normalization, UI labels, runtime
  choice validation, localized choice projection, and a ranked native select.
- Closed UI diagnostic cascades, base-versus-choice runtime diagnostics, safe
  descriptor reads, and the internal missing/choice DOM token protocol.
- Defined the implementation sequence, exact fixtures, public Experimental API
  changes, full verification matrix, and M6 lifecycle.
- Repeated all eight formal checklist areas with no remaining finding; kept
  PLAN-006 Proposed and M6 inactive pending explicit approval.

### Verification

- Checked PLAN-006 against SPEC-001 Draft v0.1.12, ADR-005/007/008/009/011,
  completed PLAN-002/005, current source and tests, and D-010/D-024/D-036/D-037.
- Confirmed that the plan adds no dependency, package, entry point, version,
  publication setting, deferred capability, or implementation change.
- Ran formatting, local Markdown-link validation, active-state searches, and
  `git diff --check`; no code test was required for the documentation-only plan.

### Pending

- Explicitly approve or revise PLAN-006. Only approval may promote its contracts
  to SPEC-001 Draft v0.1.13 and authorize implementation preparation.

## 2026-07-13 — ADR-011 accepted and D-008 promoted

### Completed

- Committed the ADR-011 proposal, formal review, corrections, and repeated
  review on `develop` as `c8728bb` with repository identity
  `Rabassoft <ricard@rabassoft.com>`; no push was performed.
- Accepted ADR-011 revision 1 after all eight review areas passed without
  remaining findings.
- Amended ADR-005 only for the accepted string-enum subset and promoted D-008.
- Split the unpromoted `const` and `format` concerns into deferred D-036 and
  D-037 without changing their behavior.
- Updated SPEC-001 to Draft v0.1.12 as planning state, synchronized its index,
  the ADR index, STATUS, and HANDOFF, and left all implementation unchanged.

### Verification

- Confirmed that ADR-011, ADR-005, D-008, D-036, D-037, SPEC-001, both indexes,
  STATUS, WORKLOG, and HANDOFF report one consistent accepted/planning state.
- Confirmed that SPEC-001 Draft v0.1.12 records ADR-011 as accepted but not yet
  implemented, while `const`, `format`, and other exclusions remain deferred.
- Ran formatting, local Markdown-link validation, and `git diff --check`; no
  code test was required because the acceptance changed documentation only.

### Pending

- Draft and formally review PLAN-006 for ADR-011. Do not implement it until the
  plan is explicitly approved.

## 2026-07-13 — ADR-011 review corrections completed

### Completed

- Preserved mutually exclusive `choice` and `issue` branches in the proposed
  `TextResolutionContext` contract.
- Assigned descriptor-safe validation of compiled enums and manually supplied
  choices to compiler/runtime creation while explicitly preserving PLAN-002's
  minimum `applyFormOperation()` checks.
- Required non-blank choice labels, defined a visible two-quote fallback for the
  empty-string value plus JSON-literal fallbacks for other blank values, and
  isolated blank resolver results with diagnostics and a safe source fallback.
- Repeated all eight ADR-011 acceptance checks with no remaining findings.
- Kept ADR-011 Proposed revision 1 and D-008 Candidate; SPEC-001, ADR-005,
  packages, and implementation remain unchanged.

### Verification

- Rechecked the corrected contracts against current compiler/runtime descriptor
  handling, PLAN-002/003, text diagnostics, renderer ranks, package entry
  points, Draft 2020-12, HTML select behavior, and Angular 22 Signal Forms.
- Confirmed consistent Proposed/Candidate state across ADR-011, the ADR index,
  D-008, STATUS, WORKLOG, and HANDOFF.
- Ran formatting, Markdown-link validation, and `git diff --check`; no code test
  was required for the documentation-only correction.

### Pending

- Explicitly accept or revise ADR-011 revision 1. Acceptance may update
  ADR-005, D-008, and SPEC planning state but must not implement the increment.

## 2026-07-13 — ADR-011 formal review completed with corrections

### Completed

- Reviewed all eight ADR-011 acceptance areas against Draft 2020-12,
  SPEC-001, ADR-005/007/009, current compiler/runtime/operation contracts,
  Angular text projection, native renderer resolution, Signal Forms select
  support, and D-010.
- Confirmed string-only scope, external validation ownership, controlled-state
  behavior, deterministic renderer specialization, public API classification,
  and deferred exclusions.
- Identified three corrections required before acceptance: preserve mutually
  exclusive text-context members, validate malformed manually supplied choices
  at an explicit safe boundary, and guarantee non-empty accessible option
  labels including the empty-string domain value.
- Kept ADR-011 Proposed and D-008 Candidate; SPEC-001, ADR-005 and all code
  remain unchanged.

### Verification

- Rechecked native `<select>` support against current official Angular 22
  Signal Forms documentation and enum/format semantics against official JSON
  Schema Draft 2020-12 sources.
- Inspected current public type exports, runtime and operation definition-shape
  validation, text diagnostics, renderer ranks, and package entry points.
- Ran formatting, Markdown-link validation, and `git diff --check`; no code test
  was required for the documentation-only review.

### Pending

- Apply the three ADR-011 corrections and repeat all eight acceptance checks
  before considering acceptance, D-008 promotion, or SPEC changes.

## 2026-07-13 — ADR-011 string-enum decision proposed

### Completed

- Recorded explicit approval to split D-008 and drafted ADR-011 as Proposed.
- Limited the proposed first increment to non-empty unique string enums with
  immutable normalized choices and optional UI Schema labels.
- Defined choice text resolution, external validation ownership, controlled
  missing and invalid-value behavior, deterministic renderer ranks, internal
  DOM tokens, and the public native select component boundary.
- Kept `const`, `format`, non-string enums, radios, clearing to missing,
  SPEC-001, ADR-005, packages, and implementation unchanged.
- Added ADR-011 to the global index and linked the active proposal from D-008
  while retaining Proposed/Candidate states.

### Verification

- Checked the proposal against Draft 2020-12, SPEC-001, ADR-005/007/009,
  compiler keyword and diagnostic behavior, public field/text contracts,
  Angular text projection and native renderer ranks, and D-010.
- Ran formatting, Markdown-link validation, and `git diff --check`; no code test
  was required for the documentation-only proposal.

### Pending

- Formally review ADR-011's eight acceptance areas before deciding whether to
  accept it, partially revise ADR-005, promote D-008, or change SPEC-001.

## 2026-07-13 — D-008 architectural boundary reviewed

### Completed

- Reviewed `enum`, `const`, and `format` against JSON Schema Draft 2020-12,
  SPEC-001, ADR-005/007/009, and the implemented compiler-to-renderer boundary.
- Confirmed that `enum` and `const` are data assertions, `format` is an
  annotation by default, and visual renderer selection is an adapter concern
  over normalized `FieldDefinition`.
- Proposed promoting only a minimal `enum` increment while retaining `const`
  and `format` as deferred work pending separate use cases and contracts.
- Recorded the accepted ADR-005 conflict that prevents treating `format` as
  validation or normalized renderer metadata without an explicit revision.

### Verification

- Inspected compiler keyword classification, normalized field contracts, the
  unsupported-`enum` conformance fixture, and native renderer testers.
- Confirmed that the review changed documentation only and activated no
  deferred capability or public contract.
- Ran formatting, Markdown-link validation, and `git diff --check`.

### Pending

- Approve or revise the D-008 split. If approved, draft ADR-011 for the minimal
  `enum` contract before changing SPEC-001 or implementation.

## 2026-07-13 — API and versioning decisions committed

### Completed

- Committed the reviewed documentation block containing accepted ADR-009/010,
  superseded ADR-002, promoted D-028/D-029, and the D-024 boundary review on
  `develop` using `Rabassoft <ricard@rabassoft.com>`.

### Verification

- Confirmed the complete intended documentation diff, formatting, local links,
  diff integrity, branch, and repository identity before commit.
- Package manifests and implementation are unchanged; no push was performed.

### Pending

- Review D-008 as the smallest next product candidate.

## 2026-07-13 — D-024 boundary reviewed

### Completed

- Confirmed that custom renderer registration is already resolved by accepted
  ADR-007/009 and implemented through the public Angular renderer contracts and
  `provideSchemaRenderer()`.
- Compared neutral whole-model `SchemaValidator` with Angular `ValidatorFn` and
  the stable Angular 22 Signal Forms `Validator` contract.
- Deferred a generic validation bridge because the Angular contracts require
  framework control or field context and return error shapes without the core's
  canonical paths and normalized parameters.
- Reordered the nearest candidates to D-008, D-010, and D-005, with D-008 as the
  smallest recommended next decision.

### Verification

- Checked D-024 against SPEC-001, ADR-007/009, current Angular source exports,
  core validation contracts and runtime normalization, and official Angular 22
  validation APIs.
- Ran formatting, Markdown-link validation, and `git diff --check`; no public
  contract, package manifest, or implementation changed.

### Pending

- Review D-008 and separate `enum`, `const`, and `format` data semantics from
  validation ownership and renderer-selection consequences before promotion.

## 2026-07-13 — ADR-010 accepted and D-028 promoted

### Completed

- Recorded explicit acceptance of ADR-010 revision 1 after its repeated
  seven-area review passed without findings.
- Marked pre-SPEC ADR-002 Superseded while preserving its historical decision
  text, and promoted D-028 to ADR-010.
- Synchronized the ADR index, deferred-decisions register, project status, and
  handoff.
- Kept both packages private at `0.0.0`; acceptance did not change dependencies,
  compatibility metadata, publication settings, or implementation.

### Verification

- Confirmed consistent Accepted/Superseded/Promoted states across ADR-010,
  ADR-002, the ADR index, D-028, STATUS, WORKLOG, and HANDOFF.
- Ran formatting, Markdown-link validation, and `git diff --check`; package
  manifests remain unchanged.

### Pending

- Review D-024 to separate the already implemented custom-renderer registration
  boundary from the still-deferred Angular `ValidatorFn` bridge.

## 2026-07-13 — ADR-010 review corrections implemented

### Completed

- Defined the version policy honestly as SemVer for the Public + Stable
  compatibility surface plus an explicit Experimental extension.
- Required `@angular/core` and `@angular/forms` to resolve to the same exact
  version and made aligned tuples part of matrix and consumer verification.
- Replaced the ambiguous complete-MINOR wording with one later published MINOR
  that retains the deprecated contract, plus the independent 180-day minimum.
- Repeated all seven acceptance checks without remaining findings.
- Kept ADR-010 Proposed, ADR-002 pending review, and D-028 Research until an
  explicit acceptance decision.

### Verification

- Rechecked the corrected wording against ADR-009, SemVer 2.0.0, official
  Angular peer and partial-compilation guidance, and current package manifests.
- Ran formatting, Markdown-link validation, and `git diff --check`; no package
  manifest or implementation changed.

### Pending

- Explicitly accept or revise ADR-010. Acceptance may supersede ADR-002 and
  promote D-028 but must not change versions or publication settings.

## 2026-07-13 — ADR-010 formal review completed with corrections

### Completed

- Reviewed all seven ADR-010 acceptance areas against ADR-009, SemVer 2.0.0,
  Angular library peers, partial compilation, and the current package shape.
- Confirmed independent package versioning, `0.1.0` initial releases, bounded
  peer ranges, release classification, and non-publication scope.
- Identified three corrections required before acceptance: explicitly describe
  the Experimental extension to SemVer after `1.0.0`, require Angular core/forms
  to resolve to the same version, and define the later MINOR requirement as one
  published release that retains the deprecated contract.
- Kept ADR-010 Proposed, ADR-002 pending review, and D-028 Research.

### Verification

- Rechecked SemVer's declared-public-API and incompatible-change requirements
  and Angular's peer-dependency and partial-compilation guidance.
- Ran formatting, Markdown-link validation, and `git diff --check`; package
  manifests and implementation remain unchanged.

### Pending

- Approve and implement the three proposed corrections, then repeat the formal
  review before accepting ADR-010.

## 2026-07-13 — ADR-010 package-versioning policy proposed

### Completed

- Reviewed D-028 and the conflicting pre-SPEC ADR-002 against accepted
  ADR-006/009, current package manifests, cross-package imports, and Angular
  partial compilation.
- Drafted proposed ADR-010 with independent product SemVer for core and adapter,
  explicit core and Angular peer ranges, a release compatibility matrix, and
  coordinated-change rules.
- Proposed initial releases at `0.1.0`, initial Angular compatibility
  `>=22.0.6 <23.0.0`, and Stable deprecation for 180 days plus one subsequent
  MINOR before removal in a MAJOR.
- Kept ADR-002 pending review and D-028 Research until explicit acceptance; no
  package manifest or implementation changed.

### Verification

- Checked the proposal against official SemVer, npm, Angular versioning/support,
  Angular compatibility, library peer-dependency, and partial-compilation
  documentation current on 13 July 2026.
- Confirmed consistent Proposed/Research states across ADR-010, the ADR index,
  D-028, STATUS, WORKLOG, and HANDOFF.
- Ran formatting, Markdown-link validation, and `git diff --check`.

### Pending

- Formally review ADR-010's seven acceptance areas before accepting it,
  superseding ADR-002, or promoting D-028.

## 2026-07-13 — ADR-009 accepted and D-029 promoted

### Completed

- Recorded the explicit acceptance of ADR-009 after its seven-area formal
  review completed without remaining findings.
- Promoted D-029 and synchronized the ADR index, project status, and handoff.
- Kept all intended root exports Public + Experimental + Active; acceptance did
  not authorize publication, version changes, stability promotion, or further
  implementation.

### Verification

- Confirmed consistent Accepted/Promoted states across ADR-009, the ADR index,
  the deferred-decisions register, STATUS, WORKLOG, and HANDOFF.
- Ran formatting, Markdown-link validation, and `git diff --check`; no code or
  package metadata changed.

### Pending

- Review D-028 together with pre-SPEC ADR-002 before deciding package SemVer,
  Angular compatibility, coordination, or the exact deprecation window.

## 2026-07-13 — ADR-009 final formal review completed

### Completed

- Reviewed ADR-009 revision 1 against all seven acceptance areas: package
  entry-point boundary, API inventory, Angular extension surface, unsupported
  imports, orthogonal policy axes, D-028 separation, and acceptance scope.
- Found no remaining issue after the revision 1 corrections.
- Kept ADR-009 Proposed and D-029 Candidate pending the user's explicit
  acceptance decision.

### Verification

- Confirmed that the committed source entry points and built declarations agree
  and that `SCHEMA_RENDERER_REGISTRATIONS` is absent from the public Angular
  entry point.
- Confirmed that ADR-009, the ADR index, and the deferred-decisions register
  retain consistent Proposed/Candidate states.
- Relied on the immediately preceding full verification: formatting, linting,
  type checking, all 140 tests, and both package smoke tests passed.

### Pending

- Explicitly accept ADR-009 and promote D-029, or request another revision. No
  push was performed.

## 2026-07-13 — ADR-009 revision 1 committed

### Completed

- Committed revised proposed ADR-009 and the reviewed Angular public-surface correction on `develop` using `Rabassoft <ricard@rabassoft.com>`.
- Kept ADR-009 Proposed and D-029 Candidate pending the requested final formal review.

### Verification

- Confirmed the complete intended diff, repository identity, branch, formatting, linting, type checking, all 140 tests, package smoke tests, documentation links, and diff integrity before commit.
- The commit leaves `develop` one commit ahead of `origin/develop`; no push was performed.

### Pending

- Perform the final formal review of ADR-009's seven acceptance areas without accepting it automatically.

## 2026-07-13 — ADR-009 formal-review corrections implemented

### Completed

- Reviewed all seven ADR-009 acceptance areas and found three required corrections before acceptance.
- Separated Public/Internal visibility, Experimental/Stable stability, and Active/Deprecated lifecycle; a deprecated Stable API now retains Stable guarantees until removal.
- Made stability promotion explicitly manual and independent of package version, `private`, or publication state.
- Removed `SCHEMA_RENDERER_REGISTRATIONS` from the Angular root entry point while preserving the token for internal provider and resolver implementation.
- Added package smoke coverage preventing accidental public re-export of the raw token.
- Kept ADR-009 Proposed and D-029 Candidate pending one final explicit acceptance review.

### Verification

- `pnpm format`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm test:package` passed.
- All 140 tests pass: 104 core and 36 Angular; package smoke coverage confirms the intended root surface.

### Pending

- Perform the final review of revised ADR-009 and either accept it and promote D-029 or report a remaining concern.

## 2026-07-13 — ADR-009 public API policy proposed

### Completed

- Confirmed that the reviewed M5 commit on `develop` is synchronized with `origin/develop`.
- Audited the root export maps and indexes of `@rabassoft/schema-engine` and `@rabassoft/schema-engine-angular`.
- Drafted proposed ADR-009 to make package entry points the only supported import boundary and classify all current root exports as Experimental.
- Defined public, deprecated, and internal boundaries; change governance; deprecation ordering; consumer-facing enforcement; exclusions; and formal acceptance criteria.
- Kept D-029 Candidate until explicit acceptance and preserved D-028 as the owner of SemVer, package coordination, Angular compatibility, and the exact deprecation window.

### Verification

- Checked the proposal against SPEC-001, ADR-002, ADR-006, the current package manifests and indexes, and D-028/D-029.
- Formatting, diff validation, and local Markdown-link validation passed.

### Pending

- Formally review ADR-009's seven acceptance areas before accepting it or changing public contracts.

## 2026-07-13 — M5 diff reviewed and committed

### Completed

- Reviewed every tracked and untracked M5 change against SPEC-001 v0.1.11, PLAN-005, ADR-007, ADR-008, and the deferred-decisions register.
- Found and fixed a localized negative-number round-trip failure caused by invisible directional literals emitted by `Intl.NumberFormat` for RTL locales.
- Added coverage proving that renderer editing text produced for `ar-EG` parses back to the same confirmed negative value.
- Created the authorized M5 commit on `develop` using `Rabassoft <ricard@rabassoft.com>`.

### Verification

- Formatting, linting, type checking, all 140 tests, builds, package smoke tests, diff checks, documentation links, dependency boundaries, and repository-state checks passed after the review correction.
- The final worktree is clean and the commit contains the complete reviewed M5 increment.

### Pending

- Select and formally scope the next increment. No push was performed.

## 2026-07-13 — M5 native HTML renderers completed

### Completed

- Added Angular 22 native string, number/integer, and boolean renderers backed by private Signal Forms leaf buffers while retaining application-controlled state.
- Added deterministic native registrations with custom override composition, `LOCALE_ID` fallback, neutral replaceable text resolution, accessible semantic markup, and isolated adapter diagnostics.
- Added localized numeric parsing and formatting with incomplete edit preservation, strict integer handling, empty-value removal, locale fallback, and separate grouped display and ungrouped edit forms.
- Completed PLAN-005 and milestone M5 without promoting Signal Forms validation, persistence, advanced schema capabilities, or other deferred work.

### Verification

- Frozen installation, formatting, linting, type checking, builds, package smoke tests, diff checks, documentation-link checks, dependency-boundary checks, and forms-import checks passed.
- All 140 tests pass: 104 core tests and 36 Angular tests across 10 test files.

### Pending

- Review the completed M5 diff and commit it only when explicitly requested.

## 2026-07-13 — PLAN-005 re-reviewed for Angular 22 Signal Forms

### Completed

- Verified from current official Angular 22 documentation that Signal Forms, `form()`, `FormField`, `FieldTree`, and custom-control contracts are stable.
- Rejected using Signal Forms over the application business model because its writable model binding would bypass strict core operations and controlled confirmation.
- Revised PLAN-005 so each native renderer uses one private Signal Form leaf as an ephemeral control buffer, reconciled from confirmed runtime snapshots and reset on blur.
- Added `@angular/forms/signals` dependency boundaries, focus/reset behavior, local-state ownership, D-002/D-024 exclusions, integration tests, acceptance checks, and the single-entry-point peer-dependency trade-off.
- Completed the seven-area formal re-review and left the revised plan Proposed pending explicit approval.

### Verification

- Checked the revised design against SPEC-001, ADR-007/008, PLAN-004, current M4 contracts, and official Angular 22 Signal Forms overview, models, custom controls, `form()`, `FormField`, field state, and JSON-driven forms guidance.
- Formatting, diff, and local Markdown-link validation passed.

### Pending

- Explicitly approve or revise PLAN-005. After approval, promote its contracts to SPEC-001 v0.1.11 before M5 implementation.

## 2026-07-13 — PLAN-005 proposed

### Completed

- Confirmed that M5 will close the SPEC-001 `LOCALE_ID` fallback and replaceable `TextResolver` requirements instead of deferring them.
- Drafted PLAN-005 for accessible native string, number/integer, and boolean renderers in the private Angular package.
- Defined the pre-release locale and renderer contract revisions, neutral text contracts, native provider composition, deterministic IDs, semantic markup, controlled numeric editing grammar, Intl fallbacks, diagnostics, fixtures, and acceptance boundary.
- Kept Angular Forms, browser-owned validation, clear affordances, validator bridges, theming, enum/format, advanced localization, package publication, and other deferred work outside M5.

### Verification

- Checked the proposal against SPEC-001 v0.1.10, ADR-007, ADR-008, completed PLAN-004, current M4 source contracts, and the applicable deferred entries.
- Confirmed the proposal does not authorize implementation before formal review and SPEC promotion.
- Formatting, diff, and local Markdown-link validation passed.

### Pending

- Formally review PLAN-005 and approve or revise all six checklist areas before implementing M5.

## 2026-07-13 — M4 committed and M5 planning boundary reviewed

### Completed

- Committed the completed M4 Angular adapter increment on `develop` as `f7199d6` using `Rabassoft <ricard@rabassoft.com>`.
- Began PLAN-005 preparation by checking SPEC-001, ADR-006 through ADR-008, PLAN-004, the current Angular contracts, and the deferred-decisions register.
- Identified that SPEC-001 still requires Angular `LOCALE_ID` fallback and replaceable text resolution, while completed PLAN-004 requires explicit locale input and provides no `TextResolver` projection.

### Verification

- Confirmed commit author, email, subject, branch, and a clean worktree immediately after the M4 commit.
- Confirmed `develop` is five commits ahead of `origin/develop`; no push was performed.

### Pending

- Decide whether PLAN-005 absorbs `LOCALE_ID` fallback and `TextResolver` projection or SPEC-001 defers them before drafting a decision-complete M5 plan.

## 2026-07-13 — M4 Angular adapter completed

### Completed

- Added the private `@rabassoft/schema-engine-angular` package on Angular 22.0.6 with partial `ngc` compilation and no Angular dependency in core.
- Implemented the standalone controlled-form and field-outlet directives, Signals snapshot projection, controlled intent forwarding, transactional runtime replacement, and deterministic renderer resolution.
- Implemented ADR-008 renderer creation through `ViewContainerRef.createComponent()` with an explicit environment injector and creation-time signal bindings.
- Added lifecycle-safe renderer replacement, including preservation of the active renderer when a proposed parent runtime replacement is rejected.
- Completed PLAN-004 and milestone M4 without native HTML controls, Angular Forms, RxJS bridging, Zone.js coupling, persistence, or deferred capabilities.

### Verification

- `pnpm install --frozen-lockfile`, `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:package` passed.
- All 119 tests pass: 104 core tests and 15 Angular resolver/directive tests, including explicit zoneless coverage.
- Angular package smoke coverage verifies root exports and resolver construction; `git diff --check` and local Markdown-link validation passed.

### Pending

- Draft and formally review PLAN-005 for M5 native HTML renderers before implementation.

## 2026-07-13 — ADR-008 committed and PLAN-004 approved

### Completed

- Committed ADR-008 and the D-027 resolution as `bae261f`.
- Drafted PLAN-004 for a private Angular 22 headless adapter package.
- Formally reviewed and approved Signals projection, transactional runtime recreation, provider-based renderer registrations, deterministic resolution, the common renderer contract, and the ViewContainerRef outlet lifecycle.
- Kept native HTML renderers in M5 and excluded RxJS, Zone.js coupling, Angular Forms, persistence, lazy rendering, and deferred capabilities.

### Verification

- Checked PLAN-004 against SPEC-001 v0.1.9, ADR-006/007/008, completed PLAN-003, D-013, D-024, D-026, D-028, and D-029.
- Verified Angular 22 is actively supported and compatible with the workspace TypeScript 6.0 baseline.
- Ran formatting, diff, and local Markdown-link validation.

### Pending

- Promote PLAN-004's approved public contracts and diagnostics to SPEC-001.
- Implement and verify M4 only after that promotion.

## 2026-07-13 — ADR-008 committed

### Completed

- Committed ADR-008, D-027 promotion, SPEC-001 v0.1.9, and persistent-state updates on `develop`.
- Used repository identity `Rabassoft <ricard@rabassoft.com>`.
- Kept the commit local; no push was performed.

### Verification

- Formatting, diff, and local Markdown-link validation passed before commit.

### Pending

- Prepare and formally review PLAN-004 before implementing M4.

## 2026-07-13 — Reviewed M3 committed and D-027 resolved

### Completed

- Committed reviewed M3, its accessor-safety correction, and ADR-007 as `805308d`.
- Reviewed current official Angular APIs for dynamic inline components.
- Accepted ADR-008 selecting `ViewContainerRef.createComponent()` with creation-time input/output bindings and an explicit `EnvironmentInjector`.
- Promoted D-027 without implementing Angular or renderers.
- Updated SPEC-001 to Draft v0.1.9 and cleared the immediate architectural prerequisites for PLAN-004.

### Verification

- Confirmed the M3 commit attribution is `Rabassoft <ricard@rabassoft.com>`.
- Checked ADR-008 against ADR-007, Angular's programmatic rendering guide, and the current Angular API references.
- Formatting, diff, and local Markdown-link validation passed.

### Pending

- Draft and formally approve PLAN-004 before implementing M4.

## 2026-07-13 — Reviewed M3 and ADR-007 committed

### Completed

- Committed the reviewed M3 implementation, accessor-safety correction, fixtures, tests, SPEC updates, and ADR-007 resolution on `develop`.
- Used repository identity `Rabassoft <ricard@rabassoft.com>`.
- Kept the commit local; no push was performed.

### Verification

- Confirmed the complete 104-test acceptance suite passed before commit.
- Checked staged diff integrity and commit attribution.

### Pending

- Resolve D-027 through a dedicated architectural decision.
- Prepare PLAN-004 only after Angular instantiation is closed.

## 2026-07-13 — M3 reviewed and D-023 resolved

### Completed

- Reviewed the full uncommitted M3 diff against PLAN-003 and SPEC-001.
- Fixed a runtime robustness defect that could execute accessors in validator results, definitions, paths, scopes, or diagnostic parameters.
- Added regression coverage proving malformed accessor-shaped contracts return diagnostics without invoking getters.
- Accepted ADR-007 for deterministic scored renderer testers owned by framework adapters.
- Marked ADR-004 superseded and promoted D-023 without implementing renderers or Angular.
- Updated SPEC-001 to Draft v0.1.8 and reconciled its immediate-decision register.

### Verification

- Formatting, lint, type checking, tests, build, package smoke, diff, and local Markdown links passed.
- Confirmed renderer selection consumes normalized `FieldDefinition` and adds no framework dependency to the core.

### Pending

- Resolve D-027 for Angular dynamic renderer instantiation.
- Prepare and approve PLAN-004 before implementing M4.

## 2026-07-13 — M3 controlled runtime completed

### Completed

- Implemented discriminated controlled-runtime creation with source-schema validation access.
- Added immutable snapshots, dirty derivation, synchronous normalized validation, atomic external updates, and structural sharing.
- Added non-optimistic operation requests with sequential IDs and separate synchronous subscriptions.
- Added focus, blur, touched, validation visibility, scopes, listener isolation, idempotent unsubscribe, and disposal.
- Added 10 runtime conformance fixtures, focused unit tests, and package smoke coverage.
- Completed PLAN-003 and milestone M3 without adding Angular, renderers, persistence, async validation, or deferred capabilities.

### Verification

- `CI=true pnpm install --frozen-lockfile` passed.
- `pnpm format:check`, `pnpm lint`, and `pnpm typecheck` passed.
- `pnpm test` passed with 103 tests in 6 files.
- `pnpm build` and `pnpm test:package` passed.
- `git diff --check` and local Markdown-link validation passed.

### Pending

- Review and commit the completed M3 diff only when explicitly requested.
- Resolve D-023 and prepare the M4 Angular adapter plan before implementation.

## 2026-07-13 — PLAN-003 reviewed and approved

### Completed

- Formally reviewed PLAN-003 and closed exact diagnostic parameters, reasons, ordering, and fallback-message policy.
- Approved source-schema access, discriminated creation/subscription results, and listener-exception isolation.
- Promoted the approved runtime option contract to SPEC-001 v0.1.7.

### Verification

- Checked the plan against SPEC-001, completed M1/M2 contracts, ADR-005/006, and deferred scope.

### Pending

- Implement and verify M3 without expanding into Angular, renderers, async validation, or optimistic state.

## 2026-07-13 — Proposed PLAN-003 committed

### Completed

- Committed the proposed PLAN-003 and its persistent-state documentation on `develop`.
- Used repository identity `Rabassoft <ricard@rabassoft.com>`.
- Kept the commit local; no push was performed.

### Verification

- Formatting, diff, and local Markdown-link validation passed before commit.

### Pending

- Formally review and approve PLAN-003 before production code.
- Implement M3 only after closing its public contracts and diagnostics.

## 2026-07-13 — M2 reviewed and PLAN-003 proposed

### Completed

- Reviewed committed M2 commit `3347858` across contracts, implementation, diagnostics, fixtures, tests, and documentation.
- Found no functional defect, regression, or documentation conflict in M2.
- Drafted PLAN-003 for the complete framework-neutral controlled runtime milestone.
- Proposed explicit source-schema access for synchronous validation and isolated listener-exception reporting.
- Kept Angular, renderers, persistence, async validation, optimistic projection, nested objects, arrays, and deferred infrastructure out of scope.

### Verification

- `git show --check 3347858` passed and commit attribution is `Rabassoft <ricard@rabassoft.com>`.
- Reconciled PLAN-003 with SPEC-001 v0.1.6, completed PLAN-001/002, ADR-005/006, and the deferred-decisions register.
- Ran formatting, diff, and local Markdown-link validation for the plan documentation.

### Pending

- Formally review and approve PLAN-003.
- Promote approved public-contract changes to SPEC-001 before implementing M3.

## 2026-07-13 — M2 changes committed

### Completed

- Committed the completed M2 implementation, fixtures, tests, and documentation on `develop`.
- Used repository identity `Rabassoft <ricard@rabassoft.com>`.
- Kept the commit local; no push was performed.

### Verification

- Confirmed the complete M2 acceptance suite passed before committing.
- Checked the staged diff and commit attribution.

### Pending

- Review the committed M2 diff.
- Prepare PLAN-003 without implementing M3.

## 2026-07-13 — M2 root immutable operations completed

### Completed

- Promoted PLAN-002's runtime diagnostic contract to SPEC-001 v0.1.6.
- Added and exported operation, expectation, metadata, and result contracts.
- Implemented pure root-only `applyOperation()` and `applyFormOperation()` utilities.
- Added strict shape, path, form membership, type compatibility, expectation, accessor-safety, and immutable cloning behavior.
- Added 27 operation conformance fixtures, focused unit tests, and built-package smoke coverage.
- Completed PLAN-002 and milestone M2 without introducing runtime state or deferred capabilities.

### Verification

- `CI=true pnpm install --frozen-lockfile` passed.
- `pnpm format:check`, `pnpm lint`, and `pnpm typecheck` passed.
- `pnpm test` passed with 82 tests in 4 files.
- `pnpm build` and `pnpm test:package` passed.
- `git diff --check` and local Markdown-link validation passed.

### Pending

- Review and commit the completed M2 diff only when explicitly requested.
- Propose and approve PLAN-003 before implementing the controlled runtime.

## 2026-07-13 — PLAN-002 formally reviewed and approved

### Completed

- Reviewed PLAN-002 against SPEC-001 v0.1.5, ADR-005, ADR-006, the deferred-decisions register, and the implemented M1 contracts.
- Defined safe handling for target accessors and required-member accessors without invoking caller code.
- Closed malformed-path validation, minimum FormDefinition shape, reason values, and diagnostic cutoff/order behavior.
- Added the missing accessor diagnostic and test coverage requirement.
- Marked PLAN-002 Approved without implementing M2 production code.

### Verification

- Checked public contracts, root-only scope, structural sharing, diagnostic safety, fixture coverage, and acceptance commands.
- Confirmed nested objects, arrays, runtime state, business validation, and other deferred capabilities remain excluded.
- Ran formatting, diff, and local Markdown-link validation for the review changes.

### Pending

- Promote PLAN-002's approved diagnostic contract to SPEC-001.
- Implement and verify the approved M2 increment.

## 2026-07-13 — M1 and PLAN-002 changes committed

### Completed

- Committed the completed M1 compiler increment, architecture documentation updates, and proposed PLAN-002 on `develop`.
- Used repository identity `Rabassoft <ricard@rabassoft.com>`.
- Kept the commit local; no push was performed.

### Verification

- Re-ran the frozen install, formatting, linting, type checking, tests, build, and built-package smoke test before committing.
- Checked the final diff, local Markdown links, and common credential patterns.

### Pending

- Review and explicitly approve PLAN-002 before implementing M2.
- Push the local `develop` commits only when explicitly requested.

## 2026-07-13 — PLAN-002 proposed

### Completed

- Confirmed that both M2 operation utilities are limited to one string root-property path segment.
- Defined the operation result contract, including exact input-reference preservation on failures and successful no-ops.
- Updated SPEC-001 to Draft v0.1.5 to make those M2 boundaries normative.
- Drafted decision-complete PLAN-002 with contracts, validation order, immutable behavior, diagnostics, fixtures, and acceptance criteria.
- Kept nested objects, arrays, runtime state, validation, adapters, and other deferred capabilities out of scope.

### Verification

- Checked PLAN-002 against SPEC-001 v0.1.5, completed PLAN-001, and the deferred-decisions register.
- Confirmed that no M2 production code was added.
- Ran formatting, diff, and local Markdown-link checks for the documentation changes.

### Pending

- Review and explicitly approve PLAN-002.
- Do not implement M2 before that approval.

## 2026-07-13 — M1 minimal compiler completed

### Completed

- Promoted PLAN-001's diagnostic contract to SPEC-001 v0.1.4.
- Created the native pnpm workspace and `packages/core` package named `@rabassoft/schema-engine`.
- Added TypeScript, ESLint, Prettier, Vitest, ESM build output, declarations, and package smoke testing.
- Implemented `compileFormDefinition()` with deterministic diagnostics, immutable outputs, strict root/field parsing, UI text precedence, ordering, and numeric visual options.
- Added 30 complete conformance fixtures and 10 focused unit tests.
- Completed PLAN-001 and milestone M1.

### Verification

- `CI=true pnpm install --frozen-lockfile` passed.
- `pnpm format:check` passed.
- `pnpm lint` passed.
- `pnpm typecheck` passed.
- `pnpm test` passed with 40 tests in 2 files.
- `pnpm build` passed.
- `pnpm test:package` passed.
- Verified 30 expected conformance results and zero runtime dependencies.
- `git diff --check` and local Markdown link validation passed.

### Pending

- Review and commit the completed M1 diff only when explicitly requested.
- Propose and approve PLAN-002 before implementing immutable operations.

## 2026-07-13 — PLAN-001 approved

### Completed

- Approved PLAN-001 after its formal review.
- Authorized the compiler-only M1 implementation.
- Kept runtime, validators, Angular, renderers, persistence, and deferred capabilities out of scope.

### Verification

- Confirmed PLAN-001 has no remaining implementation decisions.
- Confirmed accepted ADR-005 and ADR-006 are its normative prerequisites.

### Pending

- Promote the approved diagnostic contract to SPEC-001.
- Implement and verify the compiler-only increment.

## 2026-07-13 — PLAN-001 formal review completed

### Completed

- Reviewed PLAN-001 against SPEC-001, ADR-005, ADR-006, and the first-prototype restrictions.
- Added the missing `test:package` root-script requirement.
- Made duplicate/unknown UI order behavior deterministic.
- Prevented compatibility diagnostics below invalid field-schema branches.
- Replaced unsafe diagnostic value capture with scalar-or-type descriptors.
- Expanded conformance fixtures for UI keys, required, patterns, and invalid UI values.
- Kept PLAN-001 in Proposed status pending explicit approval.

### Verification

- Checked diagnostic codes, severities, parameter shapes, and document paths.
- Checked fixture coverage against the compiler pipeline and accepted ADR policies.
- Confirmed no workspace or compiler code was created.

### Pending

- Review and explicitly approve PLAN-001.
- Commit and push the review documentation only when explicitly requested.

## 2026-07-13 — Repository setup state recorded

### Completed

- Recorded Git initialization, ignore policy, GitHub connection, commit attribution, and remote branch setup in persistent project state.
- Created a documentation-only commit on `develop`.
- Did not push the new documentation commit.

### Verification

- Confirmed only `STATUS.md` and `WORKLOG.md` changed after the initial baseline.
- Confirmed the documentation diff passes `git diff --check`.
- Confirmed `develop` is ahead of `origin/develop` after the commit.

### Pending

- Review and approve PLAN-001 before compiler implementation.
- Push the documentation commit only when explicitly requested.

## 2026-07-13 — Remote branch strategy completed

### Completed

- Pushed local `main` to `origin/main` at `a324d83`.
- Configured local `main` to track `origin/main`.
- Set `main` as the GitHub default stable/deployment branch.
- Kept `develop` as the checked-out integration branch tracking `origin/develop`.

### Verification

- Confirmed remote `main` and `develop` both point to `a324d83`.
- Confirmed both local branches track their matching upstreams.
- Confirmed GitHub reports `main` as the default branch.

### Pending

- Commit the persistent-state updates currently on `develop`.
- Review and approve PLAN-001 before compiler implementation.

## 2026-07-13 — Remote push state verified

### Completed

- Verified `origin/develop` exists at `a324d83` and local `develop` tracks it.
- Verified local `main` also points to `a324d83`.
- Identified that `origin/main` has not been pushed.
- Identified that GitHub selected `develop` as the default branch.

### Verification

- Compared local refs with `git ls-remote`.
- Queried the GitHub repository default branch.

### Pending

- Push `main` and change the GitHub default branch to `main` to match the documented workflow.
- Commit the persistent-state update after the remote branch setup is complete.
- Review and approve PLAN-001 before compiler implementation.

## 2026-07-13 — Initial commit attribution corrected

### Completed

- Configured the repository-local Git identity as `Rabassoft <ricard@rabassoft.com>`.
- Amended the initial commit to replace its author and committer identity.
- Realigned local `main` and `develop` to the amended commit.
- Did not push either branch.

### Verification

- Confirmed author and committer name and email on the amended commit.
- Confirmed `main` and `develop` reference the same commit.
- Confirmed the working tree is clean on `develop`.

### Pending

- Push `main` and `develop` only when explicitly requested.
- Review and approve PLAN-001 before compiler implementation.

## 2026-07-13 — Initial baseline and develop branch created

### Completed

- Reviewed the initial documentation snapshot and common credential patterns.
- Created the initial commit on `main`.
- Created local branch `develop` from the initial baseline and switched to it.
- Documented `main` as stable/deployment-ready and `develop` as the development integration branch.
- Did not push either branch.

### Verification

- Confirmed ignored files were excluded from the commit.
- Confirmed `main` and `develop` reference the same initial commit.
- Confirmed the working tree is clean on `develop`.

### Pending

- Push `main` and `develop` only when explicitly requested.
- Review and approve PLAN-001 before compiler implementation.

## 2026-07-13 — Private GitHub repository connected

### Completed

- Cancelled the authentication flow for the incorrect `Ricard-Rabasso` account.
- Authenticated GitHub CLI as `rabassoft`.
- Created the private repository `rabassoft/schema-engine`.
- Configured `https://github.com/rabassoft/schema-engine.git` as `origin` for fetch and push.
- Did not create or push a commit.

### Verification

- Confirmed GitHub reports `rabassoft/schema-engine` with `PRIVATE` visibility.
- Confirmed the local `origin` fetch and push URLs.
- Confirmed the local branch remains `main` with no commits.

### Pending

- Review the untracked files and create the initial commit when explicitly requested.
- Review and approve PLAN-001 before compiler implementation.

## 2026-07-13 — Initial Git ignore policy added

### Completed

- Added `.gitignore` entries for macOS metadata, dependencies, build/test output, tool caches, local environment files, debug logs, and IDE-local metadata.
- Kept the package-manager lockfile, `.env.example`, shared configuration, and conformance fixtures trackable.
- Did not stage or commit files.

### Verification

- Verified representative ignored paths with `git check-ignore`.
- Confirmed `.DS_Store` no longer appears in `git status`.
- Confirmed representative trackable paths are not ignored.

### Pending

- Review the untracked documentation set before creating the initial commit.
- Review and approve PLAN-001 before compiler implementation.

## 2026-07-13 — Git repository initialized

### Completed

- Initialized an empty Git repository with `main` as the initial branch.
- Left all project files untracked.
- Did not create a commit or configure a remote.

### Verification

- Confirmed the directory is a Git work tree.
- Confirmed the current branch is `main`.
- Confirmed the repository has no commits.

### Pending

- Decide whether to add a `.gitignore` before the initial commit.
- Review and approve PLAN-001 before compiler implementation.

## 2026-07-13 — Compiler-only plan proposed

### Completed

- Confirmed pnpm, a native workspace, `packages/core`, Vitest, and the public package name `@rabassoft/schema-engine`.
- Confirmed the object-parameter compiler API and root required/optional members.
- Accepted ADR-006 to record the package boundary and supersede the pre-SPEC package name.
- Updated SPEC-001 to Draft v0.1.3 with the approved compiler input and root optionality.
- Drafted decision-complete PLAN-001 with behavior, diagnostics, fixtures, implementation sequence, and acceptance commands.
- Confirmed that no workspace or production code was created.

### Verification

- Checked PLAN-001 against SPEC-001, accepted ADR-005 and ADR-006, and deferred decisions.
- Checked deterministic diagnostics, no-partial-result behavior, and first-prototype scope.
- Checked local Markdown links.

### Pending

- Review and approve PLAN-001.
- Do not create the workspace or implement `compileFormDefinition()` before approval.

## 2026-07-13 — ADR-005 accepted

### Completed

- Formally reviewed ADR-005 against SPEC-001 and the deferred-decisions register.
- Replaced the ambiguous semantic-keyword test with an explicit initial keyword classification.
- Clarified that ADR-005 does not decide how the source schema reaches `SchemaValidator`.
- Accepted ADR-005.
- Updated SPEC-001 to Draft v0.1.2 and removed dialect selection from its open decisions.
- Removed dialect selection from the deferred register's next decisions.

### Verification

- Checked the accepted ADR against SPEC-001 diagnostic and compilation contracts.
- Checked consistent ADR status, SPEC version, next action, and local Markdown links.
- Confirmed that no compiler code or monorepo was created.

### Pending

- Propose and approve a compiler-only implementation plan for `compileFormDefinition()`.
- Do not begin implementation before that plan is approved.

## 2026-07-13 — ADR-005 drafted

### Completed

- Approved the working policy for unknown JSON Schema keywords and missing `$schema`.
- Drafted ADR-005 with Draft 2020-12 as the reference dialect.
- Defined deterministic diagnostic codes and severities for dialect and keyword compatibility.
- Preserved external validation and the first-prototype subset boundaries.

### Verification

- Reviewed ADR-005 against SPEC-001 and the approved policy.
- Checked the ADR index, handoff, and project status for consistent next actions.
- Checked local Markdown links.

### Pending

- Formally review and accept ADR-005.
- Do not implement `compileFormDefinition()` before ADR-005 is accepted.

## 2026-07-13 — Documentation conflicts normalized

### Completed

- Kept SPEC-001 at Draft and synchronized its index at v0.1.1.
- Reserved global ADR-005 for the JSON Schema dialect and compatibility policy.
- Corrected stale documentation paths.
- Flagged conflicting pre-SPEC ADRs for later review without changing their decisions.
- Clarified that references to the planned dialect ADR as `ADR-001` in the historical entry below now refer to `ADR-005`.

### Verification

- Checked active references to the planned dialect ADR.
- Checked the SPEC status and version across canonical project documents.
- Checked referenced documentation paths.

### Pending

- Draft and review ADR-005.
- Do not implement `compileFormDefinition()` before ADR-005 is accepted.

## 2026-07-13 — Codex handoff prepared

### Completed

- Consolidated SPEC-001 v0.1.1.
- Added the deferred-decisions register.
- Added repository instructions for Codex.
- Identified ADR-001 as the next architectural deliverable.

### Verification

- Documentation reviewed by the project owner.
- ZIP integrity verified.

### Pending

- Draft and approve ADR-001.
- Do not create the monorepo before ADR-001 is approved.
