# SPEC-046: Wizard initialization and Angular wrapper models

- **State:** Accepted
- **Version:** 0.1.0

M48 extends SPEC-020 sections 5, 7–9 and 13 and SPEC-045 point 4 under [ADR-060](../adrs/060-wizard-resume.md) and [PLAN-050](../plans/050-wizard-resume.md). The following additions are Public, Experimental and Active on develop.

## Initial selection

A root wizard still requires an own-data `wizardState.selectedStepId`. Accept any declared step. Reject unknown IDs before validation with the existing unexpected-initial-step diagnostic. Use the existing synchronous validation result and step scopes to select the earliest invalid predecessor, or the requested step if none. Do not advance beyond the request. Global issues belong to completion. Reveal an earlier blocking scope in touched mode. Start with only the effective step visited and no fabricated attempts, passage, operations, intentions, edits or baseline changes.

For a resumed wizard with a remote validator and no synchronous global errors, validate the prefix on the original document using the existing whole-value service and cancellation protocol. Pending and failed checks block forward actions. If the initial check reports earlier step issues, select the earliest such step and expose its issues. A new document or manual navigation supersedes that initial selection check. Preserve explicit confirmation for all subsequent navigation. The effective selection is in the snapshot. No new persistence, arbitrary step jumping or submission.

## Angular

When global issues are revealed, project each message through the form-local `text('issue.' + code, fallback)` with fallbackMessage then code. Empty, invalid or throwing callbacks retain the fallback. Preserve order and react to locale, callback and issue changes. The default wizard renders one accessible summary. A registered wizard receives `model.globalIssues` as a readonly list of validation issues with a resolved `message`. Supply an empty list before reveal and after clearance. The application owns the summary placement and the shared content contains only the managed steps.

Export SchemaObjectModel, SchemaCollectionModel, SchemaItemModel, SchemaWizardModel and SchemaWizardStepModel as types from the Angular root and /item. Require the corresponding model property or required input signal at registration. Check both regular and nested projections. Keep existing content, action signatures, native defaults, section registration and runtime entry boundaries. The lightweight entry gains no wizard renderer. No wire or producer change.
