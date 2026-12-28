# Review 379 — M42–M47 integration and private .11

2026-12-28 on local develop. Scope covers the full delta from 11030b7, including new sources, manifests, tests, tooling and documentation. [SPEC-045 v0.1.1](../specs/045-editor-scenarios.md) clarifies the integration boundaries. The owner authorized a local commit after a clean review. No push, publication or template changes.

## Reproduction and correction

The old suite passed despite seven integration failures. The new cases failed before the fixes. The full and lightweight Angular entries exhibited the same failures.

1. Switching alternatives could discard a concurrent change under an unchanged discriminator. Check outgoing key presence and value against the immutable proposal source. Only original runtime operations carry this association. Manually built or copied proposals require the original document in `expectedDocument` for deletion. Preserve unrelated edits and reject stale operations atomically.
2. Reuse literal-first candidate resolution for extended condition targets, including remaining dotted names. Prefer nested metadata to shorthand independently of declaration order.
3. Exclude hidden subtrees when deciding which issues are already represented in a selected editor. Check visible text and remove the summary when the owner is shown again.
4. Traverse reachable schema keywords and local references before external delegation. Reject cycles even behind unions and delegated constraints. Repeated references and example data are separate cases.
5. Preserve detached opaque schema metadata across structured list and map normalization and checked loads.
6. Finalize section conditions after owner-local layout fallback. Keep independent field rules.
7. Compute section and grid visibility through nested children. Check hide, show and hide again in Chromium.

During the repeat review, extended cycle coverage to document-local pointers, corrected the generic operation option for bound callers and fixed lint findings. Per [ADR-057](../adrs/057-artifact-freshness.md), producer 3 rejects older v2 artifacts that could retain incorrect rule targets or incomplete fragments. The wire version remains 2. Verified rejection against an actual .10 artifact and regeneration from unchanged inputs.

## Complete repeat review

- M42 and M43. Rechecked immutable shared preparation, identity-based operations, confirmation, selected projections, local texts, compact sections, ordered child resolution, labels and claims. Replayed both table fixtures and the first three rounds' probes.
- M44 to M46. Rechecked both Angular entries, blur feedback, omitted and hidden issues, public exports, split bundles, graph reconstruction, schema and request checks, order sensitivity and CLI checks. Repeated all 1,112 core tests with successful compilations passed through JSON serialization and loading in a temporary copy.
- M47. Rechecked external admission, editor rules, sibling lookup, wrappers, wizard validation and immutable cleanup. The strict 45-case matrix matches .10 byte for byte. External mode accepts 43 cases. The recursive case now reports the cycle directly. Verified all three application schemas through the installed CLI and the application probes.
- Workspace build, recursive type checks, lint, formatting, 1,783 tests, eight CLI and inventory tests, package checks, source rebuilds, clean consumers, reference boundaries, snippets, documentation and diff checks. Chromium passed 19 Standard, 31 Angular and nine React journeys. The installed pair passed 33 Angular and 12 core tests plus focused Chromium checks for both Angular entries. The standalone TestBed harness resets the module between tests.
- Verified the [private pair](../../scripts/local-lab-candidate.json), source and build correspondence, exact package inventories, checksums and extracted ZIP. With esbuild 0.28.2 the split selected route uses 77,320 gzip bytes without the compiler. The definition adds 7,285 for 84,605 bytes before application integration. The 85,000-byte production goal still needs measurement in the template. The Standard chunk warning, Angular initial budget warning (+152.46 kB) and Ajv CommonJS warning remain.

The final repeat pass across contracts, implementation, regressions, package boundaries, documentation and delivery found zero outstanding findings or change requests within M42–M47.
