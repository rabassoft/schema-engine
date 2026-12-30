# SPEC-061: Pending input validation

- **State:** Accepted
- **Version:** 0.1.0

Owner approved M63 under [ADR-075](../adrs/075-input-validation.md) and [PLAN-065](../plans/065-input-validation.md). Experimental. Supersedes [SPEC-001](001-controlled-form-runtime.md) sections 20 and 20.2 only for invalid or incomplete numeric input and extends aggregate validity in section 21.2.

Both Angular form and item editors expose immutable parseErrors() entries with path, code and translated message. Paths are concrete snapshot paths, including local item index zero. Their snapshot().valid requires both document validity and no pending parse error. Document issues, dirty state, stored values, subscriptions, scope validation and baseline stay independent. The runtime may project an aggregate invalid snapshot for an adapter via getSnapshot({ invalidInput: true }). Preserve inspection context.

Native numbers and integers retain invalid and incomplete text across blur and refocus. Never emit a change for that text. Empty input still requests removal. Resolve invalid and incomplete through issue text. Mapped controls use Signal Forms parse errors with their kind and message. Surface these in SCHEMA_CONTROL invalid() and errors() independently from schema messages. Prevent advancing past the affected wizard step and completing with unresolved input. Discard drafts on correction, restore, reset by a fresh owner document even with equal scalar, hiding, destruction and change of identity. Preserve other errors and ordinary control behavior. An unchanged reference cannot signal a reload.

Require typed and blurred cases in Spanish and US English, native and transformed, selected and full, prefilled, integer, wizard, real keyboard and both Angular versions. No persistence or model coercion.
