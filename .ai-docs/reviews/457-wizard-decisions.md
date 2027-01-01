# Review 457 — M85 pending wizard navigation

2027-01-01. Local work on develop over `7022193`. [SPEC-083](../specs/083-wizard-decisions.md), [ADR-097](../adrs/097-wizard-decisions.md) and [PLAN-088](../plans/088-wizard-decisions.md).

## Reproduction and correction

In the [Angular application](../../apps/reference-angular/src/app/reference-form.component.ts), resolve the first step of Controlled linear wizard as available, choose Pending, then request Next. Navigation stopped, the application counted zero decisions and changing the mode left the request unanswered. Previous had the same problem.

The owner reads the live intention from the wizard snapshot. It exposes the route, counts the decision alongside edits and lets the user confirm the exact destination or reject the request. An accepted edit or validation retry can invalidate Next. Previous follows its own runtime rules. The application protects saving, closing and replacement until the user resolves or explicitly discards the decision. Complete has no pending decision.

## Regression evidence

Eight new [owner tests](../../apps/reference-angular/test/reference-form.test.ts) failed before implementation. The [keyboard test](../../apps/reference-angular/e2e/reference-smoke.spec.ts) could not find the new panel. The first independent review identified three additional gaps.

- A scoped baseline commit was still possible. Guard both its control and handler.
- Reset could reuse a wizard before the next render. Reject a late intention only if that exact request remains live on the emitting editor.
- Step names could disagree with the Spanish wizard or be indistinguishable. Share [step translations](../../apps/reference-angular/src/app/reference-wizard-text.ts) with the renderer and qualify repeated labels by position.

The additional regressions reproduced the three gaps before correction. All 66 component tests now pass, including 13 new cases. The second full independent technical pass reported zero findings and no outstanding requests.

The final independent review of the full diff, contracts, documentation and evidence closed with zero findings and no unresolved change requests. The reviewer examined the logs without repeating builds or suites, verified all three hashes and matched all 47 ZIP entries to the handoff directory.

## Verification

- Workspace build and strict type checks, 2,462 unit tests including 136 in the Angular reference application, package smoke checks and offline source builds passed. Angular emitted build warnings for ignored side-effect imports and CommonJS Ajv.
- Lint, the 12 generated snippets, reference boundaries, public repository tests (25) and release tooling tests (72) passed.
- The complete Angular reference suite passed 81/81 in Chromium.
- Documentation links, public tree policy, formatting and diff checks passed.
- A separate run against the production files exercised the new keyboard journey in Chromium, Firefox and WebKit. In this macOS WebKit build Tab skipped the second button, including in an isolated pair of native buttons. Option+Tab reached it in both cases and the journey passed. Chromium and Firefox used Tab. No custom keyboard override was added.
- The [review 456](456-wizard-refusals.md#candidate-identity) private 0.12.0-rc.1 ZIP and both tarballs passed checksum and candidate inspection. ZIP SHA-256 remains `90cccb90527ce523385a11ba12e5e8dcaf677af5d08ab6c6c3d1e6837d39269f`. No package source, dependency, lockfile or workflow changed. No candidate rebuild, commit, push or publication.

This verification covers the private Angular example. It does not establish a new consumer integration result, a screen reader assessment or a Safari run.
