# Review 401 — M58 local preparation for 0.5.0

2026-12-29. [PLAN-060](../plans/060-release-preparation.md) under [SPEC-056](../specs/056-release-preparation.md) and [ADR-070](../adrs/070-release-preparation.md). The working tree is based on develop at de113ca. [Review 400](400-final-integration.md) covers the original M57 integration. This review covers the repacked local pair.

## Package identity

| Package                          |   Bytes | SHA-256                                                            |
| -------------------------------- | ------: | ------------------------------------------------------------------ |
| @rabassoft/schema-engine         | 596,798 | `d3868d79ba6a145896a17d70c93c63a1e850838936f9d58dad5e792394a57987` |
| @rabassoft/schema-engine-angular | 239,397 | `2d7c52ec9a93b2661a8fd6288d10d039c62ebfbe8c36db3f8de02305f2294d7c` |

The previous hashes match [Review 398](398-local-final-pair.md). A member-by-member comparison found identical names and permissions, with unchanged bytes for 193 of 194 core files and 233 of 234 Angular files. Only the two README files changed. The 81,804-byte rbTable measurement therefore applies to the same executable code. The external template was left untouched.

## Independent review and corrections

1. The registry check required both packages immediately after the first approval. It now supports a clearly marked partial core check under next, with full pair evidence bound to the reviewed SHA. The default still checks both packages.
2. Presence of registry metadata could be mistaken for verified provenance. The command now identifies pending checks. The [operator guide](../releases/0.5.0.md) requires signature verification and inspection of the attested subject, repository, workflow, ref, commit and authorized run before moving on.
3. Repeated arguments could silently select the first value. The shared parser rejects duplicate, bare and empty value options. The partial flag also rejects repetition or an assigned value.

The independent reviewer repeated the full implementation and operational review against de113ca, including the new regressions, workflow, package comparison and rejection of local evidence without a clean SHA. The repeat found zero unresolved findings.

## Local verification

- The frozen offline rehearsal reproduced both tarballs, SHA256SUMS and candidates.json byte for byte in a separate checkout. The descriptor pins both SHA-256 and SHA-512. npm 11.18.0 reported matching integrity and sizes in four dry runs with no credentials, offline in workspace and neutral directories. Node 22.23.1 and pnpm 10.28.2 were used.
- Release tooling passed 55 tests, public repository and workflow policy 25, and CLI and artifact checks 11. The source audit retained the original contact and accepted the two recorded capitalizations of the author name. Sharing the synthetic list fixture removed a false address match without changing the audit pattern.
- The workspace passed build, type checks, 1,995 tests, package checks and isolated frozen source reconstruction. The clean consumer rejected core 0.4.1. Chromium passed 31 Angular, 19 Standard and nine React journeys on a full repeat after an initial timeout waiting for the Angular configuration draft to become valid. No application or browser test was changed.
- A temporary copy of the M57 suite used the repacked pair. The frozen Angular 22.0.6 install and the separate 22.3.4 toolchain each passed strict compilation, declaration emit, 267 tests and 60 four-input sequences. Both loaders, stock validation, JSON values, wizard and rejection probes passed. Five producer 11 definitions matched RC.13 byte for byte. The matrices remained at 43, 6 and 10 of 45.

## Remaining authority

The local candidates.json has a null sourceCommit. Provenance is a requirement for a future release. The rehearsal provides no evidence of a protected build, trusted publisher settings, registry availability, signatures or live provenance. Those checks and separate approvals remain mandatory. No remote operation, workflow dispatch, publication, tag change, commit or push was performed.
