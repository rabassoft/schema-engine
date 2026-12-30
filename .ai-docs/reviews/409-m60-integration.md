# Review 409 — M60 consumer integration

Owner-supplied results on 2026-12-30 for [SPEC-058](../specs/058-form-changes.md) and the [private RC.1](408-form-changes.md). The reviewer tested copies on the Mac. No library regressions were reported. This report is separate from the M61 local build.

Both Angular 22.0.6 and 22.3.4 resolved one core and passed archive checks, probes, strict compilation, 73 handoff and 267 prior tests. All five producer-12 outputs matched. The reviewer reported 79 rbTable journeys with and without M60, 135 M59 checks, 27 stock cases across the three variants and 34 with the document count and restore frame.

## Decisions for the consumer

Use getFormChanges for document reporting. In 6,000 stock comparisons, signed zero and explicit undefined account for the differences from JSON serialization. Normalize according to application policy. Check complete before consuming any list. A diagnostic identifies the first encountered problem only. Preserve the draft on load or comparison failure and validate the draft independently. Reuse a single report for a given pair. A purely structural change may warrant an unsaved warning even if a property count is zero. Summing parent and child entries can double count changes.

Retain the rbTable merge comparator. A map is atomic and an unknown subtree is reported at its first undeclared key. Two people editing different map keys can therefore appear to conflict. A concurrent empty parent must never erase the other person's nested edit. Replacing the comparator added 41 net lines in rbTable and seven in stock. No control changes were required.

## Measurements and limits

Relative to 0.6.0 the reviewer measured 21–31 additional gzip bytes unused, 899 with the query in rbTable, 999 when replacing the merge comparators and 727 when replacing sameColumns in stock. The two-editor pilot gained 1,876 bytes and exceeded 85,000. The sum of 83,199 and 999 is an estimate for a single editor. Median times for 50, 200 and 1,000 columns were 0.25, 0.82 and 4.39 ms with sharing and 0.24, 1.01 and 4.98 ms with detached copies. No other browser, full template verification, development server or large-form per-key result was supplied.

The later filter prototype used the 0.6.0-rc.2 application editor. The reviewer measured 844 gzip bytes for template-owned search and two modes. A conditionally hidden match suppressed its empty message. That finding motivates [SPEC-059](../specs/059-control-visibility.md). The prototype is separate from the RC.1 and RC.2 measurements for 0.7.0.
