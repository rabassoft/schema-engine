# Review 433 — Draft protection in the Angular reference application

[PLAN-074](../plans/074-draft-transitions.md) on develop over d0e99b5. [SPEC-069](../specs/069-draft-transitions.md) and [ADR-083](../adrs/083-draft-transitions.md) cover only the Angular reference owner.

## Regression evidence

Both new Chromium reproductions failed before the change. With unparseable text in Age and no operation in history, Apply replaced the form without confirmation. Selecting Stable team collection also discarded the text and a modified schema. The original form now remains mounted until approval. The selector shows the current scenario while the prompt names the target.

The owner checks both document and baseline against the starting example, since some examples open with a deliberately modified document. Apply retains the existing history check. A configuration draft alone can be applied directly but requires confirmation when leaving. Pending operations and numeric queues remain distinct. An invalid Apply attempt now invalidates an older switch request, covered by a test that failed before this correction.

## Scope

The reference build and its local checks are separate from the rbTable pilot. [Review 431](./431-numeric-focus.md) identifies the corrected private RC.7. No changes to the package sources, public API, other reference shells or delivery archives. External consumer checks, screen reader testing and other browser engines are outside this run.

## First independent pass

The reviewer found that Angular reused buttons across successive requests. A click on a retained button could approve a different destination or Restore instead of Apply. The reviewer also reproduced input, diagnostics and configuration writes from outgoing views before the next render, and a second switch that reported the previous field's error.

Six added regressions failed before the corrections. Each confirmation now owns its view. The owner stops reading the outgoing editor immediately, checks the generation of preview events and replaces the CodeMirror views on a new mount. Tests use actual input, blur, captured buttons and editor transactions for both configuration documents. A separate wizard check distinguishes cancellation, which keeps the current step, from an explicit reset, which restarts the service-backed wizard at the initial step. The specification clarifies this existing behavior.

## Final independent review and verification

The second independent pass covered the full change and closed with zero findings and no outstanding requests. The reviewer ran the 48 component tests and nine additional in-memory checks. The main verification included the production build and all 42 Chromium cases, including five new draft protection cases.

All 2,337 workspace tests passed, including 109 in the Angular reference, along with 12 fast editing checks. Type checks, lint, formatting, reference boundaries, all 12 extracted snippets, package smoke tests, artifact checks, isolated frozen source rebuilds, documentation, public repository policy and diff checks passed.

The Angular reference build warns about a 1.47 MB initial bundle against a 1.30 MB warning threshold, ignored side-effect imports and Ajv CommonJS. This measurement is for the private reference application. The pilot transfer budgets require consumer measurements.

Both private ZIPs and their four tarballs match the six SHA-256 values recorded before M71. The corrected ZIP still has SHA-256 `82ec775fc849a44bc4bf9d7b627f957ce13b18e5203a1c304102abda1eb856b5`. The external verdict remains pending.
