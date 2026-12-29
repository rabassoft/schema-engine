# ADR-067 — Decide selected edits before confirmation

Accepted revision 0 for M55 under [SPEC-053](../specs/053-item-acceptance.md).

[ADR-054](054-selected-item.md) confirms the projection before notifying the owner. Ignoring the notification leaves the edit available to a second field. Replacing the list in the owner only works after Angular applies its next input. Reverting on render would still leak same-turn changes and would interfere with consecutive accepted edits.

Put one optional synchronous predicate on SchemaItemConfig, shared by both entries. Reuse the confirmation callback already provided by the neutral item session and the exact operation of [ADR-051](051-controlled-configuration-fields.md). The owner receives the typed intention, including its expectation, and can check it against the current owner document. This avoids copying or exposing a speculative row, modifying core, duplicating validation or requiring a second acknowledgment. Retain the successful itemChange output for immutable replacement. Default automatic acceptance keeps existing consumers compatible.

Reject an invalid decision before it advances either state. Report decision failures separately from ordinary refusals. Keep renderer buffers subordinate to confirmed presence under [ADR-066](066-json-control-values.md). Asynchronous decisions and persistence remain application concerns. No changes to the compiler, identity policy or package entry points.
