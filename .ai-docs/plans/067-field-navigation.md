# PLAN-067 — M65 field navigation

Revision 0. Completed locally. [Verification](../reviews/422-field-navigation.md). Approved on develop under [SPEC-063](../specs/063-field-navigation.md) and [ADR-077](../adrs/077-field-navigation.md).

1. Add failing core tests, then implement lazy placement, concrete lookup and stable re-resolution on all three public entries. Exercise loaded layouts, compact cells, wizard steps, omissions and identified lists.
2. Add failing Angular tests, then implement optional revealField, binding lifetime and panel cooperation. Exercise native and application renderers, keyboard, filters, validation, focus races and both item imports. Verify no forced navigation or data mutation.
3. Reconcile package inventory, public documentation, indexes and project memory. Run formatting, documentation, public tree, lint, types, unit, build, packages, artifact checks, source rebuild, browser tests and diff checks. Compare with M64 on the same cold routes.
4. Obtain independent review and repeat full review after corrections until there are no outstanding findings. Prepare a cumulative private 0.10.0-rc.1 pair and ZIP with checksums, examples, tests and instructions for Claude. Verify reproducibility, strict Angular 22.0.6 and 22.3.4 consumers and compatible definitions. Record evidence and remaining consumer checks. Leave 0.9.0 candidates intact. No commit, push, template changes or publication.
