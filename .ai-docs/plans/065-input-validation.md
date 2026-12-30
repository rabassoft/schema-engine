# PLAN-065 — M63 pending input validation

Revision 0. Completed locally. [Verification](../reviews/421-private-input-controls.md). Owner approved [SPEC-061](../specs/061-input-validation.md) on develop after the 0.8.0 release.

1. Reproduce the Spanish decimal loss with TestBed and assert form and control validity, reset and absence. Add item, wizard and locale cases.
2. Implement the aggregate snapshot projection, scoped Angular signals, translation and native draft lifetime. Check correction, sibling changes, equal replacement and row changes.
3. Exercise real focus and blur in Chromium. Run build, types, unit and artifact checks. Compare gzip with 0.8.0. Make a private 0.9.0-rc.1 ZIP, test on Angular 22.0.6 and 22.3.4 and preserve this checkpoint before M64. No commit, push, template change or publication.
