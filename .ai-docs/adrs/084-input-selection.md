# ADR-084: Keep selection with the live editor

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/070-input-selection.md). A render can change the next edit even when the owner accepts the expected data. The browser owns focus and selection. Check where the displayed value changes before choosing the narrowest fix in the Angular binding. Prefer avoiding unnecessary writes. Any selection handling must be scoped to the current focused control and must respect new user input. Do not retain selection by path across remounts or rely on timers, blanket select-all, private Angular APIs or a global DOM listener.

Preserve [ordered numeric intent](078-ordered-numeric-input.md), [owner revisions](080-controlled-editing.md) and [late refusal](081-pending-rejection.md). Record the input received, owner value and browser selection around the render. Test real events and controlled ordering independently. Avoid replay, optimistic document writes and expanding the queue to text. Remote ordering and general acknowledgement protocols remain outside scope (D-020).
