# SPEC-047: Incremental projection and initial selection feedback

- **State:** Accepted
- **Version:** 0.1.0

M49 on develop extends SPEC-001 §21.4, SPEC-045 §3–5 and SPEC-046 only as below. [ADR-061](../adrs/061-incremental-projection.md) and [PLAN-051](../plans/051-incremental-projection.md) govern delivery.

## Controlled rows

For a single immutable field edit in a stable identified collection, preserve the immediately preceding snapshots of unrelated rows and fields, including child collections with unrelated extended rules. With 2, 20, 50 and 100 child rows and unchanged order, issues, interaction and presentation, only the edited row changes among peers. Every public lookup, flattened field list and rendered child must agree. Continue to evaluate relevant item and document rules, including when a previously hidden or disabled field becomes interactive again. Retain scope, focus, validation, identity, baseline, order and stale operation guarantees.

Angular keeps the corresponding unrelated row model and text references when their inputs and resolved text are unchanged. Preserve custom resolver access to the full instance where provided, position, locale, reactive text changes, ordered issues and diagnostics. Do not retain earlier documents across the update history.

## Initial correction

On develop, WizardRuntimeSnapshot gains an optional readonly `initialSelectionCorrection`, frozen with readonly string members `requestedStepId` and `effectiveStepId`. Use the original creation request and the current corrected initial selection. Omit on exact match. An authoritative initial service result may move the effective step earlier again, replacing the pair. Keep the same pair across unrelated snapshots until the first confirmed navigation clears it. A superseded response cannot change it.

The full Angular form emits `schemaWizardSelectionCorrected` once for each new pair, including synchronous creation and later correction, after installing the corresponding snapshot. Identical ordinary updates, accepted requests without correction, stale responses, invalid creation and navigation emit none. This is additive Public + Experimental feedback. It neither requests confirmation nor emits operations, intentions or validation errors. The application owns persistence. Keep wizardState creation-only and wizardSelection confirmation-only.

## Delivery boundaries

Keep strict compilation, opt-in delegation and cleanup, producer 3, format v2, existing exports and dependencies. Include external-validation and cancellable debounce examples owned by the application. Check the delivered Angular specs with strict templates and exercise the installed pair. Compare identical workloads separately from the integrated production goal of 85,000 gzip bytes. No template changes, new schema features, licence change or public release.
