# SPEC-071: Reproducible private candidates

- **State:** Accepted
- **Version:** 0.1.0

M73 covers local developer tooling only. See [ADR-085](../adrs/085-private-candidates.md) and [PLAN-076](../plans/076-private-candidates.md). Preserve [controlled editing](066-controlled-editing.md) and [selection](070-input-selection.md).

## Preparation

From the repository and frozen development dependencies, prepare an explicit x.y.z-rc.N with positive N. Produce the core and Angular archives with private manifests, no publication configuration and an exact core peer. Include SHA-256, source commit and dirty status, a file inventory, consumer instructions, a review message, probes and regression fixtures in a deterministic ZIP. Identical inputs with the same toolchain must reproduce identical archives. Reserve a version once per local output store. Refuse collisions, including existing handoffs. Never replace a previous ZIP, evidence or candidate. Neither a prior archive nor a consumer checkout is an input.

## Verification

Check the archive pair, manifest, inventory and ZIP before running the delivered checks. Install the actual tarballs together in isolated directories under Angular 22.0.6 and 22.3.4 with strict peers. Check entry points, one core, producer 12 and 13 probes, strict compilation, 370 consumer tests, historical scripts, and the controlled editing and selection banks. Reject absent, duplicate and skipped scenarios. Require 240 keyboard and 63 lifecycle cases per Angular in Chromium and 67 selection cases per Angular per engine in Chromium, Firefox and WebKit.

Measure the five-route model against the [M72 evidence](../reviews/437-input-selection.md). Retain the selected route ceilings of 76,350 and 78,117 bytes. Report growth of the full product form and combined routes. Record actual rbTable measurements separately when available. Integrated limits remain 85,000 and 87,000 bytes. Never claim integrated results from the synthetic model. Save a separate local report of checks, outcomes, omissions, versions, hashes and deltas. A failed or incomplete mandatory run must exit unsuccessfully.

## Boundaries

Preserve package source, public contracts, producers, dependencies, hosted CI and protected release procedures. Add zero bytes to either runtime. Keep browser verification local. Ignore generated handoffs in ordinary lint and formatting. No publication, staging, Git operations changing history, or communication with the consumer.
