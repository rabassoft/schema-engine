# Schema Engine — Project Status

> Canonical checkpoint for the present project state. Historical detail belongs
> in `WORKLOG.md`; planned milestones belong in `ROADMAP.md`.

## Checkpoint

- **Updated:** 2026-12-11 by Codex
- **Branch:** `codex/m38-platform-lab-candidate`
- **Accepted specifications:** SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
  v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
  v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
  v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
  v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
  SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0 and SPEC-023 v0.1.0
- **Last implementation plan:** PLAN-040 revision 0, Completed
- **Last completed implementation plan:** PLAN-040 revision 0
- **Active implementation task:** None
- **Last accepted ADR:** ADR-040 revision 0
- **Implemented capability:** M1–M38 and G0
- **Published packages:** core/base `0.4.1` and pilot `0.2.1` resolve exactly,
  through `next`, `latest` and unqualified installation; all remain Public +
  Experimental + Active
- **Selected M23 source:** protected
  `main@028a98cfb1c96c821b6233c82f688a416e987656`; all live packages are
  byte-identical to its selected clean candidates

## Current objective

Integrate the verified M38 candidate into `develop` and support the consumer's first development-only editor integration.

## In progress

None.

## Latest completed work

- Prepared the M38 integration diff against `develop@74ac091`. Rechecked the reviewed source with the neutral pilot documentation and reproduced both archives. The validator-row reference experiment remains a separate change.
- The installed core and Angular `0.5.0-lab.0` pair passed the synthetic two-level consumer trial with Angular `22.2.5`. The label change and both moves reached the owner in memory through `valueChange`. The rebuilt inspector and Material preview matched the complete accepted document, including the sibling metadata and both ordered minimum rules.
- A separate M38 pre-delivery review corrected operation immutability, validation and baseline diagnostics, redundant baseline reconstruction, large-form performance and visual isolation. Core and Angular are available as a reproducible local candidate pair at `0.5.0-lab.0`.
- M38 implements native two-level identified object collections with one controlled runtime, lineage scopes and baseline confirmation, and Angular, React and Standard projections. Complete core review 361 cycle 12 and integration review 366 cycle 4 passed with zero findings.

- M37 supports nullable string enums at editable direct, nested, referenced and collection-item fields. The neutral column case separates null, a literal empty string, ordinary strings and absence.

## Exact next action

Review the M38 draft pull request against `develop` before merging. The consumer's [development-only label slice](./CONFIGURATION-EDITOR-STUDY.md#orden-propuesto-para-la-integración) has a separate acceptance test for draft expiry, save and fresh reload.

## Blockers and conflicts

- No known functional-contract conflict within the verified M38 scope. The workspace capabilities exceed the published M23 packages.
- The ordinary editor entry, persistence and fresh reload, and a frontend build that resolves the candidate and validation without the harness are pending consumer verification. Maps, general variants and recursion await a concrete consumer case.
- The isolated candidate Angular reference build passes with an initial bundle 74.07 kB above its 1.30 MB warning budget and an Ajv CommonJS warning.
- The pre-existing root operation path proxy observation and private React license pointer are recorded separately in [review 364](../reviews/364-preexisting-root-operation-proxy.md) and [review 367](../reviews/367-preexisting-react-package-license.md); neither is a PLAN-040 regression.

## Open questions

- How should the consumer handle layout metadata when exposing field moves? Which delivery channel and validation dependency should its frontend use beyond the harness?
- A session-local experiment can address one of two similar validator rows
  in an unchanged list. A visual editor still needs a lifetime policy for
  external updates, including removal and reuse.
- The label has an executable schema/type check. Selecting a generator for
  wider contracts still needs evidence on those contracts.

## Latest verification

- The consumer trial passed type checking, Angular compilation, nine session tests and two Chromium journeys again in a temporary copy. Both archives matched the selected candidate hashes and the lockfile integrities. `pnpm docs:check`, the affected Markdown checks and `git diff --check` passed.
- The integration copy passed a frozen offline install, the workspace build, type checking, 1,668 workspace tests and all 59 Chromium journeys (31 Angular, 19 Standard, 9 React). Package consumers, artifact inventories, formatting, lint, documentation, snippets, reference boundaries and diff checks passed. Both rebuilt archives matched the selected candidate byte for byte.
- The selected private core and Angular archives matched a separate clean build byte for byte and passed isolated source and consumer builds, Angular AOT and execution using Angular 22.0.6. The candidate adapter rejects public core 0.4.1 under strict peer resolution.
- The repeated independent functional and packaging reviews found zero outstanding findings. [Review 368](../reviews/368-m38-local-candidate-review.md) records the cases, corrections and delivery checks.

## Task document map

- [Installed two-level trial](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#comprobación-de-colecciones-con-el-candidato-local) and [consumer integration criteria](./CONFIGURATION-EDITOR-STUDY.md#del-piloto-instalado-al-editor-habitual).
- [Local candidate delivery and installation](../releases/0.5.0-lab.0.md) and [independent pre-delivery review](../reviews/368-m38-local-candidate-review.md).

- Two-level collections: [PLAN-040](../plans/040-nested-identified-collections.md), [core review 361](../reviews/361-plan-040-core-implementation-review.md), [integration review 366](../reviews/366-plan-040-integration-review.md), and [neutral scenario](../../apps/reference-scenarios/README.md).

- Ordered lists: [SPEC-022](../specs/022-controlled-primitive-array-field.md), [PLAN-038](../plans/038-controlled-free-primitive-array-field.md) and [review 353](../reviews/353-ordered-primitive-lists.md).
- Nullable string enums: [SPEC-023](../specs/023-nullable-string-enums.md), [PLAN-039](../plans/039-nullable-string-enums.md) and [review 354](../reviews/354-nullable-string-enums.md).
- [Reproduce the label round trip](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#piloto-de-una-etiqueta-desde-la-vista-hasta-el-origen) and [coverage decisions](./CONFIGURATION-EDITOR-STUDY.md#opciones-concretas-para-la-cobertura-pendiente)
- [Protected keys and draft lifetime](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#qué-ocurre-si-otro-campo-reutiliza-una-clave), [reproduce a visual conflict](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#reproducir-la-colisión-en-el-inspector-visual), [consumer key comparison and host fixture](./ANGULAR-NESTED-INSPECTOR-TRIAL.md#contraste-con-el-primer-consumidor-angular), [configuration-editor study](./CONFIGURATION-EDITOR-STUDY.md) and [independent study review](../reviews/configuration-editor-study-review.md)
- [Product purpose](./PROJECT-PHILOSOPHY.md) and [deferred D-048](../roadmap/deferred-decisions.md#d-048)
- [M35 architecture](../adrs/038-first-react-adapter-and-reference-shell.md), [SPEC-021](../specs/021-first-react-adapter.md), [completed PLAN-037](../plans/037-first-react-adapter.md) and [final review 352](../reviews/352-plan-037-final-implementation-review.md)
- [Roadmap](./ROADMAP.md) and [work log](./WORKLOG.md)
