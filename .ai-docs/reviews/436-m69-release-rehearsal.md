# Review 436 — Local 0.10.0 release rehearsal

2026-12-31 on develop at `607f2e4bb61f841cd1bb3194778a23040d4f0b6e` with local phase A changes. The [operator guide](../releases/0.10.0.md) covers the separate publication steps.

## Inputs and target

The ZIP and both archives matched [Review 435](435-final-010.md). Extracted delivery files matched their ZIP members byte for byte. The original delivery stayed in place. The rehearsal used copies of the reviewed archives without rebuilding or repacking.

| File                                       |  Bytes | SHA-256                                                            |
| ------------------------------------------ | -----: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.10.0.tgz         | 626443 | `f3b0909716cacd3c01e039a699c02a65455fec3fd4d8c041ec034fb1a39ce870` |
| rabassoft-schema-engine-angular-0.10.0.tgz | 273230 | `5e419c2bc7a39f1a95452247d99f60b31ba580941bb17a561c0db6d83307eb24` |
| schema-engine-0.10.0.zip                   | 997266 | `8fbbd3712c4f2a6470be23b8dd8ab508646bb5327abd296e91ba51fc5a4ef9de` |

The [descriptor](../../scripts/release-target.mjs) pins the two package names, versions, lengths, SHA-256 and SHA-512 digests. M69 is the last package milestone in this release. M70 and M71 changed the reference application and documentation. M62 and the older MIT pairs remain available for historical evidence checks.

The [manual workflow](../../.github/workflows/npm-publish.yml) has SHA-256 `0a13c55bde59424f19ea2a2eaf58e9995bee96a98d4e2987eb36d515a5c2f019`. Compared with the previous workflow, only the release identifier and package version changed. Verification retains read-only permissions. Only the stage job can request OIDC under the protected environment. The workflow stages core before Angular under `next`. Each approval and the later promotion of `latest` require separate decisions.

## Local verification

- A clean local clone of develop received the workflow, root scripts and tooling changes as an uncommitted patch. The frozen offline install used Node 22.23.1, pnpm 10.28.2 and npm 11.18.0 with lifecycle scripts disabled.
- The security audit checked tracked files and both authenticated archives. All four offline stage dry runs passed against an unreachable loopback registry with empty user configuration, once per file from the checkout and again from a neutral directory.
- The retained copy is `.release/rehearsal-m69-607f2e4/`. Its `candidates.json` has SHA-256 `1580d6dc4b30739e39885fa303ddf69cad2fe1d2707a728a660724eef8ef4319`. Both files passed direct comparisons, SHA-256, SHA-512 and integrity checks. Historical M59, M61 and M62 rehearsal evidence also validated.
- Both roles failed the protected-source check as required. Local reuse always records a null sourceCommit. GitHub Actions rejected the local option. The rehearsal refused to overwrite an existing output directory and rejected same-size changes to either input.
- Fresh offline installations of the rehearsal archives with Angular 22.0.6 and 22.3.4 each resolved one shared core. All 468 installed files matched their package entries in each project. The installation verifier, both probes, strict Angular compilation, 370 bundled tests and ten controlled editing unit tests passed on each version. See Review 435 for the earlier browser and size checks. The [consumer verdict](434-rc7-integration.md) covers the corrected RC.7 only.
- All 69 release tooling tests and 25 public repository tests passed, including nine workflow policy tests. Local npm CLI help and the syntax of all 23 shell blocks in the guide were checked.

## Review and next gate

The independent full review closed with zero findings and zero unresolved requests. It checked the complete diff, the workflow pin, historical controls, input files, rehearsal and installation evidence. It repeated the workflow policy tests, installation verifier, probes, controlled editing unit tests and guide syntax checks. Documentation, public repository policy, workflow policy, formatting, lint and diff checks passed.

A second fresh local clone ran the guide's entire offline rehearsal block. Its two tarballs, checksum list and candidates.json matched the retained rehearsal byte for byte. All 42 original delivery files and the ZIP retained their initial digests.

Confirm the final consumer verdict against the exact delivery before integration. Generate fresh protected-source evidence from the approved clean main commit before dispatch. No commit, push, workflow dispatch, real staging, npm approval or tag change.
