# Review 373 — Selected item editor and shared preparation

28 December 2026 on local develop. [SPEC-040](../specs/040-selected-item.md), [ADR-054](../adrs/054-selected-item.md) and [PLAN-044](../plans/044-selected-item.md) cover M42. The [integration example](../project/SELECTED-ITEM.md) documents the two ownership modes.

## Findings and corrections

- A section reported a missing entry when Angular dismantled a removed selection from the leaves upwards. Defer the release check for a selected host until its lifecycle is known. Continue auditing claims on live containers.
- A mapped control wrote its local signal before the effect could deliver the write. Rebinding in the same turn lost the final text. Forward selected writes synchronously via the editor-owned buffer, compare to the current runtime presence and isolate reconciliation by key. Test a rapid edit, a return to the original text, and a final edit immediately before switching.
- The application already groups validation issues by column and removes their document prefix. Accept relative paths by default and use explicit document mode for full validation arrays. Exercise both, owner-level issues, translation replacement and removal of outdated errors. Keep known column types in documents with a string index signature.
- The first timing pass after static preparation still spent about 161 ms on the full 1,000-row fixture. Reuse unchanged items only across adjacent builds of one runtime. Require the same index, current and baseline references, identical field interaction and no collection issues in either build. Rebuild on every other path. Keep membership and strict expectations live.

## Measurements

Run [the script](../../scripts/benchmark-selected-item.mjs) with Node 22.23.1 and `--expose-gc`. Medians of three alternating runs against the prior .5 core and workspace core. Each row has 60 editable fields. Edit the last row after warm-up. Full builds the normal form. Selected uses a manually sliced runtime on M41 and the neutral session on M42. Both apply to the whole document. No DOM, real validator or persistence is included. Each pair is M41 → M42.

| Mode     | Rows |     Wall ms/edit | Apply ms/edit | Process CPU ms/edit | Sampled allocation KiB/edit | Retained heap KiB |
| -------- | ---: | ---------------: | ------------: | ------------------: | --------------------------: | ----------------: |
| Full     |    1 |    0.840 → 0.192 | 0.606 → 0.007 |       1.585 → 0.459 |                  1506 → 526 |       1276 → 1180 |
| Full     |   30 |    5.236 → 1.464 | 0.521 → 0.025 |       6.369 → 1.894 |                16048 → 3909 |       1449 → 1430 |
| Full     |  100 |   16.240 → 4.884 | 0.521 → 0.048 |      20.735 → 6.878 |               52147 → 12797 |       3924 → 3938 |
| Full     | 1000 | 167.650 → 59.201 | 0.815 → 0.324 |    179.463 → 66.232 |             504148 → 118302 |     34480 → 34607 |
| Selected |    1 |    0.703 → 0.184 | 0.523 → 0.010 |       1.154 → 0.416 |                  1498 → 527 |         417 → 434 |
| Selected |   30 |    0.670 → 0.174 | 0.494 → 0.017 |       1.090 → 0.417 |                  1508 → 550 |         394 → 401 |
| Selected |  100 |    0.812 → 0.191 | 0.580 → 0.038 |       1.069 → 0.435 |                  1544 → 571 |         365 → 331 |
| Selected | 1000 |    0.949 → 0.441 | 0.772 → 0.283 |       1.287 → 0.636 |                 2033 → 1035 |         360 → 303 |

Apply includes extracting the selected result on M42. CPU counts all process threads. Allocation is a separate V8 sampling pass including collected objects. The heap delta after forced GC includes warm-up, caches and JIT variance. Transient allocations fall. Retained memory has no consistent reduction. A full document still incurs identity scans, validation and snapshot indexing.

On the complete consumer schema, the same core-only harness measured 1.96 → 0.31 ms per edit with manual single-row projection and 8.26 → 1.65 ms with all 30 rows. The selected manual path spent 1.61 → 0.02 ms in apply. These are medians of three runs of 200 edits after 100 warm-ups. A local Chromium check using the new directive and native Angular controls verified rapid writes, the same label input across selection, incomplete number isolation, focus, removal and zero diagnostics. Median synchronous selection plus Angular tick was 1.5 ms over 50 switches after ten warm-ups. This excludes paint, custom controls and the application preview.

## Repeated full review

- Rechecked the private compiler registry, shared descriptor view, static indexes, fresh manual inspection, strict operations and cross-runtime isolation. Verified the complete consumer definition has 762 reachable objects, all frozen. No application values enter the shared preparation.
- Rechecked identity before and after moves, removal, external conflicts, hidden data, typed drafts, relative and document issues, baseline changes, cross-row validation, focus, renderer reuse and text isolation. The workspace tests retain the previous form contracts. No consumer schema, fixtures or application code enter the repository.
- The four supplied earlier cases and the original full-schema probe passed. The third-round script still reports the two expected layout diagnostics for section columns and dotted paths. Those are M43 work. The native browser measurement cannot determine the consumer comparison with JSON Forms.

- Workspace compilation, types, lint, formatting, 1,728 tests, 59 reference Chromium journeys, package smoke consumers, frozen offline source rebuilds, exact packed inventory, reference boundaries and snippets passed. The isolated Angular copy passed 15 checks including the guide, the existing controls and two real selected-item cases. These checks are independent of the consumer's comparison protocol.
- Angular exceeds the reference initial warning budget by 117.95 kB and reports Ajv CommonJS. Standard retains a chunk warning. No package split was attempted.

The repeated end-to-end pass found zero outstanding M42 findings. No release, commit, consumer repository change or new private pair.
