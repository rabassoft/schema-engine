# Review 442 — M76 cold transfer of the selected editor

2027-01-01 on develop over `c3225ab`. [SPEC-074](../specs/074-route-transfer.md), [ADR-088](../adrs/088-route-transfer.md) and [PLAN-079](../plans/079-route-transfer.md).

## Approach

Rebuilding M75 reproduced [review 441](441-json-leaves.md#transfer). The remaining selected-route margin of 10 and 20 gzip bytes left little room for future fixes. The [optional profile](../../scripts/controlled-editing/README.md#production-route-profile) identifies which emitted modules are shared. Its attribution test covers a diamond, a dynamic import, an external edge and an input split across outputs.

The following numbers are uncompressed contributions on the selected route without links. Angular Forms and Signal Forms remain in the graph. Use complete gzip files for transfer decisions because compression depends on the surrounding code.

| Module               |    M75 |    M76 |
| -------------------- | -----: | -----: |
| nested-definition    | 42,651 | 40,738 |
| selection-runtime    | 31,851 | 30,981 |
| collection-runtime   | 20,399 | 14,136 |
| node-outlet          | 15,307 | 14,824 |
| collection-operation | 13,243 | 12,164 |

- Root and template admission share node inspection while retaining distinct allowed kinds, paths and diagnostics.
- Parent and child rows share projection, index issues by target and gather fields during tree traversal. Snapshot reuse still compares presence, baseline, interaction and validation. Child keys include the parent identity.
- Leaf edits and structural operations share descriptor-based traversal and immutable rebuilding. Action parsing collects every invalid path segment and strict operations stop at the first one.
- Both presentation levels use the same Angular outlet creation and teardown. No extra lazy boundary, registration or dependency was introduced.

## Transfer

The five-route production model uses Angular 22.0.6, the selection loader, item controls in both positions, changes and inspection. Count the static dependency closure of each entry, gzip level 9 per file. Combined counts a shared file once across entries. Application code and the definition belong to the separate pilot measurement.

| Cold JS, bytes |     M75 |     M76 | M75 with navigation | M76 with navigation |
| -------------- | ------: | ------: | ------------------: | ------------------: |
| Selected       |  76,340 |  74,755 |              78,097 |              76,486 |
| Forms          | 116,651 | 115,088 |             118,387 |             116,803 |
| Alerts         | 164,259 | 162,753 |             166,002 |             164,459 |
| Signup         | 164,259 | 162,753 |             166,002 |             164,459 |
| Product        | 164,232 | 162,725 |             165,975 |             164,432 |
| Combined       | 167,483 | 165,974 |             169,235 |             167,702 |

Selected saves 1,585 and 1,611 bytes, meeting both 1,500-byte goals. The 2,000-byte stretch goal remains 415 and 389 bytes away. Headroom against the unchanged model limits is 1,595 and 1,631. Neither product nor combined grew.

The retained rbTable production builds include the same definition (7,286 gzip bytes), Restore, counter and filter. The second also includes links and the issue list. The pilot runs on disposable copies of the previous integration. It does not certify the current template checkout.

| Pilot            |    M75 |    M76 | Saved |   Goal |  Limit |
| ---------------- | -----: | -----: | ----: | -----: | -----: |
| Restore          | 84,433 | 82,808 | 1,625 | 83,000 | 85,000 |
| Links and issues | 86,349 | 84,724 | 1,625 | 85,000 | 87,000 |

## Independent review

The first pass found three cases where inherited properties could change the result. All three failed in regression tests before the fixes.

- A child address could inherit `collectionPath` and collide with a same-named child in another parent. The row check now requires an own property.
- An inherited `field` could make an unknown target throw. Leaf resolution now returns an explicit success flag for both edits and interactions.
- A missing leaf could read an inherited `actual` getter. Every successful traversal now owns this member even for an absent value.

The second complete independent implementation review reported zero findings and no outstanding changes. It compared 3,371 cases against M75, including malformed nodes, descriptors, diagnostics, projections and updates. It also ran 308 core, 368 Angular and three transfer tests, with additional checks of cycles, duplicate reachability and mixed import edges.

The final independent pass covered the implementation, tests, closure documents, logs, transfer figures, benchmark medians and archive hashes. It reported zero findings and no unresolved change requests.

## Verification

Disposable rehearsal `0.0.0-rc.7601` after the fixes, ZIP SHA-256 `499043f5056d68c1cc0f91ae879642ecf3357f744089ec795e038870e66ddd34`. The prototype rehearsal before review was superseded. No release or consumer handoff. The [RC.2 archive](439-text-end-selection.md#private-artifacts) retains SHA-256 `785b55f0d821a8ee667e632bf22fadca39bdcb1d290a85dab88d70a7c991e297`.

Both installations matched the workspace build byte for byte across 86 core and 94 Angular JavaScript and declaration files. Package export maps and all six public entry declarations match M75. The candidate verifier inspected the archive and ran its consumer checks in separate temporary directories. The two retained builds passed 89/89 each in Chromium. The installed model reproduced the selected, product and combined figures across the two sets of seven production builds. Its built-in historical deltas use review 437. This report computes M76 savings against M75 instead.

Type checks in nine projects, lint, five package checks, isolated source rebuilds and 42 reference browser tests passed. The sandboxed Angular CLI build aborted on the first attempt and passed with local build access. Reference build warnings remain, including the 1.46 MB initial bundle against a 1.30 MB warning threshold and the Ajv CommonJS warning. These apply to the reference app, which is measured separately from the compressed route budgets.

Each of Angular 22.0.6 and 22.3.4 passed the installed producer 12/13 probes, strict compilation, 438 identified consumer tests, ten fast editing tests, 115 historical checks, 240 keyboard and 63 lifecycle cases. The selection suite passed 104 per engine on Chromium, Firefox and WebKit for each Angular version (624 total). The first definition check lacked the relative schema file in the temporary directory. Restoring the retained schema, verified against the pilot copy, allowed all five definitions to pass CLI check and regenerate byte-identically on both lanes. External validation notices remain for the corresponding schema fragments.

The initial concurrent run hit five deep-structure test timeouts during browser and build activity. Repeating the full workspace command with less contention and unchanged timeouts passed 2,378 tests in nine projects and 23 tooling tests. No skipped timeout cases or changes to the test limits.

## Selected edit timing

After the builds and browser suites finished, the [Node benchmark](../../scripts/benchmark-selected-item.mjs) ran in fresh processes with `--expose-gc`. Compare the rebuilt M75 core and the installed M76 core using pairs in base/new, new/base, base/new order. Each selected sample measures 100 edits following warmup. Medians in milliseconds per edit include application of the operation.

| Items | M75 wall | M76 wall | M75 CPU | M76 CPU |
| ----- | -------: | -------: | ------: | ------: |
| 1     |    0.179 |    0.165 |   0.373 |   0.322 |
| 30    |    0.183 |    0.169 |   0.422 |   0.420 |
| 100   |    0.194 |    0.186 |   0.404 |   0.357 |
| 1,000 |    0.463 |    0.447 |   0.698 |   0.682 |

No increase in median edit time was observed here. These small local samples do not establish a general speed improvement or measure browser latency. At 1,000 items median sampled allocations fell from 1,041 to 965 KiB per edit while retained heap rose from 355 to 406 KiB. Retention varied with sample size. No memory benefit is claimed.
