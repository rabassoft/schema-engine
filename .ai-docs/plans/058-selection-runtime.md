# PLAN-058 — M56 selection isolation and local candidates

Revision 0 approved on develop for autonomous delivery under [SPEC-054](../specs/054-selection-runtime.md) and [ADR-068](../adrs/068-selection-runtime.md). Baseline b021a3c and RC.11. No commit, push, publication or template changes.

1. Reproduce the RC.11 import graph in isolated and multi-route builds. Exercise portable load, strict operations and selected behavior with regression cases and check exported paths.
2. Share controlled execution and split full actions into a separate module. Bind Angular /item to the selected factory. Keep full forms and existing registrations intact. Provide an opt-in section/grid registration. Test defaults and missing capabilities.
3. Enforce module isolation, compare the single and five-route builds with Angular Forms and track cumulative costs. Retain the old imports for compatibility measurements. Measure metadata separately. Recheck the same five definitions, existing cases and CPU probes.
4. Update candidate versions, package checks, documentation and indexes. Run formatting, lint, type, workspace, browser, package, tooling, source reconstruction, link and diff checks. Produce matching local archives twice and compare. Verify clean installation, strict ngc and the installed suites.
5. Review the complete change and repeat after any corrections until clean. Record evidence and remaining limits. Check the extracted local ZIP, instructions, checksums and included comparison scripts. Ask the integrator to repeat the actual cold pilot measurement and functional comparison before a release decision.

## Completion

Completed locally on 2026-12-29 after [Review 395](../reviews/395-selection-runtime.md). The owner-approved follow-up under the same plan closes four compatibility findings in [Review 396](../reviews/396-selection-compatibility.md). RC.13 supersedes RC.12 locally. The external comparison in [Review 397](../reviews/397-rbtable-integration.md) confirms 81,799 gzip bytes including the definition, a 2,275-byte increase across five routes and stable interaction times. The owner subsequently authorized a local M56 commit on develop without pushing or publishing.
