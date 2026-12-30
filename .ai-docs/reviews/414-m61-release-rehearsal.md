# Review 414 — M61 local release rehearsal

2026-12-30 on develop at d4515d4 with uncommitted changes under [PLAN-063](../plans/063-control-visibility.md). See the [operator guide](../releases/0.7.0.md) for the remaining gates.

## Reviewed publication files

| Archive                                   |  Bytes | SHA-256                                                            |
| ----------------------------------------- | -----: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.7.0.tgz         | 610306 | `585c65ff11d961d6279abea8a05965ab7dddac53311cd59902d6443d4fea12f7` |
| rabassoft-schema-engine-angular-0.7.0.tgz | 245941 | `7754ca48798fe9505de0046cc322ab25b34490276b1b03c3d49d06d3e6e6a027` |

The evaluated ZIP matched [Review 412](412-m61-final-pair.md), including both original archives. The local copies matched the ZIP members directly. The new archives retain all 214 core and 239 Angular paths and modes. In each README the only change removes the local verification paragraph. All 451 remaining files match byte for byte, including manifests, JavaScript, declarations, sources, CLI and licenses. The original delivery remains intact.

The [descriptor](../../scripts/release-target.mjs) pins the two sizes and both SHA-256 and SHA-512 digests. Only M61 is active. The [manual workflow](../../.github/workflows/npm-publish.yml) has SHA-256 `222e74607f4333ffbbc838208cb497f007263bc00de0a0ee3eb522ef6361bc2d`. Verification is read-only. Only the environment-gated stage job requests OIDC, for core then Angular under next.

## Reproduction and safeguards

- Node 22.23.1, pnpm 10.28.2 and npm 11.18.0. A workspace pack and a separate offline checkout with the same local changes and a frozen installation without lifecycle scripts produced byte-identical archives. The CLI help was checked locally.
- Each of two offline rehearsals produced identical candidate evidence and ran four offline npm stage dry runs, one per archive from the checkout and one from a neutral directory, with an empty user config and an unreachable local registry. Workflow policy, 62 release tests, 25 public repository tests, 11 inventory and CLI tests, build and release audit passed.
- Checked SHA256SUMS, sizes, SHA-512 digests and integrity. The verifier rejected both original ZIP tarballs against the new evidence. Preparation refused to overwrite existing output. All previous descriptors match their original values. Both historical 0.5.0 and 0.6.0 pairs still passed with their own protected source evidence and failed with M61.
- The local evidence has baseCommit d4515d4c8f41ac44f96c2e49ded08e2301e25d69 and a null sourceCommit. Both roles failed the protected-source check as required. Rebuild from clean approved main and compare both archives directly before any future staging.
- Fresh offline strict installations with Angular 22.0.6 and 22.3.4 each resolved one shared core. Using the new tarballs with the original verification fixtures, both passed the explicit verifier, wrong-version rejection, probe, strict compilation, 78 handoff and 321 regression tests (overlapping suites), and 60 Chromium trials of four consecutive inputs. Five producer-12 outputs were identical after regeneration.

## Workspace verification

All 2,058 workspace tests and 59 Chromium reference cases passed (31 Angular, 19 Standard and nine React). Builds, lint, types, package checks, frozen source rebuilds, React checks, reference boundaries, snippets, formatting, documentation and repository policy passed. The existing Angular budget, bare import, Ajv and Standard chunk warnings remain. npm rejected both mixed 0.6.0 and 0.7.0 pairs with ERESOLVE on the exact core peer.

The [consumer verdict](413-m61-final-integration.md) covers the earlier ZIP. This rehearsal did not access the registry, modify rb-template, dispatch a workflow, publish, move tags, commit or push.

## Independent review

The complete independent pass against d4515d4 closed with **zero findings and zero outstanding requests**. The reviewer compared the ZIP members directly, including timestamps and modes, verified the three packs, digests and evidence, checked historical descriptors against HEAD, and reviewed the workflow, tests, guide and reports. The reviewer repeated 60 tests, workflow policy, documentation and diff checks and inspected the workspace and browser results.
