# ADR-051 — Controlled configuration fields and immediate confirmation

Accepted for the local development increment under [SPEC-037](../specs/037-controlled-configuration-fields.md). This decision extends ADR-005, ADR-009 and ADR-015 only within that scope. The numbering leaves room for private studies.

A second native input may precede the next Angular binding update. An optimistic expectation would conceal genuine external conflicts. Instead the owner can confirm its accepted document synchronously during the exact output that proposed it. The runtime already supports this via external updates.

Configuration schemas combine identified collections with lists that have no stable identity, typed dictionaries and small disjoint unions. Giving unkeyed rows positional identities would weaken strict operations. Compile these values into typed, atomic fields on explicit opt-in. Prefer identified collections whenever a policy exists. Keep the original schema for the external validator and leave persistence, identity choices and business rules to the owner.

This is an experimental widening of the field unions. Consumers with exhaustive switches must handle the new kind. No renderer reads schema, no consumer property names enter the engine and no publishing decision is implied.
