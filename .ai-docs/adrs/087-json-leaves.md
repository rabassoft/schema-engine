# ADR-087: Keep JSON keys outside the Angular field tree

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/073-json-leaves.md). The [M74 observation](../reviews/440-input-readiness.md#separate-json-observation) also occurs when ordinary JSON shadows `hasOwnProperty` on replacement. Angular 22.0.6 enumerates model properties and calls the method on the replacement. Array tracking can write metadata to objects. A JSON editor owns one leaf. Its keys do not describe Angular fields.

Isolate field structure from the value seen by controls. Use the existing guarded model as the single source of edits under [ADR-066](066-json-control-values.md). Retain Angular's field interaction and validation services. Keep the isolation local to the adapter and the normalized JSON shape. Check the public field, mounted controls and their lifecycle in both tested Angular versions.

Initialize the field after the normalized definition is available. For JSON, give Signal Forms an empty structural leaf and delegate interaction to its state. Route model and control writes through the same guarded buffer. Return the public field on validation errors and disabled reasons. Preserve the existing root and selected controls for all other shapes.

Keep code for editing collections, calculating child object identities and resolving absolute object labels in the existing full-form providers. The selected editor receives item templates with relative paths. Its fallback for an unavailable editable collection remains in place. This separation pays for the leaf within both selected route budgets.

A shallow copy still permits shadowing and misses nested cases. Filtering keys, serializing the document, changing object prototypes or patching Angular would alter data or framework behavior. Raising the minimum Angular version would exclude supported consumers. Keep the current peer range and the [private verification boundary](085-private-candidates.md).
