# PLAN-066 — M64 configured controls

Revision 0. Completed locally. [Verification](../reviews/421-private-input-controls.md). Owner approved [SPEC-062](../specs/062-control-config.md) as the second delivery.

1. After preserving M63, add negative tests for transport, unsafe JSON, producer mismatch and Angular fallback.
2. Extend compiler, contracts, definition capture and portable loader. Project metadata and diagnose unknown names in Angular.
3. Compare artifacts and gzip with M63 and 0.8.0. Run both Angular versions and workspace checks, verify a separate cumulative private 0.9.0-rc.2 ZIP. Keep published manifests and workflow unchanged. No commit, push, template change or publication.
