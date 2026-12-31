# ADR-077: Separate field location from optional DOM navigation

- **State:** Accepted
- **Revision:** 0

[Scope](../specs/063-field-navigation.md). The editor can report an invalid field in a closed panel even when the presentation covers it. [ADR-074](074-field-inspection.md) remains authoritative for coverage. Reuse snapshot context and identity paths. Index placement lazily per immutable presentation and share it across rows. Keep live data and renderer references outside that cache. Resolve old locations by row identity. Persist no DOM identifiers or paths in portable definitions.

A standalone Angular helper keeps orchestration out of the mandatory directive methods under [ADR-068](068-selection-runtime.md). Associate live renderers with their binding and panel outlets with the actual DOM ancestors. Opening a panel changes presentation state only. The host can lift a filter and identify a custom control. The wizard owner must still confirm legal transitions. The existing focus action records an interaction and cannot substitute for browser focus. Explicit navigation uses ordinary DOM interaction, checks completion, and never edits data to expose a field.

Only the routing and panel cooperation described here extend D-011. No additional error visibility policy, expression engine, application filter, authorization or multi-view product. No new dependency, entry point or release target.
