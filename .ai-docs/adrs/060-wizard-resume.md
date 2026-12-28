# ADR-060 — Resume by validation and type the application wrappers

Accepted revision 0 for M48 on develop. [SPEC-046](../specs/046-wizard-resume.md) supersedes ADR-037's first-step-only creation rule and refines ADR-059's Angular composition boundary.

A saved ID requests a maximum starting position. Core already owns scopes, controlled input, async generations and selection. Compute the effective initial step there. Earlier failures take priority in declaration order. Keep history local to the new instance. Never infer that a step was passed because it contains valid values. An initial remote correction applies only to the same draft before navigation. Never replay a stale response or turn the seed into a navigation API.

Angular owns the local translation callback and default summary. Pass resolved issues to custom wizards separately from the step template so the application can place one summary. Share model contracts between provider registrations and actual projections, including both collection levels. Type-only exports avoid bringing additional renderers into lightweight routes. Existing untyped wrappers may require a source migration. Schema normalization and producer 3 stay unchanged.
