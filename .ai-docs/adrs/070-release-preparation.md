# ADR-070 — Separate the active MIT pair from the historical release targets

Accepted revision 0 under [SPEC-056](../specs/056-release-preparation.md) for the owner's local M58 scope on develop.

[ADR-069](069-local-final-pair.md) froze the verified implementation. The integrator confirmed the 0.5.0 pair and identified local installation examples and a relative monorepo link in packaged documentation. Replace those examples and link to a published or immutable external reference. Preserve every other packed file and mode. Retain the M57 archive digests as the baseline and pin the new digests for a future build to reproduce.

The historical M23 workflow selects three AGPL packages and a different peer policy. Its release contract stays immutable. Give current releases a separate explicit descriptor and use the shared packing, evidence and stage-only checks. Bind the workflow to the reviewed active target. A future release needs a reviewed version, package set, hashes and workflow agreement. Never infer publishable packages from workspace membership. Use the existing deterministic gzip routine after the M23 byte mismatch.

[ADR-062](062-release-candidate.md) governs MIT. [ADR-026](026-public-repository-and-secure-releases.md) governs protection and manual approvals. Require exact main, stage-only trust per package, verified provenance, core-first staging and approvals, and a separate decision on latest in dependent-first order. A failure at any step stops the sequence. No live permissions are granted by the local rehearsal.
