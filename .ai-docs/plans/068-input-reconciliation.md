# PLAN-068 — M63 and M64 corrections on M65

Revision 0. Completed locally. [Verification](../reviews/423-input-reconciliation.md). The owner requested corrections to [SPEC-061](../specs/061-input-validation.md) and [SPEC-062](../specs/062-control-config.md) on develop.

1. Reproduce the integration failures with the supplied probes in isolation. Add assertions for delayed numbers, sibling edits, reloads, hiding and disabling, restore and selection.
2. Reconcile at the field, expose explicit discard and distinguish editor validity from document validation. Check wizard actions and diagnostics. Correct configuration paths and report fallback without weakening null semantics.
3. Review all seven findings, run repository checks and the unchanged template tests in a copy. Compare selection transfer and preserve producers 12 and 13. Verify a cumulative private 0.10.0-rc.2 ZIP against both Angular versions and existing definitions. Keep consumer measurements separate. No template edits, external delivery, commit, push or publication.
