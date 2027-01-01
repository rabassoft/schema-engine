# ADR-085: Keep private verification outside the release workflow

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/071-private-candidates.md). Two different RC.7 pairs once shared a version. The [consumer review](../reviews/434-rc7-integration.md) had to identify the tested one by hash. [M72](../reviews/437-input-selection.md) also required manual assembly from historical scripts. Use a dedicated local prerelease command with an explicit version, exclusive destination, normalized archive bytes, a manifest and immutable checksums. Verification writes a fresh report outside the payload for every attempt. This local guard cannot reserve a version on another machine.

Use repository fixtures and public imports derived from the package tests. Run trusted local handoffs only. SHA-256 checks establish byte identity, not author identity. Reuse the reviewed packing utilities and [selected route model](../../scripts/controlled-editing/README.md). Check exact coverage independently of success counts. Separate browser execution from hosted checks under [ADR-080](080-controlled-editing.md). Keep [ADR-070](070-release-preparation.md), historical targets and the D-040 and D-043 publication boundaries intact. A private report has no standing as public release evidence.
