# Review 464 — Native number grouping and form teardown in 0.12.1-rc.1

## Scope and identity

This private candidate includes uncommitted changes on develop at `8a3fec878d2f0ee1711313476b0261ec7fd15b47`. That commit identifies the base only. The manifest records `dirty: true`, Node 22.23.1, pnpm 10.28.2 and the lockfile digest. Use the ZIP digest to identify this review. The [published pair](../releases/0.12.0.md#published-pair), release target, workspace versions and M88 remain unchanged.

| Artifact                                        |     Bytes | SHA-256                                                            |
| ----------------------------------------------- | --------: | ------------------------------------------------------------------ |
| schema-engine-0.12.1-rc.1.zip                   | 1,045,672 | `7c6c83843c25b0d05160d26c0ca45a0c98bedaf1e2fb5ab803b6013d2dbcfba5` |
| rabassoft-schema-engine-0.12.1-rc.1.tgz         |   623,425 | `87eea1c2627ca329e7e04b79d9206d715079710caa1823649150e6b86f53f7c6` |
| rabassoft-schema-engine-angular-0.12.1-rc.1.tgz |   294,800 | `b2e580b56fa90b1488fdd25ff8985b6163f6b68dcf53af229cc31513e92f0aae` |

Both archives match the independent preflight build. Both set `private: true` and omit publication settings. Angular requires the exact matching core. Core differs from 0.12.0 only in package metadata. All public declarations are unchanged. The ZIP includes the Spanish handoff and 48 files in total. The [private verification instructions](../../scripts/candidate/README.md) apply.

After sealing, the release tooling rejected development wording in the workspace README. The packed Angular README says “Native number inputs on develop.” The working tree says “Native number inputs from 0.12.1.” This is the only content difference beyond candidate packaging metadata. The correction leaves the instructions and behavior unchanged. Preserve this ZIP and use a new version for any replacement.

## Regression evidence

The first run against the previous implementation failed 19 checks. Eight covered number parsing, four exercised the Angular editors and seven reproduced spurious teardown failures.

- [Native number parsing](../../packages/angular/src/native/number-codec.ts) rejects a grouped integer whose first normalized digit is zero. This also covers signs and localized digits. Ungrouped leading zeros, valid group sizes and locale-specific decimals remain supported. In Spanish, pasting `0.234` leaves the accepted value intact. Typing it may first commit the valid prefix `0`. The resulting draft stays visible and invalid until corrected. It never proposes 234. Application controls keep their own parsers.
- [The host](../../packages/angular/src/presentation-host.ts) checks the lifetime of the original projection in a microtask. [Panel entries](../../packages/angular/src/presentation-outlets.ts) also wait for their own panel to finish teardown. This second check prevents a false panel failure before the outer host retires. Mount audits and duplicate or foreign claims remain synchronous. Removing outlets from a live section still raises one diagnostic.
- [Teardown tests](../../packages/angular/test/presentation-teardown.test.ts) exercise a registered section, grid, tabs, accordion, wizard, simultaneous removals and definition replacement. A live section dropping both entries reports one failure. The [projection suite](../../packages/angular/test/advanced-presentation-projection.test.ts) also exercises removal inside a live panel.

Both Angular 22.0.6 and 22.3.4 passed the 675 adapter tests. Additional checks against the private package passed 12 scenarios per browser and Angular version in Chromium, Firefox and WebKit. These covered full forms and selected items, invalid entry and correction in Spanish, US English and Egyptian Arabic, and typing the Spanish example one character at a time. Five retained producer 12 definitions passed CLI checks and byte-identical regeneration in both consumers. Existing external validation notices remain expected.

A disposable copy of the forms consumer passed 55/55 checks on Angular 22.1.8 after updating its test that expected the false close diagnostic. Its separate numeric parser still needs its own fix. No consumer repository changed.

## Private installations

Fresh strict npm installations on Angular 22.0.6 and 22.3.4 resolved one shared core each. Both passed public entry point checks, producers 12 and 13, strict Angular compilation, 518 tests in 14 suites, 10 Node checks and six historical scripts covering 115 cases. Each passed 240 keyboard and 63 lifecycle checks in Chromium. Each browser engine (Chromium, Firefox and WebKit) passed 120 selection and save checks and nine refusal checks on each Angular version.

All 36 verification steps passed, including the final ZIP digest check and pilot budgets. The separate five-route model measured 74,912 and 76,623 bytes for selection without and with navigation. Its builds emitted unused Angular import warnings. npm also warned about environment configuration inherited from pnpm.

## Pilot and workspace

Two retained pilot copies built with Angular 22.3.4 and the matching preflight archives passed 89/89 Chromium cases each. Production transfer uses gzip level 9 on the editor-specific files including the 7,286-byte definition. The comparison column uses the retained M84 pilot, distinct from a new run on the current template.

| Pilot             | Retained M84 |   RC.1 |  Limit | Remaining |
| ----------------- | -----------: | -----: | -----: | --------: |
| Restore           |       82,978 | 82,977 | 85,000 |     2,023 |
| Links and notices |       84,871 | 84,873 | 87,000 |     2,127 |

The workspace passed 2,500 unit tests, 31 tooling checks, 75 release checks, 25 public repository tests, type checking, package smoke checks, frozen isolated source rebuilds, reference boundaries and snippet checks. The Angular reference application passed all 103 Chromium scenarios. The ZIP suite and workspace suite overlap. The ZIP preserves the prior 505 test identities and adds 13 regression cases.

## Independent review

The initial review found a false positive in the conditional renderer test. A missing JIT signal input binding could fail during setup, and the optional click could skip the action. Four test renderers now register the binding explicitly. The test requires an actual mounted input, a working button and no initial diagnostics before removal. The handoff also clarifies whole-form teardown and the US decimal example. The repeated independent code review found no outstanding issues and included 125 layout replacement combinations and 756 numeric checks across 21 locales.

A final independent pass reviewed the complete diff, the new files, the sealed ZIP, both receipts, all 224 core and 249 Angular package entries, the test identities, regressions, pilot measurements and available logs. It repeated the layout and locale probes and closed with zero findings and no unresolved requests. The second-version browser and transfer checks were still running during this pass.

Native Safari, assistive technologies, physical IME, live customer applications and the current full template remain outside this local verification.
