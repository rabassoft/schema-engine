# Review 405 — M59 integration in rb-template

On 2026-12-29 the owner supplied Claude's report and the updated pilot patch for the two private 0.6.0-rc.2 archives identified in [Review 404](404-m59-closure.md). Claude ran these checks in copies with JSON Forms unchanged. The reported decision was to integrate, with no blockers or functional regressions. These results belong to RC.2, before final packaging.

## Integrated size and cost

Production gzip level 9 on the same machine and method, including the rbTable definition in the complete demo.

| Configuration                                   |  Bytes | Increase over 0.5.0 | Remaining to 85,000 |
| ----------------------------------------------- | -----: | ------------------: | ------------------: |
| npm 0.5.0                                       | 81,796 |                   0 |               3,204 |
| RC.2 with existing UI                           | 82,600 |                 804 |               2,400 |
| RC.2 with light frame, count and restore button | 83,893 |               2,097 |               1,107 |

The UI added 1,293 bytes over the unchanged interface. The full result was 858 bytes below the RC.1 badge configuration. The rbTable-only build went from 79,425 to 80,991 before the focus correction. That correction added 31 bytes in the full demo. A separate Mac run with a different frame measured 81,708 and 83,196. Keep those comparisons separate.

Processing per keystroke rose from 7.3 to 8.0–8.4 ms on the main machine, with a smaller increase of 0.1–0.2 ms on the Mac. Opening time was effectively unchanged. The repeated cost warrants tracking. The report does not isolate engine and frame CPU costs.

## Coverage and adoption

- Both hashes, one shared core under strict peers, the probe, strict types, 50 supplied tests, 267 earlier tests with producer 12 and five byte-identical definition round trips passed. RC.1 failed the new observation 364 probe as expected.
- All 669 saved/current pairs and 1,080 restoration checks passed, including 108 pending changes of selection. The captured function can restore the old row only while it is still bound. The application must apply the emitted identity. Both template aliases compiled in AOT.
- Rejection (420 + 420), null and presence (338 + 184), and native controls (34 + 34) passed. The pilot passed 111 browser tests. After correcting focus Claude repeated the restoration subset with one new case, 19 in total. Stock passed 21 tests in an older copy with regenerated metadata and without the new frame. The current stock template still needs verification.
- Shared mark and count took 78 lines, shared frames +22/−7, rbTable +14/−1, three full form cases +21/−4 and translations 18 lines. There were zero per-control edits.

Use only the corrected RC.2 pilot patch. After painting the accepted value the frame returns focus only if focus was lost. The previous patch could steal focus from the next field. Confirm the design in the template project. Supply the actual saved reference together with each frame, including the initial alert rule and the signup draft. An empty object is appropriate for signup without a saved draft. The application filters listOrder and reportOrder for display and still saves reordering. Zero changed fields can also coexist with an empty parent.

In the current template, regenerate the older stock definition with strict structured settings. Wait for the newly selected column before typing in the intermittent browser case seen on both versions. Repeat the integrated measurement and focused checks with the final archives. No change to the library contract was requested.
