# ADR-075: Compose validity at the editor boundary

- **State:** Accepted
- **Revision:** 1

[Specification](../specs/061-input-validation.md). A validator cannot see rejected text. A separate advisory list alone would allow a save guarded by valid. Keep the text at the leaf, collect reactive input issues at the binding, and let core project a frozen invalid root with the original inspection context. Preserve the authoritative document and keep Angular outside core. Split schema feedback from parser feedback so Angular validation never reads itself. Guard navigation in the full binding only. This promotes only parse reporting under D-024. General validator bridges remain deferred.

A document reference and a render deadline cannot identify a reload. Track numeric proposals at each leaf and reconcile owner values by identity and value. The application must request an explicit discard for a reload indistinguishable from an echo. The editor alone can disable wizard actions on pending input.
