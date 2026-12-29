# ADR-061 — Preserve unrelated projections and report corrected wizard starts

Accepted revision 0 for M49 on develop under [SPEC-047](../specs/047-incremental-projection.md). Refines ADR-029, 037, 059 and 060.

Project rules from unmodified snapshot inputs. Reuse unchanged branches and reconcile effective outputs without comparing whole documents. Preserve indexes and the distinction between factual and projected state. Reusing the previous hidden state as a new input would prevent a rule from turning off. Scope previous references to the runtime and adjacent update.

Keep Angular row text local to each view. A contextual resolver may inspect a changed sibling, so only skip work when its inputs permit it. Preserve equal resolved output and never coalesce different issue sequences or positions. No shared mutable cache or global validity shortcut.

Expose corrections as data on the existing wizard snapshot. A subscriber can read the initial state before observing future transitions. The full Angular binding forwards each distinct correction once. Treat the saved ID as a seed throughout. A fabricated navigation request would require a confirmation and alter interaction history. Keep scheduling, transport and saving outside the library.
