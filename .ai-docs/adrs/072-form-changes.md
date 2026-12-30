# ADR-072 — Compare the two owner documents by identity

Accepted revision 0 for M60 under [SPEC-058](../specs/058-form-changes.md).

A selected snapshot cannot see removed rows or extras in other rows. M59 intentionally counts managed leaves only. A complete save warning needs the two immutable owner documents. Use a standalone query over the normalized node tree and item templates. It also works in non-Angular consumers. The caller chooses when to compute it.

Use explicit item segments to keep literal keys, including dotted names and numeric strings, distinct from identities. Index both collections by their declared ID. Compare the order of common IDs to avoid treating every insertion as movement. Preserve whole unmatched rows and opaque values so a consumer can inspect both sides without rebuilding a document from display controls. A structural entry may cover a parent of changed leaves. The report is descriptive, not an ordered patch. Never discard changes based on incomplete evidence.

Reuse the identity, JSON and comparison rules of [ADR-015](015-modelo-colecciones-identidad-operaciones.md) and [ADR-071](071-field-restoration.md). Keep added implementation reachable only through the query, as required by [ADR-068](068-selection-runtime.md). Prefer local indexes and immutable shared input over new persistent indexes or caches. Measure incremental transfer and elapsed comparison time before adding complexity. Do not weaken existing runtime checks to meet a size target.

D-019, D-020, D-021, D-033, D-039 and D-048 remain deferred outside their existing scope. The template owns presentation, order filtering, merging and save decisions. No new package, dependency, renderer or artifact version.
