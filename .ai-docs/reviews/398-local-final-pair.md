# Review 398 — M57 final archives for local integration

2026-12-29. [SPEC-055](../specs/055-local-final-pair.md), [ADR-069](../adrs/069-local-final-pair.md) and [PLAN-059](../plans/059-local-final-pair.md) limit this review to local preparation on develop from 8e91926. See the [migration guide](../releases/0.5.0.md).

## Archive identity

[Review 399](399-final-handoff.md) supersedes the ZIP below. The package checksums remain current.

Two separate runs of `pnpm pack:rc` produced identical archives. The ZIP includes the matching pair, hashes, Spanish instructions, comparison tool, example, test suite and measurement scripts. It contains no pilot data. SHA-256 values follow.

```text
7ea44ead9c7a005932d251b43566a4106d9289bfda5b520a040994117ffe6433  rabassoft-schema-engine-0.5.0.tgz
dc2d773d0e016006e9fe97f973a7f6520c9eefea29345bfd06d423ac1c75116a  rabassoft-schema-engine-angular-0.5.0.tgz
bb7f45b074be97bb0b0a1b5c1e6c344286db28437f89d9b826baf9994d669d54  schema-engine-0.5.0.zip
```

The comparison checked the [RC.13 hashes](396-selection-compatibility.md), paths, file modes and contents. In core 192 of 194 files matched. In Angular 232 of 234 matched. Each README and manifest changed. Manifest differences were limited to package versions and the Angular development and peer references to core. All 37 core and 45 Angular sources matched the checkout. Runtime code, declarations, CLI, source rebuild inputs, MIT terms, exports and producer 11 remain unchanged. The packed adapter requires core 0.5.0 exactly.

## Corrections and verification

- The release test assumed a prerelease suffix. It now requires the exact pair and existing public access and next configuration. Historical release targets still exclude these files. All 42 release tooling, 24 public repository and 11 CLI and inventory tests passed. Private React checks and reference import boundaries passed.
- The offline clean consumer rejected core 0.4.1. A separate local install with pnpm 10.28.2 and strict peer checks accepted RC.13 core with the final adapter. The new [version check](../../scripts/verify-050-installation.mjs) caught that combination and confirmed the same core instance from the adapter and the application on both tested Angular versions. Run it from the consumer directory.
- Frozen dependency inputs, workspace build, type checks, 1,995 tests, package checks and isolated frozen source reconstruction passed. Chromium passed 31 Angular, 19 Standard and nine React journeys. The existing Angular initial budget and Ajv warnings and Standard chunk warning remain.
- Reopened the final ZIP. Installed offline with Angular 22.0.6. Repeated with unpacked archives against the existing Angular 22.3.4 toolchain in a separate directory. Strict Angular compilation, declaration generation and 267 tests passed on each. In Chromium each example retained four consecutive inputs in 60 of 60 iterations. Additional checks covered JSON presence, hidden issues, wizard navigation and consecutive rejections.
- The CLI checked and regenerated rbTable, forms, alerts, signup and stock without byte changes (781, 154, 134, 98 and 93 records). The three policy matrices accepted 43, 6 and 10 of 45 cases respectively.

## Size and decision

Compared extracted files in the same directory to eliminate small differences from module paths. Isolated esbuild measured 64,343 bytes with the standard item provider. Angular 22.3.4 measured 74,495 bytes on a single route, 77,274 on the selected route in the five-route application and 161,618 across those routes. The model includes Angular Forms and excludes the template and definition. All measurements match RC.13 with gzip level 9.

The final full pass over scope, manifests, sources, archive differences, installation, test results, measurements and handoff found no outstanding local findings. [Review 397](397-rbtable-integration.md) measured 81,799 bytes including the definition with RC.13. Repeat the integrated comparison against 85,000 bytes and the five-route total with 0.5.0 before deciding on publication. No registry operations, tag changes, commits, pushes or template edits.
