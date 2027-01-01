# ADR-100: Store role contributions separately from effective order values

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/086-order-sources.md). Pinning the inherited width of 158 creates a real role change. The two effective documents remain identical. Neither [leaf restoration](071-field-restoration.md) nor [aggregate comparison](072-form-changes.md) can infer that intent.

Use an immutable role snapshot of order and sparse leaf contributions, keyed by stable field identity and exact path segments. A private TypeScript module resolves the base, group and role independently of Angular. Reuse unchanged inherited rows. Keep parent data external to [history](093-order-history.md) and [save acknowledgements](091-order-columns.md). Project both current and acknowledged role snapshots through the latest parents for the controlled editor. Check role differences separately. Keep the existing editor responsible for strict value operations and validation of the effective document.

Use the [shared frame and filter](099-order-filter.md) for all scalar controls. Explicit customization records intent in the owner. Restoring a saved contribution must also work when there is no value operation to emit. Preserve [navigation](098-order-issues.md) and [interaction boundaries](094-order-interaction.md).

Extend only D-044 in the private application and its existing D-019 history. The example uses simulated data and a fixed column set. D-020, D-032, D-033, D-039 and D-048 remain deferred. No public inheritance policy, persistence format or product authorization rule.
