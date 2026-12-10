# React reference application

Private independent React reference shell defined by ADR-038, SPEC-021 and
PLAN-037 checkpoint 7.

The client-only `createRoot` + `StrictMode` application consumes Public package
roots and the neutral scenario catalog. It owns value/baseline, decisions,
locale, validation visibility, async-service evidence, editable Schema/UI
Schema drafts, theme, snippets, tests and cleanup independently from the
Angular and Standard shells.

Run `pnpm reference:react:dev` from the repository root and open
`http://127.0.0.1:4213`. This project remains private evidence for an
Experimental adapter and is not publishable consumer documentation.

## Identified sections scenario

Select **Identified sections and fields** in the reference scenario selector.
The host's section and field controls supply IDs and item values for parent and
child insertion. The native projection then supports editing, removal and
reordering; the operation decision control can confirm, reject or hold emitted
intentions. The shared [scenario definition](../reference-scenarios/README.md)
also runs in the Angular and Standard references.
