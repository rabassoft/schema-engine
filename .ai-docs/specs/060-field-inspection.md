# SPEC-060: Field inspection and unrepresented validation issues

- **State:** Accepted
- **Version:** 0.1.1

M62 extends [SPEC-042](042-modular-item.md), [SPEC-058](058-form-changes.md) and [SPEC-059](059-control-visibility.md) under [ADR-074](../adrs/074-field-inspection.md) and [PLAN-064](../plans/064-field-inspection.md). Public and Experimental. Owner approved on develop.

## Read model

Core, runtime and selection expose pure synchronous inspection of genuine runtime snapshots. Results are immutable. `inspectFieldState(snapshot, field)` returns undefined for an absent field or one outside the current field set of that snapshot. In a projected editor the field set is limited to the selected row and its descendants. The reduced runtime cannot edit root or child-list sources. A shared field must be interpreted against the supplied snapshot, including after a sibling changes. Report effective visible, enabled and valid flags separately from presentation coverage. An omitted field can be visible in the rules. A disabled visible control remains represented.

Explain the failed visibleWhen and enabledWhen groups, including ancestor targets and section rules as normalized by the compiler. Preserve target, operator and failing predicates in definition order within a group. For all, include only false predicates. For any, explain only if the entire group fails. Match existing legacy and editor semantics, including missing sources, filled, equals, notEquals and oneOf. Identify root versus nearest owning item, concrete source path and source availability. Never offer an unavailable source as editable. Include declared criteria without reading out actual source values. Do not infer the original section identity after normalization.

## Issues

`getUnrepresentedIssues(snapshot)` reports normalized node issues eligible under showIssues without a represented target. Traverse the active runtime tree in order, preserving issue order, numeric validation paths and separate stable paths with itemId segments for both list levels. Do not parse dotted keys. Distinguish omission from conditional hiding, with omission first. Include selected item issues when the item shell has no renderer. Exclude global issues, represented structural issues and inactive branches. Consider the selected item presentation independently of the surrounding form. Include compact leaves directly referenced by layout. Tabs, wizard steps and accordion panels all count regardless of navigation. Ignore CSS, application filters and viewport state.

Both Angular entries expose a readonly `unrepresentedIssues()` signal on their editors. Preserve the selected editor's accessible fallback with relative paths. Recompute on issues, controlling document, selection and order changes. No change to mapped controls, focus, validation, writes, visibility policy or data retention.

## Acceptance

An invalid 1.5 in numberConfig.decimals remains invalid and stored after displayType changes to text. The application can identify the issue, see the failed condition, distinguish a fixed omitted controller and recover the visible field by switching back. No implicit clearing, navigation, translation, filtering, validation or saving. Keep producer 12 and existing artifacts. Measure cold gzip deltas with and without inspection against 0.7.0. Aim for negligible unused cost and 1,000 additional bytes in use. The integrated consumer budget remains 85,000 bytes. Report local measurements separately from consumer results.

## M62 closure

Version 0.1.1 supersedes only the mandatory display of the selected summary in [SPEC-042](042-modular-item.md) for explicit application ownership. Both Angular item entries accept `SchemaItemConfig.issueSummary?: 'default' | 'application' | undefined`. Only the exact value `'application'` suppresses the built-in list. Omitted, undefined, default and unrecognized values retain the accessible fallback. Switching modes on the bound selection takes effect without a remount. The application must present all eligible issues accessibly, including omitted fields and structural issues without fields. Keep issue reporting, structured signals, full forms, permissions, focus and edits unchanged.

Core /selection and /runtime re-export the root FormRuntimeSnapshot type. Keep the existing runtime surface, stable paths and producer 12. Measure the same cold routes against RC.1 with and without inspection. The integrated targets are 84,000 gzip bytes for the explanation and 84,500 with application restoration, with 85,000 as the ceiling. Only a new consumer run can establish these totals.
