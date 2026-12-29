# Review 376 — Mixed routes and private .8 delivery

2026-12-28 on local develop. [SPEC-043](../specs/043-artifact-freshness.md), [ADR-057](../adrs/057-artifact-freshness.md) and [PLAN-047](../plans/047-artifact-freshness.md) were prepared and reviewed before implementation.

## Corrections and repeated review

The single-entry .7 check missed a compiler dependency when a second entry used the root. Reproduced the leak with the full page present. Redirected both Angular executable bindings to the runtime entry and kept root type imports erased. Added the shared graph checks for the minimal and five-symbol entries, including the positive compiler control on the complete page.

Profiled .7 and removed the redundant serialized graph copy before decoding. The first provenance implementation could inspect an input again after failed reflection. Skip that second attempt and preserve the original diagnostic and v1 fallback. Aligned the specification heading with the documentation parser. Repeated the full review after corrections across the contracts, public declarations, emitted imports, producer, decoder, diagnostics, helper, tests, distribution and documentation. Verified source mutation, order, options, aliases, legacy behavior, invalid records, bounded references, immutable admission, identities and strict operations. The final pass found zero outstanding findings or requested changes within M45.

## Verification

- Workspace build, recursive types, lint, formatting, 1,757 tests, package consumers, inventories, declarations, allowed and blocked paths, five helper and inventory tests, reference boundaries, 12 snippets, docs, links and diff hygiene passed. An independent temporary core run forced every successful compilation through JSON and loading, checking complete inputs for v2. All 1,095 tests passed in that run.
- A Standard navigation test timed out during overlapping builds. Reran the full set with stable distributions and no source changes. All 59 Chromium journeys passed (19 Standard, 31 Angular and 9 React). Angular reports an initial budget overrun of 126.39 kB and Ajv CommonJS usage. Standard retains a chunk size warning.
- Verified private [candidate checksums](../../scripts/local-lab-candidate.json), source rebuilds, clean Angular 22.0.6 installation and rejection of core 0.4.1. Both package sources and distributions matched the extracted ZIP. Checked SHA-256 again after extraction. Repeated generation, exact comparison, read-only rejection of reversed sections, six drift cases, previous four plus two cases and both complete schema probes on the extracted kit.
- 21 isolated Angular 22.3.4 tests passed including the two selection cases and actual 3- and 30-column configurations. Headless Chromium with the extracted pair exercised consecutive changes, focus, selection and removal. The native run also checked partial numeric input isolation. A temporary harness needed an explicit runtime alias for the new path. No application edits. Median selection and update time was 1.0 ms native and 0.6 ms with simple application controls, excluding paint, Spartan and preview.

## Measurements and limits

The independent two-entry reproduction with esbuild 0.28.1 and gzip level 9 measured 106,819 bytes on .7 and 73,502 bytes on .8. The lightweight route contained zero compiler bytes on .8. The [workspace probe](../../scripts/measure-selected-editor.mjs) measures reachable static chunks once, excluding Angular, RxJS and tslib. Five application imports measured 71,805 bytes standalone and 74,562 alongside the full page. Extracted .8 packages measured 71,813 and 74,563. Repeating the kit probes with esbuild 0.28.2 produced the same extracted sizes. The seven-section v2 JSON adds 7,285 gzip bytes (42,896 raw). The isolated total of 81,848 excludes consumer integration.

Node 22.23.1, five alternating processes per version and mode, median of 101 samples per process, then median across processes. Compilation rose from 0.86 to 1.19 ms with metadata capture. Loading including JSON parsing fell from 3.88 to 2.16 ms, or 2.36 ms checking the schema and 2.41 ms checking all inputs. Reuse a loaded definition. The separate producer reduces browser code and enables build checks. Compilation remains faster locally.

Recheck the application budget of 85,000 bytes, cost of generation and integration, 14 integrity tests, five changes and browser CPU in the consumer production build. Fingerprints detect accidental drift only. No private schema or customer values in the ZIP. No commit, push or publication.
