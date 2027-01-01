# SPEC-077: Order column editor in the Angular reference app

- **State:** Accepted
- **Version:** 0.1.0

M79 extends the private Angular examples under [ADR-020](../adrs/020-plataforma-referencia-multiframework.md). Apply the [selected editor](040-selected-item.md) and [ownership checks](076-editing-context.md) through existing public exports. [ADR-091](../adrs/091-order-columns.md) and [PLAN-082](../plans/082-order-columns.md).

## Behavior

Offer a third, independently accessible demo in the reference app. Render synthetic orders in a responsive HTML table alongside the column list and a generated property sheet. Keep existing demos and local theme support. Select and move by immutable field identity. Display the result immediately, including header, visibility, width, pinning, type, formatted amount and color. The editor uses sections, item conditions, nested format properties and an application control selected by name with JSON configuration.

The application owns the complete immutable document and its saved baseline. Accept itemChange locally in the same handler. Show changed fields, row and document status including order. Offer field restoration and an explicit whole-document reset. Keep invalid hidden values. Validate every column, block invalid saves even outside the selection, expose all unrepresented issues and provide keyboard-accessible navigation to the controlling field when possible. Keep unfinished invalid input from silently crossing selections. Provide inspection of schema, UI metadata, configuration and recent operations.

Demonstrate in-memory saves of immutable snapshots. Allow newer requests to complete first. Older replies must never regress the saved revision, current edits or selection. Saving differs from acknowledging a request. Separate demo data from the catalog. No network persistence or customer data.

## Acceptance

Prove that adding decimalSeparator to metadata yields a conditional, validated field with change tracking and restore, without a property-specific editor or write path. Only the table formatter needs to understand its domain meaning. Test editing, moving, validation, hidden issue navigation, restores, reordered replies and keyboard use. Check narrow viewports and both themes.

Run a repeatable production Chromium measurement at 50, 200 and 1,000 columns. Report opening, input, clean and dirty selection, reordering and retained heap after repeated switches. Compare with and without getFormChanges. Include median and p95 for input, sample counts, environment, exclusions and limitations. Check that timed actions actually succeeded. Treat these numbers as a baseline for this demo. Preserve packages, private 0.11.0-rc.1 and public contracts.
