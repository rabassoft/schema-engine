# Review 438 — Private candidate preparation and verification

2027-01-01. [SPEC-071](../specs/071-private-candidates.md), [ADR-085](../adrs/085-private-candidates.md), [PLAN-076](../plans/076-private-candidates.md) and [operator guide](../../scripts/candidate/README.md).

## Scope

M73 adds workspace tooling over develop at `775fdf6`. The current consumer handoff is still the [M72 private pair](437-input-selection.md#local-delivery). The rehearsal used `0.10.1-rc.2` as a disposable input in temporary copies only. Nothing was handed off, reserved in the primary checkout, committed or published. The 0.10.0 release target, protected workflows and package trees are unchanged.

## Reproduction

Two local clones of develop with uncommitted tooling overlaid began without a candidate store. Both installed the frozen workspace offline with lifecycle scripts disabled. The workspace uses Node 22.23.1 and pnpm 10.28.2. The CLI built into fresh temporary directories and used the locked compiler and archive tools. It recorded the actual base commit and dirty status. The two ZIPs compared byte for byte. A separate ZIP reader confirmed all 43 entries, CRCs, file sizes and hashes. The identities below describe the rehearsal only.

| Artifact      | SHA-256                                                            |
| ------------- | ------------------------------------------------------------------ |
| Core          | `d8dfcccbc8fc69b33c8a6b6bc556c1469a37cfeb250ab3ecbb8685ab1ee4f001` |
| Angular       | `c4f3e67e4bf7c63a40630e5dfb7401e1601cf9c1dcc16b514f578edaf1bc1009` |
| Temporary ZIP | `1078bba5258b654afa9213757fb0b783ae0cb208bbc4246e838d9ccaa3b9700b` |

An isolated rebuild using the original version reproduced both M72 tarball hashes. Comparing the temporary version against M72 showed identical membership, modes and contents across 224 core files and 244 Angular files after normalizing only the prerelease string in the two manifests. Runtime delta is zero bytes. The original ZIP and both archived M72 tarballs still match review 437.

## Failure paths and review

The initial consumer run exposed a missing Node type context and two file-based conformance suites that cannot read local fixtures under a simulated browser URL. Their generated tests use the Node environment and explicit types. The other suites keep happy-dom. The consumer imports public package entries and reuses the repository tests.

The review exposed a special filename missed by a plain object inventory, a linked receipt and a missing output store that could prevent writing the failure report. Negative cases reproduced those failures before correction. Additional checks cover invalid versions, existing destinations, ZIP drift, skipped and duplicate cases, failure propagation and transfer ceilings. Repeating the preparation command rejected an existing version and preserved its bytes. Altering a copied probe stopped verification before npm installation. The local report identified the failed inventory and marked subsequent checks unexecuted.

## Installed candidates and transfer

Both rehearsals passed all 35 mandatory checks, including the final ZIP recheck. Their evidence matched, including the resolved lock hashes. Each installed pair shared one core and passed strict compilation, public entry points and producer 12 and 13 probes. Per Angular version (22.0.6 and 22.3.4), the runner passed 370 consumer tests, 10 Node checks, 115 historical Chromium checks, 240 keyboard cases, 63 lifecycle cases and 67 selection cases on each of Chromium, Firefox and WebKit.

The production model used the installed tarballs with Angular 22.0.6 and gzip 9. All six deltas from M72 were zero bytes. The bundler reported unused imports in generated Angular chunks.

| Navigation | Selected | Ceiling | Product | Combined |
| ---------- | -------: | ------: | ------: | -------: |
| Off        |   76,336 |  76,350 | 163,665 |  166,921 |
| On         |   78,099 |  78,117 | 165,401 |  168,675 |

The optional rbTable step was recorded as `not-run` in both reports. Tests exercised the external evidence format, digest mismatch, missing data and both ceilings.

## Workspace checks

The nine workspace projects passed 2,337 tests. The tooling passed 10 candidate tests, 12 controlled editing tests, 69 release tooling checks and 25 public repository tests. The build, type checks, package smoke checks, isolated source rebuilds, workflow checks, reference snippet and boundary checks, lint, formatting, public repository policy, documentation and diff checks passed.

During the offline rehearsal npm warned about three environment settings inherited from pnpm (`npm-globalconfig`, `verify-deps-before-run` and `_jsr-registry`). They did not prevent installation. Recheck compatibility before changing the npm major version.

The complete follow-up review covered preparation, collision handling, inventory and receipt validation, consumer fixtures, scenario identities, both CLI paths, failure reporting, measurement boundaries and operator documentation. It found no outstanding issues after the corrections. This was a local review by the implementer.

## Verification boundaries

The controlled editing and selection fixtures use synthetic data. The optional consumer report is associated by ZIP SHA-256 and checks both rbTable budgets. No new integrated rbTable size, consumer timing, real customer inputs, Safari or assistive technology results are claimed. Claude's original M72 evaluation is independent of this rehearsal. The local store prevents reuse only while the reservation or an artifact remains. Separate machines need coordination.
