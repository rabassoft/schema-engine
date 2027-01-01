# Review 456 — M84 wizard refusals and private 0.12.0-rc.1

2027-01-01. [SPEC-082](../specs/082-wizard-refusals.md), [ADR-096](../adrs/096-wizard-refusals.md) and [PLAN-087](../plans/087-wizard-refusals.md).

## Reproduction and decision

In a full Angular wizard, focus a number with accepted value 5 and type 7 at the end. Reject 57 synchronously. Before M84, Next and Complete could emit an intention while the field still displayed 57. This also affected mapped numbers and explicitly refused native text. The initial eight adapter regressions and three reference owner tests failed against M83. The browser check reproduced an enabled Next button.

The [binding](../../packages/angular/src/full-form-binding.ts) uses the [live paths from M83](455-unresolved-refusals.md) to restrict Next in the affected step and Complete across the form. A direct blocked request reports one UNRESOLVED_REFUSAL with path and action even before painting. Parse errors take precedence. Pending confirmation still blocks once other causes clear. Previous keeps its rules. Neither validity nor pending input changes solely because an edit was refused. Correct or blur the field and request the action again.

The [reference owner](../../apps/reference-angular/src/app/reference-form.component.ts) guards configuration apply, restore and scenario replacement before a prompt can move focus. Explicit reset stays available.

## Candidate identity

Private build on develop over `663729c80ca49f5fd957ce64a1c9de596987b17f` with local M84 changes. The base commit contains M83. Use the SHA-256 values below to identify the delivered bytes. Node 22.23.1 and pnpm 10.28.2. Both manifests in the handoff have `private: true`, omit publication settings and use the exact candidate version. No change to public manifests, release target or producers.

| File                                            | SHA-256                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| schema-engine-0.12.0-rc.1.zip                   | `90cccb90527ce523385a11ba12e5e8dcaf677af5d08ab6c6c3d1e6837d39269f` |
| rabassoft-schema-engine-0.12.0-rc.1.tgz         | `bf5aaa0dc2746e10b29bdaa5d45aaf42b3d7fdb06bedca293704db8d37aa916c` |
| rabassoft-schema-engine-angular-0.12.0-rc.1.tgz | `fc68593d24fa60d06d64acefec677c0eb3394112200ad072cb7d76e0ec4e242c` |

All 47 ZIP entries match the handoff directory. All 172 core and 192 Angular distribution files matched the workspace build. Only package.json changed inside the core archive compared with the [0.11.0 final](452-final-011.md). The previous ZIP retains its recorded hash.

## Independent review

The first review found that direct scenario loading could still replace an active field and that a fixed multiplier could hide missing or duplicated browser checks. The direct load regression first changed the runtime epoch from 0 to 1. Guarding the entry point fixed it. The [browser runner](../../scripts/controlled-editing/refusals.mjs) records completed cases and verifies all nine identities independently of execution order. The second complete independent technical pass checked 27 variants of missing, duplicate and changed cases and found zero issues or outstanding change requests.

The final independent review of the full diff, contracts, indexes, logs, report, checksums and private archives closed with zero findings and no unresolved change requests. The reviewer checked the 41 consumer files and all distribution bytes against the workspace and read the verification results without rerunning builds or browsers.

## Local evidence

- The workspace passed 2,449 unit tests across nine projects, the tooling suites and 80 Chromium checks in the Angular reference app. Build, types, lint, snippet checks, import boundaries, public tree tests, release tooling, package and source checks and both size commands passed. The builds still report existing optimization warnings including CommonJS imports.
- The full form now has eight more consumer regressions. A local comparison preserved the identities of all 497 M83 cases. Both Angular versions passed the initial browser bank in Chromium, Firefox and WebKit. Each engine covered Enter and close, Next and Complete with native numbers, mapped numbers and opted-in native text.
- Eight additional checks in temporary consumers of the delivered packages covered Next and Complete on numeric fields in a wizard list. After moving a refused row the diagnostic reported its new index. Removing that row cleared the restriction. These focused checks are separate from the ZIP suite.
- Checked and regenerated alerts, columns, forms, pilot and signup with each packaged CLI. All five outputs stayed byte-identical in both lanes. External validation notices are expected for the affected definitions.

## Private archive verification

The [candidate verifier](../../scripts/candidate/README.md) installed the local pair together with strict peers and one shared core in a separate clean consumer per version. Angular 22.0.6 and 22.3.4 each passed producer 12 and 13 probes, strict compilation, 505/505 consumer tests, ten Node cases and the six historical scripts. Chromium passed 240 keyboard and 63 lifecycle checks per version. Each version also passed 120 selection and nine refusal checks per browser in Chromium, Firefox and WebKit, giving 720 selection checks and 54 refusal checks.

All 36 checks passed, including archive integrity after execution and pilot evidence bound to the ZIP hash. In the separate five-route model the selected route measured 74,905 and 76,615 bytes against limits of 76,350 and 78,117. The product route measured 163,894 and 165,582 bytes, up 229 and 181 from [review 437](437-input-selection.md#transfer). Combined routes measured 167,146 and 168,849, up 225 and 174. The second figure in each pair includes navigation.

## Retained rbTable pilot

Rebuilt isolated copies of both [M83 configurations](455-unresolved-refusals.md) with the actual private pair. Production gzip level 9 includes the definition. Each Chromium run passed 89/89.

| Variant          |    M83 | Private RC.1 | Ceiling | Headroom |
| ---------------- | -----: | -----------: | ------: | -------: |
| Restore          | 82,983 |       82,978 |  85,000 |    2,022 |
| Links and issues | 84,862 |       84,871 |  87,000 |    2,129 |

These are measurements from retained copies. The current consumer checkout, physical IME, Safari and assistive technologies still need separate evaluation. The [handoff](../../scripts/candidate/PARA-CLAUDE.md.in) asks Claude to repeat the integration on the current template and report the two measurements with the ZIP hash. Owner-managed text decisions, private buffers and selected-row persistence ordering remain outside this change.
