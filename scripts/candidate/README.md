# Private core and Angular candidates

Use this local process for developer review on macOS or Linux. The [release procedure](../../.ai-docs/releases/0.12.0.md) remains separate. These commands do not push, publish, stage, move tags or send files. Only verify trusted local builds. Verification executes the supplied tests, and checksums alone do not authenticate an author.

## Prepare and verify

Start in a checkout with the locked pnpm and Node versions. The following number illustrates the syntax. Choose an unused version before a real handoff. Install the system dependencies for Playwright and allow npm access to the pinned tools or a populated cache.

```sh
pnpm install --frozen-lockfile --ignore-scripts
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.playwright-browsers"
pnpm exec playwright install chromium firefox webkit
pnpm candidate:prepare --version 0.10.1-rc.2
pnpm candidate:verify --version 0.10.1-rc.2
```

Preparation builds core and Angular in an empty temporary directory and packs only those two packages. Angular resolves the private core by exact version. The manifests set `private: true` and omit publication settings. The command records the Git commit, dirty flag, tool versions, lockfile hash and SHA-256 inventory. A dirty source requires the recorded archive hashes to identify the actual delivery. The build reuses neither package dist files nor historical ZIPs. Keep inputs stable throughout.

The ignored `.release/` directory contains the following files for each version.

- `<version>/` contains both tarballs, SHA256SUMS, manifest.json, README.md, PARA-CLAUDE.md and the tests.
- `schema-engine-<version>.zip` contains that directory under a single top-level name.
- `schema-engine-<version>.sha256` records the ZIP hash. Keep the receipt when moving an archive. Compare the hash independently when sharing the ZIP.
- `verification-<version>-*/report.json` records each local attempt separately. Review the report before sharing. Send only the ZIP, its digest and the message to the reviewer.

Preparation refuses an existing version directory, ZIP or receipt. Concurrent preparations cannot claim the same destination. A partial write can leave a reserved directory. Use a new number for a new build, even if a previous attempt never reached review. The guard is local to this output store. Check other checkouts and previous deliveries before choosing a number. The old M72 archive predates this protocol. Leave it intact.

## Interpret the report

Verification checks the private metadata, inventory, checksums and exact ZIP bytes. It installs the two local tarballs together in a fresh directory per Angular version and checks the shared core, public entry points, producers, types, units, historical browser scripts and [controlled editing](../controlled-editing/README.md). The report records the resolved consumer lock digest for each install. Use the same verifier revision as the candidate. Keep the original payload untouched. The standalone instructions inside the ZIP run in newly extracted copies.

The first failed mandatory step stops execution, returns a nonzero exit status and leaves later steps marked `not-run`. A successful local run leaves rbTable unmeasured unless independent data is supplied. The synthetic five-route model uses Angular 22.0.6 with both navigation variants. It checks selected-route ceilings and shows selected, product and combined gzip deltas against [review 437](../../.ai-docs/reviews/437-input-selection.md#transfer).

See the [production route profile](../controlled-editing/README.md#production-route-profile) to investigate a change in transfer. Profiling is optional and leaves the candidate limits and evidence format unchanged.

To include consumer measurements, supply a JSON file with `zip` equal to the full lowercase ZIP SHA-256, `restore` equal to the rbTable bytes with Restore and `links` equal to the bytes with links and the issue list. Use production gzip 9 with the definition included. The respective limits are 85,000 and 87,000 bytes. The command below performs another full verification. Keep this file outside the immutable candidate.

```sh
pnpm candidate:verify --version 0.10.1-rc.2 --pilot=measurements.json
```

## Maintenance

Run `pnpm test:candidate` and `pnpm test:editing` for the fast checks. They run in the ordinary test suite. Browser tests and transfer measurements remain a separate local step. The fixture templates with an `.in` suffix are for isolated consumers. The fourteen test files are generated from the repository suites with package entry points. The 518 tests cover localized grouping, form teardown, the JSON leaf, input readiness, rapid input and wizard refusals. Each browser runs 120 selection checks and nine refusal checks per Angular version. Two conformance suites read files in Node. The remaining suites use happy-dom.

The [Chromium teardown check](./fixtures/teardown.mjs) runs independently of the unit suite. After installation, run `node teardown.mjs` inside the extracted consumer to repeat it. It mounts and closes a full form and an item editor, each with a section and with tabs. On each page CDP forces garbage collection after ten warm-up cycles and again after 120 more. Growth above 30 DOM nodes or five JavaScript event listeners fails the scenario. The test also checks the rendered values, removal of the form, diagnostics and browser errors. These counters do not measure total heap usage.

A deliberate change to case identities needs a coverage review. Inspect the tests before updating the expected counts and SHA-256 of sorted names in [the consumer runner](./fixtures/verify.mjs) or sorted scenario identities in [the matrix](../controlled-editing/matrix.mjs). Verify both Angular versions and all three browser engines. Never remove a case just to match a count.
