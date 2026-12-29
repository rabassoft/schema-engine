# Review 402 — 0.5.0 corrections after PR #35

2026-12-29. The owner authorized correcting two defects on develop, regenerating the unpublished pair and integrating via protected branches. [SPEC-056 v0.1.1](../specs/056-release-preparation.md) limits the changes. [Review 401](401-release-preparation.md) identifies the original archives.

## Findings and repeat

- The compiler dropped the editable context for delegated rules beside a local reference. Record the use separately from its target. Check the target catalog for a standalone reference and the combined catalog for a static branch. Reject missing controls with the authored location and name. The first correction also checked scalar and array references as fixed objects. A follow-up test now covers both through an alias. The final implementation applies the same object eligibility test as inline declarations.
- Angular inferred output from direct array properties even when the editor selected a nested collection. Both directives now track literal tuples through the config. Widened paths include possible first collections. Compile-time checks cover optional objects, a different root list, readonly collections, recursive types and both entry points. The emitted Angular JavaScript is unchanged.
- Under [ADR-057](../adrs/057-artifact-freshness.md), v2 producer 12 rejects previous v2 output. The CLI preserves existing files on a failed generation. Both the installed CLI and the library reject impossible referenced forms. Four controls passed and seven reproductions failed before correction. All eleven passed on the replacement archives, including strict template rejection of unrelated row handlers.

## Replacement archives

| Package                          |  Bytes | SHA-256                                                            |
| -------------------------------- | -----: | ------------------------------------------------------------------ |
| @rabassoft/schema-engine         | 597212 | `7f58083bae1510b4e3ce7c70eb24a3b95548408ec1e27480cd26d40393eb0c90` |
| @rabassoft/schema-engine-angular | 240134 | `f54751fac91a67098c70a31e1b74347139b08cf00a25c08955777027bb83013e` |

Two packings matched byte for byte. Inventory and modes were identical to the earlier 194 and 234 members. Changes were confined to the two READMEs, affected sources, generated declarations, maps and compiled core modules. The [descriptor](../../scripts/release-target.mjs) pins size, SHA-256 and SHA-512. Four offline npm simulations passed. The local rehearsal has no clean source SHA.

## Verification

Workspace checks covered 1,999 tests including the final core repeat, builds, types, lint, packaging, source reconstruction and reference boundaries. The first Standard browser run timed out twice while build tasks overlapped. A separate complete repeat passed 31 Angular, 19 Standard and nine React journeys without changes to the applications or timeouts. The loaded isolated item route measured 60,467 gzip bytes. The earlier integrated measurement in [Review 400](400-final-integration.md) has not been repeated on this pair.

A temporary copy of the M57 consumer suite with updated producer expectations passed 267 tests and 60 four-input sequences on each of Angular 22.0.6 and 22.3.4. The five producer 11 definitions failed freshness checks and regenerated with identical content except the revision. The respective record counts were 781, 154, 134, 98 and 93.

The final repeat reviewed both correction paths, projected boundaries, regression coverage, stale artifacts, package contents, migration guidance and release safeguards with zero outstanding local findings. Follow the [release guide](../releases/0.5.0.md) to verify the protected main build and publisher settings. The owner authorized dispatch only up to the approval gate. Environment approval, registry approvals and tag changes remain separate decisions.
