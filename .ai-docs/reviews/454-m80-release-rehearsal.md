# Review 454 — M80 offline release rehearsal

2027-01-01 on develop over `38385182c2c0afe62a160399117805c940beeafd`. [Consumer acceptance](453-final-011-integration.md) covers the exact [review 452](452-final-011.md) delivery. See the [operator guide](../releases/0.11.0.md) for reproduction and later gates.

## Scope and identity

M80 is the last change to shipped code. M81 and M82 concern the private example. The Git tree for `packages/` is `8562bde68d095e51db2f6d5e55f0a781c3bf9afe`. Phase A kept it unchanged. No package rebuild or repack was used.

The [active descriptor](../../scripts/release-target.mjs) pins the exact archives, byte lengths, SHA-256 and SHA-512. Both approved tarballs and all 46 files of the original delivery matched the ZIP. Its SHA-256 is `35ce37b6c6b083f5115aa90695dcda2879c9f88d00b140abf7d53f9644b1e91e`.

| File                                       |   Bytes | SHA-256                                                            |
| ------------------------------------------ | ------: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.11.0.tgz         | 623,346 | `f91aeb6df2acf29554272ecd2b5bd68fa20a260a57c24c4457d0428563711dd0` |
| rabassoft-schema-engine-angular-0.11.0.tgz | 288,882 | `223d6bf409b0088534d3e98ad3671f21ff8cb74c9d75338434831b087d36802a` |

The [reviewed workflow](../../.github/workflows/npm-publish.yml) has SHA-256 `9647250ddc2b3e821be735b6ec9a4bd54ceefdaf5e562e60b98758bff13a8e97`. Its only changes are the descriptor and version. The manual trigger requires the exact protected main commit. Verification has read-only access. Only the stage job can request OIDC under the protected environment. The two stages use `next`, core first. Each npm decision is separate. Promotion to `latest` requires separate authorization, Angular first.

## Local evidence

- The first disposable clone of develop received the workflow, tooling and root scripts as an uncommitted patch. The offline frozen installation used Node 22.23.1, pnpm 10.28.2 and npm 11.18.0. Lifecycle scripts were disabled.
- The security audit inspected the checkout and authenticated copies of both archives. All four dry runs used empty npm user configuration, offline mode, disabled scripts and an unreachable loopback registry. Each file was tested from the checkout and a neutral directory.
- Retained local copies are in `.release/rehearsal-m80-3838518/`. The SHA-256 of `candidates.json` is `09d504d088d07ebc46d07b7d143e50737f456057325079a50fae46037a3a95e6`. The two tarballs passed byte comparisons, SHA-256, SHA-512 and integrity checks. The recorded base commit is the one above. The source commit is null by design.
- Both roles failed the protected-source check as required. The local input option was rejected under GitHub Actions. The rehearsal refused to overwrite existing output. A one-byte change preserving file length was rejected independently for each role. Historical rehearsal evidence for M59, M61, M62 and M69 still validates under its own descriptor and fails under M80.
- Two isolated offline installs from the rehearsed pair each resolved one core and all 473 installed files matched, with Angular 22.0.6 and 22.3.4. Both passed the producer 12 and 13 probes, strict compilation, 470 distinct tests and ten controlled editing tests. The browser and transfer results remain those in reviews 452 and 453.
- A second fresh clone ran the entire local rehearsal block in the guide. Both tarballs, SHA256SUMS and candidates.json matched the retained evidence byte for byte. All 22 shell blocks passed syntax checks in sh, Bash and zsh. The live procedures were not run.
- The guide includes the ZIP’s manifest alongside the three installation scripts because the bundled verifier reads the version from that file. A separate minimal offline consumer passed these steps with both reviewed tarballs and the Angular peers. The operator commands were checked against the installed npm 11.18.0 CLI.

## Review and next gate

The first independent pass confirmed the workflow permissions and identified an outdated release link in the private candidate guide. It now points to the 0.11.0 procedure. Published installation instructions still pin 0.10.0.

After formatting the workflow policy test, a third disposable clone repeated the guide and produced the same four files. All 72 release tooling tests and 25 public repository tests passed. Workflow policy, security, lint, formatting, documentation links and diff checks passed. The entire original handoff and its external receipt remained intact.

The final independent review closed with zero findings and no unresolved requests. It covered the complete diff, workflow pin, current and historical controls, consumer verdict, all three rehearsals, installed files, operator guide and project records. The reviewer repeated the installation checks and both probes in all three test projects, the policy and readiness tests, and the guide syntax checks.

The next decision is whether to commit this phase. Integration, protected main CI and evidence, npm authentication and publisher checks, dispatch, staging, approvals and tag changes remain separate. No commit, push or live release action.
