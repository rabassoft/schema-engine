# M48 — Draft selection and Angular integration

2026-12-28. [PLAN-050](../plans/050-wizard-resume.md), [SPEC-046](../specs/046-wizard-resume.md) and [ADR-060](../adrs/060-wizard-resume.md).

## Findings and corrections

The .11 checkpoint still rejected every later initial step, rendered global codes in shared content and accepted registrations without compatible models. Added regressions before changing the implementation. Corrected the TestBed fixture to declare its JIT inputs, used the Angular configuration type for local text and verified the application button with explicit button type in Chromium. A submit button in a test form had navigated away on click.

## Complete repeat review

- Reviewed selection at creation, step scopes, synchronous precedence, touched visibility, unknown IDs, pending and stale checks, manual navigation, effective selection and unchanged application state. Checked the first-step default flow and confirmed that resumption adds no synthetic navigation history.
- Reviewed the five provider slots against actual object, parent and child collection and item projections, wizard and step models. Verified valid property and input-signal declarations, all five incompatible registrations and both public entry inventories. Checked translation fallback, callback replacement, clearance and single summary ownership.
- Build, recursive type checks, lint, formatting, 1,791 workspace tests, eight CLI and inventory tests, package checks, documentation, reference boundaries, snippets and diff checks. Chromium passed 19 Standard, 31 Angular and nine React journeys. The separate installed consumer passed 72 tests and strict registration checks. Focused Chromium passed both selected editor entries, both wizard summary placements and invalid earlier-step resumption.
- Rebuilt both [private packages](../../scripts/local-lab-candidate.json) from source and checked clean consumers, sources, distributions, hashes and the extracted ZIP. Replayed both table fixtures and all three scenario definitions with the installed command. Strict and external matrices match .11. Producer 3 and wire format v2 remain unchanged.
- With esbuild 0.28.2, the split selected route uses 77,638 gzip bytes without the compiler. The definition adds 7,285 for 84,923 bytes before application integration, up 318 from .11. The .10 integrated result of 95,708 bytes is a separate measurement. The template must measure .12. Standard chunk size, Angular initial budget (+154.07 kB) and Ajv CommonJS warnings remain.

The repeat review of the approved scope found no unresolved findings or change requests. No publication or commit.
