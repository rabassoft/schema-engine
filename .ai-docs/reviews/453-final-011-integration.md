# Review 453 — Consumer acceptance of 0.11.0

Claude cleared the [final core and Angular archives](452-final-011.md) for publication. The consumer reviewed the package tree committed at `3838518`. The ZIP records the preceding HEAD with local changes. Keep that delivery intact. This verdict covers exactly the two tarballs below. Any later change in `packages/` needs another review.

| File                                       |   Bytes | SHA-256                                                            |
| ------------------------------------------ | ------: | ------------------------------------------------------------------ |
| rabassoft-schema-engine-0.11.0.tgz         | 623,346 | `f91aeb6df2acf29554272ecd2b5bd68fa20a260a57c24c4457d0428563711dd0` |
| rabassoft-schema-engine-angular-0.11.0.tgz | 288,882 | `223d6bf409b0088534d3e98ad3671f21ff8cb74c9d75338434831b087d36802a` |

```json
{
  "zip": "35ce37b6c6b083f5115aa90695dcda2879c9f88d00b140abf7d53f9644b1e91e",
  "restore": 82976,
  "links": 84872
}
```

## Results reported by Claude

- The source, distribution and declarations match [RC.2](451-rc2-integration.md). Only README.md and package.json changed per package. Both have MIT licensing and no private flag. Angular requires core 0.11.0 exactly. The consumer reported no local paths, secrets or customer references.
- Clean installs with Angular 22.0.6 and 22.3.4 passed the 470 archive tests. Five definitions stayed byte-identical.
- All six rbTable pilot rounds passed 89/89. The template at `7bd41d7` with the product form fix passed `pnpm comprobar`.
- At verification, both published tags were still on 0.10.0.

| Production gzip bytes          |   RC.2 |  Final | Ceiling | Headroom |
| ------------------------------ | -----: | -----: | ------: | -------: |
| rbTable with Restore           | 82,976 | 82,976 |  85,000 |    2,024 |
| rbTable with links and notices | 84,868 | 84,872 |  87,000 |    2,128 |

The full template form with the product fix measured 181,204 bytes. Its application code changed, so the difference from RC.2 cannot be attributed to the library. The local retained pilot in review 452 is a separate measurement.

## Limits

Claude did not rebuild the packages from `3838518` or repeat the wide text, burst or timing runs. Safari, assistive technology, real IME, Obras and Condis forms remain untested. The [local rehearsal](454-m80-release-rehearsal.md) reuses the accepted files. A clean rebuild and byte comparison on the chosen protected main commit remain mandatory before dispatch. Consumer acceptance grants no release authority.
