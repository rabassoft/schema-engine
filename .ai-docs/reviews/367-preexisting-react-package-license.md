# Review 367 — pre-existing React private package license pointer

During PLAN-040 artifact verification, the private React tarball was found to
include `packages/react/LICENSE`, a pointer to the workspace `../../LICENSE`,
rather than a self-contained copy of the canonical license text. The same file
exists at base `74ac091`; this is not introduced by PLAN-040. Once extracted
outside the repository, that relative path does not resolve to the workspace
license. Its text also refers to an old checkpoint.

The PLAN-040 artifact inventory check verifies the identity of this existing
file; it does not certify that the tarball license is self-contained. React
remains a private, unpublished package, and no publication was authorized or
performed in this task. Review the license packaging separately before any
future React release.
