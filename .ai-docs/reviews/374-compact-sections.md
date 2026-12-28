# Review 374 — Compact sections and private trial

2026-12-28 on local develop. [SPEC-041](../specs/041-compact-sections.md), [ADR-055](../adrs/055-compact-sections.md) and [PLAN-045](../plans/045-compact-sections.md) cover M43. The contract, design and sequence were reviewed before implementation against the existing local presentation, controlled edition and selected-item rules.

## Corrections

The previous candidate produced a missing children warning for a compact section and an unknown node warning for a descendant. Reusing the grid reader initially reported a synthetic child segment for a string item and repeated the same location twice for an object/descendant overlap. Preserve authored locations and the first conflicting occurrence in both orders. Regression tests also cover the literal-name collision, nested metadata precedence, invalid spans, getter-free inspection, missing siblings, manual copies and deeper paths.

The standalone Angular test environment needed explicit input metadata. Exercise the classic input in the workspace and a required signal input in a compiled isolated consumer. Corrected the test row type and removed an unnecessary assertion. Aligned the accepted specification header with the documentation checker. Repeated all applicable checks after corrections.

## Final complete pass

- Rechecked coverage, overlap and literal precedence in the compiler and exact-reference membership in manual definitions. Compact sections retain ordered children, sizing, owner keys and descriptor-only capture. Array identities, wizard membership, structured shapes and full operation addresses are unchanged. Existing React and Standard projection paths use the original nodes and may stack entries.
- Rechecked visibility, retained outlet claims, native and registered sections, locale changes, selected edits and reordering. Both earlier layouts and the supplied seven-section layout compiled on the complete unchanged schema. The two third-round cases, four earlier cases, real 3- and 30-column probes and 17 isolated Angular 22.3.4 checks passed against the extracted private pair.
- The private browser test exercised the real 30-column document in Chromium using Angular native controls. Three inputs before switching, focus, incomplete number isolation, component reuse and removal passed without diagnostics. Median synchronous selection plus Angular tick was 1.0 ms across 50 switches after 10 warm-ups. It excludes paint, custom controls and preview. The independent synthetic core harness measured 0.25 ms for one row and 1.39 ms for 30, including 0.01 and 0.02 ms for strict application. The same script on .5 measured 0.77 and 7.27 ms. These are local observations.
- Workspace build, recursive types, lint, formatting, 1,736 tests, package consumers, exact inventory, offline source rebuild, clean installation with Angular 22.0.6, mismatched peer rejection, 59 reference Chromium journeys, reference boundaries, snippets, docs, links and diff checks passed. Verified SHA-256 after extracting the final ZIP. The [manifest](../../scripts/local-lab-candidate.json) selects the private pair. No consumer data or uploads.
- Holding imports constant, minified ESM ES2022 with esbuild 0.28.1, external Angular/RxJS/tslib and gzip level 9 measured 120,612 / 120,781 / 124,245 bytes on .4 / .5 / .6. The selected imports on .6 measured 125,613 bytes. The 85 kB goal remains open. The Angular reference is 122.27 kB above its warning threshold and reports Ajv CommonJS. Standard retains a chunk warning. The template comparison and modular distribution are separate work.

The repeated full M43 pass closed with zero outstanding findings. No commit, push or publication.
