# Neutral reference scenarios

This private catalog supplies framework-neutral schemas, initial controlled
values and validators to the reference applications. **Identified sections and
fields** (`identified-sections`) exercises a parent `sections` collection and
a child `fields` collection. Both are identified by an application-owned `id`;
`title` occurs in two different sections to demonstrate child-local identity.

From the repository root, run `pnpm reference:dev` for Angular,
`pnpm reference:react:dev` for React, or `pnpm reference:standard:dev` for the
standard DOM reference. Select **Identified sections and fields** in the
scenario selector. Each host owns controlled value, baseline, identity and
operation decisions. Use its controls to insert a section or a field, edit and
move items, or hold an operation and change its target before confirmation.

This scenario exercises the completed PLAN-040 source implementation; it
does not represent a published package release. See the [core guide](../../packages/core/README.md#two-levels-of-identified-collections-in-current-source)
for policy and address examples.
