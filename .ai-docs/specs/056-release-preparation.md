# SPEC-056: Local preparation of the MIT 0.5.0 release

- **State:** Accepted
- **Version:** 0.1.0

M58 under [ADR-070](../adrs/070-release-preparation.md) and [PLAN-060](../plans/060-release-preparation.md) extends [SPEC-055](055-local-final-pair.md) only to allow local preparation of the release tooling and npm documentation. All behavior, Experimental API, MIT terms, exact Angular peer, CLI, producer 11 and selection boundaries remain unchanged. Preserve all historical packages and their verification contracts.

## Acceptance

Record the external M57 integration, including the identity of the tested archives, the 85,000-byte budget, five routes and limitations. Only README.md may change inside each of those two packages. Document registry installation by exact version, migration, independent core use, application validation and the incompatible published Aria line. Package links must work outside the monorepo.

Use a reviewed, immutable release descriptor for exactly core then Angular at 0.5.0. Validate package identity, inventory, version, license, public access, repository, exports, dependencies, exact peer, CLI, reviewed archive digests and evidence. Reject an unknown, ambiguous, historical or mismatched selection for the current workflow. Keep the local rehearsal offline for npm staging with dry-run only. Produce deterministic gzip archives, size and digest evidence and require a clean installation and an independent review.

## Authority

The manual workflow design retains the protected main SHA, read-only verification, environment approval, stage-only OIDC and provenance requirements of [ADR-026](../adrs/026-public-repository-and-secure-releases.md). No direct publish, automatic approval or tag promotion. Only the two approved archives can be staged under next by a future authorized dispatch. Require separate approval and byte verification per package, then exact and next checks before considering latest. Exclude Aria, React and the validator.

This milestone authorizes no remote operation, npm stage, approval, tag change, commit, push or template change. Local evidence cannot establish protected-main, staged or registry status.
