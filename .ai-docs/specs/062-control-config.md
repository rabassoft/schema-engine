# SPEC-062: Declarative controls and presentation metadata

- **State:** Accepted
- **Version:** 0.1.1

Owner approved M64 under [ADR-076](../adrs/076-control-config.md) and [PLAN-066](../plans/066-control-config.md). Experimental. Extends SPEC-001 UI fields and [SPEC-042](042-modular-item.md) portable definitions.

A leaf accepts control with a nonblank name and optional config. Sections, tabs, accordions, panels, grids and grid cells accept config. Accept only JSON data, detach and deeply freeze it, reject unsupported values at their exact path without evaluating accessors. No schema keyword, component reference or execution. Preserve metadata through templates, capture, serialization, validation and loading. Select producer 13 only for definitions carrying this metadata. Unconfigured definitions retain byte-identical producer 12. Reject mismatches.

SCHEMA_CONTROL exposes config as a signal. Presentation models expose config via definition. Prefer the explicit name over choose and then field type. Unknown names from either source produce one warning per affected field with name and path and fall back to type. Preserve existing behavior without these options except for the missing-name correction. Verify root, nested object, list and loaded cases including icon rendering.

Compact sections normalize cells to children and spans. Preserve optional per-cell JSON in a parallel itemConfigs array when any cell is configured. A missing cell config has a null slot. Declaring a configured control requires a type fallback registration in the application. Test doubles for SchemaControlState must supply the config signal. Configured dynamic definitions without fingerprintable compiler input cannot be serialized as legacy v1.

Use INVALID_UI_CONFIG for non-JSON configuration, with the exact member path. Diagnose an unknown name even without a type fallback. Preserve explicit null semantics. When an otherwise valid named control is skipped for a nullable field without emptyNull, report NULLABLE_SCHEMA_CONTROL and keep the native fallback. No silent null conversion or portable format change.
