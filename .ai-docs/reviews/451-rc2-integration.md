# Review 451 — Claude’s 0.11.0-rc.2 integration verdict

Claude cleared [RC.2](449-private-011-rc2.md) for final preparation with no confirmed regression against 0.10.0. The reviewed package tree, including the updated Angular README, is `3c43fda`. The archive records the earlier HEAD `4853091` with local edits. Checking out that earlier commit alone would omit the README update. The original receipt remains intact.

```json
{
  "zip": "7ef2bfbec5342c96ef0dac16bec472965f11208afc4cd756510f7cdbbce4391f",
  "restore": 82976,
  "links": 84868
}
```

These are consumer results for the RC.2 ZIP. See [review 452](452-final-011.md) for the separate final build.

## What changed

M80 changed only the implementation of `getFormChanges` in the shipped code since RC.1. In 40,000 randomized comparisons, RC.2, RC.1 and 0.10.0 returned identical reports, ordering and first errors. Claude measured these median times in milliseconds with the Existencias definition and synthetic columns.

| Columns | Edit RC.1 | Edit RC.2 | Full copy RC.1 | Full copy RC.2 |
| ------- | --------: | --------: | -------------: | -------------: |
| 50      |      0.26 |      0.17 |           0.42 |           0.33 |
| 200     |      1.07 |      0.70 |           1.70 |           1.35 |
| 1,000   |      5.68 |      3.77 |           9.37 |           7.56 |

The Angular save example passed 144/144 checks on each of 22.0.6 and 22.3.4. Enter during pending work shows a notice. A second explicit attempt saves the most recent accepted value.

**Correction to the RC.1 report.** After a synchronous refusal, a number or native text input can show the refused value until blur, then reverts. A custom text control reverted immediately. During that interval `hasPendingInput()` can be false and an unguarded submission could save the earlier value. The documented guard prevents this. Subsequent typing, selection and focus were preserved.

## Consumer coverage

The archive passed 470/470 tests. Numbers, restoration, refusals, dialog and wizard passed with both Angular versions. One late refusal failed under load and passed three repeats. Five definitions remained byte-identical. The template passed `pnpm comprobar` at `08f5508`.

Eleven of twelve pilot runs passed 89/89. In the other run, customer and agent timed out in different processes that stopped responding almost simultaneously. The affected cases passed 36/36 repeats under load. Saturation is plausible but unconfirmed. The earlier symbol-position Restore failure did not recur and its cause remains unknown.

| Production gzip bytes          |    RC.1 |    RC.2 |  Limit | Remaining |
| ------------------------------ | ------: | ------: | -----: | --------: |
| rbTable with Restore           |  82,781 |  82,976 | 85,000 |     2,024 |
| rbTable with links and notices |  84,694 |  84,868 | 87,000 |     2,132 |
| Full form                      | 181,176 | 181,170 |      — |         — |

## Remaining coverage

Immediate visual rollback and the pre-existing limits with delayed text edits at the end of a field and reordering rows with a pending number remain separate follow-ups. Angular code was unchanged from RC.1, so Claude did not repeat the broad text comparison, 100 and 1,000 ms text delays, the 400 ms reorder, Firefox or WebKit. Safari, assistive technology, real IME, Condis, Obras and the original 1,800 bursts were outside this run.
