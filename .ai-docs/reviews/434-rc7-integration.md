# Review 434 — Consumer acceptance of the corrected 0.10.0-rc.7

On 2026-12-31 Claude approved preparing 0.10.0 from `497fc7e` with unchanged implementation. The consumer compared files against the corrected ZIP from [review 431](431-numeric-focus.md), SHA-256 `82ec775fc849a44bc4bf9d7b627f957ce13b18e5203a1c304102abda1eb856b5`. The first RC.7 in [review 430](430-private-pending-rejection.md) has the same version but a different Angular archive. Keep both records and identify the tested one by hash. Give every future changed prerelease pair a new version before handoff.

## Consumer results

The consumer ran copies with Angular 22.0.6 and 22.3.4. These counts describe the corrected RC, independently of the [local final checks](435-final-010.md).

- Restore passed 36 combinations by mouse, Enter and Space. Returning by keyboard and replacing the number passed with both controls at delays from 0 to 1,000 ms.
- Selective refusal passed 32 cases per Angular version and 216 in Chromium. The delayed keyboard matrix passed 240 cases per version. Busy-thread typing passed 24 bursts per control.
- All 370 bundled tests passed. The five producer 12 definitions matched 0.8.0 byte for byte.
- Both pilot variants passed 89 of 89 browser tests. The full template check on Angular 22.3.4 passed, including 595 browser and 94 rbTable tests.
- Production gzip level 9 with the definition measured 84,406 bytes with Restore and 86,354 with links and the issue list. The corresponding limits are 85,000 and 87,000. The consumer observed no appreciable typing cost change from RC.6.

## Open observations

With a 400 ms response, a returning text field can lose its keyboard selection. Typing y over casax may yield casaxy. This was also observed in RC.6. Ten of 1,800 zero-pause cases failed. Retain the cases for investigation, including automated input. Neither observation was classified as a release blocker. The selected editor still requires synchronous local row updates by identity and ordered persistence replies in the host.

The external run omitted Firefox, Safari, assistive technology, live customer forms, the full template on Angular 22.0.6 and full-form transfer. The earlier 491–492 byte increase belongs to the first RC.7 model. The consumer requested versioned package documentation and fresh hashes, installation and size checks for the final pair.
