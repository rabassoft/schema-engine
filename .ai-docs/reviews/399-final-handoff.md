# Review 399 — M57 consumer verification and corrected handoff

2026-12-29. Follow-up to [Review 398](398-local-final-pair.md) under [SPEC-055](../specs/055-local-final-pair.md) and [PLAN-059](../plans/059-local-final-pair.md). Use **schema-engine-0.5.0-revisado.zip** for the template repeat. Its SHA-256 is `bfe9dc41f73337bd6936bea4b816ab40fd7a0c46a7dc974ec275ddad2912791a`. Both tarball hashes in Review 398 still apply. The original ZIP is superseded.

## Findings and corrections

1. The installation check passed with the CLI, compiler entry or selection declarations missing. The [verifier](../../scripts/verify-050-installation.mjs) now checks the public JavaScript and type files and the packed CLI path. Six [regression cases](../../scripts/verify-050-installation.test.mjs) cover a complete installation, a second core at the same or prerelease version and the three missing files.
2. npm ls reported invalid dependencies for a local 0.5.0 pair with a retained RC.13 manifest after temporary installation. The guide checks resolved versions directly, uses the installed core CLI and stops on a failed checksum, compilation or comparison. This avoids continuing with stale output.
3. The stock probe forced strict structured settings and compared records only. It returned success on an input missing the strict policy with a producer 3 artifact. It now checks the actual options, loads the supplied definition via /selection, compares the full result and checks the exact two external warning paths. It rejected missing strict policy, disabled structured values, producer 3, a changed fingerprint and modified records separately.
4. The rbTable freshness probe covered /runtime only. The same compatibility, producer and mismatch checks now run on both /selection and /runtime.

## Repeated review

The complete local scope, manifests, changes against RC.13, package inventories, regression coverage, handoff commands, measurements and documentation were reviewed again. Two fresh builds matched both previous archives byte for byte. Frozen isolated source reconstruction passed. The release tooling passed 48 tests, the public repository suite 24 and the CLI and inventory suite 11. Reference boundaries, lint and private React checks passed.

The revised ZIP was extracted into fresh directories. The offline Angular 22.0.6 installation and the separate Angular 22.3.4 toolchain passed strict compilation, declaration generation and 267 tests each. Chromium retained 60 four-input sequences per version. JSON presence, hidden issues, wizard and rejection probes passed. The guide's post-install commands were also replayed with local dependencies. The five producer 11 definitions matched RC.13 byte for byte. The matrices remained at 43, 6 and 10 of 45. The isolated and route measurement reports matched the previous run.

The final pass found zero outstanding local findings. The [RC.13 integrated result](397-rbtable-integration.md) remains the reference. The local mixed-route model measures 77,274 bytes excluding the application and definition. The owner will pass the revised ZIP and the consolidated message to the integrator. No template changes, external delivery, commit, push or publication.
