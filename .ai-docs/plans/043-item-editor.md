# PLAN-043 — Item editor integration

Revision 0 for M41, completed on local develop after [review 371](../reviews/371-item-editor.md), authorized by the owner for the second private comparison. [SPEC-039](../specs/039-item-editor.md) and [ADR-053](../adrs/053-item-editor.md) bound the work.

1. Reproduce the four supplied cases. Restore item-relative visibility and implement partial local layouts and structured choice text. Exercise the original schema, both documents and identity, validation, rejection and retention checks.
2. Expose live grid visibility and suppressible collection controls. Port the application's generic Angular control provider and tests, leaving its design system and frames outside. Test native controls, classic and signal components, owner rejection, consecutive inputs and reordering.
3. Verify the workspace, reference applications, exact package inventories and installation in isolation. Run both consumer scripts on the packed pair and provide their output, checksums and migration guide. Repeat the full review after corrections. Preserve earlier candidates. No publication or changes to the consumer repository.
