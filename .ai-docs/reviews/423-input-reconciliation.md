# Review 423 — Pending input and configured renderer corrections

2026-12-31 on develop at 3d43aef with local changes under [PLAN-068](../plans/068-input-reconciliation.md). The consumer review covered b2e99db and 814ac3f. It reported 269 of 270 template tests, incorrect stored decimals and 84,915 gzip bytes including Restore on M64. The cumulative private 0.10.0-rc.2 includes M65. Source manifests, the public release target and the earlier ZIPs remain unchanged.

## Corrections and review

1. The original probes reproduced 125 for a native Spanish decimal and 25 for a mapped control. A render deadline could expire before the owner's reply. Each leaf now compares its identity, accepted value and outstanding numeric proposals. A transformed control keeps the latest proposal through older acknowledgements. A valid unconfirmed edit reverts on blur if ignored. Incomplete text survives blur. Tests check the final value and text, validity and absence of duplicate operations.
2. An equal copy or a sibling change keeps the draft. A new value for that field supersedes it unless it acknowledges a proposal. Both directives expose discardPendingInput() for an intentional reload. The application must cancel stale callbacks. Echoes are assumed ordered, with at most 64 outstanding proposals per numeric field. A coincident external value requires explicit discard.
3. Hidden or disabled fields discard pending text. Restore and selection changes also clear drafts even with equal data. In a full list the draft follows its identity across reorder. Removing another row cannot erase it.
4. Save using the editor's snapshot().valid. Document validation and field validity describe accepted data and can still be true while the input is invalid. The adapter README and tests distinguish these signals.
5. The projected wizard blocks Next on the affected step and Complete on any pending parse issue. A blocked request returns and reports PENDING_INPUT with a path and message. The ordinary runtime snapshot and inspection context remain available.
6. Unsupported configuration reports INVALID_UI_CONFIG at the failing path with either condition mode. No producer change.
7. Nullable fields retain the native null policy and report NULLABLE_SCHEMA_CONTROL when an explicit registered control is skipped. Unknown names produce UNKNOWN_SCHEMA_CONTROL even without a type fallback. Review also exposed the missing fallback through choose. The tester records that result per registry so the fallback can diagnose it without running the chooser again.

The size work shares renderer ranking, registration checks and presentation diagnostics. Review checked descriptor access, malformed registrations, diagnostic parameters and ordering, tie order, projection validity and the boundary between the core and Angular. Repeated regression checks cover the valid ignored edit on blur and the fallback through choose.

## Private evidence

Two package assemblies and two ZIP assemblies matched byte for byte. The manifests are private without publishConfig. Angular requires the exact matching core. The 450 files under src and dist match the workspace.

| File    | SHA-256                                                            |
| ------- | ------------------------------------------------------------------ |
| core    | `322b5afef8514fdff909bdb37bc1024d332a0e86072b522340f8fc0ea80e14cd` |
| Angular | `358cb3d3809a4d8231515274588e09d290105d9d75e97f9d91af66767a32e2c6` |
| ZIP     | `42d60f3096654440d54036575ea50cfa756e16c20d62ab775f5b1594c41293f4` |

## Consumer verification

On Angular 22.0.6 and 22.3.4, installation of the extracted archives with strict peers resolved one core. Each version passed strict compilation, 172 handoff tests, 321 overlapping regression tests, 80 adapted consumer cases, and the producer 12 and 13 probes. CLI checks and byte comparisons reproduced the five producer 12 artifacts with 781, 154, 134, 98 and 93 records.

The isolated consumer harness replaces the previous expectations for equal copies and removal of an unrelated row. It asserts the observations about disabling, validity and the wizard, and checks all four delays. The original probes are untouched. Chromium on each Angular version passed 60 four-input sequences, seven keyboard and blur cases, two navigation cases and all 16 decimal combinations. The ZIP includes decimal.cjs. It types 12,5 in es-ES at 120 ms intervals, using a form or item, native or transformed input and 0, 100, 150 or 250 ms confirmation. Each stored 12.5 and displayed 12,5 with a valid editor and no parse errors.

A separate copy of the template at origin/main 1bdb8dc with the supplied integration patch passed all 270 Angular tests in 59 files. product-form.spec.ts compared byte for byte with that revision. The application should use explicit discard on a deliberate reload instead of relying on an epoch and a new document reference. No template changes were made in its checkout.

## Transfer and limits

The [review 422](422-field-navigation.md) five-route production model uses Angular 22.0.6, gzip 9, the selection loader, provideSchemaItemControls on both routes, --changes and --inspect. The second run adds --navigate.

| Selected route    | Gzip bytes | Delta from M64 |
| ----------------- | ---------: | -------------: |
| M64               |     77,029 |              0 |
| M65 rc.1 unused   |     77,165 |           +136 |
| M65 rc.2 unused   |     77,098 |            +69 |
| M65 rc.2 imported |     78,779 |         +1,750 |

The selection-basic model with Angular external measures 61,337 bytes against 61,456 on M64. The portable compiler remains out of the selected route. These models omit the consumer application and definition. The current integrated pilot was unavailable in this checkout. Repeat on the same consumer build including the definition, filter, counter, explanation and Restore. Measure optional navigation separately, including total transfer if deferred. The 85,000-byte budget remains unverified. No new consumer CPU, accessibility, Firefox or Safari measurements.

## Final local review

After the blur and chooser corrections, the complete local review repeated all seven findings, the shared resolver and presentation changes, registration diagnostics, navigation compatibility, candidate contents, documentation and verification results. Zero unresolved local findings or change requests. The integration budget remains an external gate.

The workspace passed 2,157 tests, builds, type checks, package smoke, 11 artifact and CLI checks, isolated source rebuilds and 31 Chromium reference cases. ESLint passed with the ignored .release directory excluded. An unfiltered run also scanned historical handoff copies outside the TypeScript projects and reported errors there. Reference build warnings for bundle size, ignored imports and Ajv remain. The earlier three private ZIP digests still match reviews 421 and 422.
