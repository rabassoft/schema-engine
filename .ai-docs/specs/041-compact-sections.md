# SPEC-041: Compact sections and relative field references

- **State:** Accepted
- **Version:** 0.1.0

Approved for M43 on 2026-12-28. Public, Experimental and Active on develop. [ADR-055](../adrs/055-compact-sections.md) and [PLAN-045](../plans/045-compact-sections.md) bound this extension to SPEC-008/009, SPEC-039 and SPEC-040.

## Authoring

A section keeps its kind, unique owner-local id and nonblank label. Accept either legacy children or a nonempty dense items array with optional columns. Each item is a field name or a grid item with child and optional span. Columns and spans are integers 1 through 4, default 1, with span at most columns. Apply existing descriptor, cycle, container, child and duplicate checks. Mixed forms are invalid. Keep ordinary grid syntax unchanged. Normalize compact sections to the same section identity and ordered children with columns and a parallel spans array. Validate both together including exact cardinality for manual definitions. No artificial grid or second title.

In root, ordinary object and item presentation forests and fields maps, resolve a string as an exact direct property first. Otherwise allow a dot-separated relative path through static object children to an editable field, including a structured field. Use nonempty segments and prefer a literal remaining name at each owner. No array traversal, dynamic branch traversal, identity access, indices or expressions. Keep order, condition paths and wizard step membership unchanged. Preserve existing unknown-field diagnostics. A nested fields declaration wins over shorthand for the same field with a warning. Distinct declarations compose without mutating UI input or invoking getters.

Retain the original definition tree, field addresses, validation and state. A presented field references its exact definition under that owner. Reject simultaneous ancestor and descendant entries and duplicates, including for manual definitions. Without unlisted omit require complete coverage, including every child of a split object. Preserve local atomic fallback on invalid presentation. Omission changes projection only.

## Angular

Resolve presented descendants by exact definition and corresponding owner snapshot in ordinary, collection and selected views. Keep the existing outlet claim, renderer and lifecycle rules. Grid and section field cells reflect live visibility. The native compact section uses the declared logical columns and spans, hiding cells while retaining outlets. Existing children sections retain their default native rendering. Sequential renderers may stack children in source order.

Allow an optional section component in provideSchemaControls. Bind its section input to a readonly SchemaSectionModel with definition, resolved label, legendId, columns and ordered items. Each item provides a stable definition, child for SchemaPresentationEntryOutletComponent, span and visible. Legacy sections supply single-column defaults. Applications bind the legend, mount each child once and hide cells without removing their outlets. Preserve the existing registration and selection rules and native fallback when absent. Changes of selected identity, translation and visibility must update mounted controls.

No new storage format, package split, release, editor controls or wizard behavior. Private trial archives only.
