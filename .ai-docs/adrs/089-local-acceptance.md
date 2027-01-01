# ADR-089: Bind strict local acceptance to the active Angular output

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/075-local-acceptance.md). Two native events before the next binding pass can both expect casa. Updating only a host signal accepts casax and rejects casaxy as stale. [ADR-051](051-controlled-configuration-fields.md) already permits immediate acknowledgement. A host should be able to opt into that sequence in a single call, including the refusal path when strict application fails.

Use the full form binding, its installed definition, the existing single-use operation identity and the core runtime entry. The application supplies the writable root on each decision. Read it untracked so an output dispatched from a reactive renderer does not subscribe that renderer to the entire document. Strict application uses the latest owner signal even when the binding lags. Confirm the candidate first. Publish the exact accepted root to the ordinary owner signal synchronously before reporting diagnostics. Preserve the current numeric queue and decline just its matching head on failure.

Keep the manual path for transformations, policy, deliberate branch cleanup and deferred decisions. A replay could mask a real conflict. An optimistic root would violate owner authority. Calling the helper never changes when controls dispatch, which preserves [ADR-086](086-input-readiness.md). The reference owner keeps its history and deferred refusal logic under [ADR-082](082-reference-editing.md). Keep the helper outside the selected editor and measure the actual graph under [ADR-088](088-route-transfer.md). D-020, D-021 and D-032 remain deferred.
