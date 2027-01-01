# Review 444 — Consumer acceptance of 0.10.1-rc.2

2027-01-01. Claude compared the private pair with the released 0.10.0 in rb-template. The [RC.1 blocker](439-text-end-selection.md#consumer-result-and-reproduction) is resolved. No confirmed regression remains in this comparison. The consumer cleared the patch at `024cfa1` for final preparation. The owner chose to test the combined work in a private 0.11.0-rc.1 before a publication decision.

## Source and scope

The reviewed [archive](439-text-end-selection.md#private-artifacts) has SHA-256 `785b55f0d821a8ee667e632bf22fadca39bdcb1d290a85dab88d70a7c991e297`. The two tarballs match the recorded hashes. All 43 core and 47 Angular source files match `024cfa1fd67e19efdfdb5d56b88fb85e4ab575e9`. The handoff recorded the previous commit `aa12351` with local edits. That parent alone differs in one Angular source file. Keep the original ZIP and its receipt unchanged.

M74 through M77 are outside that review. The [input readiness guard](440-input-readiness.md), [JSON controls](441-json-leaves.md), [transfer changes](442-route-transfer.md) and [local acceptance helper](443-local-acceptance.md) require another consumer pass. Any patch-only fallback should use the reviewed commit. Prepare a public pair separately and repeat the archive, transfer and integration checks before release.

## Results reported by Claude

- The end caret, empty input, backwards selection and last two characters produced `casaxy`, `ab`, `y` and `cay`. The native input, mapped input, textarea and custom control passed five repetitions with 120 ms between keys and confirmations from 100 to 1,000 ms on Angular 22.0.6 and 22.3.4. The selected editor passed 560/560 per Angular version at 100 and 400 ms.
- The wider Angular 22.3.4 workload passed 1,239 of 2,112 on 0.10.0, 1,400 on RC.1 and 1,517 on RC.2. Of 18 apparent regressions relative to 0.10.0, the failures that persisted on repeat also reproduced on 0.10.0. This workload includes known limitations and timing variation.
- Numeric bursts had one known selected-row reorder failure in 1,098 cases per Angular version after excluding a malformed case. The five stored definitions remained byte-identical.
- The installed selection bank passed 88/88 on Chromium with both Angular versions and on Firefox and WebKit with 22.3.4. The linked pilot passed 89/89. The template's full check at `f18b6b1` passed 278 unit, 595 browser and 95 rbTable tests.

| Production gzip bytes |  0.10.0 |    RC.1 |    RC.2 |  Limit | RC.2 headroom |
| --------------------- | ------: | ------: | ------: | -----: | ------------: |
| Restore               |  84,402 |  84,404 |  84,400 | 85,000 |           600 |
| Links and issues      |  86,355 |  86,338 |  86,337 | 87,000 |           663 |
| Full form             | 180,800 | 181,673 | 181,674 |      — |             — |

The consumer found no appreciable change in time per key. Compare these numbers within this integration. The retained local pilot and the route model are separate measurements.

## Follow-up

On the pilot without links, the first two runs left the Restore button for “Posición del símbolo” visible after five seconds in the customer column. Then 13 complete runs and 60 isolated executions passed. RC.1 and 0.10.0 each passed seven runs. No trace was captured and the cause remains unknown. Retain the five-second assertion, capture a trace on failure and compare the saved value, displayed value and change indicator.

Known limitations include multiple unacknowledged text writes, dead keys and IME during delayed confirmation, undo, transformed text with an interior caret and unordered selected-row replies. Compare manual delayed handling separately from synchronous local acceptance. Claude did not test Safari, a screen reader, real IME, Condis or Obras. The M63 suite, 78 historical cases, 1,000 ms bursts and the exact 1,800-burst workload were omitted. Alternative workloads were used.
