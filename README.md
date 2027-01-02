# Schema Engine

Schema Engine is a framework-neutral ecosystem for compiling metadata into
validated, normalized user-interface definitions and executing them through
controlled runtimes. Its first implemented vertical is a dynamic-form runtime
using JSON Schema and UI Schema, with Angular as its first reference adapter.
The source tree also includes a private client-rendered React adapter and an
independent Standard/DOM reference.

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
Tables, property-inspector products, remote metadata, general expression evaluation
and authorization-aware projection remain inactive until their own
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

**0.12.0** · Published on npm · MIT License · Experimental API.

The [0.12.0 release](.ai-docs/releases/0.12.0.md#published-pair) helps Angular applications avoid saving a different value from the one a person sees. In a full form, [`unresolvedRefusals()`](https://github.com/rabassoft/schema-engine/blob/18a003ee29cba626f0aefddd446347ffcc539f0c/packages/angular/README.md#explicit-refusal-guard) identifies fields still showing a rejected edit.

Both `latest` and `next` resolve to **0.12.0**. The commands below pin that version. See the [reviewed package hashes](.ai-docs/reviews/462-final-012.md) and [release commit](https://github.com/rabassoft/schema-engine/commit/18a003ee29cba626f0aefddd446347ffcc539f0c) on protected main.

For framework-neutral use, install core alone.

```sh
npm install --save-exact @rabassoft/schema-engine@0.12.0
```

For Angular, install the matching pair together.

```sh
npm install --save-exact @rabassoft/schema-engine@0.12.0 @rabassoft/schema-engine-angular@0.12.0
```

Angular Aria pilot 0.2.1 requires the 0.4.x Angular adapter. If you use that pilot, keep core and Angular at 0.4.1. Earlier distributions retain their original license terms.

Start with the published [Angular example](https://github.com/rabassoft/schema-engine/blob/18a003ee29cba626f0aefddd446347ffcc539f0c/packages/angular/README.md) or [framework-neutral core](https://github.com/rabassoft/schema-engine/blob/18a003ee29cba626f0aefddd446347ffcc539f0c/packages/core/README.md). [Release notes](.ai-docs/releases/0.12.0.md) cover the upgrade. To reproduce the published pair from a frozen install at the release commit `18a003e`, use `pnpm pack:rc /path/to/empty-directory`. Use a separate directory for each run.

Load prepared item definitions from `@rabassoft/schema-engine/selection` with the Angular `/item` entry. Use [selected item approval](https://github.com/rabassoft/schema-engine/blob/18a003ee29cba626f0aefddd446347ffcc539f0c/packages/angular/README.md#selected-item-approval) for synchronous rejection before a row changes. For custom Angular editors that distinguish null, an empty string and a missing JSON property, enable [explicit JSON values](https://github.com/rabassoft/schema-engine/blob/18a003ee29cba626f0aefddd446347ffcc539f0c/packages/angular/README.md#explicit-json-values) on the control descriptor.

## Upcoming patch

**0.12.1** passed [consumer verification](.ai-docs/reviews/468-final-0121-integration.md). Publication is pending. See the [upgrade notes](.ai-docs/releases/0.12.1.md) for native numeric grouping, form cleanup and diagnostic timing. The installation examples above still target the published 0.12.0 pair.

## Upgrading to 0.12.0 from 0.11.0

- [Upgrade core and Angular together](.ai-docs/releases/0.12.0.md#migration-from-0110). Definitions from **0.11.0** using producer 12 or 13 remain compatible.
- In a full form, check `unresolvedRefusals()` alongside validity, pending input and application state before saving or closing. Numeric refusals are tracked automatically when you call `rejectOperation(operation)`. For native text use `rejectOperation(operation, { nativeText: true })`. Track refusals in registered text controls yourself.
- An unresolved rejection now blocks Next on the affected wizard step and Complete on every step. Announce the reason immediately. The disabled button gives no explanation, and clicking Next can blur the field, restore the accepted value and advance.

## Upgrading to 0.11.0 from 0.10.0

- [Upgrade core and Angular together](.ai-docs/releases/0.11.0.md#migration-from-0100). Definitions from **0.10.0** using producer 12 or 13 remain compatible.
- In full forms, use [applyOperation](https://github.com/rabassoft/schema-engine/blob/1db687967ae28e81b88b750431fe999a4a77e38f/packages/angular/README.md#local-acceptance-in-full-forms) for immediate acceptance or continue confirming edits manually. Choose one path for each operation.
- Before saving or closing, check [hasPendingInput()](https://github.com/rabassoft/schema-engine/blob/1db687967ae28e81b88b750431fe999a4a77e38f/packages/angular/README.md#pending-edits-in-full-forms), snapshot validity and any outstanding work or refusals tracked by the application. If a submission is blocked, tell the user when to retry.
- Both Angular editors treat mapped free and opaque JSON as single fields. Existing control registrations still work.

## Upgrading to 0.10.0 from 0.8.0

- [Upgrade core and Angular together](.ai-docs/releases/0.10.0.md#migration). Existing producer 12 definitions still load. Upgrade all readers before using [producer 13](https://github.com/rabassoft/schema-engine/blob/e577fbfff5fe03f10539372dd77f5e3e9eeb9e1e/packages/core/README.md#configured-definitions) for definitions with `control` or `config`. Add the `config` and `path` signals to control state mocks.
- Check [pending input](https://github.com/rabassoft/schema-engine/blob/e577fbfff5fe03f10539372dd77f5e3e9eeb9e1e/packages/angular/README.md#pending-input) and `snapshot()?.valid === true` before saving. Unrelated updates preserve drafts. Use `discardPendingInput()` for an intentional reload.
- Apply selected rows immediately by identity in `itemChange`. The application orders remote replies. See the [controlled editing examples](scripts/controlled-editing/README.md) and [keyboard return checks](scripts/controlled-editing/README.md#editing-across-context-changes).

## Upgrading to 0.8.0 from 0.7.0 or 0.8.0-rc.2

[Upgrade core and Angular together](.ai-docs/releases/0.8.0.md#migration). Existing producer-12 definitions and control registrations still work. Both Angular editors expose `unrepresentedIssues()`. The item editor keeps its built-in summary by default. Choose `issueSummary: 'application'` only if your application announces every unrepresented issue, including row errors and errors on omitted fields.

## Upgrading to 0.7.0 from 0.6.0 or 0.7.0-rc.2

Follow the [migration guide](.ai-docs/releases/0.7.0.md#migration). Angular 0.7.0 needs core 0.7.0. Existing producer-12 definitions remain compatible. Mocks implementing `SchemaControlState` need a `visible` signal. The wizard keeps inactive steps mounted, so their controls can still be conditionally visible.

## Upgrading from 0.5.0 or 0.6.0-rc.2

Upgrade core and Angular together. Check existing definitions with the installed CLI before regenerating. See the [migration guide](.ai-docs/releases/0.6.0.md#migration) for optional restoration controls and changes to control state mocks.

## Upgrading from RC.13

Upgrade both packages together when using Angular. Its exact core peer is `0.12.0`.
From the consuming project, run the [installation check](scripts/verify-050-installation.mjs)
with Node and `--version=0.12.0` to verify the two versions and the shared core instance.
Keep the existing schema, UI, providers and compiler options. Regenerate v2 definitions
with `schema-engine compile input.json --out definition.json`. Run `schema-engine compile input.json --check definition.json`
with the installed CLI to verify them. For prepared item editors in mixed applications,
load definitions from `@rabassoft/schema-engine/selection` to avoid bundling the full runtime.

## Migrating from 0.4.1

- Rebuild adapters against the matching core. Review exhaustive switches for structured fields, collection addresses, operations and visible/enabled state. Preserve stable item identities and handle rejected operations. The application owns the current and saved values.
- Compilation now defaults to `schemaPolicy: 'external'`, `structuredValues: true` and `extendedConditions: true`. Conditions can move from field predicates to `definition.editorRules`. Render runtime flags. To retain the earlier strict profile choose `schemaPolicy: 'strict'`. Both flags then default to false and can be enabled separately. Only strict accepts `structuredValues: false`.
- Validate the **complete original schema** in the application, including omitted fields. Compilation determines what can be edited. Review each `EXTERNAL_SCHEMA_VALIDATION` warning and its path. A constraint such as `multipleOf` may be delegated. Use a matching validator such as Ajv 2020 for general schemas. Check the original document before saving.
- Recursive references and three levels of identified lists are unsupported. Supply a control for opaque JSON. Removing inactive data requires explicit opt-in.
- Passing `undefined` for any of the three compiler options selects its default. External mode can delegate validation-only `allOf` clauses alongside direct properties. Structural composition remains limited.
- For existing rbTable and stock editors that used only `structuredValues: true`, add `schemaPolicy: 'strict'` and retain `structuredValues: true` before rebuilding. This preserves typed lists and numeric `multipleOf` constraints.
- Regenerate v2 artifacts from original inputs. The compiler selects producer 12 or 13. Never edit the producer number. Run `schema-engine compile input.json --out definition.json` and then repeat with `--check` in place of `--out`. The CLI prints delegated validation warnings to stderr and rejects other warnings.

See [project status](.ai-docs/project/STATUS.md) for the current scope and [release history](.ai-docs/releases/0.4.1.md) for earlier packages.

## Selected editor transfer size

The [0.8.0-rc.2 consumer run](.ai-docs/reviews/418-m62-rc2-integration.md) measured **83,936 gzip bytes** for rbTable with the filter, counter and issue explanation. Adding application-owned restoration brought it to **84,214 bytes**.

The [0.7.0 consumer run](.ai-docs/reviews/413-m61-final-integration.md) measured **81,091 gzip bytes** for rbTable, saving 2,108 bytes over 0.6.0.

The [0.7.0-rc.2 integration](.ai-docs/reviews/411-m61-integration.md) measured **81,093 gzip bytes** for rbTable including its definition, down 2,127 bytes from RC.1. With the application filter and `getFormChanges` the editor measured **83,117 bytes**, leaving 1,883 bytes within budget. The [local 0.7.0 comparison](.ai-docs/reviews/412-m61-final-pair.md) covers package parity and the Angular import model.

The [M59 integration report](.ai-docs/reviews/405-m59-integration.md) measured **83,893 gzip bytes** for the 0.6.0-rc.2 editor with its definition, light frame, count and restore button. This leaves 1,107 bytes for that build. Repeat the measurement with the final archives.

The [0.5.0 template verification](.ai-docs/reviews/400-final-integration.md) measured **81,804 gzip bytes** for the integrated editor with its definition. This leaves 3,196 bytes in the 85,000-byte budget. The five-route total was 342,731 bytes excluding startup.

Run `pnpm size:item` after building for the isolated ES2022 graph. Run `pnpm size:routes` for Angular production builds with one and five routes, including Angular Forms. Each measurement counts static chunks once per cold route with gzip level 9. The combined column counts their union. The five-route import model with Angular 22.3.4 measured 92,212 bytes in RC.11 and 77,274 with the selection loader and the same controls in both RC.13 and 0.5.0. These figures exclude application code, metadata and common framework dependencies.

In the mixed rbTable pilot, changing the prepared editor's `loadFormDefinition` import from `@rabassoft/schema-engine/runtime` to `@rabassoft/schema-engine/selection` was necessary to obtain the saving. Keep `provideSchemaControls` from the Angular `/item` entry. With the original import RC.13 measured 100,478 gzip bytes. With the selection loader it measured **81,799 bytes** including the definition and editor-specific application files, down from 97,751 in RC.11. This meets the 85,000-byte budget. Transfer across all five routes grew by 2,275 bytes (0.67%) as the first full form now loads the general runtime. See the [integration results and measurement boundaries](.ai-docs/reviews/397-rbtable-integration.md).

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

Choose **Order columns** to open the private Angular property editor in a new tab
at `http://127.0.0.1:4200/?orders`. Edit the Amount column and watch the table
change. Use **Undo** and **Redo** for up to 50 actions. Try saving a new
heading, undoing it and then confirming the simulated save. The heading stays
as edited by Undo and differs from the newly saved snapshot. **Reset to saved**
clears history and cancels outstanding simulated saves. See the
[history example and measurements](.ai-docs/reviews/448-order-history.md).

To try [role overrides](.ai-docs/specs/086-order-sources.md), open **Group**
beside **Width (px)** on Amount. The group sets 158 over a base of 140.
Choose **Customize for this role**. Width still reads 158 but now counts
as one change. Choose **Save snapshot**, **Alternate defaults** and then
**Reply #1**. The width stays at 158 while the inherited currency and
decimals change. **Own** includes saved role values. **Modified** shows
unsaved differences from the role's last acknowledged settings. Undo the
customization to see the new group width of 190. **Restore** recovers the
saved role contribution, including inheritance if none was saved. The
inspector shows the effective configurations. All layers are simulated
in the example and stay in memory.

Use **Find properties** to search the selected column by label or path.
Try `format.decimalSeparator`, change the separator, then select **Modified**.
Restore it and press Tab. The field stays available until you leave it.
**Clear filters** resets the search and mode. Filtering also keeps malformed
numbers available for correction. The result count lists retained fields
separately. The [filter](.ai-docs/specs/085-order-filter.md) belongs to this
example and leaves the document and its validation unchanged.

To try [global error navigation](.ai-docs/specs/084-order-issues.md) on develop,
open `http://127.0.0.1:4200/?orders&size=1000`. Set **Decimals** to `1.5`
on Amount, change **Display as** to **Text**, then edit the last column's
heading. Search for `heading` and choose **Errors**. Even with no matches,
the summary still offers **Review** beside the Decimals error. It returns to
Amount, removes filters blocking **Display as** and focuses that control.
Choose **Number** and restore Decimals.
The other heading is still edited. Use **Back to errors**, **Previous error**
and **Next error** to navigate by keyboard. Correct any unparseable number
before switching columns.

Run `pnpm reference:bench:orders` for
a production Chromium baseline at 50, 200 and 1,000 columns. See the
[walkthrough](.ai-docs/reviews/446-order-columns.md). Run
`pnpm reference:bench:changes` to measure the whole-document query in Node.
The [performance report](.ai-docs/reviews/447-comparison-performance.md)
explains how to compare two builds and verify report parity.
After building, run
`node scripts/benchmark-order-columns.mjs dist/apps/reference-angular/browser --profile`
to inspect the 1,000-column input path with and without comparison. See the
[interaction measurements](.ai-docs/reviews/450-order-interaction.md) for the
separate uninstrumented runs and timing limits.

`reference:dev` serves the Angular application at `http://127.0.0.1:4200` and
watches the private catalog/application. Restart it after changing core or the
Angular adapter. `reference:standard:dev` serves the direct-core Standard/DOM
application at `http://127.0.0.1:4211`; its preview and editable schemas are
simultaneous, with observable evidence below. The browser installation command
is explicit because Playwright binaries are local machine state and are never
installed by a package lifecycle script. Each E2E command runs only its named
target and neither substitutes for the other.

To try [controlled editing](.ai-docs/specs/068-reference-editing.md) in the Angular app on develop, select **Controlled primitive fields** and **Pending**. Replace Age 37 with 40, then 41. Reject the first pending operation and confirm the second. The accepted value becomes 41. The same edit can appear in the application decisions and the numeric queue. Check both separately, along with input errors and validation, before saving.

To try [refusal feedback](.ai-docs/specs/081-unresolved-refusals.md) on develop, select **Reject** and change Age from 37 to 40. Press Enter. The status identifies the refused field. The accepted value stays at 37. Press Tab to restore 37 and release the guard. While a refused draft is active, the reference owner also guards configuration changes and scenario switches. A [full wizard](.ai-docs/specs/082-wizard-refusals.md) blocks Next on that step and Complete on every step until reconciliation.

To try [deferred navigation](.ai-docs/specs/083-wizard-decisions.md) on develop, select **Controlled linear wizard** and **Resolve wizard validation as available**. Choose **Pending** and press **Next**. The panel names the current and requested steps. Choose **Reject navigation** to stay on the current step, or **Confirm navigation** to move. Try **Previous** the same way. Changing the decision mode affects future requests only. Resolve navigation separately from edits before saving or closing.

**Commit baseline** saves the document in memory. **Close editor** unmounts the preview only after the document is saved and valid. Reopen to keep editing. Reset deliberately clears pending decisions and input errors. The operation decisions excerpt shows where to call `confirmOperation`, `rejectOperation` and `rejectPendingOperation`.

To try [draft protection](.ai-docs/specs/069-draft-transitions.md), type `abc` in **Age** and select another scenario. The selector keeps the original scenario until you confirm. Press Escape to return to the selector and keep the text. **Apply** and **Restore original** explain which form edits will be discarded. **Reset scenario** deliberately clears form edits and pending operations while keeping both configuration drafts. A scenario change replaces the entire example, including in-memory saves. No data is persisted across page reloads.

This reference workspace is not a Public package, hosted product, compatibility
matrix, exhaustive conformance suite, visual baseline or accessibility
certification. The independent React shell runs with `pnpm reference:react:dev`. Vue and legacy Angular shells remain deferred.

Primitive leaves may additionally use the exact JSON Schema type array
`[primitive, "null"]` or `["null", primitive]`. This remains a closed nullable
leaf capability, not a general union or nullable-container feature. Native
string, number/integer and boolean renderers expose an explicit localized null
intention and confirmed-null status. Current workspace source extends this behavior to the string-enum select under SPEC-023.

Source consumers moving from the published `0.1.0` boundary must make two
coordinated Experimental migrations: every manually authored primitive
definition/template supplies the required boolean `nullable`, and every
manually authored `AngularFieldTextSnapshot` supplies `setNullLabel` and
`nullValueLabel`, `fixedMissingLabel`, `fixedUnavailableLabel` and
`fixedIncompatibleLabel`, plus `missingSelectionLabel` and
`emptySelectionLabel`; exhaustive `FieldTextMember` handling also includes
their corresponding members. Manually authored field definitions may now need
to handle `StringEnumArrayFieldDefinition` and `PrimitiveArrayFieldDefinition` in exhaustive `FieldDefinition`
switches. Exhaustive `FormNodeDefinition`/`ObjectNodeDefinition` readers must
also handle `kind: 'discriminated-object'`, and exhaustive
`NodeRuntimeSnapshot` readers must handle
`nodeKind: 'discriminated-object'` plus its none/active `selection`. Manually
authored discriminated definitions must provide the complete static child,
field and alternative ownership projections; schema-compiled consumers do not
manually add definition members.
The published 0.5.0 pair includes these changes. Previously distributed archives
remain unchanged.

## Accepted contracts

See the [specification index](.ai-docs/specs/000-index.md) for each document's scope.

SPEC-001 v0.1.15, SPEC-002 v0.1.2, SPEC-003
v0.1.2, SPEC-004 v0.1.1, SPEC-005 v0.1.1, SPEC-006 v0.1.1, SPEC-007
v0.1.0, SPEC-008 v0.1.0, SPEC-009 v0.1.0, SPEC-010 v0.1.0, SPEC-011
v0.1.0, SPEC-012 v0.1.0, SPEC-013 v0.1.1, SPEC-014 v0.1.0, SPEC-015
v0.1.0, SPEC-016 v0.1.1, SPEC-017 v0.1.0, SPEC-018 v0.1.0,
SPEC-019 v0.1.2, SPEC-020 v0.1.0, SPEC-021 v0.1.0, SPEC-022 v0.1.0, SPEC-023 v0.1.0, SPEC-037 v0.1.0, SPEC-038 v0.1.0, SPEC-039 v0.1.0, SPEC-040 v0.1.0, SPEC-041 v0.1.0, SPEC-042 v0.1.0, SPEC-043 v0.1.0, SPEC-044 v0.1.0, SPEC-045 v0.1.1, SPEC-046 v0.1.0, SPEC-047 v0.1.0, SPEC-048 v0.1.1, SPEC-049 v0.1.1, SPEC-050 v0.1.1, SPEC-051 v0.1.1, SPEC-052 v0.1.1, SPEC-053 v0.1.0, SPEC-054 v0.1.0, SPEC-055 v0.1.0, SPEC-056 v0.1.1, SPEC-057 v0.1.1, SPEC-058 v0.1.0, SPEC-059 v0.1.0, SPEC-060 v0.1.1, SPEC-061 v0.1.1, SPEC-062 v0.1.1, SPEC-063 v0.1.0, SPEC-064 v0.1.0, SPEC-065 v0.1.1, SPEC-066 v0.1.0, SPEC-067 v0.1.0, SPEC-068 v0.1.0, SPEC-069 v0.1.0, SPEC-070 v0.1.0, SPEC-071 v0.1.0, SPEC-072 v0.1.0, SPEC-073 v0.1.0, SPEC-074 v0.1.0, SPEC-075 v0.1.0, SPEC-076 v0.1.0, SPEC-077 v0.1.0, SPEC-078 v0.1.0, SPEC-079 v0.1.0, SPEC-080 v0.1.0, SPEC-081 v0.1.0, SPEC-082 v0.1.0, SPEC-083 v0.1.0, SPEC-084 v0.1.0, SPEC-085 v0.1.0 and SPEC-086 v0.1.0.

## Private review builds

The [local candidate guide](scripts/candidate/README.md) covers preparing private core and Angular tarballs, testing the installed pair, and reading the verification report. Browser and transfer checks remain separate from hosted CI.

The [route profiling guide](scripts/controlled-editing/README.md#production-route-profile) shows how to identify shared modules and compare the compressed cost of loading an editor.

## Branch workflow

- `main` represents the stable, deployment-ready line.
- `develop` is the integration branch for ongoing development.

## Licensing and feedback

See [LICENSE](./LICENSE) for current source rights. Previous distributions retain the terms included with them. Report issues under the [code of conduct](./CODE_OF_CONDUCT.md). External code contributions remain closed under [CONTRIBUTING.md](./CONTRIBUTING.md). Use [SECURITY.md](./SECURITY.md) for confidential reports.
