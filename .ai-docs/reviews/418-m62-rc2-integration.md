# Review 418 — M62 integration of 0.8.0-rc.2 in rb-template

Claude reported no blockers or regressions on 2026-12-30 and recommended preparing the final 0.8.0 pair. The consumer tested copies on macOS with Angular 22.0.6 and 22.3.4. The private pair came from the working tree on top of fa53216. [Review 417](417-m62-closure.md) identifies the archives, independent code review and local measurements. This report records consumer results for the candidate only.

## Integrated rbTable editor

Production measurements include the definition, filter and counter, in bytes compressed with gzip level 9. Savings compare the same configuration against [RC.1](416-m62-integration.md).

| Configuration                              |  0.7.0 |   RC.1 |   RC.2 | Saved | Target | Margin to target |
| ------------------------------------------ | -----: | -----: | -----: | ----: | -----: | ---------------: |
| Unmodified application                     | 83,125 | 83,492 | 82,450 | 1,042 |      — |                — |
| Queries only                               |      — | 84,130 | 83,122 | 1,008 |      — |                — |
| Explanation                                |      — | 84,996 | 83,936 | 1,060 | 84,000 |               64 |
| Explanation and application restore action |      — | 85,276 | 84,214 | 1,062 | 84,500 |              286 |

Both [SPEC-060 targets](../specs/060-field-inspection.md#m62-closure) were met. The largest configuration left 786 bytes below the 85,000-byte ceiling. Queries alone came in three bytes below the 0.7.0 baseline. Adding the explanation to the queries cost 814 bytes. In Existencias the unmodified application saved 1,040 bytes against RC.1.

The consumer measured 4.27 ms per keystroke with the explanation and 4.33 ms on 0.7.0. With a hidden error the figures were 6.76 and 6.73 ms respectively.

## Hidden decimal and summary ownership

In «Importe del recibo», the application displayed one message naming the field, its error and the condition hiding it. A button led to the controlling field. The explanation stayed visible even when the filter matched nothing. The application restored the saved value on explicit request and saving became available again.

With `issueSummary: 'application'`, the host must present every entry from `unrepresentedIssues()`, including omitted properties and row errors without a field. The pilot covered both. Switching between application and default summaries preserved the row, focus and input. Omitting the option kept the built-in list.

## Consumer checks and limits

- The recorded full-form sequence produced identical logs on both candidates. Both core subpaths, `/selection` and `/runtime`, exported the `FormRuntimeSnapshot` type. The five producer-12 definitions worked without regeneration.
- Both Angular versions passed the 102 handoff tests, 267 earlier tests and nine consumer tests. The pilot passed 89 of 89 cases with and without adaptation.
- Unmodified Existencias on template main passed lint, build, 269 Angular unit tests, 44 core tests and 93 rbTable tests. With the explanation it passed lint, unit tests and 34 browser cases.

The consumer did not test a screen reader, other browsers, the full template browser suite or `test:crear`. Visible coverage alone cannot establish what a screen reader announces. The consumer did not independently repeat every measurement from Review 417.
