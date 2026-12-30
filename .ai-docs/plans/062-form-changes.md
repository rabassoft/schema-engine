# PLAN-062 — M60 whole-document changes

Revision 0 approved on develop at 0441d3a under [SPEC-058](../specs/058-form-changes.md) and [ADR-072](../adrs/072-form-changes.md). Preserve the pending PR #45 notes. No commit, push, publication, consumer edits or external delivery.

1. Establish failing conformance cases for managed and unmanaged differences, presence, structure, inactive fields, atomic values, membership, common order, child identity and invalid input. Compare against M59 behavior and a whole-document equality oracle.
2. Implement the pure query and immutable types in the three core entries. Reuse comparator and identity semantics. Check strict consumers, portable definitions and entry allowlists. Leave Angular, control contracts, producer 12 and the published release configuration unchanged.
3. Exercise the real stock schema in isolation where available, including replacement of the template equality check. Provide Claude with a migration example for comparing two edits against one baseline. Only the consumer can verify removal of pilot-specific comparators and actual integrated size.
4. Measure gzip level 9 without and with the import, including cold split selection. Target zero unused cost, at most 900 additional bytes integrated and at most 85,000 bytes for the real editor. Report local measurements separately. Benchmark a single edit in 50 and 1,000 columns, targeting medians of 0.5 and 5 ms respectively. Record data shape, sharing and setup. Prioritize correct reporting over size shortcuts.
5. Update documentation and inventories. Run formatting, docs, diff, builds, types, lint, tests, package and source checks, browser regressions and transfer measurements. Build private 0.7.0-rc.1 core and Angular archives from temporary copies, exact peer and no publishConfig. Verify hashes, installation, typings and probes directly from the ZIP. Keep the 0.6.0 evidence intact.
6. Obtain an independent full review of code, tests, docs and handoff. Fix findings, repeat affected checks, rebuild and repeat the full review until clean. Record results and external gates in the review, status, roadmap and work log. Leave a local ZIP and message for the owner.

## Local delivery

Revision 0 completed in the workspace on 2026-12-30 after a full independent pass with zero findings. [Review 408](../reviews/408-form-changes.md) records the corrections, verification and private artifacts. The unused module is eliminated. Shared utilities still add 35–42 gzip bytes in the Angular split models. Integrated rbTable size, performance and removal of consumer comparators remain external evaluation gates.
