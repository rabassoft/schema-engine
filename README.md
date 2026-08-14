# Schema Engine

Schema Engine is a framework-neutral ecosystem for compiling metadata into
validated, normalized user-interface definitions and executing them through
controlled runtimes. Its first implemented vertical is a dynamic-form runtime
using JSON Schema and UI Schema, with Angular and native HTML controls as the
reference adapter.

## What is Schema Engine?

Schema Engine addresses the point at which copying forms, tables or property
panels—or replacing that copying with application-specific configuration—no
longer scales across products. It aims to provide shared contracts that can:

- validate configuration and report deterministic diagnostics before a target
  renderer interprets it;
- normalize domain and presentation metadata into framework-neutral
  definitions;
- let applications project the same data model differently according to a
  view's purpose, an application-selected operating variant and effective
  authorization context;
- preserve the application as the source of truth for data, accepted
  operations, persistence and business authorization; and
- let framework and design-system adapters render normalized definitions
  without owning portable domain behavior.

This is a long-term product direction, not a claim that every view family is
implemented today. Forms, tables and property inspectors have different
runtime semantics; they may share metadata, paths, diagnostics, validation and
extension seams without being forced into one universal UI grammar. The
current Public + Experimental boundary implements controlled forms only.
Tables, property-inspector products, remote metadata, dynamic conditional
behavior and authorization-aware projection remain inactive until their own
SPEC, ADR, review and plan gates promote them; this future boundary is recorded
as [D-048](.ai-docs/roadmap/deferred-decisions.md#d-048-proyección-multi-vista-validada-y-contextual).

Schema Engine can consume metadata and data that an application obtained in
one response, but transport is not the engine's responsibility. Likewise, a
validated presentation can reflect permissions supplied by the application;
it never replaces server-side authorization. See the
[project philosophy](.ai-docs/project/PROJECT-PHILOSOPHY.md) for the complete
product model and [current project status](.ai-docs/project/STATUS.md) for the
exact implemented boundary.

## Start here

- [`AGENTS.md`](./AGENTS.md): persistent instructions for coding agents.
- [Current project status](./.ai-docs/project/STATUS.md): canonical checkpoint,
  active objective, exact next action, and blockers.
- [`HANDOFF.md`](./HANDOFF.md): stable context-recovery procedure.
- [`PROJECT-PHILOSOPHY.md`](.ai-docs/project/PROJECT-PHILOSOPHY.md): Project Philosophy
- [Architecture documentation](./.ai-docs/README.md).
- [Security reporting](./SECURITY.md),
  [contribution policy](./CONTRIBUTING.md) and
  [Code of Conduct](./CODE_OF_CONDUCT.md).

The repository contains the completed M1-M22 controlled-form ecosystem,
verified public Experimental packages and the sanitized public history,
governance and protected controls completed by PLAN-024. Its G0 review passed;
SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003 v0.1.2, SPEC-004 v0.1.1, SPEC-005
v0.1.1, SPEC-006 v0.1.1 and SPEC-007 v0.1.0 are Accepted. SPEC-007 defines the
private M17 reusable synchronous Ajv-validator contract. The source checkout implements the M14 contract
under completed PLAN-014. PLAN-015 published and verified byte-identical core
and Angular `0.2.0` packages under both `next` and `latest`. M15 completed a
private reference platform without changing those Public packages. M18 and
PLAN-020 revision 0 are complete after final review 113 repeated all fourteen
areas and all 22 SPEC-008 rows with zero findings. SPEC-008 v0.1.0 is Accepted.
SPEC-009 v0.1.0 and completed PLAN-022 extend those static sections, tabs,
accordions and logical grids to direct nested-object and collection-item
template owners. Independent Standard and native Angular projection, the
Angular presentation-container SPI and Angular Aria 22 pilot pass final review
144 across all 27 rows. Broader layout, theming and other targets remain
Deferred.
M19 and PLAN-021 revision 0 are complete after final review 132 repeated the
full workspace, artifact, source, security, registry, consumer and SPEC-008
matrix with zero findings. Core/base `0.3.0` and the Angular Aria pilot `0.1.0`
remain available as the coordinated exact M19 line.
Completed PLAN-023 has published and byte-verified core/base Angular
`0.4.0` plus pilot `0.2.0` under both `next` and `latest`. Exact, `next`,
`latest` and unqualified lower/latest-compatible native/pilot consumers pass;
the aliases remain Experimental routing and do not imply Stable. All three
public artifacts are identical to the clean candidates from private source commit
`07755b4cbe31098f86099db38c65930d52772fb5`.
The live checkpoint is recorded in
[project status](./.ai-docs/project/STATUS.md).

## Current implementation

`packages/core` exposes the framework-neutral `@rabassoft/schema-engine` API:
compiler, immutable deep operations, controlled runtime, validation contracts,
recursive object/collection/item/leaf snapshots, stable collection operations,
scopes, diagnostics, and text contracts.

`packages/angular` exposes the Angular 22 headless adapter and accessible native
HTML renderers for string, number/integer, boolean, and string enum fields. It
recursively projects normalized inline object groups with semantic fieldsets,
fixed homogeneous collection/item groups and static root sections, tabs,
accordions and logical grids, with canonical stable IDs and localized text. Its
native presentation hosts are replaceable through the Experimental Angular SPI;
the separate Angular Aria pilot replaces only supported container projection.
Its private
primitive-leaf control buffers use Angular Signal Forms
without moving controlled state, validation, identity, or operations out of
the core/application boundary.

The implemented boundary is the root object, recursively nested objects,
primitive leaves and SPEC-003 homogeneous arrays of object items with
application-owned stable string identity. The SPEC-004 subset resolves static
same-document fragment-only `$ref` values into root `$defs` at supported
non-root schema positions. Static presentation forests are supported at the
root and on direct nested-object and collection-item template owners.
External/dynamic references, anchors, arrays of
primitives, arrays inside collection item templates, tuples, composition,
generated identity, async validation, persistence, wizards, workflow,
controlled layout state, custom
collection renderers and other deferred decisions are not active.

`packages/validator-ajv` is a completed private, unpublished integration package that
implements the replaceable validation port with Ajv Draft 2020-12. It is used
by the reference shells and does not make Ajv a core dependency.

## Private reference platform

The repository contains a private, non-publishable scenario catalog plus
Angular 22 and Standard/DOM reference applications. They compose only Public package entry points
and provide maintained examples, editable configuration, state/diagnostic
inspectors and independent Chromium smoke lanes. The application—not the library—owns complete `value` and
`baselineValue` roots, locale, validation visibility and every decision to
confirm, reject or defer an emitted operation.

Use Node `22.23.1`, pnpm `10.28.2` and the frozen workspace lockfile:

```sh
pnpm install --frozen-lockfile
pnpm reference:build
pnpm reference:test:unit
pnpm reference:test:boundaries
pnpm exec playwright install chromium
pnpm reference:test:e2e
pnpm reference:dev
pnpm reference:standard:build
pnpm reference:standard:test:unit
pnpm reference:standard:test:e2e
pnpm reference:standard:dev
```

`reference:dev` serves the Angular application at `http://127.0.0.1:4200` and
watches the private catalog/application. Restart it after changing core or the
Angular adapter. `reference:standard:dev` serves the direct-core Standard/DOM
application at `http://127.0.0.1:4211`; its preview and editable schemas are
simultaneous, with observable evidence below. The browser installation command
is explicit because Playwright binaries are local machine state and are never
installed by a package lifecycle script. Each E2E command runs only its named
target and neither substitutes for the other.

This reference workspace is not a Public package, hosted product, compatibility
matrix, exhaustive conformance suite, visual baseline or accessibility
certification. React, Vue and legacy-Angular shells remain deferred and must be
delivered independently when promoted.

Primitive leaves may additionally use the exact JSON Schema type array
`[primitive, "null"]` or `["null", primitive]`. This remains a closed nullable
leaf capability, not a general union or nullable-container feature. Native
string, number/integer and boolean renderers expose an explicit localized null
intention and confirmed-null status; string enum remains excluded.

Source consumers moving from the published `0.1.0` boundary must make two
coordinated Experimental migrations: every manually authored primitive
definition/template supplies the required boolean `nullable`, and every
manually authored `AngularFieldTextSnapshot` supplies `setNullLabel` and
`nullValueLabel`; exhaustive `FieldTextMember` handling also adds `set-null`
and `null-value`. Schema-compiled consumers do not manually add definition
members. The live `0.1.0` packages remain the immutable pre-M14 release and
must not be treated as containing these source changes.

## Branch workflow

- `main` represents the stable, deployment-ready line.
- `develop` is the integration branch for ongoing development.

## Experimental packages and licensing

`@rabassoft/schema-engine@0.4.0`,
`@rabassoft/schema-engine-angular@0.4.0` and
`@rabassoft/schema-engine-angular-aria@0.2.0` are public and verified on npm.
All three `next` aliases resolve to those M21 versions. Core/base `latest`
and unqualified resolution now select `0.4.0`, while pilot `latest` and
unqualified resolution select `0.2.0`. This is the verified coordinated
Experimental line; registry routing does not promote any API to Stable.

Install the verified M21 line from the Experimental channel:

```sh
npm install @rabassoft/schema-engine@next @rabassoft/schema-engine-angular@next @rabassoft/schema-engine-angular-aria@next
```

The coordinated M19 three-package line remains available through explicit
versions:

```sh
npm install @rabassoft/schema-engine@0.3.0 @rabassoft/schema-engine-angular@0.3.0 @rabassoft/schema-engine-angular-aria@0.1.0
```

For M21, prefer exact versions for reproducible installs; coordinated `@next`,
`@latest` and unqualified installs resolve the same reviewed line. Every
package remains Public + Experimental + Active with no support SLA.

The workspace manifests contain M21 source versions `0.4.0`, `0.4.0` and
`0.2.0`; all are public and verified exactly, under `next`/`latest` and through
unqualified resolution. See the
[M21 release notes](./.ai-docs/releases/0.4.0.md) for migration, compatibility
and immutable recovery.

All three packages are available under GNU AGPL v3 only (`AGPL-3.0-only`), including
commercial use under its conditions. A separate paid commercial license may be
available for organizations that do not want to comply with AGPL; contact
`ricard@rabassoft.com`. No final commercial terms or support SLA are currently
offered.

The sanitized source repository is public at
[`rabassoft/schema-engine`](https://github.com/rabassoft/schema-engine). PLAN-024
has completed its GitHub controls and fail-closed secure-release preparation.
Each package carries its preferred TypeScript source, frozen build harness,
license and notices so its existing release can be rebuilt independently.
Existing M19/M21 versions do not claim repository-backed npm provenance; a
future release must separately prove OIDC publication from the sanitized public
source. The workspace now prepares metadata-only M23 source versions core/base
`0.4.1` and pilot `0.2.1`, exact package repository directories and a
stage-only workflow. They are not generated, staged or public; verified M21
remains the installable line.

Issues may be used for non-code feedback. External code contributions are not
accepted until a separately reviewed rights policy exists; see
[CONTRIBUTING.md](./CONTRIBUTING.md). Security reports follow
[SECURITY.md](./SECURITY.md) and must not be opened publicly.
