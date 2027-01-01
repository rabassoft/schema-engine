# SPEC-078: Whole-document comparison and preview performance

- **State:** Accepted
- **Version:** 0.1.0

M80 on develop. Preserve the full contract of [SPEC-058](058-form-changes.md), the reference application of [SPEC-077](077-order-columns.md) and [selected route accounting](074-route-transfer.md). See [ADR-092](../adrs/092-comparison-performance.md) and [PLAN-083](../plans/083-comparison-performance.md).

## Required behavior

Preserve the exact report including order, identity paths, structural, managed and unmanaged differences, immutable detached values, signed zero, first failure and conservative incomplete results. Inspect both documents even if they share objects. Equal, inserted and removed rows still require container and nested identity checks. Never execute accessors or mutate caller data. Retain deep traversal, null prototypes, arbitrary names and deterministic breadth-first diagnostics.

Keep live selection, ordering, pinning, issues, validation, focus, restoration and acknowledgment behavior. A change to a column must update its cells when formatting depends on it. Identity and order changes must preserve the correct source data. Keep the full set of visible cells and all five records. No throttling, omitted validation, virtualization or disabled features to reach the targets.

## Evidence

Compare with develop at a3a35ba, including generated differential cases and fixed regressions. Use the same synthetic schema and documents in a Node breakdown and production Angular in Chromium. Separate JSON inspection, identity indexing, comparison, order, report assembly and preview work. Alternate baseline and modified runs and report medians, input p95 and limitations. Keep 50, 200 and 1,000 columns, shared references and full copies, clean and dirty selection, input and reordering.

At 1,000 columns aim for query medians at most 3.5 ms for a shared edit and move and 5 ms after a full copy. Aim for 10 ms input and 15 ms moves with aggregate changes enabled in Chromium. Report unmet timing goals explicitly. Correctness, equivalent workloads and the 85,000 and 87,000 gzip byte pilot limits take precedence. No public API, package entry, dependency, artifact producer, release or change to the private candidate.
