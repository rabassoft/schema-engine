# ADR-080: Test ordered editing and owner revisions outside the packages

- **State:** Accepted
- **Revision:** 0

[Specification](../specs/066-controlled-editing.md). The RC.5 checks depended on private scripts. Preserve the matrix as a public development command using synthetic data, the built distribution and isolated Angular dependencies. Keep a short deterministic set in the ordinary test run. Keep Chromium separate from hosted CI as in the current workflow. Use actual keyboard events for timing coverage and deliberate completion order for races. Avoid relying on elapsed time alone to assert success.

[ADR-067](067-item-acceptance.md) makes itemChange an accepted row. [ADR-078](078-ordered-numeric-input.md) and [ADR-079](079-pending-edits.md) concern full-form proposals. Applying delayed selected rows blindly can overwrite a later edit. The application knows the difference between a response to an earlier request and a genuine external update. Demonstrate that distinction at the owner boundary with per-row revisions and explicit conflict handling. Preserve ordered echo stress as a separate compatibility test. No new public helper, retries, timer-based rejection, server protocol or automatic merge. D-002, D-020 and D-032 remain deferred.

Compare like-for-like output from the existing route measurement against [review 426](../reviews/426-numeric-rejection.md). Record the model separately from consumer evidence. Keep tests and the example out of all package import graphs.

## Angular correction authorized during verification

Three edits and blur before one render can return the field buffer to its original value without Angular ever observing the intermediate model. The child then suppresses an identical retry. Synchronize at the binding boundary, preserve subsequent input and use the accepted value. Avoid direct DOM writes, synthesized edits, Angular internals and changes to the queue protocol. Keep both paths under the existing transfer comparison and retain RC.5 as the immutable reference.
