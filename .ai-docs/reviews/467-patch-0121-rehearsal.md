# Review 467 — Offline release rehearsal for patch-0121

2027-01-02 on develop over `ae3a174c488ee60f969b0b6871d3dbac166d76d1`. The [RC.1 verdict](465-rc1-integration-0121.md) covers the implementation. The verdict on the exact [final ZIP](466-final-0121.md) was pending at rehearsal time. See the [operator guide](../releases/0.12.1.md) for reproduction and later gates.

## Scope and identity

The [active descriptor](../../scripts/release-target.mjs) pins the two filenames, lengths and SHA-256 and SHA-512 digests for `patch-0121`. M84 remains available for verifying historical evidence. This patch is independent of the next functional milestone. Phase A preserved the Git tree for `packages/` at `0098df7177efcca006453a2425175713776b9833` and reused the delivery without rebuilding or repacking it.

The original ZIP, all 50 files including the manifest and the external receipt agree. Its SHA-256 is `0e37b07a37e15fc1c713479299b32e937547ba292dee7df3931f0d68bd5ed122`.

| File                                       |   Bytes | SHA-256                                                            |
| ------------------------------------------ | ------: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.12.1.tgz         | 623,464 | `a20dc7ac2a45b93e5314f738e08caa59fefe1a7e10bb01647f51f29f14a878b3` |
| rabassoft-schema-engine-angular-0.12.1.tgz | 295,105 | `899e303246815f7204d8a3c0a3c2655defa833021432634bb351aef127eeafc7` |

The [workflow](../../.github/workflows/npm-publish.yml) has SHA-256 `b2fd47e1aa6dc725b4e7cf0d66f78b3a03262e9079a8442e980264c9d95522b5`. Only the release identifier and version changed. The manual trigger requires the exact protected main commit. Verification is read-only. Only the stage job can request OIDC under the protected environment. Stage and approve under `next` in dependency order, core first, with separate approval for each. Promotion to `latest` requires a separate decision and starts with Angular.

## Local evidence

- Two fresh local clones of develop received the workflow, root scripts and tooling as an uncommitted diff. Both used frozen offline installation with lifecycle scripts disabled, Node 22.23.1, pnpm 10.28.2 and npm 11.18.0. The second clone ran the local shell block from the guide. All 22 shell blocks passed syntax checks in sh, Bash and zsh. The live procedures were not run.
- Each clone passed the security audit and four offline simulations. Each package was checked from the checkout and from a neutral directory using an empty user configuration, disabled scripts and an unreachable loopback registry.
- The retained copy is in `.release/rehearsal-patch-0121-ae3a174/`. Both tarballs, SHA256SUMS and candidates.json matched byte for byte between rehearsals. The SHA-256 of candidates.json is `1f992d76e7fb62ae46dc6e7b23a4ed4cd6fe8d2aac23603fac4f3feffd235c1f`. Both archives matched the originals, including their npm integrity values. The recorded base is the commit above. The source commit is null by design.
- The protected-source check rejected this local evidence for each role. The local input option failed under the GitHub Actions flag. Reusing the output directory was refused. A one-byte change preserving file length was rejected for each role. Retained evidence for M59, M61, M62, M69, M80 and M84 still validates under each respective descriptor and fails under patch-0121.
- Clean offline installs of the rehearsed pair each resolved one shared core and all 473 installed files matched, with Angular 22.0.6 and 22.3.4. Both passed producer 12 and 13 probes, strict compilation, 518 tests and ten fast checks. A separate minimal consumer passed the installation check and both probes using the four files specified in the guide. Browser and size results remain those in [review 466](466-final-0121.md).

## Review and next gate

The tests for the new target, aliases and workflow failed with M84 active. Both rehearsals passed 77 release tests and 25 public repository tests with patch-0121 active.

Independent review closed with zero findings and no outstanding change requests. The reviewer verified the 50 ZIP files, the workflow, historical contracts, both rehearsals, the guide and all 473 installed files in each of three consumers. The reviewer repeated the installation checks and both producer probes and inspected the suite logs. Lint, formatting, public repository policy, documentation and diff checks passed.

The [subsequent consumer review](468-final-0121-integration.md) accepted the exact final ZIP. Keep the delivery and package tree unchanged through integration and rebuild the evidence from protected main.
