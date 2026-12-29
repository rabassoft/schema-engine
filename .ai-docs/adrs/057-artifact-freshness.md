# ADR-057 — Runtime imports and producer metadata

Accepted revision 0 for M45 on develop under owner authorization. [SPEC-043](../specs/043-artifact-freshness.md) extends ADR-054 and ADR-056.

Shared Angular bindings import executable dependencies from the existing runtime entry. Type-only imports can remain on the root. A root barrel can bring a compiler chunk into the editor when another entry uses it. Inspect the emitted chunk graph in addition to the isolated editor. Retain the same package pair and public export maps.

Compilation knows the original schema, layout and policies. At successful compilation, associate only compact fingerprints with the exact frozen definition in a private weak map. Loaded definitions retain that provenance. Use deterministic, type-delimited, order-sensitive, non-cryptographic checksums over JSON data. Reordering properties can change default presentation. A producer revision identifies the normalization contract independently of npm prereleases. Bump it for incompatible producer semantics even if the record format stays the same. Keep v1 readable for migration, require v2 for checked loads, and give the application a choice of schema-only and full verification. A complete build check additionally compares the generated records. Trust, signing and delivery remain application concerns.

Profile the current decoder. Prefer a single descriptor-based decoding pass with bottom-up freezing to copying and freezing the entire serialized graph before reconstructing it. Keep structural inspection and managed-member checks before registration. Do not cache by caller object identity. Keep generation and checking in a Node integration helper for this pilot. No filesystem, DOM or platform-specific hashing dependency enters core.
