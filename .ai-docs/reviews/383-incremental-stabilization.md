# M49 — Angular corrections and private .15 review

2026-12-28 on local develop. Follow-up to [review 382](./382-incremental-projection.md) under [SPEC-047](../specs/047-incremental-projection.md), [ADR-061](../adrs/061-incremental-projection.md) and [PLAN-051](../plans/051-incremental-projection.md).

## Findings and corrections

1. A rejected runtime replacement preserved the previous view and also forwarded a pending correction from the old draft. The binding now invalidates outstanding feedback at the start of replacement. The last accepted view survives rejection and a successful new creation reports its own correction.
2. Reusing an equivalent issue could mask a changed translation callback. List and row projections track the translator revision and compare the resulting ordered messages. Two tests cover an unchanged error at the same locale during an unrelated edit.
3. Parent row actions and labels skipped resolver dependencies on fields and signals. Recompute from the current item and preserve equal resolved texts, as for child rows. The size matrix now edits the original document with stable peer references.

All four regression cases failed on installed .14 and passed on installed .15. Separate reproductions covered valid and invalid replacements, original and restored draft feedback, simultaneous translation and document changes, dynamic labels and signal updates.

## Full repeat review

The complete repeat pass found zero remaining findings or change requests within M49. Reviewed factual and projected trees, index agreement, parent and child reuse, position, issue equivalence and clearing, immutable input boundaries, baseline changes, inactive focus and rule reversal. Checked Angular row models, resolver dependencies, locale, positions, equal translations and ordered errors. Rechecked exact starts, synchronous and later corrections, invalid replacements, stale validation, confirmed navigation, typed fixtures, package boundaries and the application-owned debounce.

- Build, 1,820 workspace tests, recursive type checks, lint, package checks, eight CLI and inventory tests, reference boundaries, snippets and 59 Chromium journeys passed. Angular build required running outside the restricted sandbox. The existing Angular initial budget warning (+155.20 kB), Ajv CommonJS warning and Standard chunk warning remain.
- The [private pair](../../scripts/local-lab-candidate.json) passed offline clean consumption and source reconstruction with the full pnpm store. Verified exact peers, private flags, hashes, extracted ZIP, strict template compilation, the two expected type errors and 104 installed tests across 11 specs. Chromium also passed both item entry points and three wizard variants. The .14 delivery remains unchanged.
- The table probes passed for 3 and 30 columns. The three other editor probes passed. The CLI checked the four .14 definitions before regenerating identical bytes. Core dist is identical to .14. No schema, producer, format, dependency, licence or template change.
- With stable child references in the alerts editor, TestBed recorded one changed child model, one changed child snapshot and zero changed child text objects for each of 2, 20, 50 and 100 conditions. The .15 isolated route measured 78,230 gzip bytes with esbuild 0.28.2, plus 7,285 for the definition. The 85,515 subtotal is 23 above .14 and 515 above the production goal. Production CPU, integrated gzip and the consumer's scenario suite remain external measurements.

Changes remain uncommitted on develop. No push or publication.
