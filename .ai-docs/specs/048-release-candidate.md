# SPEC-048: Compilation policy and 0.5 candidate

- **State:** Accepted
- **Version:** 0.1.1

M50 on develop supersedes the defaults and producer requirements of SPEC-037, 043–045 and 047 only as described below. [ADR-062](../adrs/062-release-candidate.md) and [PLAN-052](../plans/052-release-candidate.md) apply. APIs remain Experimental.

## Effective options

The root and compiler entry points, packaged CLI and checked loader share one interpretation. With no policy, use `schemaPolicy: 'external'`, `structuredValues: true` and `extendedConditions: true`. An own data property `schemaPolicy: undefined` is equivalent to omission. Explicit `'strict'` restores the .15 no-options dialect, with both flags defaulting to false. Explicit booleans override defaults except that external requires structured values. Reject external plus false with INVALID_COMPILER_INPUT at structuredValues. Reject invalid policies and accessors without running them. Ignore inherited options.

Keep original metadata and path-specific EXTERNAL_SCHEMA_VALIDATION warnings. Application validation of the whole original schema is required even with strict compilation. Preserve unknown-key diagnostics, existing unsupported recursion and collection depth limits, strict operations, inactive-data retention and opt-in cleanup. No new schema shapes. The pilot matrix must yield 43/45 by default, 6/45 with strict alone and 10/45 with strict plus structured values. Keep existing strict expectations explicit.

## Existing contracts under the default policy

Extended predicates check typed literals against the resolved source, including the nearest collection item. Unknown UI targets and their subtrees are ignored with the existing warning. Extra predicate keys carry a warning at the authored path. Multiple known tests in one predicate remain invalid. Unknown schema keywords remain visible on opaque and recovered properties. Apply the same delegation to static `allOf` branches as to direct properties. A property named `items` keeps supported string formats.

## Migration

Use format v2 with producer 5. Fingerprint effective options so omitted and equivalent explicit options agree. Reject previous v2 producers even without an expectation. Preserve schema-only equivalence, full-input order sensitivity, v1 compatibility and check-only CLI behavior. Regenerate from sources, never relabel. Preserve the CLI warning policy.

## Distribution

Offer current project-owned source and five workspace packages under MIT with the existing holder. Preserve third-party rights, notices, historical evidence and previously distributed archives. Verify source attribution and dependencies before switching. Produce only core and Angular 0.5.0-rc.2 tarballs with matching peers, no private flag, standalone licenses, rebuild instructions, a working minimal Angular example and 0.4.1 migration notes. Keep other packages out of the candidate. No registry, tag, repository publication, commit, push, template change or stable version promotion.
