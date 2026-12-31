# ADR-076: Version only definitions carrying new metadata

- **State:** Accepted
- **Revision:** 1

[Specification](../specs/062-control-config.md). The host owns component registration, interpretation of JSON and icon rendering. Core owns data safety and immutable transport. Producer 13 prevents a producer-12 reader from discarding new metadata. Selecting by emitted metadata preserves old artifacts and CLI checks. Retain all structural checks and reject inconsistent producer claims. Extend D-011 and D-023 only within this scope. No generic theming or executable schema.

Report unavailable names during renderer resolution even if the native fallback wins. A named control alone does not opt into conflating null with empty. Keep the existing emptyNull policy and diagnose the fallback.
