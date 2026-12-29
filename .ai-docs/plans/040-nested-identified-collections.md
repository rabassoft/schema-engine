# PLAN-040 · Two levels of identified object collections

**State** — Completed revision 0. [Review 360 cycle 5](../reviews/360-plan-040-contract-review-cycle-5.md) and owner authorization approved the bounded contract on 10 December 2026; [core review 361 cycle 12](../reviews/361-plan-040-core-implementation-review.md) and [integration review 366 cycle 4](../reviews/366-plan-040-integration-review.md) closed the implementation with zero findings. Existing behavior remains authoritative outside the accepted delta.

## Evidence and deliverable

The [implementation study, cut 1](../project/CONFIGURATION-EDITOR-STUDY.md#1-dos-niveles-de-colecciones-de-objetos-si-el-ensayo-lo-justifica) established the fixture and acceptance criteria. The [Angular trial](../project/ANGULAR-NESTED-INSPECTOR-TRIAL.md#cómo-se-conserva-el-destino) uses two independently compiled roots. Its host resolves the parent, applies a local operation and reinserts that parent. The requested increment moves that work into the controlled runtime for this two-level shape.

Use one root schema, one normalized definition, one controlled runtime and one owner document. A schema-defined editor must edit child leaves, insert, remove and reorder items in each list and accept or reject the emitted operations against the latest document. A field move stays within its section. The app supplies required stable string identities, new items, placement and the controlled value and baseline. Validator rows without stable IDs, deeper collection nesting, general variants, maps and recursion retain their existing scope.

## Accepted contract for public implementation

The bounded extensions to [SPEC-003](../specs/003-collection-runtime.md), its [identity and operation decision](../adrs/015-modelo-colecciones-identidad-operaciones.md), D-006, the affected dialect and Public inventory are recorded in the four Accepted deltas. Review 360 cycle 5 closed the contract and plan gate; implementation must preserve historical decisions outside the precise accepted delta.

- A child policy identifies its parent **collection template** by absolute collection path, then the path from the parent item to the child array. Declare the child's identity property as for M10. Policies work for every parent instance, including an empty parent collection. Scope uniqueness to one concrete list. Distinguish collection boundaries structurally so property names remain literal and paths cannot collide.
- A child **instance** address identifies the root collection, the exact parent item ID and the relative child collection path. A child item adds its own ID. A leaf adds a relative leaf path. Keep the existing single-level addresses, operations, keys and serialized shapes valid. Use distinguishable envelopes for nested targets; a malformed nested target must never fall back to a root-level write. Indexes are for observational paths only.
- Resolve each ancestor, item, identity property, expected leaf value and placement anchor through the same controlled checks as M10. On stale or ambiguous targets return diagnostics and the original unchanged root. Reordering parents or children preserves the target by identity. Reuse M10's identity lifetime contract. A host that recycles IDs is responsible for expiring outstanding intentions. Never synthesize identities.
- Include the parent identity in child snapshot keys, DOM identity, scope targets and interaction state. Compute positional validation paths from the current root and project them back to the matching item. Compare and confirm baselines by lineage, including after reordering. Preserve existing presence, read-only identity, diagnostic safety and structural sharing behavior.

## Implementation sequence

1. **Compiler and definitions.** Start with a failing nested object-item fixture in `packages/core/test/collection-compiler.test.ts`. Work from the nested-array rejection in `packages/core/src/compiler.ts`, the policy parser and `FormNodeTemplate` in `contracts.ts`. Compile and validate the child array template and both identity policies. Cover missing, duplicate and unused policies, malformed or conflicting identities, manual definitions, and rejection of an unpromoted third array. Preserve ordinary nested objects and primitive-list behavior.
2. **Operations and runtime.** Extend the existing collection address, operation and runtime implementations in `packages/core/src/internal/`, `operations.ts` and `runtime.ts`. Exercise public intentions and `applyFormOperation` on a newer immutable root. Cover field edits, insertion, removal and placement, moving a section while a field edit is pending, deleted parents, duplicate local IDs, missing anchors, stale expectations, unchanged siblings and opaque metadata. A rejected operation must not mutate value or baseline.
3. **Snapshots, validation and baseline.** Add conformance tests for two simultaneous instances of the same child template with identical child IDs. Check current indexed issue paths after both kinds of reorder, focus, touched/dirty, scoped validation visibility, partial baseline confirmation and unaffected sibling snapshots. Exercise removal while the child is selected. Keep existing single-level conformance green.
4. **Visual acceptance.** Start from the shared reference-scenario catalog and Angular collection outlet. Render both levels from the normalized definition and public runtime. Supply structural actions through the host where M10 requires application input. Add a Chromium journey covering editing and moving a child, moving its parent, a stale confirmation and rebuilding from the confirmed document. Check affected Angular, React and Standard projections against their existing collection contracts. Document and test each supported surface.
5. **Compatibility and closure.** Run affected core, adapter and conformance suites during each increment. Finish with workspace format, lint, typecheck, unit tests, builds, applicable package smoke, Chromium journeys, `pnpm docs:check` and diff checks. Record actual commands and results. Repeat complete applicable review after corrections until there are zero findings. Update project memory and the capability inventories when the increment reaches the corresponding gate.

## Acceptance fixture

Use two sections with different IDs. Each has a field with ID `title` and the same initial label, plus a sibling. Edit only the second section's `title`. Move the second section to the start and reorder its fields before applying the pending operation. The value changes at exactly the selected lineage. Removing that section, duplicating its local target, changing the expected leaf value or removing a requested placement anchor rejects the appropriate operation. A child ID present in two different sections is valid. Add one supported editable leaf to the schema and prove that the visual editor renders and edits it without a field-specific write handler.

## Conformance matrix

The following rows supplement the original sequence and the accepted delta. Each row needs executable evidence and regression
coverage before closure.

| Area                      | Required cases and assertion                                                                                                                                                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Policies and compilation  | Empty parent; two child templates; missing, duplicate and unused child policy; M10 policy with ignored extras; literal marker-like path names; child identity missing, optional, incompatible or accessor; exact diagnostics and no retained inputs.                     |
| Definition and boundary   | Immutable child template and projections; manual cyclic, reused, duplicate and inconsistent templates; accepted references and presentation; reject third object collection and primitive array inside either template.                                                  |
| Leaf crossings            | Compile and edit nullable string enum from SPEC-023 inside a child item; reject primitive list from SPEC-022 in a child template; preserve existing field slices and M10 cases.                                                                                          |
| Addresses and keys        | IDs shared across parents, punctuation, empty property names, `__proto__`, Unicode and lone surrogates; structurally distinct keys; two forms with different form IDs have no DOM ID collisions.                                                                         |
| Envelope safety           | Each missing, accessor, malformed and extra member in a child policy, operation, action and scope; an M10-looking extra cannot route a child write to a root item; M10 valid envelopes with extras retain behavior.                                                      |
| Operations                | Both levels edit/insert/remove/move; parent and child reorder before confirmation; deleted parent, duplicate identity, missing anchor, stale expected value, no-op and incompatible ancestors; exact original root on failure and structural sharing on success.         |
| Runtime and issues        | Concrete child snapshots and stable keys, current positional paths and issue assignment after either reorder; invalid identity at either level, touched/focus ownership, scoped visibility and removal of selected child.                                                |
| Baseline and scopes       | Parent and child selection, empty child-node alias, current/baseline differing order, whole and partial child confirmation, overlapping and invalid targets, both roots' unavailable/invalid branches, atomicity and untouched sibling descriptors.                      |
| Projection                | Accessible Angular, React and Standard nested lists with independent stable DOM ownership and generic leaf routing; host-supplied insert, focus on removal/reorder and stale callback rejection; no ID collision across parents/forms.                                   |
| Browser and compatibility | Synthetic two-section fixture through one public runtime and Angular reference; edit child, move both levels, stale confirmation and rebuild. Run existing M10 and applicable adapter, package, declaration, lint, formatting, build, documentation and Chromium checks. |

Implementation remains sequenced compiler/definitions, operations/runtime,
snapshots/validation/baseline, visual projections, then compatibility and
closure. The accepted normative deltas define the interface and evidence for this approved plan.

Wizard conformance additionally selects the parent collection in a step, moves
both levels, assigns a positional issue to the child, shows it and blocks Next,
then verifies the gate clears after correction without changing the wizard's
private scope namespace.

## Checkpoint ownership and verification

The referenced declarations and semantics are the accepted core, projection,
baseline and inventory deltas. Implementation and evidence are complete; the
independent review records document correction cycles and the final full passes.
All tests are written before their corresponding implementation and first run
must demonstrate the missing behavior. No checkpoint is complete with a failing
check; changes remain uncommitted as requested.

1. **Compiler and definitions.** Own `packages/core/src/contracts.ts`,
   `index.ts`, `compiler.ts`, `internal/collection-address.ts`,
   `internal/nested-definition.ts` and
   `packages/core/test/collection-compiler.test.ts`. Produce child policy,
   templates and static keys from the core delta, preserving M10 grammar and
   existing projections. Verify with
   `pnpm --filter @rabassoft/schema-engine exec vitest run test/collection-compiler.test.ts test/collection-contracts.test.ts`
   plus core typecheck once dependent consumers compile. Assert every policy,
   template, third-level, primitive-list and accepted-leaf row above.
2. **Operations and requests.** Own `packages/core/src/operations.ts`, a
   dedicated child operation helper under `packages/core/src/internal/`,
   `runtime.ts` request integration and child operation tests. Consume the
   exact exported addresses and definition from checkpoint 1; emit the five
   separate child operations. Verify with
   `pnpm --filter @rabassoft/schema-engine exec vitest run test/collection-operations.test.ts test/runtime-collections.test.ts test/nested-identified-operations.test.ts`.
   Cover both invalid-root/invalid-operation precedence and all identity,
   expectation, placement, stale, no-effect and descriptor rows.
3. **Runtime, scopes and baseline.** Own `packages/core/src/runtime.ts`,
   `internal/collection-runtime.ts`, `internal/scope-baseline.ts`, and their
   collection/runtime/baseline tests. Consume child keys/addresses and
   operations from checkpoints 1–2. Implement snapshots, indexed validation,
   lineage scopes and both baseline helpers. Verify with
   `pnpm --filter @rabassoft/schema-engine exec vitest run test/collection-runtime.test.ts test/runtime-collections.test.ts test/scope-baseline-collections.test.ts test/nested-identified-runtime.test.ts test/nested-identified-baseline.test.ts`. All current M10
   tests and complete child rows in the matrix must pass.
4. **Projections and scenario.** Own Angular `form.directive.ts`, collection
   and item hosts/outlets, React `contracts.ts`, `schema-form.tsx` and internal
   collection hosts, Standard `dom-renderer.ts`, the shared
   `apps/reference-scenarios/src/scenarios/` catalog, and
   corresponding tests and Angular Chromium scenario. Consume only normalized
   definitions and public runtime methods. Verify affected adapter unit suites,
   all three reference builds and the Angular, React and Standard Chromium
   journeys, including the two-parent neutral fixture, focus and two-form IDs.
   The Angular visual acceptance must edit a generic new leaf, move both
   levels, reject stale confirmation and rebuild the confirmed document.
5. **Compatibility and closure.** Run `pnpm format:check`, `pnpm lint`,
   `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:package`,
   `pnpm docs:check`, `pnpm reference:test:boundaries`, all applicable
   reference unit and Chromium suites, and `git diff --check`. Run browser
   suites using the installed Chromium path when needed. Record exact commands,
   results and limitations. Review the complete implementation and corrected
   contract repeatedly until a full pass has zero findings. Reconcile STATUS,
   WORKLOG, ROADMAP, indexes and onboarding only for the actual resulting state.

## Completion evidence

On 11 December 2026, the full workspace build and 1,674 unit tests, typecheck,
format, lint, package consumers and artifact inventories passed. Chromium
passed 34 Angular, 19 Standard and 9 React journeys. Isolated offline source
reconstruction and packaged consumers passed; the Angular consumer matrix used
22.0.6 at both configured endpoints. Review 361 cycle 12 and review 366 cycle
4 passed completely with zero in-scope findings. See project status and the
work log for commands, warnings and separately recorded pre-existing issues.
No release, publication, commit or push was performed.
