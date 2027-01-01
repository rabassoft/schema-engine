# ADR-088: Measure shared modules before reducing transfer

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/074-route-transfer.md). [M75](../reviews/441-json-leaves.md) left 10 and 20 gzip bytes under the selected model limits. Follow [ADR-068](068-selection-runtime.md), [ADR-073](073-control-visibility.md), [ADR-085](085-private-candidates.md) and [ADR-087](087-json-leaves.md).

Use the Angular production graph to identify shared costs. Attribute bytesInOutput to input modules, retaining membership by output and route. Compression crosses module boundaries, so decide by rebuilding and measuring complete files. Compare selected, full and combined cold routes and a separate retained integration with identical features. Keep the standard verification path intact.

Prefer removing measured duplication, factoring repeated work or keeping code exclusive to full forms behind existing boundaries. Retain only changes with measurable benefit and regression coverage. Reject clever minification, artificial eager or deferred loading, new providers required of consumers, data format changes, weaker admission checks and changes to the measurement denominator. Keep local rehearsals separate from release evidence. No promotion of deferred workflows.
