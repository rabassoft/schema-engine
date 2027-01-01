# SPEC-074: Cold transfer of the selected editor

- **State:** Accepted
- **Version:** 0.1.0

M76 on develop, authorized by the owner. Preserve [SPEC-054](054-selection-runtime.md), [SPEC-071](071-private-candidates.md), [SPEC-072](072-input-readiness.md) and [SPEC-073](073-json-leaves.md). [Decision](../adrs/088-route-transfer.md) and [plan](../plans/079-route-transfer.md).

## Measurement

With identical production imports and Angular 22.0.6, measure the union of static dependencies of each route. Count each file once per route and once across all routes for combined transfer, gzip level 9 per file. Keep Angular Forms included. Report retained module contributions from build statistics separately in uncompressed bytes, including shared modules and contributions across outputs. Exclude dynamic edges. Preserve compiler and full runtime exclusions and existing candidate checks.

Compare both navigation variants against a fresh build of develop at c3225ab. Keep the existing selected limits of 76,350 and 78,117 bytes. Target 74,840 and 76,597 respectively, with 2,000 bytes saved as a stretch goal. Require no growth of product or combined cold transfer in either variant. Record the other routes. For the retained pilot including the definition, keep the 85,000 and 87,000 limits with Restore and with links and issues. Aim for 83,000 and 85,000. Report measured results and any shortfall separately. Prefer a maintainable smaller gain to changing semantics or accounting.

## Compatibility

Preserve public APIs, package boundaries, dependencies, Signal Forms, control registrations, data ownership, diagnostics and strict operations. Keep every supported schema and portable admission check, producers 12 and 13, five saved definitions, selection identity, editing, validation, readiness, restoration and navigation. Verify installed consumer behavior on Angular 22.0.6 and 22.3.4. Compare selected edit performance under the same conditions. Separate the retained pilot from current consumer evidence. No new release, template edits or change to the RC.2 under evaluation.
