# Review 385 — M50 pre-commit corrections and local RC.2

[PLAN-052](../plans/052-release-candidate.md), [SPEC-048](../specs/048-release-candidate.md), [ADR-062](../adrs/062-release-candidate.md) and the [upgrade notes](../releases/0.5.0-rc.2.md) define this review. [Review 384](./384-release-candidate.md) describes the earlier RC.1 pass.

## Reproduction and corrections

The historical release test and all seven new compiler examples failed before correction. The compiler tests cover six findings, with separate root and item cases for incompatible literals.

1. The release tooling suite bound the current workspace to M23. It now verifies the MIT pair, matching peer and rejection by the historical targets. Frozen M23 fixtures still test the old descriptor. Publication code is unchanged.
2. Extended rules checked source existence alone. Resolve the actual field and check literal compatibility for equality, inequality and membership, including grouped predicates and item scope. Preserve filled tests and nullable fields. Share the check with loaded definitions.
3. A deleted UI target could register a fatal rule. Discard rules below ignored UI declarations. Retain the warning and reject missing sources on active rules.
4. Unknown condition members now warn at their original paths and stay out of normalized rules. Multiple known tests in one predicate remain invalid.
5. The projection lost unknown schema keywords when delegating a property. Inspect schema-bearing positions in delegated fragments, preserve projection diagnostics on retry and keep data literals untouched. The CLI regression verifies rejection without overwriting existing output.
6. A property named `items` lost its date format. Preserve the format and keep delegating actual array item formats. Producer 5 invalidates previous v2 output because identical input can yield different normalized records.
7. Project constraints inside supported static `allOf` branches. Preserve the strict grammar, including the restrictions on wrapper siblings.

## Complete repeat review

The complete repeat pass found zero outstanding findings or change requests within M50.

- Compared compiler, root entry, CLI, runtime and checked artifact loading. Reviewed option descriptors, defaults, strict overrides, retry, metadata order, warnings, item identities, conditional visibility, inactive values, v1 compatibility and v2 rejection. Checked named and referenced date fields, nested ignored targets and condition keys, delegated annotations and unsupported composition siblings separately. The three 45-case reports match RC.1 line for line at 43, 6 and 10 accepted cases.
- Checked source attribution, upstream notices, current MIT headers, five workspace packages, exports and runtime imports against the candidate inventory. Verified all 77 shipped source files against the working tree and checked the 184 core and 219 Angular entries. Two independent packs were byte-identical. No legacy licensing offer appears in either tarball. The attribution limits in ADR-062 remain.
- Passed frozen install, builds, types, lint, formatting, 1,833 workspace tests, eight CLI and inventory tests, 42 release tooling tests, 24 public policy tests, package checks, source rebuilds, isolated consumers, rejection of core 0.4.1, private React reconstruction, snippets, reference boundaries, documentation and diff checks. Tested Angular 22.0.6 offline. No registry lookup.
- Passed 31 Angular, 19 Standard and nine React Chromium journeys. The installed README example accepted consecutive input. Both selected entry points and three wizard variants passed browser probes.
- Installed the extracted ZIP with strict peers in a separate project. Strict Angular compilation and 111 tests across 12 files passed. The CLI rejected producers 3 and 4 for each input. All four regenerated definitions passed check mode and retained the .15 and RC.1 records. Both real table configurations passed the local probes. Keep strict plus structured values for the table and default options for the other three editors. The separate default table projection still delegates seven paths, including two list fields.

## Limits and delivery

The selected route alongside the full page measured 78,525 gzip bytes with esbuild 0.28.2, plus 7,286 for the definition. The 85,811 subtotal exceeds the 85,000 target before integration. Reference Angular still warns about its initial budget (+157.53 kB) and Ajv CommonJS. Standard retains a chunk warning. The template's integrated measurement and acceptance tests remain external.

- Core SHA-256 `620710d178573c892a012cb9d2e9c636be199039e1d41fadc50ef4d7c55b91cb`
- Angular SHA-256 `59f89a998596a45f9ed486611bdaa8b4947aac52480ceaa7a2e0a8e2be4ac442`
- ZIP SHA-256 `a88d95d93a1036d53a64bcc6d08d4936144ee0d10eec24544cd92b0e109a7c26`

Local only. No commit, push, publication or template change.
