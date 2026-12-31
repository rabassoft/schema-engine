# SPEC-061: Pending input validation

- **State:** Accepted
- **Version:** 0.1.1

Owner approved M63 under [ADR-075](../adrs/075-input-validation.md) and [PLAN-065](../plans/065-input-validation.md). Experimental. Supersedes [SPEC-001](001-controlled-form-runtime.md) sections 20 and 20.2 only for invalid or incomplete numeric input and extends aggregate validity in section 21.2.

Both Angular form and item editors expose immutable parseErrors() entries with path, code and translated message. Paths are concrete snapshot paths, including local item index zero. Their snapshot().valid requires both document validity and no pending parse error. Document issues, dirty state, stored values, subscriptions, scope validation and baseline stay independent. The runtime may project an aggregate invalid snapshot for an adapter via getSnapshot({ invalidInput: true }). For a wizard, invalidStepInput: false alongside invalidInput: true retains the normal Next state when all pending errors are on other steps. Preserve inspection context.

Native numbers and integers retain invalid and incomplete text across blur and refocus. Never emit a change for that text. Empty input still requests removal. Resolve invalid and incomplete through issue text. Mapped controls use Signal Forms parse errors with their kind and message. Surface these in SCHEMA_CONTROL invalid() and errors() independently from schema messages. Prevent advancing past the affected wizard step and completing with unresolved input. Discard drafts on correction, restore, explicit discardPendingInput(), hiding, disabling, destruction and identity changes. Both Angular editors expose discardPendingInput() for intentional reloads, including equal values. Preserve each pending input across sibling edits, equal owner replacements and delayed echoes of its own numeric proposals. A different owner value for that field supersedes the draft. The owner remains authoritative. Recognize ordered echoes within the last 64 outstanding proposals per numeric field. Cancel pending owner callbacks before explicit reload. Never replay a proposal on receipt of an echo.

The projected wizard controls reflect blocked Next and Complete. Preserve Previous. Return and report PENDING_INPUT with the affected path when a blocked action is requested. Keep document and field validity independent from editor validity.

Require typed and blurred cases in Spanish and US English, native and transformed, selected and full, prefilled, integer, wizard, real keyboard and both Angular versions. No persistence or model coercion.
