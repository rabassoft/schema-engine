# Review 463 — M84 offline release rehearsal

2027-01-01 on develop over `21f01dd30f0f5b8154902614713c7853a32d69f8`. The [RC.1 verdict](461-rc1-integration.md) covers the implementation. Claude’s verdict on the exact [final delivery](462-final-012.md) is pending. See the [operator guide](../releases/0.12.0.md) for reproduction and later gates.

## Scope and identity

M84 is the last change to shipped code. M85–M88 concern the private example and repository support. The Git tree for `packages/` is `e9145a3b34b00dd09d1b741ee7e79bb725379da3`. Phase A kept it unchanged. No package rebuild or repack was used.

The [active descriptor](../../scripts/release-target.mjs) pins the two filenames, lengths and SHA-256 and SHA-512 digests. Both tarballs matched the delivery in review 462. The ZIP, all 47 files and the external receipt agree. Its SHA-256 is `22989fef9d94080640b7f8f6ea0a2d5148d3e2f418d44d68a69f46e8a82b90a7`.

| File                                       |   Bytes | SHA-256                                                            |
| ------------------------------------------ | ------: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.12.0.tgz         | 623,440 | `7a035e9432cf5dcbe4b912a0cdea38724db2bf54cefa69feda35f5bf8509784d` |
| rabassoft-schema-engine-angular-0.12.0.tgz | 294,387 | `9828201bff0af862046da2283eabec5a9921a5eaed8e4c1f6e06780152c665c5` |

The [workflow](../../.github/workflows/npm-publish.yml) has SHA-256 `563dcee5f0d5f6f25d1d050ec85ccbc00a128aa342ed29968b8007ef450cd4e5`. It differs from the previous workflow only by identifier and version. The manual trigger requires the exact protected main commit. Verification is read-only. Only the stage job can request OIDC under the protected environment. The two stages use `next`, core first. Each approval is separate. Promotion to `latest` requires separate authorization, Angular first.

## Local evidence

- Disposable clones of develop received the workflow, tooling and root scripts as an uncommitted patch. The first sandboxed installation could not access the cached Angular build archive. Using the local cache, frozen offline installation succeeded with Node 22.23.1, pnpm 10.28.2 and npm 11.18.0. Lifecycle scripts were disabled.
- The security audit inspected the checkout and verified copies of the archives. Each rehearsal ran four offline simulations, once per file from the checkout and once from a neutral directory, with an empty user configuration, scripts disabled and an unreachable loopback registry.
- The retained copy is in `.release/rehearsal-m84-21f01dd/`. The SHA-256 of `candidates.json` is `e3e8ae1a78607aef37bb6beb8f446c6071fdf5423f7984a8b5295149cce5e125`. Both files passed byte, digest and npm integrity checks. The recorded base is the commit above. The source commit is null by design.
- Both roles failed the protected-source check as required. The local input option was rejected with the GitHub Actions flag. Reusing the existing output directory failed safely. A one-byte change preserving file length was rejected independently for each role. Historical evidence for M59, M61, M62, M69 and M80 still validates under its own descriptor and fails under M84.
- Two clean offline installs from the rehearsed pair each resolved one core and all 473 installed files matched, with Angular 22.0.6 and 22.3.4. Both passed producer 12 and 13 probes, strict compilation, 505 tests and ten fast checks. A separate minimal consumer passed the installation check and both probes using the four files specified in the guide. Browser and size results remain those in reviews 461 and 462.
- A second fresh clone ran the entire local block from the guide. Both tarballs, SHA256SUMS and candidates.json matched the retained evidence byte for byte. All 22 shell blocks passed syntax checks in sh, Bash and zsh. The live procedures were not run.

## Review and next gate

The tests for the new target, aliases and workflow failed with the old M80 configuration. With M84 active, 75 release tests and 25 public repository tests passed in both rehearsals. M80 remains available to verify historical evidence.

The final independent review closed with zero findings and no unresolved requests. It covered the workflow and permissions, the guide, the project records, both rehearsals, historical evidence, the original ZIP and all three installations. The reviewer repeated the installation checks and probes and inspected the suite logs. Lint, formatting, security, workflow policy, public repository policy, documentation and diff checks passed.

Record the consumer verdict for the exact final ZIP before integration. A separate decision is required to commit. Integration, protected main CI and evidence, npm authentication and publisher checks, dispatch, staging, approvals and tag changes remain pending.
