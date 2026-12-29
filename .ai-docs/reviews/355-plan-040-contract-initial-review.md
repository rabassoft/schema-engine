# PLAN-040 — initial contract review

**Date:** 2026-12-10

**Result:** Findings open; no approval.

Independent review compared the proposed handoff with the accepted collection
contract and identified the following issues. This is the first review cycle,
not evidence of acceptance.

1. PLAN-040 does not specify declaration-ready policy, address, operation and
   runtime signatures, including both identity properties for schema-neutral
   application and a disjoint malformed nested envelope.
2. Closed diagnostics, descriptor-safe inspection, precedence and positional
   paths for failures at each level are not specified.
3. Definition and snapshot shapes, collision-free keys and DOM identity,
   reconciliation, structural sharing and focus teardown need exact rules.
4. SPEC-013 and ADR-030 also govern baseline confirmation. Stable selection
   of a child collection, parent-item domination, identity matching,
   materialization and atomic failure require a bounded normative delta.
5. Scopes, positional validation mapping, invalid identity, visibility, text
   and accessibility need rules for each level.
6. SPEC-003, ADR-015 and ADR-005 expressly exclude arrays within item
   templates; the bounded replacement and ADR-009 inventory must be explicit.
7. React and Standard projection expectations need an explicit decision.
8. The extension must retain the exclusions on primitive arrays in item
   templates and preserve accepted leaf slices and other template boundaries.

The full applicable review must be repeated after corrections until a complete
pass has zero findings. No implementation gate is satisfied by this record.
