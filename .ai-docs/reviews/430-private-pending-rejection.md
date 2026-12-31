# Review 430 — Private 0.10.0-rc.7

The local pair corresponds to M69 on develop at `bfb6289edff7e7e0c51801185d35b0590f90c8c4`. [Review 429](429-pending-rejection.md) records the implementation, fixes and workspace verification for [SPEC-067](../specs/067-pending-rejection.md). The comparison is [RC.6](428-refocus-candidate.md) at `0ff0a9b`. This handoff is independent of the consumer verdict on RC.6.

## Delivery

The ZIP includes both local tarballs, SHA256SUMS, instructions, a consumer checklist and runnable tests. Two builds produced identical tarballs. Two ZIP assemblies matched. All 42 extracted files match the handoff directory. Both manifests set private to true and omit publishConfig. Angular requires the exact core version. The source manifests, registry workflow and published versions are unchanged.

| File                                            | SHA-256                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.10.0-rc.7.tgz         | `851bf511216b0bf9f1fa88c643c3ca0f34e3b709f1cec57033d4818d7aa0b4f3` |
| rabassoft-schema-engine-angular-0.10.0-rc.7.tgz | `264e476aff8d43d0a8f8fb4e692854ec302b911cbb7ef14f4d5f159d921014cd` |
| schema-engine-0.10.0-rc.7.zip                   | `e79594c18fa072530b9566e14237235602be33340c4443df5d3a09ecbe3f9644` |

Both inventories match RC.6. Core differs only in the candidate version in its manifest and README. Angular differs in the manifest, README, four source files and their generated outputs. All 450 source and distribution files match the workspace and the two installations. The original RC.6 ZIP and both tarballs retain their recorded hashes.

## Verification

Node 22.23.1. Installed directly from separate ZIP extractions with strict peer resolution on Angular 22.0.6 and 22.3.4. Each resolved a single shared core and passed the following checks.

- Strict Angular compilation, installation and definition probes, the stock fixture, 370 candidate tests, 309 retained RC.6 tests and 120 additional tests from four retained consumer suites. The suites overlap.
- CLI checks and byte comparisons with the five saved producer 12 definitions and both RC.6 regenerations. The configured definition uses producer 13.
- Ten packaged Node checks, 240 keyboard scenarios and 26 lifecycle scenarios in Chromium. The six other browser scripts passed. A separate Chromium probe with both controls corrected an incomplete decimal to the rejected number. Navigation remained blocked before paint, the second proposal was distinct and refusing it restored the accepted value.
- The five-route production model on Angular 22.0.6 reproduced 76,330 gzip bytes without navigation and 78,097 with navigation for the selected route. Both are 20 bytes below RC.6. Without navigation, full-form routes grew by 491–492 bytes. These measurements exclude the application and definitions.

A temporary copy of the earlier consumer fixture at 1bdb8dc with its existing numeric patch passed 270 tests on Angular 22.3.4. The product form test matched its original. No consumer repository edits. The current integrated rbTable size, typing cost and full template browser suite remain for the consumer. Other browsers and assistive technology were outside this run.

## Independent review

The independent reviewer checked all 42 ZIP entries, the 224 core and 244 Angular package files and the retained RC.6 hashes. Rebuilding the extracted sources with TypeScript 6.0.2 and Angular compiler 22.0.6 reproduced both distributions including maps. The reviewer also repeated the ten packaged Node checks.

The independent reconstruction also reproduced both tarballs and the ZIP byte for byte. The archive review closed with zero findings and no unresolved change requests.
