# Final 0.12.1 consumer verification

2027-01-02. Claude found no release blocker in the final pair corresponding to `develop@ae3a174`. The [delivery](466-final-0121.md) was assembled with local changes over `b728107`. The later release tooling preserves the package tree. The workflow limitation Claude saw at `ae3a174` is addressed by the [offline rehearsal](467-patch-0121-rehearsal.md). Integration and the [protected publication steps](../releases/0.12.1.md#before-staging) remain pending.

## Delivery and pilot

| Artifact | SHA-256                                                            |
| -------- | ------------------------------------------------------------------ |
| ZIP      | `0e37b07a37e15fc1c713479299b32e937547ba292dee7df3931f0d68bd5ed122` |
| Core     | `a20dc7ac2a45b93e5314f738e08caa59fefe1a7e10bb01647f51f29f14a878b3` |
| Angular  | `899e303246815f7204d8a3c0a3c2655defa833021432634bb351aef127eeafc7` |

```json
{
  "zip": "0e37b07a37e15fc1c713479299b32e937547ba292dee7df3931f0d68bd5ed122",
  "restore": 82981,
  "links": 84871
}
```

The integrated rbTable production editor including the definition weighed 82,981 bytes with Restore and 84,871 bytes with links and notices at gzip level 9. The margins were 2,019 and 2,129 bytes respectively. These measurements are separate from the local checks in review 466.

## Results reported by Claude

- The implementation, compiled output and types match RC.1. Only the two README files and package manifests changed. Both packages use MIT and allow public distribution. Angular requires core 0.12.1 exactly. Claude found no local paths, secrets or customer references.
- The documentation covers retained memory, Spanish `0.234` rejection and the one-microtask delay for missing outlets.
- Clean Angular 22.3.4 and 22.0.6 installations passed the ZIP tests (518/518), closures without false warnings (780/780), real failure detection (98/98), native numbers (156/156) and README examples (192/192). Five definitions remained byte-identical.
- Wizard refusals passed 184/184 on 22.3.4 and 183/184 on 22.0.6. Under load the simulated refusal sometimes preceded the click. Claude observed four failures in 200 repetitions, the same rate on 0.12.0, and none with a one-second margin. This points to test timing. No regression was confirmed.
- Four pilot runs passed 89/89 each. The template at `15aa0ff` passed `pnpm comprobar` with rbTable and without Obras.

Claude did not repeat rbForms after [RC.1](465-rc1-integration-0121.md). Firefox, WebKit, Safari, screen readers, keystroke timing, Obras, the publication workflow and the full repository suite were outside this consumer run.
