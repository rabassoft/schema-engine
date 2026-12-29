# PLAN-060 — M58 local release rehearsal

Revision 0 approved for autonomous local implementation and independent review from develop at de113ca under [SPEC-056](../specs/056-release-preparation.md) and [ADR-070](../adrs/070-release-preparation.md). No remote action, commit, push or publication.

1. Match the M57 ZIP and tarball hashes to the integrator report and record its tests, measurements and remaining limits. Keep the external and local measurement boundaries distinct.
2. Update the package and repository installation guides and migration notes. Keep the runtime and manifests frozen. Repack and compare with the reviewed archives, including modes. Permit only the two README changes.
3. Add the immutable pair descriptor, pinned identities and regression cases. Adapt the preparation, checks, evidence and guarded manual workflow. Retain legacy tests, fail closed on mismatches and separate local dry runs from future approval. Document protected integration, rechecks, partial delivery and the later alias decision.
4. Repeat deterministic packing, installed validation, isolated source reconstruction, CLI and consumer regressions, package and workspace checks. Exercise offline npm dry runs without credentials. Verify the SHA-256 and SHA-512 identities, workflow policy, documentation and clean scope. Stop on any unexpected payload change.
5. Obtain an independent full review. Correct findings and repeat the complete applicable review until zero findings. Record local verification, remaining external gates, status, indexes, roadmap and work log. Leave all files uncommitted.

## Completion

Completed locally on 2026-12-29. [Review 400](../reviews/400-final-integration.md) records the M57 integration. [Review 401](../reviews/401-release-preparation.md) records the reproducible pair, corrections and zero-finding independent repeat. The [release guide](../releases/0.5.0.md) identifies the separate remaining authorizations.
