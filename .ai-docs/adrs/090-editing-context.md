# ADR-090: Observe the browser selection at the editing boundary

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/076-editing-context.md). Selecting text again after a reorder can hide a lost selection. A timer that applies a row locally also changes the ownership contract, even at zero milliseconds. A final value alone cannot distinguish those causes.

Use a separate workspace Playwright run on synthetic fixtures. Record the keyboard and input boundaries inside the page before browser insertion. Preserve the natural navigation sequence. Vary rendering explicitly and separate immediate local writes with revision-guarded persistence from timer-based echoes. Keep observations of platform-specific text input distinct from executable application invariants. Retain failure traces in a fresh temporary directory. Reuse the application owner and both pinned Angular versions.

A forced range would change the experiment. Arbitrary sleeps would couple the result to machine load. A runtime recorder or a library queue for remote acknowledgements would add shipped cost and change responsibility under [ADR-080](080-controlled-editing.md). Keep this instrumentation entirely outside the product. Only a demonstrated violation under supported ownership can justify a scoped adapter correction.
