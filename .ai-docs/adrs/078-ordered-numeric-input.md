# ADR-078: Serialize numeric intent at the full form boundary

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/064-ordered-numeric-input.md). A return to 5 while 57 is outstanding is a real edit even when the owner still reports 5. Sending both against 5 can make the second stale. An optimistic expectation also loses genuine conflict detection. Keep at most one outstanding full-form numeric operation per leaf. Retain unsent values locally, including absence, and issue the next distinct intent after the preceding value reaches the live field. Coalesce only unsent work. Cancel on replacement, invalidation or explicit discard. Silent refusal cannot be distinguished from delayed acceptance without owner cooperation.

Keep [ADR-051](051-controlled-configuration-fields.md) exact synchronous confirmation, [ADR-067](067-item-acceptance.md) immediate selected decisions and [ADR-075](075-input-validation.md) parse feedback. Use the current accepted projection for blur. Keep full-form sequencing outside the selected bundle where possible. Reuse [ADR-077](077-field-navigation.md) lookup by identity. Expose a signal over the existing concrete snapshot path, without embedding a UI route in each document or defining a new portable format. D-011 and D-024 remain otherwise deferred.
