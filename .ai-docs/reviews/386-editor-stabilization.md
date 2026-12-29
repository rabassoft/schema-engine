# Review 386 — M51 and local RC.3

[PLAN-053](../plans/053-editor-stabilization.md), [SPEC-049](../specs/049-editor-stabilization.md), [ADR-063](../adrs/063-editor-stabilization.md) and the [upgrade notes](../releases/0.5.0-rc.3.md) define this review.

## Evidence and scope

The RC.2 template report found no regression versus the private .15. It identified a static composition limit, stock migration requirements, a missing condition path and inconsistent explicit undefined options. Reproduced those behaviors locally. Eight of the first ten M51 tests failed before implementation. Two protected existing behavior. Added two more cases for original-schema validation and identity, plus a packaged CLI regression.

## Complete review

The complete final pass found zero outstanding findings or change requests within the approved M51 scope.

- Compared the compiler delta to the RC.2 sources. Verified complete-array eligibility, direct declared names, nested and item projections, original schema and value delivery, delegated warning locations, typo diagnostics, descriptor handling and cycle checks. Confirmed rejection of mixed and malformed root branches and retention of static composition. Checked the documented example with Ajv against Spanish addresses with and without a province and an address outside Spain. Strict composition and collection identity remain independent from delegated validation.
- Reviewed field, section, group and item locations, missing sources, malformed predicates, scope, unknown targets, literal types and fallback behavior. Confirmed the loader shares rule checks without a compiler import. Verified undefined, booleans, accessors, invalid types, inherited options, exact optional types, effective fingerprints, v1, stale v2 and read-only CLI checks.
- Frozen install, build, types, lint, formatting, docs, diffs, 1,846 workspace tests, nine CLI and inventory tests, 42 release tooling tests, 24 public policy tests, package checks, snippets and reference boundaries passed. Chromium passed 31 Angular, 19 Standard and nine React journeys, plus the installed example with consecutive input, both selected editor entries and three wizard variants.
- Two local packs produced identical bytes. Compared 35 core and 42 Angular shipped sources with the workspace, checked 184 and 219 package files and verified exports, exact peers, licenses and reconstruction. Tested clean consumers offline at Angular 22.0.6, rejection of core 0.4.1 and private React source reconstruction. No registry query or publication.
- Installed the extracted ZIP with strict peers. Both checksums, strict Angular compilation, 123 tests across 13 files, the three and thirty column probes and the three other editors passed. The CLI rejected actual producer 3, 4 and 5 files for all four inputs. Regenerated v2 producer 6 files passed check mode and retained the previous records. The three matrices are unchanged at 43, 6 and 10 accepted cases out of 45.
- Used a scratch copy of the stock editor inputs. Strict plus structured values preserves all 93 records without warnings. The default external profile delegates the two multipleOf constraints. The ZIP includes a read-only comparison script and excludes the template inputs. The previous pair remains unchanged.

## Measurements and external checks

With esbuild 0.28.2, the selected route alongside the full page weighs 78,570 gzip bytes without a compiler chunk. The definition adds 7,286 bytes. The subtotal is 85,856 bytes before integration. The 97,257 integrated bytes reported for RC.2 cannot serve as a measurement of RC.3. Template acceptance, integrated size and application timings remain external. Angular reference warnings include the initial budget (+158.65 kB) and Ajv CommonJS. Standard retains a chunk warning. This milestone does not target size optimization.

- Core SHA-256 `c6d0e87434cba7b535748d3d776b9d63b434dacee69024772625be1b0877355c`
- Angular SHA-256 `00f774bed73d07d11ff12f60e48248d4df6a9b8e2a16f0ef6232a3b900bace50`
- ZIP SHA-256 `9f7bd384c0deba390bc88fe05779d8d1785de115fbcf8d6a79ea93bf9301bc2a`

The pair remains local. No commit, push, template edit or publication.
