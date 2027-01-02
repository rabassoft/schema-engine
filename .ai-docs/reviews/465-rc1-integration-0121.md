# Review 465 — Consumer verdict on 0.12.1-rc.1

Claude cleared the [sealed RC.1](464-angular-patch-0121.md) for final preparation. Its manifest recorded the working tree over `8a3fec8`. The implementation is now committed at `b728107`. The Angular package README in that commit already says “from 0.12.1”. The sealed candidate retained the earlier wording.

```json
{
  "zip": "7c6c83843c25b0d05160d26c0ca45a0c98bedaf1e2fb5ab803b6013d2dbcfba5",
  "restore": 82986,
  "links": 84879
}
```

## Consumer results

Claude reported the following comparisons with 0.12.0 in Chromium using Angular 22.0.6 and 22.3.4.

| Check                                                              |  0.12.0 |    RC.1 |
| ------------------------------------------------------------------ | ------: | ------: |
| Closures and definition changes without false warnings             |  88/780 | 780/780 |
| Real failures reported as expected                                 |   69/98 |   98/98 |
| Nodes after 120 full form section closures in the consumer fixture |   6,327 |     105 |
| Native numeric cases on 22.3.4                                     | 100/156 | 156/156 |

Native numbers also passed 156/156 on 22.0.6. A Spanish `0.234` now blocks saving. The old consumer fixture retained about 51 nodes and two listeners per close. Item editors showed retention with tabs but not with sections. Absolute counts depend on the fixture. The [final verification](466-final-0121.md) uses a separate minimal fixture and checks growth.

Twelve of the thirteen new unit cases failed against 0.12.0. The remaining case protects existing behavior. The ZIP suite passed 518/518 and the wizard refusal checks passed 184/184. Five definitions kept identical bytes. On Angular 22.1.8 rbForms passed 55/55 after changing only the false warning expectation. Its custom number parser remains independent.

The rbTable pilot passed six runs of 89/89. Production gzip including the definition grew by 13 and 8 bytes respectively, within the 85,000 and 87,000 byte limits. The template's full check passed at `15aa0ff` with rbTable and without Obras.

## Limits

Outstanding behavior for a removed outlet is described in the [upgrade notes](../releases/0.12.1.md). Claude did not run Firefox, WebKit, Safari, assistive technology, timing checks, README examples, Obras or the full repository suite. The available rbGantt was 0.3.0 and Obras required 0.6.0.
