# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-10 by Codex
- **Branch:** `develop`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0 and SPEC-023 v0.1.0
- **Last implementation plan:** PLAN-039 revision 0, Completed
- **Last completed implementation plan:** PLAN-039 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-040 revision 0
- **Implemented capability:** M1–M37 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

The Angular label pilot and the two configuration-field extensions are ready for consumer evaluation.

## In progress

None.

## Latest completed work

- M37 supports nullable string enums at editable direct, nested, referenced and collection-item fields. The neutral column case separates null, a literal empty string, ordinary strings and absence.
- M36 supports ordered string and finite-number lists at ordinary fields. Angular, Standard and React edit the whole list and retain duplicates and the application’s last confirmed value.
- The one-label Angular pilot follows the visible field to its owning section and field, confirms into the source, rebuilds the preview and reopens the inspector with the confirmed label and original baseline.
- The nested inspector protects keys, rejects drafts after identity reuse or withdrawal, and shows both locations of a host key conflict.

## Exact next action

When consumer integration resumes, select a concrete configuration field and verify its round trip against the owning host document.

## Blockers and conflicts

- No known functional-contract conflict at M37. The workspace capabilities exceed the published M23 packages.
- Maps, general variants and recursion await a concrete consumer case. Production integration is a separate host change.
- Angular's reference build passes with an initial bundle 6.42 kB above its warning budget.

## Open questions

- A session-local experiment can address one of two similar validator rows
  in an unchanged list. A visual editor still needs a lifetime policy for
  external updates, including removal and reuse.
- The label has an executable schema/type check. Selecting a generator for
  wider contracts still needs evidence on those contracts.

## Latest verification

- Workspace builds, type checks, 1,465 unit tests, package smoke checks, lint, formatting, documentation, reference boundaries and diff checks passed.
- Packed module inventories and offline source reconstruction passed. The isolated React consumers passed on React/DOM 19.2.0 and 19.2.8.
- All 51 Chromium journeys passed across Angular (28), Standard (18) and React (5). They include the label reconstruction in Angular. Both increments closed after independent review repeated with zero outstanding findings.

## Task document map

- Ordered lists: [SPEC-022](../specs/022-controlled-primitive-array-field.md), [PLAN-038](../plans/038-controlled-free-primitive-array-field.md) and [review 353](../reviews/353-ordered-primitive-lists.md).
- Nullable string enums: [SPEC-023](../specs/023-nullable-string-enums.md), [PLAN-039](../plans/039-nullable-string-enums.md) and [review 354](../reviews/354-nullable-string-enums.md).
- [Reproduce the label round trip](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#piloto-de-una-etiqueta-desde-la-vista-hasta-el-origen) and [coverage decisions](./CONFIGURATION-EDITOR-STUDY.md#opciones-concretas-para-la-cobertura-pendiente)
- [Protected keys and draft lifetime](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#qué-ocurre-si-otro-campo-reutiliza-una-clave), [reproduce a visual conflict](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#reproducir-la-colisión-en-el-inspector-visual), [consumer key comparison and host fixture](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#contraste-con-el-primer-consumidor-angular), [configuration-editor study](./CONFIGURATION-EDITOR-STUDY.md) and [independent study review](../reviews/configuration-editor-study-review.md)
- [Product purpose](./PROJECT-PHILOSOPHY.md) and [deferred D-048](../roadmap/deferred-decisions.md#d-048)
- [M35 architecture](../adrs/038-first-react-adapter-and-reference-shell.md), [SPEC-021](../specs/021-first-react-adapter.md), [completed PLAN-037](../plans/037-first-react-adapter.md) and [final review 352](../reviews/352-plan-037-final-implementation-review.md)
- [Roadmap](./ROADMAP.md) and [work log](./WORKLOG.md)
