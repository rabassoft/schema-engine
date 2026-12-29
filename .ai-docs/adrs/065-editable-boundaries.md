# ADR-065 — Check constraints against the available editor

Accepted revision 1 for M53 on develop under owner authorization. [SPEC-051](../specs/051-editable-boundaries.md) refines ADR-059, 063 and 064 within the bounded D-007 subset. Producer compatibility follows ADR-057.

RC.6 could reject a declared street under an object-or-null union or replace an entire invoice with one JSON control when a rule named a dynamic map key. Absence from a static catalog alone cannot establish that an editor lacks access to a value.

Use the original detached schema for authored locations, references and validation. Track whole-value and map boundaries during external projection and property recovery. Check consequences with those boundaries available, preserving the existing bounded retry and fixed child catalogs. Do not teach the runtime about schema keywords or infer openness merely from the absence of properties. Keep reference and annotation inspection independent of the catalog walk.

A prohibition cannot create a missing control. Check independent requirements even alongside a prohibition. Metadata inside a consequence is inert. Restrict its accepted names and types to SPEC-051. Application validation remains mandatory.

The same input can regain its individual controls or expose a missing dependency. RC.7 used producer 10 with format v2. Keep the local distribution boundary of ADR-062 and the existing publication configuration. No registry action.

Revision 1 separates the source declarations used to recognize validation branches from the projected controls used to check names. Track dynamic keys separately from typed values. Resolve recoverable owners before reporting structural errors at remaining uses. Keep one dialect retry. A previously rejected editor may now compile and an impossible dependency can invalidate an old projection. Producer 11 replaces producer 10 under ADR-057.
