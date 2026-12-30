# Review 416 — M62 consumer integration of 0.8.0-rc.1

The 2026-12-30 consumer report on copies of rb-template found no blocker or regression. The five producer-12 outputs remained usable. After setting Decimals to 1.5 and switching to Text, the explanation identified the error and the controlling format. The value survived switching, reorder and external updates. The application could focus the controlling field when available. It still owns navigation, translation, filter reset and any explicit restoration. Hidden fields cannot be focused or restored through the ordinary field action. No mapped control changes were required.

| Pilot production route with definition, gzip 9    | Bytes | Delta vs 0.7.0 |
| ------------------------------------------------- | ----: | -------------: |
| 0.7.0 with filter and counter                     | 83125 |              0 |
| RC.1 unchanged application                        | 83492 |           +367 |
| RC.1 with queries                                 | 84130 |          +1005 |
| RC.1 with explanation                             | 84996 |          +1871 |
| RC.1 with explanation and application restoration | 85276 |          +2151 |

The explanation added 1,217 bytes in stock. The pilot recorded 4.71 ms per key on 0.7.0 and 4.70 with the explanation. The four-byte remaining margin and duplicate built-in summary motivated the follow-up in [SPEC-060](../specs/060-field-inspection.md). A type was also missing on /selection.

The consumer reported 100 handoff, 267 earlier and nine additional tests on Angular 22.0.6 and 22.3.4, plus 89 pilot cases. Unmodified stock passed lint, build and 269 Angular, 44 core and 93 rbTable tests. Adapted stock passed lint, unit checks, 33 browser cases and the new scenario. The general browser suite, test:crear, other browsers, screen reader and [Review 415](415-field-inspection.md) figures were outside this consumer run.
