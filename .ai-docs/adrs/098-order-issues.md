# ADR-098: Route document issues through the selected order column

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/084-order-issues.md). The reference owner already validates the whole order configuration. A marked column can be far outside the picker while the selected editor can explain only its own fields. One invalid hidden value can then block an otherwise unrelated edit with no direct route back.

Index the existing validation result against the same immutable document. Use the column field and relative property path to carry intent across selection. Treat array positions as local to that validation result. Keep the summary outside the live status so a change does not announce a whole list. Keep the parse guard separate from errors in committed local data.

Use the [existing selection boundary](094-order-interaction.md) and [field navigation](077-field-navigation.md). Consult the actual selected snapshot for visibility, placement and failed conditions. Resolve an inactive column only when requested. A second renderer per column, duplicated condition logic or a new validator would increase cost and could diverge from the editor. Keep navigation ephemeral, outside [document history](093-order-history.md) and [save acknowledgements](091-order-columns.md).

Only D-044 in the private Angular application is extended. D-033, remote ordering, new control contracts and public navigation APIs remain outside this decision.
