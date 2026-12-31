# Review 431 — Corrected private 0.10.0-rc.7

This handoff supersedes [the first RC.7](430-private-pending-rejection.md). It contains M69 at `bfb6289` plus local Angular corrections and browser regressions. Use a fresh extraction and install both archives from that directory. The private version is unchanged. Check the hashes before comparing with [RC.6](428-refocus-candidate.md).

## Consumer findings

The consumer tested RC.6 at `0ff0a9b` with Angular 22.0.6 and 22.3.4. The busy-thread and burst regressions passed. The pilot passed 88 of 89 tests. Restoring a number by mouse yielded 32 instead of 23 after the next key. The consumer also reported loss of the keyboard selection while resuming a pending number, intermittent invalid text carried to an equal-valued row, and out-of-order owner replies.

The first RC.7 reproduced the mouse failure in all eight selected-item attempts in the minimal example. Typing 3 after restoring 5 yielded 35. The keyboard reproduction also yielded 578 instead of 8 when returning to 57. A test that explicitly selected all on re-entry had masked the keyboard problem.

## Corrections

- Restore still supersedes the previous draft immediately. The mapped control lets Angular paint the accepted number with the removal of the restore button. The application frame controls focus.
- On full-form focus, native and transformed numeric controls resume the latest proposal while preserving a real, nonempty selection of all text. The adapter checks focus after synchronization. No selection is imposed on an empty display. The native renderer protects a resumed draft from echoes without treating ordinary focus as an edit. Clear and Set null end editing before sending the new proposal.
- A transformed input can change in the DOM before Angular renders the draft. Synchronization now lets the binding observe the draft before reset even if the two rows have equal accepted values. The first fix covered invalid text. Independent review showed that 05 and 5,0 could also survive and change the next edit. The final cases switch rows in the same JavaScript turn, check the text, errors and emitted edits, then type 3 at the end and require 5 in A and 53 in B.
- The [editing bank](../../scripts/controlled-editing/README.md) retains the 240 keyboard scenarios and adds 37 lifecycle cases to the previous 26. The action names for clearing by keyboard and clearing by button are disjoint.

[Selective rejection](429-pending-rejection.md) still targets the exact outstanding full-form numeric operation via `rejectPendingOperation(op)`. The owner must cancel the obsolete callback first. Selected items still use synchronous local acceptance. The application must order its persistence replies by identity and revision. There is no new public API or change to the producer.

## Private handoff

| File                                            | SHA-256                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.10.0-rc.7.tgz         | `851bf511216b0bf9f1fa88c643c3ca0f34e3b709f1cec57033d4818d7aa0b4f3` |
| rabassoft-schema-engine-angular-0.10.0-rc.7.tgz | `fcf724126f2e31f4b9178980e0aee25661233e7d66a9df8f4b7758912d6246fe` |
| schema-engine-0.10.0-rc.7-corregida.zip         | `82ec775fc849a44bc4bf9d7b627f957ce13b18e5203a1c304102abda1eb856b5` |

Two builds produced identical archives and two assemblies produced identical ZIPs. All 42 extracted files match the handoff. Both manifests are private, omit publishConfig and use the exact candidate pair. Core is byte-identical to the first RC.7. The source manifests, registry workflow, RC.6 archives and original RC.7 archives are unchanged.

## Measurements

Two temporary copies of the consumer pilot used the supplied variants, fixture inputs, production build and gzip 9 measurement, including the 7,286-byte definition. The copies included the demo support and chat fixtures needed by the browser tests.

| Pilot                | Gzip bytes |  Limit | Margin |
| -------------------- | ---------: | -----: | -----: |
| Restore              |     84,404 | 85,000 |    596 |
| Links and issue list |     86,342 | 87,000 |    658 |

The separate five-route import model measured 76,344 bytes without links and 78,112 with links. These are 6 and 5 bytes below the RC.6 limits. This model excludes application code and the definition.

## Independent review

The first review caught stale text after native Clear and Set null, an ordinary focus incorrectly treated as editing during a locale change, an empty range treated as select-all, and a collision between the test names for keyboard and button clearing. The next review of the row fix caught valid equivalent drafts surviving before paint. All have regression coverage.

The final independent pass on the corrected ZIP and the code delta from `bfb6289` closed with zero findings and no unresolved change requests. The reviewer reproduced both distributions, the tarballs and the ZIP byte for byte and verified the original hashes. The 63 lifecycle checks passed in both Angular versions. An additional 640 row switches showed no carryover. Separate checks with abc, 5 followed by a comma, 05 and 5,0 left A at 5 and B at 53 after End and 3. The keyboard matrix was run separately.

## Verification

Node 22.23.1. Fresh ZIP extractions with strict peer resolution on Angular 22.0.6 and 22.3.4 resolved one core apiece. All 450 source and distribution files matched the workspace and both installations. The four Angular source files differ from the committed M69 tree.

- Per Angular version, strict Angular compilation, installation and definition probes, the stock fixture, 370 candidate tests, 309 retained RC.6 tests, ten packaged Node checks and six browser scripts passed. The full Chromium bank passed 240 keyboard scenarios and 63 lifecycle scenarios in each version. The 12 fast workspace checks include two transfer checks absent from the consumer ZIP.
- Per version, the consumer scripts passed 48 restore attempts (all 53), 200 keyboard checks at delays of 0, 100, 150, 250 and 400 ms and 48 same-value row switches with invalid text. A separate wizard probe with both controls confirmed that after late rejection an immediate new proposal blocks navigation before paint.
- The five producer 12 definitions passed CLI checks and byte comparisons after regeneration (154, 134, 98, 93 and 781 records). The configured definition uses producer 13.
- Both pilot variants passed 89 of 89 in Chromium, including the numeric restore and focus cases. A temporary copy of the retained consumer fixture with the existing numeric patch passed 270 tests on Angular 22.3.4. No consumer repository edits.
- Four retained consumer suites passed 120 tests in each version with one worker. Under concurrent load an intermediate build produced 12 instead of 1 in the old delayed item echo test on 22.3.4. The final candidate also passed five separate repetitions of that case for each control on 22.3.4. These tests do not guarantee arbitrary server reply order.
- The workspace passed 2,318 tests, including 561 Angular tests. The suites overlap. Type checks, package and artifact checks, isolated source builds, 31 reference browser tests, formatting, lint, documentation links, repository policy and diff checks passed. The reference build still warns about its initial bundle budget and the existing Ajv CommonJS dependency.

The full consumer template suite, per-key latency, Firefox, Safari and assistive technology remain outside this run.
