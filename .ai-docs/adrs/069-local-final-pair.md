# ADR-069 — Freeze the verified RC.13 implementation for 0.5.0

Accepted revision 0 for M57 on develop under [SPEC-055](../specs/055-local-final-pair.md).

[Review 397](../reviews/397-rbtable-integration.md) verified the optimized editor in the template. The remaining variable is the delivered package pair. The Angular archive has an exact core peer. Rebuild both from the same checkout with version 0.5.0 and verify their packed manifests. Renaming files would retain prerelease metadata and would break installation with the final core.

Use the current allowlisted packer and keep the published-line checks and the private React artifact check distinct. Compare each unpacked file with the checksummed pair in [Review 396](../reviews/396-selection-compatibility.md). Permit the new README text and the expected version substitutions only. Keep the existing loader and producer since none of the compiler inputs or semantics change. Recheck installed behavior and size independently of this byte comparison.

[ADR-062](062-release-candidate.md) and [ADR-068](068-selection-runtime.md) continue to govern licensing, validation and the selection graph. Leave the existing public access and next configuration untouched. Package preparation is local and gives no authorization under D-040. Keep release automation, registry state and approval of the eventual tag separate.
