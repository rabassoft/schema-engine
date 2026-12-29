# ADR-064 — Check external constraints against the editable catalog

Accepted revision 1 for M52 on develop under owner authorization. [SPEC-050](../specs/050-external-constraints.md) extends ADR-016, 057, 059 and 063 within the bounded D-007 subset.

A valid external constraint can require data absent from the editable projection. In RC.4, direct consequences bypassed the allOf check and structured literals bypassed both. Share a compiler-only traversal over the detached schema. Keep branch eligibility separate from catalog checking. Track schema and declaration together when following references, and retain the authored path of a structural mismatch. Visit literal containers separately from schema-bearing keywords to avoid interpreting application data as schema.

Check local pointers before delegation can conceal an error. Reuse the existing resolver, cycle guard and path vocabulary. The application remains responsible for complete validation. Never fetch a schema or turn predicates into UI rules. Preserve atomic property fallback and fail at unsupported boundaries. String branch annotations contribute neither controls nor delegated assertions.

The same inputs can now require opaque editing, become unrepresentable or regain individual fields. RC.5 used producer 8. Use producer 9 with format v2 under ADR-057. Keep the runtime independent of the compiler and retain the local distribution boundary of ADR-062.

Revision 1 tracks declared names per editable use site. An object branch can share its declaration with different wrappers. Keep their catalogs separate and let the existing static and discriminated inspectors decide validity and normalize fields. Keep this index private to compilation of the detached source. Opaque JSON from producer 8 may now become a set of typed controls.
