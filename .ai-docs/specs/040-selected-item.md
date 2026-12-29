# SPEC-040: Controlled selected item and shared preparation

- **State:** Accepted
- **Version:** 0.1.0

M42 implements the owner-approved single-item form projection, local texts and Flyweight optimization under [ADR-054](../adrs/054-selected-item.md). It extends SPEC-001, SPEC-003, SPEC-037, SPEC-038 and SPEC-039 only as stated below. Additions to the existing package roots are Public, Experimental and Active.

## Shared preparation

For an immutable definition produced by this compiler, share inspection, successful static lookups and indexes across strict operations by definition identity. Cache only definition-derived work. Keep checks of the operation, document, item identity, presence, expected value and type on every write. No cache of arbitrary incoming paths, application objects, validation, interaction or resolved texts. Even shallow-frozen, copied, foreign or manually supplied definitions retain the ordinary inspection path on every application. Preserve diagnostics and failure identity.

For full lists, an unchanged immutable item may bypass snapshot construction when its dependencies are unchanged. Keep this comparison local to consecutive snapshots of one runtime. Rebuild whenever the item position, baseline, interaction or validation could change the result. Retain the full strict document and identity checks.

## Selected item

The neutral core exports createItemSession and its types. One session projects an identified first-level collection from a compiled form using collection (a path of strings), itemId, immutable whole value, optional baselineValue and external issues. It supplies the existing controlled runtime with a single selected row, its matching baseline and normalized issues. Resolve identity by the policy, never by position. Invalid, duplicate or absent selected identities yield no editable projection. The projection preserves actual row identity. Only its local array index is zero. Accept item-relative errors by default. With issuePaths set to 'document', match absolute errors by current document index and rebase only the selected item's paths. In both modes support code/path with parameters or params and fallbackMessage or message. No validator required from this caller. The owner recalculates issues on document updates.

Apply selected item leaf set/remove through the existing strict operation against the latest whole document. Bind each proposal to its actual identity and expectation. No collection management by this editor. An application choosing itemChange delegates synchronous acceptance of successful changes. Confirm the updated projection through the runtime before exposing the updated item. Failed, stale, unchanged, foreign or deleted targets yield no item. Preserve consecutive writes across fields before repaint. The next immutable external document is authoritative. Do not write to the baseline, mutate inputs, silently replay, or emit on external updates. The ordinary schemaForm contract remains available for owners who must explicitly reject a proposal.

## Angular

SchemaItemDirective exposes [schemaItem], itemChange and schemaDiagnostics. SchemaItemConfig accepts schema, definition, value, collection, itemId, optional formId, baselineValue, issues, issuePaths, locale and text. Render the template presentation alone without list/item wrappers, titles or actions. Reuse mounted renderers for the same template and fields across selection changes. Isolate focus, touched state, messages, drafts and incomplete input on switches, including equal confirmed values. Block departing writes during rebinding. Application controls must follow external bindings, discard local edits on blur or owner change and cancel deferred events. Removing a selection detaches the editor. Preserve ordinary form tracking and nested structured editors.

Both Angular form configs accept a local text(key, fallback) callback. Use dot-joined field paths relative to the item or root, suffix .help even without a hint and .<choice value> for scalar, union and map choices. Use the authored presentation label as its key. Support accessible collection and item titles, including when visually hidden. Changes to callback or locale update texts without recompilation, writes or cross-form leakage. Keep global resolution when the callback is absent and safe fallback on missing translations.

## Boundary

Preserve the complete opt-in schema, original strict errors, stable reordering and conflict behavior. No generic dependency graph, optimistic asynchronous editing, shorthand layout syntax, section registration, bundle split, persisted definition format, release, or consumer changes. [PLAN-044](../plans/044-selected-item.md) defines verification.
