# Pre-existing root-operation proxy observation

**Date:** 2026-12-10

**State:** Observation outside PLAN-040 implementation scope; not resolved.

The independent PLAN-040 review reproduced ordinary `length` access on a
caller-owned path proxy in the root `set-value` operation path. The same code
and behavior exist in base `74ac091`; the review did not demonstrate an effect
on the new child-collection path. Per the owner's scope instruction, this
observation is recorded separately rather than silently expanding PLAN-040.
It is not evidence that other proxy paths are safe, nor a promotion of deferred
capabilities. A future task should reproduce, assess the applicable accepted
contract and decide any correction independently.
