# Review 407 — M59 release rehearsal

2026-12-29 on develop at 2d850a9 with uncommitted changes under [PLAN-061 phase A](../plans/061-field-restoration.md). The [operator guide](../releases/0.6.0.md) keeps the external integration decision and future approvals separate.

## Frozen input

The ZIP supplied to the owner for Claude matched [Review 406](406-m59-final-pair.md), SHA-256 `c787cefa44aeea4f6ff864a6e5d53614abf5af89c062800350cfbb30ee85f220`. Both files were extracted from the verified ZIP and also matched the original local copies. Neither package directory changed.

| Archive                                   |  Bytes | SHA-256                                                            | Direct comparison |
| ----------------------------------------- | -----: | ------------------------------------------------------------------ | ----------------- |
| rabassoft-schema-engine-0.6.0.tgz         | 603795 | `16e2d5b70b6697ac7e9227a0afc8bde29ecc1d429be1147a9e938e8616b782a0` | Identical         |
| rabassoft-schema-engine-angular-0.6.0.tgz | 243028 | `d2b04759ab03689afe785f5e4dd13d1816acdf6fac5dcb14b6f7f89fedfda790` | Identical         |

## Local preparation

- The [descriptor](../../scripts/release-target.mjs) pins exact bytes, SHA-256 and SHA-512 for the two MIT archives. Angular pins core 0.6.0. Historical M58 evidence retains its own source, version and integrity checks. Only M59 is selected by the local workflow.
- Reviewed the entire [manual workflow](../../.github/workflows/npm-publish.yml) and pinned its SHA-256 to `e8e0b761ef3cdcc56ee60101f5820d7fb8c34de3f76fe15fbbe9eeddb913be63`. It keeps protected main, exact source, read-only verification and the environment-gated stage job. Only the latter requests OIDC. The order is core then Angular under next.
- Used a separate local copy and offline frozen installation with Node 22.23.1, pnpm 10.28.2 and npm 11.18.0. The preparation command checked workflow policy, release tooling, public repository policy, package inventory and release audit. Both archives passed offline npm stage dry runs from the workspace and a neutral directory using an empty user config and an unreachable local registry.
- Compared every byte of both rebuilt archives with the extracted originals. Verified SHA256SUMS, candidate sizes, SHA-512 and integrity. The tooling refused to overwrite the previous rehearsal. The previous delivery stayed outside the rehearsal directory.
- The evidence records baseCommit `2d850a9a5f28dad4344012caf874b20430400f9a` and a null sourceCommit. The tarball verifier rejected it as protected-source evidence. Repeat from the exact clean approved main commit before any future staging.

## Regression checks

The workspace passed 2,029 tests, builds, types, lint, package checks and the reference snippet and boundary checks. The rehearsal passed 59 release tooling tests, 25 workflow and public repository tests and 11 inventory and CLI tests. Isolated offline reconstruction of both rehearsed packages verified declarations, exports and behavior. The two retained 0.5.0 archives passed verification using their original clean M58 evidence and main SHA. Selecting M59 against that same evidence failed for each role.

No remote dispatch, registry staging, approval, publication, alias change, commit or push was performed. The final consumer result, trusted publisher recheck and all live decisions remain pending.

## Independent review

The complete independent review against 2d850a9 closed with **zero outstanding findings**. The reviewer checked the complete workflow and its pinned digest, the descriptor selection, historical verification, scripts, tests and documentation. Both rebuilt files were compared directly with their ZIP members and local originals. Size, SHA-256, SHA-512 and integrity matched. The reviewer repeated 18 tests and verified both historical 0.5.0 files with their original evidence.
