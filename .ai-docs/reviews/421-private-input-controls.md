# Review 421 — Pending input candidate

2026-12-30 on develop at e472944 with uncommitted changes. The 0.8.0 documentation reached develop via [PR 52](https://github.com/rabassoft/schema-engine/pull/52). [PR 53](https://github.com/rabassoft/schema-engine/pull/53) was open at the time of this review after [CI 52820183056](https://github.com/rabassoft/schema-engine/actions/runs/52820183056). M63 is outside that PR. No npm changes.

## Handoffs

[PLAN-065](../plans/065-input-validation.md) produced 0.9.0-rc.1. The ZIP contains the paired private archives, SHA256SUMS, instructions, probes and regression tests. Source manifests and the protected target remain on 0.8.0.

| Candidate | File    | SHA-256                                                            |
| --------- | ------- | ------------------------------------------------------------------ |
| rc.1      | core    | `442586e559ab6218debc951660fe2b7b4aa45babc0ef3bf4e1cc19d0b9d2f205` |
| rc.1      | Angular | `2453db5b1b7ad3f675c79f7b9dec3aac903894d03fb7052f99f6e2bbcc036046` |
| rc.1      | ZIP     | `ac778854e480600be375f5c3a0163d9943818f7ea571a45a0cba52949ade51a6` |

## Verification

The local packs and ZIP reproduced byte for byte. Angular 22.0.6 and 22.3.4 each passed 124 ZIP tests and a separate overlapping suite of 321. Chromium covered seven Spanish keyboard and blur sequences and 60 repetitions of four immediate inputs per version. Five existing CLI artifacts remained byte-identical. The local review corrected wizard and transformed control fixtures and found no remaining M63 issues.

The selected route including Angular Forms measured 76,876 gzip bytes, up 598 from the [0.8.0 reference](419-m62-final-pair.md). The isolated JS result was 61,320 bytes. The local model excludes application code and definitions. Integrated size and consumer acceptance remain pending.
