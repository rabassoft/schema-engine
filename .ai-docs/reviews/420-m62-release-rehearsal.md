# Review 420 — M62 local release rehearsal

2026-12-30 on develop at c73ee04 with local changes under [PLAN-064](../plans/064-field-inspection.md). See the [operator guide](../releases/0.8.0.md) for all later gates.

## Scope and evidence

The original ZIP and both tarballs matched [Review 419](419-m62-final-pair.md). The loose archives matched the ZIP members directly. The rehearsal reused both files without rebuilding or repacking. Package sources, manifests, READMEs and delivery files remain untouched.

| File                                      |  Bytes | SHA-256                                                            |
| ----------------------------------------- | -----: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.8.0.tgz         | 617263 | `cb86b643b779e449980155a012c24f8d498dd16fe760731aef674e5dd1f3dd66` |
| rabassoft-schema-engine-angular-0.8.0.tgz | 245986 | `50d91f1c098dae5928d403c79e5aeb79396a60725cb03098e0e2a646fd63416e` |

The [descriptor](../../scripts/release-target.mjs) pins the two lengths, SHA-256 and SHA-512 digests. The [manual workflow](../../.github/workflows/npm-publish.yml) has SHA-256 `667e5eeb7dddcd8746eaa62abefc7981837088510ef913d3d630879d941d3276`. Only M62 is active. The verification job remains read-only. Only the stage job can request OIDC under the approved environment. Staging and individual approvals remain core first, under next. Promotion requires a separate decision, Angular first.

## Local verification

- A fresh local clone received the proposed changes on top of `c73ee04a857121ce25b2415414f11b5755c76fc9`. Node 22.23.1, pnpm 10.28.2 and npm 11.18.0 ran with offline dependencies and frozen installation without lifecycle scripts. The CLI usage was checked locally.
- The security audit checked the repository and the two authenticated archives. Four offline npm stage dry runs passed with empty user configuration and an unreachable loopback registry, one per file from the checkout and one from a neutral directory.
- The retained copy is `.release/rehearsal-m62-c73ee04/`. Its `candidates.json` has SHA-256 `85a32811a961b69223b51d6c3323c96d7821613efa5e63cba42d1ea2352e0a85`. The two archive byte comparisons, SHA-256, SHA-512 and integrity checks passed. Both roles failed the protected-source check as required. This mode always records a null sourceCommit and is refused in GitHub Actions. Generate new evidence from the approved clean main commit before dispatch.
- The rehearsal rejected a same-size modification to each input and refused to overwrite an existing output directory. All previous descriptors matched the originals, including the historical M61 identities. Local M59 and M61 rehearsal evidence still validated.
- Strict offline installations of the rehearsal archives with Angular 22.0.6 and 22.3.4 each resolved one shared core and passed the verifier, probe, strict template compilation and 102 ZIP tests. The broader runtime and browser results remain in Review 419. The [RC.2 integration](418-m62-rc2-integration.md) covers the candidate only. Confirmation of the final consumer run remains pending.

## Review

The independent full review closed with zero findings and zero outstanding change requests. It checked the complete diff, the original ZIP and both archives, the clone, retained evidence, historical release guards, dry runs and clean installs.

All 66 release tooling tests, nine workflow policy tests and 25 public repository tests passed. Workflow policy, documentation, formatting, lint, repository policy and diff checks passed. The first lint run lacked generated declarations in the new clone. For the repeat, core and Angular distributions came from the verified archives and the remaining internal distributions from the existing workspace. No packages were rebuilt. All 23 shell blocks in the guide passed syntax checks. The production build and live steps remain for the later approved source.

No commit, push, workflow dispatch, real staging, npm approval or tag change.
