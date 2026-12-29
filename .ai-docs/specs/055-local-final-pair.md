# SPEC-055: Local 0.5.0 distribution

- **State:** Accepted
- **Version:** 0.1.0

M57 under [ADR-069](../adrs/069-local-final-pair.md) and [PLAN-059](../plans/059-local-final-pair.md) supersedes only the local candidate version boundary in [SPEC-048](048-release-candidate.md) and subsequent candidates. The owner authorized preparing the final version number on develop for external verification. The API remains Experimental. [SPEC-054](054-selection-runtime.md) and all previously accepted behavior remain in force.

## Deliverables

Deliver only the MIT core and Angular archives at exact version 0.5.0 in a local ZIP. Angular must require exactly that core and retain its Angular 22 peer range. Preserve the CLI, public entries, licenses, notices, build instructions, producer 11, defaults and runtime semantics of RC.13. Only the package READMEs and version-related manifest fields may differ inside the archives. The prior packages and their terms remain unchanged.

Supply SHA-256 values, installation instructions, migration guidance from 0.4.1 and RC.13, the runnable Angular example, the installed regression suite and reproducible size checks. Describe the external schema validation responsibility and the mixed-route selection import. Distinguish the prior 81,799-byte integrated result from the final local model. Request an independent check of actual rbTable weight against 85,000 bytes including the definition.

## Boundaries

Keep the existing next publishing configuration inert. No registry action, release workflow, tag, repository publication, commit, push, template modification or delivery to a third party. No new runtime capability, public entry, support promise or change to the other packages. Any publication and registry tag decision require separate owner authorization.
