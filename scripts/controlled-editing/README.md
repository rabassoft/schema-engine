# Controlled editing

These development checks run against the built workspace. They need no handoff ZIP, consumer checkout, service or private data. Use the repository toolchain and a Playwright Chromium installation. From a clean checkout on macOS or Linux run

```sh
pnpm install --frozen-lockfile
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.playwright-browsers"
pnpm exec playwright install chromium
pnpm test:editing
pnpm test:editing:browser
pnpm size:editing
```

The fast Node checks also run in `pnpm test`. The browser and size commands are separate. The browser runner builds both workspace packages, installs Angular 22.0.6 and 22.3.4 in separate temporary directories with npm (registry or a populated cache), bundles the synthetic application and checks the running Angular version. It removes its temporary installations on exit.

## Refused drafts

With the three Playwright browsers installed, run `node scripts/controlled-editing/run.mjs --refusals`. The workspace fixture checks native and transformed numbers (5 to 57) and opted-in native text (casa to casax). On both Angular versions it verifies that Enter and close are blocked while the refused draft is visible, the field retains focus, and blur restores the accepted value. A second submit must use that value without replaying the refusal. The other six checks exercise disabled Next and Complete, refused requests before blur and explicit retry after blur. Private candidate verification runs the same nine checks per browser and version.

## Selection across renders

After building core and Angular as above, install the two additional engines and run the focused bank.

```sh
pnpm exec playwright install firefox webkit
node scripts/controlled-editing/run.mjs --selection
```

Each of the two Angular versions runs 120 scenarios per engine in Chromium, Firefox and WebKit. [The selection tests](./selection.mjs) hold the owner reply until after keyboard re-entry. Chromium must supply the full keyboard selection. The other engines explicitly select the text for the full-range cases because keyboard conventions vary. The 21 additional cases check a click beyond the text, an empty display, End, backwards selections through the end and textarea keyboard return across native, mapped and custom controls. Pointer, caret, backwards selection, another pending field, empty text, external updates and Shadow DOM are separate checks. Numeric cases place input, discard or refusal and selection in the same JavaScript turn. The next digit comes from the keyboard. Selected rows are updated by identity before any remote acknowledgement. The 32 save cases cover manual confirmation and synchronous local acceptance. They send synthetic input events for rapid typing, paste, replacement and deletion across the four text controls. They request submit in the same JavaScript task, check close while delivery is pending, then verify the accepted value on resubmission.

The bank checks an editing invariant rather than timing. A render must leave the next edit at the intended location. The fixture never persists real data. Running WebKit here does not establish Safari or assistive technology coverage.

## What the checks prove

Each version runs 240 keyboard scenarios in Chromium. The matrix crosses full and selected editors, native and transformed controls, three Spanish number sequences, four inter-key intervals and five ordered reply delays. The cases start at 5, visit 57 and return to 5, delete to absence, or replace the selection with 12,5. The checks include writes, visible text, presence, validity, diagnostics and settlement. Only a full form reporting held edits on blur may skip an intermediate unsent write. Intervals are requested delays, not latency measurements.

There are ten more scenarios per control. They cover ignoring a proposal, explicit synchronous rejection, delayed rejection with a queued successor, rejecting three edits before a render and retrying, restoration, guarded submit and close, forced teardown, Next, Complete and reversed save replies after switching and reordering rows. Four additional cases select the entire transformed number immediately after refocusing. They force a render before typing 8 and require 8 after either a rejected 1 or a pending 57, both with and without a render before blur. Two selected-item cases append characters to the live transformed input with 16 ms of synchronous work per character and ordered 20 ms echoes. They check the integer and decimal drafts, the next keystroke and the saved value. The burst deliberately dispatches input and blur in one JavaScript turn. The transformed frame uses its restore action. The native example explicitly discards pending input and supplies the baseline from the application.

The other 37 cases bring the lifecycle total to 63. Twenty use Tab and Shift+Tab in the full form with both controls and five response delays. They type before or after settlement using the selection Chromium created on entry. Two restore a selected number by mouse or Enter, return focus from the frame after paint and append a digit. Six check the native Clear and Set null buttons, including an outstanding edit. Six switch rows before the first paint of invalid or equivalent input (abc, 05 and 5,0). They verify both rows after the next keystroke. The remaining three cover focus on an empty display and a locale change before typing.

A valid snapshot alone does not mean a full form is ready to save. Check `hasPendingInput()`, application work and validity again before submit or close. Use `rejectOperation(op)` synchronously to decline a numeric proposal. After dispatch, use `rejectPendingOperation(op)` with the exact outstanding output to decline only that numeric proposal. A missing reply can keep the queue pending. Use global discard for an intentional reload. Destruction cannot flush unsent work.

## Selected rows and late saves

In the timing matrix, the host echoes rows in order to exercise delayed feedback. For real persistence, see the `revisions` case in [fixture.mjs](./fixture.mjs) and [TableOwner](./owner.mjs). A selected editor has already accepted the row when `itemChange` fires. Use `acceptItemChange` for synchronous refusal, including while a row has an unresolved conflict.

For example, the application can handle an accepted row as follows. Here `save` resolves only on success and `publish` updates the host synchronously.

```js
async function onItemChange(row) {
  const request = owner.edit(row);
  publish(owner.rows);
  let ok = false;
  try {
    await save(row, request.revision);
    ok = true;
  } finally {
    if (request.finish(ok)) showStatus(row.id, owner.status(row.id));
  }
}
```

Keep rows immutable and handle failures in the caller. A late reply for an older revision, a removed row or a destroyed owner cannot overwrite a newer row or finish its request. Call `destroy()` at teardown. Use `replace()` for an intentional reload. Deliver authoritative updates separately through `external()`. On conflict, show the disagreement and require a decision before `useExternal(id)` discards the local draft. Publish the resulting rows after an applied update or explicit resolution.

This example protects the client from out-of-order acknowledgements. The server still needs ordered or version-checked writes. Local revisions alone do not order different sessions or clients. There is no transport, retry policy or automatic merge in the library.

## Editing across context changes

Run `pnpm test:editing:context` from the workspace with Chromium installed as above. It uses synthetic data on Angular 22.0.6 and 22.3.4. The workspace command is independent of the private ZIP.

In the selected editor, apply A by identity in the same `itemChange` handler as in the [owner example](#selected-rows-and-late-saves). Defer the save request if necessary. Even `setTimeout(..., 0)` around the local update can let the editor render an older value when rows move.

The reproduction starts with A at 5 and B at 9. Press End, 7 and Tab. Reverse the rows. Press Shift+Tab and 8 without selecting again. Chromium should replace the selected 57 with 8. Complete the newer save first and discard the older reply. Compare the event named `focus` with `beforeinput` for 8. A full selection at focus can become a caret after 5 if an old document renders between those events.

The runner reports three groups per Angular version.

- 17 required cases cover the natural return, renders before and after return, switch with an unfinished decimal, external replacement, refusal, restoration and rapid full-form text changes. A mapped control may combine consecutive writes before the next render. The accepted text must contain both characters before replacement.
- 10 delayed local owner cases use timers of 0, 100 or 400 ms or hold the writes until after 8. A compatible result and a deviation are counted separately. Timer interleavings vary. A wrong row, missing input evidence or browser error still fails the run.
- 24 observations exercise simulated paste, replacement, dead-key accent and composition events, keyboard undo and redo, and application uppercasing. They record what happened on four text controls. They do not certify system clipboard behavior, an IME, a screen reader or platform undo.

Each printed temporary directory holds one JSON record per scenario, with the control, owner mode, browser version, event order, focus, selection, rows, pending work and final outcome. A failed check or delayed deviation also retains a Playwright trace. Open the corresponding file locally with `pnpm exec playwright show-trace <file.zip>`. Preserve the directory before temporary storage is cleaned. Traces can include the fixture and page contents. Use this runner only with the synthetic application.

## Transfer

The production model compares selected gzip 9 bytes against [RC.6](../../.ai-docs/reviews/428-refocus-candidate.md) on Angular 22.0.6. Both five-route builds use the selection loader, item controls, changes and inspection. The second includes navigation. Missing, duplicate, malformed or larger results fail. Angular Forms is included. The model excludes consumer code and definitions. Measure the actual rbTable builds separately against 85,000 bytes with Restore and 87,000 with links and the issue list.

## Production route profile

From the repository root, build both packages and run the production import model with optional module attribution.

```sh
pnpm --filter @rabassoft/schema-engine build
pnpm --filter @rabassoft/schema-engine-angular build
node scripts/measure-selection-routes.mjs --changes --inspect --profile
node scripts/measure-selection-routes.mjs --changes --inspect --profile --navigate
```

For extracted packages, supply the parent directory of `core` and `angular` as a positional argument. Compare the rows using the `selection` loader and `provideSchemaItemControls` for both providers. Each module lists its uncompressed bytes across retained outputs and the routes that use each output. For one route, sum only contributions whose `routes` include that route. Shared outputs count once in `combined`. Dynamic imports do not enter the initial load through that edge.

Use the gzip totals of complete files for decisions. Summing module sizes cannot predict the result of compression. [Review 442](../../.ai-docs/reviews/442-route-transfer.md) includes a worked comparison.
