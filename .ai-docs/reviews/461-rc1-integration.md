# Review 461 — Consumer acceptance of 0.12.0-rc.1

Claude found no blocker or confirmed regression against 0.11.0 and recommended preparing the final pair. The manifest in [review 456](456-wizard-refusals.md) records local edits over `663729c`. Claude matched the candidate code to `7022193`. The package tree stayed unchanged through M88 at `7aa5183`. The consumer did not rebuild the commit. The [local final comparison](462-final-012.md) covers the separate rebuild.

```json
{
  "zip": "90cccb90527ce523385a11ba12e5e8dcaf677af5d08ab6c6c3d1e6837d39269f",
  "restore": 82973,
  "links": 84877
}
```

## Behavior to carry into the final release

The Angular adapter exposes unresolved refusals on full forms. Existing numeric handlers using `rejectOperation(operation)` now block Next on the affected wizard step and Complete on every step while the refused draft is visible. Native text requires `{ nativeText: true }`. Registered text controls need application tracking. No API was removed. The core implementation matches 0.11.0.

A single click can blur the field, restore the accepted value and advance. Disabling the button gives no explanation or announcement. The application should announce the refusal when it happens. Outside the wizard, validity and pending input alone cannot guard saving. See the [migration notes](../releases/0.12.0.md#migration-from-0110).

## Consumer checks

Claude used Angular 22.0.6 and 22.3.4. The wizard passed 368/368 and randomized edits passed 900/900 on each, preserving typing and selection. Reordering preserved row identity in the list checks (42/42). The save and rejection examples each passed 96/96. The ZIP suite passed 505/505 and five definitions retained identical bytes. Numeric editing, rejection, dialogs and restore passed.

In forced text sequences Claude reported 1,330 and 1,332 successes out of 1,536 for full forms and 991 and 995 out of 1,024 for rows across the two versions. Eleven differing cases failed on both when repeated. With slow confirmation, returning to the end of text and continuing to type can still lose letters.

Six rbTable runs passed 89/89 each. The template at `1871353` passed `pnpm comprobar` including rbTable, excluding Obras. Measurements are production gzip bytes. The pilot includes its definition.

| Consumer          |  0.11.0 |    RC.1 |  Limit |
| ----------------- | ------: | ------: | -----: |
| Restore           |  82,976 |  82,973 | 85,000 |
| Links and notices |  84,872 |  84,877 | 87,000 |
| Full form         | 181,204 | 181,811 |      — |

The full form adds 607 bytes even without refusal handling. Claude observed no appreciable keystroke change in rbTable and did not time the full form. Firefox, WebKit, Safari, physical IME, screen readers, Obras and Condis forms were outside this consumer run.
