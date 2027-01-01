# ADR-099: Keep property filtering in the selected order editor

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/085-order-filter.md). A search match can be hidden by a condition. A corrected field can stop matching while the user is still editing. Treating a search as a schema condition would change visibility and could discard input.

Follow [ADR-073](073-control-visibility.md). Use one filter per order example, shared by the toolbar and the existing property frame. Derive matches from the active binding and exact paths. Use dotted paths for search only. Keep the current row available during editing and preserve malformed drafts separately. Filter presentation without destroying controls or copying the schema into a field list.

Keep the [global summary](098-order-issues.md) independent of the property list. Use the existing [reveal preparation](077-field-navigation.md) to expose a target before focus. Keep query and mode outside document history. Only D-044 in the private Angular app is extended. D-033 and a public filter contract remain deferred.
