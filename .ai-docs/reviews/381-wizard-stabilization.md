# M48 — Pre-commit review and private .13

2026-12-28 on local develop. This review follows [review 380](./380-wizard-resume.md) and repeats the complete scope of [PLAN-050](../plans/050-wizard-resume.md) under [SPEC-046](../specs/046-wizard-resume.md) and [ADR-060](../adrs/060-wizard-resume.md). The earlier package remains frozen.

## Findings reproduced on .12

1. A narrower plain Angular input passed structural assignment. Both providers now check that the inferred input accepts the entire slot model. The isolated strict Angular compiler rejects a child-only collection and a wizard requiring an extra caption. Required signals and plain compatible inputs remain valid. Inline registrations and `satisfies SchemaControls` preserve concrete types. Prior widening to `SchemaControls` can erase information before the call.
2. A simultaneous remote and local error left the forward control enabled. Use actual remote issues in the active scope. Preserve the local-only attempt that reveals errors.
3. When the service redirected the provisional selection, the earlier local reveal persisted. Clear only the provisional wizard visibility. Keep real attempts, touched fields and application-owned scopes.
4. A single failed global translation emitted four warnings across completion, focus, blur and navigation. Reuse active messages by locale, code and fallback, with reactive callback invalidation. Retain the latest issue metadata on every projection and release unused messages.
5. The earlier global-error gate was also reproducible on .11. Restored SPEC-020 section 6. Next checks the current step when global validation defers service execution. Pending and failed checks remain blocking. A completion attempt still requires the whole document and exclusively enables the global summary.

## Complete repeat review

After the first fixes, corrected excess-property inference, repeated translation on equivalent revalidation, fixture whitespace and test lint. Rechecked all five registrations, both entry points, parent and child projection, typed signals, exact slot names, native and custom summary placement, live translation, clearance, issue ordering and metadata. Rechecked valid and unknown initial IDs, local and remote precedence, changed drafts, previous intentions, step markers, visibility ownership, operation isolation and completion. No new schema shape, producer, dependency or navigation API.

- Workspace build and recursive types, lint, formatting, 1,799 tests, eight CLI and inventory tests, package checks, documentation, references, snippets and diff checks passed. Chromium passed 19 Standard, 31 Angular and nine React journeys. Standard chunk size, Angular initial budget (+154.25 kB) and Ajv CommonJS warnings remain.
- The [private pair](../../scripts/local-lab-candidate.json) passed clean consumer and source rebuild checks. Verified both tarballs against local sources and builds, hashes, extracted ZIP, 80 installed-consumer tests, strict type tests and focused Chromium runs. The tests include both selected editor imports, both wizard placements and invalid earlier-step resumption.
- Both table fixtures and the application probes passed. Strict and external matrices match .12. The CLI outputs for the table and three extra scenarios are byte-identical across .12 and .13. Format v2 and producer 3 are unchanged.
- The split route without the compiler uses 77,622 gzip bytes with esbuild 0.28.2. The definition adds 7,285 for 84,907 before integration. The production goal still needs measurement in the template.

The final repeat pass found zero outstanding findings or change requests within M48. No commit, push or publication.
