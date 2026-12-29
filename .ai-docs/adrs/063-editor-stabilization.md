# ADR-063 — Separate validation-only conjunction from static composition

Accepted revision 0 for M51 on develop under owner authorization. [SPEC-049](../specs/049-editor-stabilization.md) extends ADR-031, 057–059 and 062 within the promoted D-007 subset.

The stock editor and table need a stable property catalog. The application already validates the original schema. The external projection may omit a complete validation-only allOf from the editing copy after checking every branch against direct own property names. Preserve per-key warnings. A partial filter could lose structural contributions or renumber error paths. Never merge properties or translate JSON Schema predicates into UI rules. Existing cycle checks run first. Keep strict composition separate.

Retain authored rule locations only during compilation. Share predicate checks with the runtime without importing the compiler. Normalize optional flags by data descriptor in the existing shared resolver so the compiler and checked loader agree even with exact optional property types.

A formerly opaque nested object may now expose individual fields. Matching input fingerprints alone cannot guarantee compatible output from RC.2. Advance the producer to 6 and keep v2 records. RC.4 corrects the projection of nested structural contributions and therefore advances the producer again to 7. Inspect delegated references using the original detached document. Keep rule target diagnostics at the authored member, independent of predicate indexes. Preserve the release boundary and distribution decisions in ADR-062.
