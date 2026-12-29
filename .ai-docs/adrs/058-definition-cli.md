# ADR-058 — Packaged Node command and separate metadata comparisons

Accepted revision 0 for M46 on develop. [SPEC-044](../specs/044-definition-cli.md) revises the ordering decision in ADR-057 and extends ADR-006/009/056 with one executable.

The application may read a schema through a store which changes key order. Checking the schema should compare its data while opening the original layout. Rebuilding can change implicit field order, so preserve ordered schema input in the full fingerprint. Use the same typed iterative traversal with explicit key ordering for schema-only comparison. Preserve descriptor inspection and avoid a second read of borrowed schema members at compilation. Keep the original order in the compiler and exact output in CI.

Producer revision 2 signals the incompatible fingerprint policy even where revision 1 happens to give the same checksum. An old artifact omits original source information. Require regeneration instead of guessing equivalence. Keep record version 2. These checks address accidental drift only.

Install a Node-only bin in the existing core tarball. Resolve the matching compiler and loader from that package. Keep it outside the root, compiler and runtime exports and compiled TypeScript graph. Keep the source executable in the exact archive inventory. A small input descriptor can reuse existing schema and UI JSON without a per-application script, custom module loader or new compiler options. Keep application-specific policies and layout outside the package. Verify the installed command, package isolation and read-only CI behavior. Keep runtime definition checks because the operation and runtime paths share them.
