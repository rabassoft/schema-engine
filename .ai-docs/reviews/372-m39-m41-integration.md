# Review 372 — M39 to M41 before integration

28 December 2026. Repeated local review of [PLAN-041](../plans/041-controlled-configuration-fields.md), [PLAN-042](../plans/042-visual-structured-drafts.md) and [PLAN-043](../plans/043-item-editor.md) on develop. Applies to [SPEC-037](../specs/037-controlled-configuration-fields.md), [SPEC-038](../specs/038-visual-structured-drafts.md) and [SPEC-039](../specs/039-item-editor.md) under ADRs 051–053.

## Findings and corrections

The preceding candidate failed four isolated checks covering three defects. Reproduced each in the repository tests before correcting the implementation. A fifth failing case showed that displaying issues could also blur a visible, focused control.

- A rendered leaf could still carry the previous presence after synchronous owner acceptance. Confirming a structured draft then formed a fresh operation with a stale payload. Read the current form signal and resolve ordinary fields by key and collection fields by stable address. Fail closed on missing identities. Check the original presence and reference before confirmation, keep a conflicted draft until cancellation and protect Clear against newly accepted replacements.
- The generic bridge treated a declared empty string choice as removal. Preserve the selected string and retain explicit clearing via null or undefined and existing free-text removal.
- Validation display marked the local signal field touched and triggered a blur. Keep issue visibility separate from interaction and check current focus and interactivity when forwarding blur.

The seven new regression cases cover both draft locations, stale Clear, a selected empty string followed by clearing, hidden and focused invalid fields, and rapid bridge input. The first isolated template run detected the other test harness's DOM environment through a shared dependency directory. Isolating the two runners restored the template's own jsdom setup.

## Repeated full pass

- M39. Checked opt-in compilation, finite shapes, immutable capture, collection policy precedence, unchanged validator input, strict expectations, stale rejection and synchronous acknowledgment. Confirmed rejection of foreign, duplicate, superseded and late acknowledgments.
- M40. Checked initialization, map collisions, nested tokens, moves, cancellation, scalar overrides, typed alternatives, owner rejection and conflicts. A newly accepted equal-content object blocks the original draft. An unrelated accepted sibling change survives a successful confirmation.
- M41. Checked item-local visibility, hidden value retention, partial layouts, choice labels, grid projection, optional collection controls and the application control bridge. Reviewed direct and item data paths, validation and focus behavior, native fallback and template registration.
- Verified build, types, lint, formatting, 1,714 workspace tests, package consumers, inventory, reference boundaries, snippets, documentation and 59 Chromium journeys. The Angular reference exceeds its initial warning budget by 114.17 kB and reports Ajv CommonJS. Standard retains a chunk warning.
- Verified exact [private pair](../../scripts/local-lab-candidate.json) 0.5.0-rbtable.5, source parity, frozen rebuilds, strict peers and SHA-256. Ran 36 checks on the archives including the original isolated reproductions and 12 separate tests in an isolated Angular 22.3.4 template. These sets overlap workspace coverage.
- All four supplied synthetic cases and the earlier probe passed. The delivery guide example compiled cleanly. The original 3- and 30-column documents passed the workspace Ajv validator. An invalid hidden position remained invalid and an invalid size produced type, enum and anyOf issues on its owning field.

The repeated full pass found zero outstanding issues within scope. The consumer's 14 integrity tests and comparative cost measurement remain separate. No commit, push or publication.
