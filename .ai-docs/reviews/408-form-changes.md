# Review 408 — M60 whole-document changes

2026-12-30 on develop at 0441d3a with local changes under [PLAN-062](../plans/062-form-changes.md), [SPEC-058](../specs/058-form-changes.md) and [ADR-072](../adrs/072-form-changes.md).

## Scope and independent review

The three core entries expose the same experimental query. Saved and current documents come from the owner. The six lists include changes outside the selected item. The M59 counter stays scoped to managed leaves. Angular APIs, producer 12 and release configuration remain unchanged.

The first independent pass found four issues. The second complete pass found zero issues and no unresolved requests after these corrections.

- A valid deeply nested definition could exhaust the call stack. Use a queue and test a managed leaf at depth 1,800.
- Repeated references could expand exponentially. Reuse completed copies within one comparison, detect cycles on active paths and track pairs during equality checks. Exercise distinct right-hand values sharing a left operand. Keep bounded scans independent of the copy cache.
- JSON diagnostics exposed an undeclared actualType. Return only the declared fields.
- Failure priority was unclear. Check JSON and root shape for both documents before comparing managed containers and identities. Exercise a malformed value alongside a baseline container mismatch.

An independent equality oracle ran 8,000 pairs with two identity levels. The repository suite includes a separate 1,089-pair equality matrix. Regression coverage includes inactive and omitted leaves, extra members, empty parents, null, signed zero, order, nested membership, missing and duplicate identities, literal keys, sparse arrays, accessors and cycles.

## Verification

Workspace build, type checks, lint, 2,053 tests, package checks, isolated offline source rebuilds, PLAN-040 inventories, reference snippets and boundaries passed. Chromium passed 31 Angular, 19 Standard and nine React tests. The 59 release tooling tests and workflow checks passed. Reference Angular still reports a budget warning (169.82 kB), bare imports and Ajv CommonJS. Standard retains a chunk warning.

Stock used the local template's schema, layout, strict policy, structured values and collection policies. The comparison matched the original sameColumns on 1,764 synthetic pairs from 42 cases including normalized, reordered and extended columns. The schema compiled with no diagnostics. This measures the function in isolation. Scalar comparison deliberately distinguishes positive and negative zero while JSON.stringify does not. Ambiguous identities also produce an incomplete report even if the two inputs serialize identically.

Node 22.23.1 medians in milliseconds from the installed candidate, using the stock schema and the ZIP benchmark. Each document contains seven properties per row including one nested decimal setting. One label changes in the second row. Time 60 calls after 20 warmups, excluding setup, cloning and rendering.

|  Rows | Shared unchanged rows | Detached copy | Target |
| ----: | --------------------: | ------------: | -----: |
|    50 |                 0.229 |         0.213 |    0.5 |
| 1,000 |                 3.415 |         4.510 |      5 |

## Transfer limits

Compare the frozen 0.6.0 build with the same model on develop without and with the query. Use pnpm size:item and pnpm size:routes with and without --changes for the Angular model. All values are gzip level 9 bytes. The last column compares the candidate including the query to 0.6.0.

| Selected route                                                 |  0.6.0 | RC unused | RC used | Delta |
| -------------------------------------------------------------- | -----: | --------: | ------: | ----: |
| esbuild, external Angular                                      | 64,451 |    64,505 |  65,326 |  +875 |
| Angular production, split routes, regular providers            | 78,500 |    78,535 |  79,354 |  +854 |
| Angular production, split routes, light selected provider only | 78,567 |    78,606 |  79,426 |  +859 |
| Angular production, split routes, both light providers         | 77,614 |    77,656 |  78,461 |  +847 |

A separate comparison against the archived build exposed an unconditional import of the new API in the measurement script. The script now skips that extra case for explicit pre-M60 inputs. Rerunning on the frozen checkout and the workspace reproduced the esbuild row. A separate comparison with both pairs extracted outside the workspace gave 64,427, 64,486 and 65,298 bytes respectively (+871). The extracted candidate dist trees matched the workspace byte for byte. Keep both inputs in the same build environment when comparing compressed outputs. The selected route excludes the compiler. The esbuild check confirms that the unused form-changes module is absent. Shared JSON utilities still add 35–42 bytes in the Angular split models without the import. The zero incremental byte target remains unmet there. Retain the shared-copy and equality safeguards. The models exclude application code and definitions. The real rbTable limits of 900 additional and 85,000 total bytes, per-key processing, code removed from draft.ts and the actual template integration require consumer measurements.

The final independent full pass after the measurement script correction reproduced both extracted measurements, checked the final ZIP, tests, documentation and evidence, and found zero issues or outstanding requests.

## Private handoff

Two independent packs matched byte for byte. The temporary manifests set private to true, omit publishConfig and pin the Angular peer to core 0.7.0-rc.1. The workspace manifests still describe 0.6.0. SHA-256 values for the local delivery follow.

| File                                           |  Bytes | SHA-256                                                            |
| ---------------------------------------------- | -----: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.7.0-rc.1.tgz         | 610303 | `8c6f8ed4dde1190b585766d64596bdc8bee2e05d3528d6f068fd7866f5ff00fb` |
| rabassoft-schema-engine-angular-0.7.0-rc.1.tgz | 243080 | `e599cbd3480e8835d3c15c09f7d681365e6df4df7cbd8d6bfd58b988e106d7be` |
| schema-engine-0.7.0-rc.1.zip                   | 879799 | `6e46fc152167571325cdd09fec1fde92383d9339a76bde47dcd55ee05349f8c6` |

The final ZIP adds the signed-zero note and probe. Both extracted archives passed offline strict-peer installations with Angular 22.0.6 and 22.3.4. Each resolved one core, passed the version check, rejected the wrong version, passed the loaded-definition probe, strict template compilation, 73 handoff tests, 317 regression tests and 60 Chromium repetitions of four consecutive inputs. CLI checks and byte comparisons preserved all five producer-12 outputs (781, 154, 134, 98 and 93 records). The original 0.6.0 archives and ZIP still match [Review 407](407-m59-release-rehearsal.md). No template edit, publication, commit, push or external delivery.
