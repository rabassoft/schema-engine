# M38 independent pre-delivery review

**Scope.** The review compared the M38 source and its local core and Angular
candidate against `74ac091`. It covered the accepted two-level collection
contract, existing single-level forms, all three reference surfaces and the
package boundary. The earlier validator-row study has separate ownership.

## Findings and regressions

| Area              | Finding                                                                                                                                                                                                                                                                         | Executable check                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operations        | A subscriber could change a pending insert or move by modifying its placement. Applying a child operation also read members of the caller's payload again after validation.                                                                                                     | [Two subscribers and descriptor reads](../../packages/core/test/nested-identified-runtime-actions.test.ts), [invalid metadata](../../packages/core/test/nested-identified-operations.test.ts) |
| Runtime           | Reporting an unmanaged child could hide a missing parent or omit the parent's index. A non-integer position from a validator could leave its issue absent from both the child and the collection.                                                                               | [Availability of all seven actions](../../packages/core/test/nested-identified-runtime-actions.test.ts), [issue ownership](../../packages/core/test/nested-identified-runtime.test.ts)        |
| Existing forms    | Repeatedly copying a complete sibling array inside its traversal introduced quadratic work, including during updates of ordinary flat forms.                                                                                                                                    | [Descriptor counts for two form widths](../../packages/core/test/nested-definition-single-read.test.ts)                                                                                       |
| Baseline          | A construction failure inside a child could return a relative path after reordering. The review also reproduced redundant reconstruction of duplicate or dominated selections, reinspection of unrelated branches, and a descriptor-inspection failure reported as an accessor. | [Lineage confirmation regressions](../../packages/core/test/nested-identified-baseline.test.ts)                                                                                               |
| Angular and React | Removing an item in one form could move focus away from a different form sharing the same item identities.                                                                                                                                                                      | [Angular](../../packages/angular/test/nested-identified-projection.test.ts), [React](../../packages/react/test/compound-projection.test.tsx)                                                  |
| Standard DOM      | Parent controls in the new scenario could share IDs between forms. The parent lacked accessible group and position labels and associated issues, and insertion remained available with invalid identities.                                                                      | [DOM renderer tests](../../apps/reference-standard/test/dom-renderer.test.ts)                                                                                                                 |
| Delivery          | The ordinary workspace pack used the published M23 version numbers and an Angular peer range compatible with the older core. A local consumer needs a distinct, verifiable pair. Some indexes also described the implemented capability as pending.                             | [Candidate build and clean installation](../releases/0.5.0-lab.0.md)                                                                                                                          |

## Repeated review and verification

The second independent full functional pass found zero outstanding findings.
It repeated the four baseline and issue-ownership reproductions from the
cross-review and 2,112 comparisons of overlapping selections, input order and
M10 compatibility. Its 1,588 focused tests passed. A separate measurement on a
1,500-field flat form put a controlled update at about 2 ms after the fix,
down from 566 ms before the fix on the same machine. The regression test
counts descriptor reads, so its result is independent of machine speed.

A clean copy based on `74ac091` included only the paths and documentation
selected for this delivery. Its full build, type checks, lint, formatting and
1,668 workspace tests passed. Full Chromium suites passed for Angular (31),
Standard (19) and React (9). The Angular build exceeded the initial bundle
warning threshold by 74.07 kB and reported its existing Ajv CommonJS warning.
The five package checks, public declarations, M38 archive inventories and their
negative tests, reference boundaries, snippets, documentation and diff checks
passed.

The workspace and the clean copy independently produced the two archives
listed in the [candidate descriptor](../../scripts/local-lab-candidate.json)
with identical SHA-256 values. The actual archives passed isolated source
reconstruction, TypeScript compilation, Angular AOT and consumer execution.
Strict peer resolution rejected the previous public core with the candidate
adapter. Angular consumer validation used 22.0.6. Installation in the
consumer application and publication to a registry are separate steps.

## Packaging review

The initial package review found that a cold cache did not necessarily
contain the source-build locks' exact transitives and that two clean checkouts
could assign different bytes to the same candidate version. The corrected
guide primes both source-build locks and the registry metadata for public core
and tslib using one absolute store. Each clean consumer starts from the lock
inside the supplied archive. The documentation checker skips generated release
directories so it can also run while the packer removes temporary files. Both the build and verification check the hashes in the tracked
candidate descriptor.

The repeated independent packaging review finished with zero outstanding
findings. It generated the exact selected pair from a new copy with an
initially empty store and metadata cache. Changing one byte of a tarball and
regenerating its local checksum file still failed verification against the
tracked descriptor.
