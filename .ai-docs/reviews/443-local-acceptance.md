# Review 443 — M77 local acceptance in Angular full forms

2027-01-01 on develop over `fa2f09e`. [SPEC-075](../specs/075-local-acceptance.md), [ADR-089](../adrs/089-local-acceptance.md) and [PLAN-080](../plans/080-local-acceptance.md).

## Decision

With the M76 packages on Angular 22.0.6 and 22.3.4, a native text field proposed `casax` and `casaxy` before the next render. An owner that updated only its binding hit STALE_OPERATION on the second edit. Explicit immediate confirmation already worked. The new [owner example](../../packages/angular/README.md#local-acceptance-in-full-forms-develop) encapsulates strict application and runtime confirmation for this synchronous case.

The handler passes an ordinary document signal. The helper uses the latest owner root, including unrendered sibling changes and row moves. It consumes the exact live output, confirms the strict result and writes the same root. Ordinary validation issues may leave an accepted form invalid. If running validation fails, the owner retains the previous document. A rejected native edit must also display that document after reconciliation. No baseline write, persistence or new operation occurs.

The reference application keeps the explicit rejection and pending branches. Mapped text can still await delivery, so an application must check validity, input readiness and its own work before submission or navigation. Deferred owners keep the manual API. The caller must pass the bound signal with normal identity equality, keep validation pure and reconcile private control drafts. The method does not handle out-of-order remote replies. Selected rows retain their immediate application contract.

## Regression and independent review

The initial tests failed without the new method. After implementation, three extra assertions exposed a stale native text or number after a validator exception or invalid target. The adapter now repairs native display for that decision only. Ordinary ignored and manually handled proposals keep their established policies.

The first independent review identified two further issues. Both reproduced before the fixes.

- A nested sibling acceptance superseded an outer edit. Attempting local acceptance of the original output left the number pending or the text visible. Track each active handler and whether it has decided. Refuse only the superseded, still-undecided local attempt. Copied and foreign operations cannot settle the active proposal.
- After an earlier numeric reply, a local refusal of the queued successor could remove the readiness guard for an incomplete draft. Finish the drained queue before installing one correction watch. Test both a late refusal and an acceptance of the previous head, with native and mapped controls, including the instant before repaint.

The second independent review found no remaining issues in those changes. The targeted suites passed 242 checks before the final transfer adjustment.

## Transfer

The first integrated measurement after the fixes showed 82,839 and 84,754 gzip bytes. The two selected chunks contained 98 additional uncompressed bytes in the shared native utilities. Isolate the native decision reader in a separate module and forbid it alongside the full binding on the selected production graph. The selected editor does not implement `applyOperation`.

The retained pilot includes Restore, filter, counter and the 7,286-byte compressed definition. The second build adds links and the issue list. The measurements count compressed production files at gzip level 9 on the same retained integration as [M76](442-route-transfer.md#transfer).

| Pilot      |    M76 |    M77 |  Limit | Headroom |
| ---------- | -----: | -----: | -----: | -------: |
| Restore    | 82,808 | 82,781 | 85,000 |    2,219 |
| With links | 84,724 | 84,703 | 87,000 |    2,297 |

Small differences depend on the bundler. These results cover isolated copies of the retained pilot. They do not certify the current template checkout or browser input latency.

Both final pilot variants passed 89/89 Chromium cases. A third complete independent review after isolating the native module found zero findings or unresolved requests. It was a read-only review of the implementation, tests, examples and graph guard. The measurements and verification below were run separately.

The installed model measured seven production builds for each navigation setting with changes and inspection enabled. The five-route configuration uses the selection loader and `provideSchemaItemControls`. It counts each shared file once for combined cold transfer. Deltas here use M76, while the verifier retains its older absolute limits.

| Route    |     M76 |     M77 | Delta | M76 with links | M77 with links | Delta |
| -------- | ------: | ------: | ----: | -------------: | -------------: | ----: |
| Selected |  74,755 |  74,719 |   −36 |         76,486 |         76,464 |   −22 |
| Product  | 162,725 | 163,065 |  +340 |        164,432 |        164,806 |  +374 |
| Combined | 165,974 | 166,308 |  +334 |        167,702 |        168,075 |  +373 |

Selected headroom is 1,631 and 1,653 bytes under the existing limits of 76,350 and 78,117. The graph checks passed for both variants. Product and combined transfer increased because the full form includes the new decision path. The model also printed unused Angular import warnings.

## Verification

A disposable build used private test versions in temporary directories. The final SHA-256 for the local rehearsal ZIP was `31a50d5cdea14ec1243feabe1d412b157d670b4e0b04fb63752e09d4815a3206`. The two installed copies matched the workspace output byte for byte across 86 core and 96 Angular JavaScript and declaration files. The [RC.2 archive](439-text-end-selection.md#private-artifacts) remains at `785b55f0d821a8ee667e632bf22fadca39bdcb1d290a85dab88d70a7c991e297`. The protected release configuration and package versions remain unchanged.

The complete workspace test run passed 2,396 tests across nine projects plus ten candidate and thirteen editing tooling tests. Type checking, lint, five package checks, isolated source rebuilds and 42 reference browser tests passed. The reference app still warns about an initial bundle of 1.46 MB against its 1.30 MB warning threshold and Ajv CommonJS use. This warning concerns the reference app, measured separately from the compressed route budgets.

Both Angular 22.0.6 and 22.3.4 passed clean offline strict-peer installation, producer 12 and 13 probes, strict compilation, 466 identified installed tests, ten fast editing tests, 115 historical checks, 240 keyboard and 63 lifecycle cases. The installed suite now includes the rapid input tests, with the expected identities checked independently. The [browser bank](../../scripts/controlled-editing/README.md) keeps the manual submit cases and adds sixteen local decisions per engine and Angular version. They cover rapid typing, paste, replacement and deletion across the native input, mapped input, textarea and custom control.

Chromium, Firefox and WebKit each passed 120 selection and save cases per Angular version (720 total). Both installed CLIs checked and regenerated the five retained definitions byte-identically. The existing external validation notices remain. Documentation and links, formatting, public repository policy and diff checks passed.
