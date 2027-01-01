# Review 449 — 0.11.0 consumer verdict and second private candidate

2027-01-01. The consumer cleared 0.11.0-rc.1 for final preparation at `dae0d44`. [M80](447-comparison-performance.md) subsequently changed the shipped comparator. The owner selected a new private candidate for that change. The release target remains 0.10.0. No separate 0.10.1 release is planned.

## RC.1 results reported by Claude

The reviewed archive was built from clean `dae0d44f5a55530544e18d4a57bbe904799e8f92`. Its distribution matched the rebuild. It includes the [caret correction](444-rc2-integration.md) at `024cfa1`. M78 and M79 left both packages untouched. The ZIP and receipt remain unchanged. The following consumer measurements passed the [pilot check](../../scripts/candidate/evidence.mjs) against the original ZIP digest.

```json
{
  "zip": "1c0c56778ee4f5de57ff6d87323c81ea2818ce9de4077e08cd6ae310445c68e6",
  "restore": 82781,
  "links": 84694
}
```

| Production gzip bytes | 0.10.1-rc.2 | 0.11.0-rc.1 |  Limit |
| --------------------- | ----------: | ----------: | -----: |
| Restore               |      84,400 |      82,781 | 85,000 |
| Links and issues      |      86,337 |      84,694 | 87,000 |
| Full form             |     181,678 |     181,176 |      — |

- Claude reported no new regression or measurable per-key slowdown against the published pair. The consumer ran 47/47 new checks on Angular 22.0.6 and 22.3.4, 466/466 archive tests and 120/120 selection cases per tested engine. Firefox and WebKit ran only on 22.3.4. The wider text comparison had 215 failures on 0.10.0, 144 on 0.10.1-rc.2 and 143 on 0.11.0-rc.1. Known failures remain.
- Five definitions stayed byte-identical. Producers 12 and 13 worked. The pilot passed 89/89 in seventeen runs without links and one with links. The template's full check passed at `98a3918`. The Restore timeout for the customer symbol position did not recur. Its cause is still unknown.
- The [readiness signal](440-input-readiness.md), [atomic JSON controls](441-json-leaves.md) and [local acceptance helper](443-local-acceptance.md) worked within their contracts. Immediate local acceptance protected rapid native edits. The application still owns deferred text decisions, rejection handling and stale responses. Neither full-form method is present on the selected editor.
- Returning to text and reordering rows with delayed numeric confirmation remain sensitive to delays around 400 ms. Claude did not verify Safari, screen readers, real IME, Condis, Obras, navigation inside an atomic JSON value or the template's dirty-dialog warning. The original 1,800 bursts were replaced with a separate workload.

## RC.2 identity and scope

Prepared privately from `4853091ca2be53545a1f7f8746f1de3add464354` with local documentation and handoff changes. The manifest records a dirty tree, Node 22.23.1 and pnpm 10.28.2. Identify the delivered files by SHA-256.

| File                                              | SHA-256                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------ |
| `schema-engine-0.11.0-rc.2.zip`                   | `7ef2bfbec5342c96ef0dac16bec472965f11208afc4cd756510f7cdbbce4391f` |
| `rabassoft-schema-engine-0.11.0-rc.2.tgz`         | `f39ed6b0a1580f85f634aa92ef2a3814697bb4cf377aade0ec2427e74a611161` |
| `rabassoft-schema-engine-angular-0.11.0-rc.2.tgz` | `56746772755ffc3d68062d5c5ec0856fd5cf2e5bfd7eca217dcf735e16f2ac1f` |

Both private tarballs reproduced byte for byte in a second isolated build. The 172 core and 192 Angular distribution files match the workspace. Compared with RC.1, the core changes are the source, JavaScript and two compiler maps of `internal/form-changes`. Public declarations and all Angular code are identical. The other changes are the Angular README, versions and exact Angular references to core. M80's preview work and M81 history stay in the example.

The [Angular guard example](../../packages/angular/README.md#pending-edits-in-full-forms) distinguishes published and prerelease APIs. A refused number or native text can remain visible after delivery. A valid snapshot and a clear queue alone do not guarantee that the document matches the display. The owner reports refusal, reconciles the draft and asks for a fresh submit if Enter was blocked. The adapter does not replay the action.

## Local verification

The [handoff](../../scripts/candidate/README.md) retains all 466 RC.1 test identities and adds four M80 cases from the comparison suite. They cover insertion, nested reordering with a literal `__proto__` identity, diagnostic priority in shared and unmatched containers, and key order with detached results. The verifier checks 470 distinct identities across 13 suites and their sorted digest. A [differential run](../../scripts/compare-form-changes.mjs) against the installed RC.1 and RC.2 cores matched all 9,241 reports and diagnostics.

Both installed CLIs checked and regenerated the five retained definitions byte for byte. Existing external validation notices remain. With owner bindings and persistence stubs, the README example passed strict Angular compilation and Chromium checks for Enter while busy, explicit retry, the application refusal flag and invalid submission on both Angular versions. With a mapped text input, same-task submission waited for a new explicit submit after dispatch. With native text, a strict conflict preserved the external value and the refusal guard blocked persistence.

The workspace passed 2,409 tests across nine projects, 29 tooling checks, type checking, builds, five package checks, isolated frozen source rebuilds, import boundaries and 70 reference scenarios in Chromium. The npm onboarding check now passes with the other 68 release tooling tests. The release workflow and target are untouched.

All 36 checks in the private verification report passed. With Angular 22.0.6 and 22.3.4 separately, strict peer installation resolved one core. Each lane passed the producer 12 and 13 probes, strict compilation, 470 identified tests, ten editing checks, 115 historical checks and 240 keyboard and 63 lifecycle scenarios in Chromium. Each engine (Chromium, Firefox and WebKit) passed 120 selection and save cases per Angular version. The final integrity check matched the original ZIP digest.

The five-route model measured these production gzip totals on Angular 22.0.6. Unused Angular import warnings remain. This model uses a separate workload from rbTable.

| Model          | Without navigation | With navigation |
| -------------- | -----------------: | --------------: |
| Selected       |             74,899 |          76,615 |
| Selected limit |             76,350 |          78,117 |
| Product        |            163,265 |         164,952 |
| Combined       |            166,511 |         168,217 |

## Retained pilot

The two retained RC.1 pilot copies were duplicated and rebuilt with the actual RC.2 tarballs. Each Chromium run passed 89/89. Ten more runs of the customer Restore scenario passed without the timeout. Production gzip level 9 includes the definition in both rows.

| Variant          | Local RC.1 | Local RC.2 | Change | Headroom |
| ---------------- | ---------: | ---------: | -----: | -------: |
| Restore          |     82,781 |     82,981 |   +200 |    2,019 |
| Links and issues |     84,703 |     84,860 |   +157 |    2,140 |

The linked RC.1 baseline here is nine bytes above Claude's measurement. Compare within each setup. The RC.2 pilot file uses its own ZIP digest. These copies cannot establish results for the latest template.

## Independent review

The complete independent pass found zero outstanding issues. It checked the two ZIPs, manifests, all 364 distribution files, test identities and the 36 verification results. It repeated the 9,241 comparisons and checked the five definitions in both Angular lanes. Lint, formatting, documentation links, reference snippets, public repository policy and diff checks passed.

## Consumer follow-up

The [review message](../../scripts/candidate/PARA-CLAUDE.md.in) requests report parity, median and p95 query times across 50, 200 and 1,000 columns, template regressions, production transfer and per-key cost separately. Keep the [M80 example's 12.3 ms input result](447-comparison-performance.md#chromium-results) separate from the consumer workload. The 10 ms example goal remains open. Await the consumer verdict for this exact ZIP before selecting final sources.
