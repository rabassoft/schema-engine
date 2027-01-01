// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { requireCases } from './matrix.mjs';

const range = (field) =>
  field.evaluate((el) => [
    el.value,
    el.selectionStart,
    el.selectionEnd,
    el.selectionDirection,
  ]);
async function instant(page, field, kind) {
  const [start, end, want] = {
    instant: [0, 5, 'y'],
    instantRange: [1, 3, 'cyax'],
    instantTail: [4, 5, 'casay'],
    instantEnd: [5, 5, 'casaxy'],
    instantEmpty: [0, 5, 'y'],
    instantMove: [4, 5, 'cyasax'],
    instantPrefix: [0, 4, 'yx'],
  }[kind];
  const events = await field.evaluate(
    (el, [start, end]) => {
      el.value = 'casax';
      el.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
      el.blur();
      el.focus();
      if (start || end !== el.value.length)
        el.setSelectionRange(start, end, 'backward');
      else el.select();
      const read = () => [el.value, el.selectionStart, el.selectionEnd];
      const history = [read()];
      globalThis.app.tick();
      history.push(read());
      return history;
    },
    [start, end],
  );
  await page.waitForFunction(() => globalThis.host.stable);
  events.push((await range(field)).slice(0, 3));
  if (kind === 'instantMove')
    await field.evaluate((el) => el.setSelectionRange(1, 1));
  if (await page.evaluate(() => globalThis.host.replies.length))
    await page.evaluate(() => globalThis.host.reply());
  const after = await range(field);
  assert.deepEqual(
    after.slice(0, 3),
    kind === 'instantMove' ? ['casax', 1, 1] : ['casax', start, end],
    JSON.stringify({ events, after }),
  );
  await page.keyboard.press('y');
  await page.waitForFunction(() => globalThis.host.stable);
  if (await page.evaluate(() => globalThis.host.replies.length))
    await page.evaluate(() => globalThis.host.reply());
  return want;
}
async function textEcho(page, field, kind) {
  const all = kind === 'all' || kind === 'shadow';
  const cross = kind === 'cross';
  const empty = kind === 'empty';
  if (cross) {
    const other = page.locator('input').nth(1);
    // End may scroll the page on macOS. Set only the starting position
    // of this unrelated field, before creating its two pending edits.
    await other.focus();
    await other.evaluate((el) =>
      el.setSelectionRange(el.value.length, el.value.length),
    );
    await page.keyboard.type('78');
    await page.waitForFunction(() => globalThis.host.replies.length === 1);
    await field.focus();
  }
  await field.press('End');
  if (kind === 'fast') {
    await field.evaluate((el) => {
      el.value = 'casax';
      el.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
      el.blur();
      globalThis.app.tick();
      el.focus();
      el.setSelectionRange(1, 3, 'backward');
      globalThis.app.tick();
    });
  } else {
    await page.keyboard.press('x');
    await page.waitForFunction(
      (count) => globalThis.host.replies.length === count,
      cross ? 2 : 1,
    );
    await page.keyboard.press('Tab');
    await page.waitForFunction(() => globalThis.host.stable);
    assert.equal(
      await field.evaluate((el) => el.getRootNode().activeElement === el),
      false,
    );
    await page.keyboard.press('Shift+Tab');
    await field.evaluate((el) => {
      if (el.getRootNode().activeElement !== el) throw Error('Missing focus');
    });
  }
  const partial = kind === 'partial' || cross || kind === 'fast';
  if (partial)
    await field.evaluate((el) => el.setSelectionRange(1, 3, 'backward'));
  if (kind === 'caret')
    await field.evaluate((el) => el.setSelectionRange(2, 2));
  if (all && page.context().browser().browserType().name() !== 'chromium')
    await field.selectText();
  if (kind === 'away') await page.keyboard.press('Tab');
  if (kind === 'pointer') await field.click({ position: { x: 3, y: 9 } });
  const before = await range(field);
  if (kind === 'pointer') assert.deepEqual(before.slice(1, 3), [0, 0]);
  if (cross) await page.evaluate(() => globalThis.host.reply());
  if (empty) assert.deepEqual(before.slice(0, 3), ['', 0, 0]);
  if (all) assert.deepEqual(before.slice(1, 3), [0, before[0].length]);
  if (kind === 'external') {
    await page.evaluate(() => {
      const host = globalThis.host;
      host.replies.length = 0;
      host.outstanding = 0;
      host.config.update((c) => ({ ...c, value: { n: 'nuevo' } }));
      globalThis.app.tick();
    });
    assert.equal(await field.inputValue(), 'nuevo');
    return 'nuevo';
  }
  await page.evaluate(() => globalThis.host.reply());
  if (kind === 'away') {
    assert.equal(
      await field.evaluate((el) => el === el.getRootNode().activeElement),
      false,
    );
    return 'casax';
  }
  const after = await range(field);
  assert.equal(
    await field.evaluate((el) => el === el.getRootNode().activeElement),
    true,
  );
  assert.deepEqual(
    after.slice(0, 3),
    empty ? ['x', 1, 1] : ['casax', before[1], all ? 5 : before[2]],
    JSON.stringify({ before, after }),
  );
  if (partial) assert.equal(after[3], before[3]);
  if (cross) {
    await page.evaluate(() => globalThis.host.reply());
    assert.equal(
      await page.evaluate(() => globalThis.host.config().value.other),
      578,
    );
  }
  await page.keyboard.press('y');
  await page.waitForFunction(() => globalThis.host.replies.length === 1);
  await page.evaluate(() => globalThis.host.reply());
  if (empty) return 'xy';
  if (kind === 'pointer') return 'ycasax';
  return all ? 'y' : partial ? 'cyax' : 'caysax';
}

const endCases = ['endClick', 'emptyClick', 'endKey', 'wholeBack', 'tailBack'];

// Hold the ordered reply until the user has returned to the old display.
// Never repair the range from the test after the reply.
async function textEnd(page, field, kind) {
  const empty = kind === 'emptyClick';
  const old = empty ? '' : 'casa';
  const next = empty ? 'a' : 'casax';
  // Some macOS engines scroll on End, leaving the full range selected.
  async function pressEnd() {
    await page.keyboard.press('End');
    for (
      let i = 0;
      i < old.length && (await range(field))[1] !== old.length;
      i++
    )
      await page.keyboard.press('ArrowRight');
  }
  await pressEnd();
  assert.deepEqual((await range(field)).slice(0, 3), [
    old,
    old.length,
    old.length,
  ]);
  await page.keyboard.press(empty ? 'a' : 'x');
  await page.waitForFunction(() => globalThis.host.replies.length === 1);
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => globalThis.host.stable);
  assert.equal(await field.inputValue(), old);
  if (kind === 'endClick' || empty)
    await field.click({ position: { x: 90, y: 9 } });
  else {
    await page.keyboard.press('Shift+Tab');
    if (kind !== 'tabOnly') await pressEnd();
    if (kind === 'wholeBack') {
      await page.keyboard.press('Shift+Home');
      if ((await range(field))[1] === old.length)
        for (let i = 0; i < old.length; i++)
          await page.keyboard.press('Shift+ArrowLeft');
    }
    if (kind === 'tailBack') {
      await page.keyboard.press('Shift+ArrowLeft');
      await page.keyboard.press('Shift+ArrowLeft');
    }
  }
  assert.equal(
    await field.evaluate((el) => el.getRootNode().activeElement === el),
    true,
  );
  const before = await range(field);
  const start = kind === 'wholeBack' ? 0 : kind === 'tailBack' ? 2 : old.length;
  if (kind !== 'tabOnly')
    assert.deepEqual(before.slice(0, 3), [old, start, old.length]);
  await page.evaluate(() => globalThis.host.reply());
  const after = await range(field);
  assert.equal(
    await field.evaluate((el) => el.getRootNode().activeElement === el),
    true,
  );
  const [anchor, end, result] = {
    emptyClick: [1, 1, 'ab'],
    endKey: [5, 5, 'casaxy'],
    endClick: [5, 5, 'casaxy'],
    wholeBack: [0, 5, 'y'],
    tailBack: [2, 5, 'cay'],
    tabOnly: [before[1] === 4 ? 5 : before[1], before[2] === 4 ? 5 : before[2]],
  }[kind];
  assert.deepEqual(
    after.slice(0, 3),
    [next, anchor, end],
    JSON.stringify({ before, after }),
  );
  if (before[1] !== before[2]) assert.equal(after[3], before[3]);
  const key = empty ? 'b' : 'y';
  await page.keyboard.press(key);
  await page.waitForFunction(() => globalThis.host.replies.length === 1);
  await page.evaluate(() => globalThis.host.reply());
  return result ?? next.slice(0, anchor) + key + next.slice(end);
}

async function discard(page, field, kind) {
  const values = await field.evaluate((el, kind) => {
    for (const value of kind === 'invalid'
      ? ['a', 'ab', 'abc']
      : kind === 'decimal'
        ? ['1', '12', '12,', '12,5']
        : kind === 'grouped' || kind === 'preselected'
          ? ['12345']
          : ['57']) {
      el.value = value;
      el.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
    }
    if (kind === 'preselected') {
      el.select();
      globalThis.host.editor.discardPendingInput();
    } else if (kind === 'refusal') {
      el.select();
      globalThis.host.decline?.();
    } else {
      if (kind !== 'decimal' && kind !== 'grouped') el.blur();
      globalThis.host.editor.discardPendingInput();
      el.focus();
      el.select();
    }
    const before = [el.value, el.selectionStart, el.selectionEnd];
    globalThis.app.tick();
    return { before, after: [el.value, el.selectionStart, el.selectionEnd] };
  }, kind);
  assert.deepEqual(
    values.after.slice(1),
    [0, values.after[0].length],
    JSON.stringify(values),
  );
  await page.keyboard.press('8');
  return 8;
}

async function supersede(page, field, kind) {
  const pos = await field.evaluate((el, kind) => {
    const edit = (text) => {
      el.value = text;
      el.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
    };
    edit('57');
    if (kind === 'supersede') {
      globalThis.app.tick();
      el.select();
      if (!globalThis.host.decline()) throw Error('Missing refusal');
    } else {
      el.select();
      globalThis.host.editor.discardPendingInput();
    }
    if (kind === 'move') el.setSelectionRange(el.value.length, el.value.length);
    else edit('91,');
    globalThis.app.tick();
    return [el.value, el.selectionStart, el.selectionEnd];
  }, kind);
  assert.deepEqual(pos, kind === 'move' ? ['57', 2, 2] : ['91,', 3, 3]);
  await page.keyboard.press('8');
  return kind === 'move' ? 578 : 91.8;
}

async function reorder(page, field, kind) {
  await field.evaluate((el, kind) => {
    for (const raw of ['1', '12', '12,', '12,5']) {
      el.value = raw;
      el.dispatchEvent(new globalThis.Event('input', { bubbles: true }));
    }
    const host = globalThis.host;
    if (kind === 'switch') host.selectB();
    else {
      host.owner.reorder(['b', 'a']);
      host.config.update((c) => ({ ...c, value: { rows: host.owner.rows } }));
    }
    globalThis.app.tick();
  }, kind);
  await page.waitForFunction(() => globalThis.host.stable);
  const local = await page.evaluate(() => globalThis.host.state());
  assert.deepEqual(local.edits, [1, 12, 12.5]);
  assert.deepEqual(local.rows, [9, 12.5]);
  assert.equal(await field.inputValue(), kind === 'switch' ? '9' : '12,5');
  await field.selectText();
  await page.keyboard.press('8');
  return 8;
}

async function saveText(page, field, kind, control) {
  const values = {
    typing: ['casax', 'casaxy'],
    paste: ['casa con jardín'],
    replace: ['otro'],
    erase: [''],
  }[kind];
  const want = values.at(-1) || (control === 'native' ? '' : 'absent');
  // Keep the action in the input task. Waiting even one render can hide a
  // stale save, including when the owner confirms every operation in line.
  const early = await field.evaluate(
    (el, { kind, values }) => {
      const host = globalThis.host;
      const inputType =
        kind === 'paste'
          ? 'insertFromPaste'
          : kind === 'erase'
            ? 'deleteContentBackward'
            : 'insertText';
      for (const value of values) {
        el.value = value;
        el.dispatchEvent(
          new globalThis.InputEvent('input', { bubbles: true, inputType }),
        );
      }
      el.form.requestSubmit();
      return [
        host.submissions[0],
        host.editor.pendingEdits(),
        host.editor.snapshot().valid,
        host.edits.length ? null : host.close(),
      ];
    },
    { kind, values },
  );
  assert.deepEqual(
    early,
    control === 'native'
      ? [want, [], true, null]
      : ['blocked', [], true, false],
  );
  await page.waitForFunction(
    () => globalThis.host.stable && globalThis.host.idle(),
  );
  const saved = await field.evaluate((el) => {
    el.form.requestSubmit();
    return globalThis.host.submissions.at(-1);
  });
  assert.equal(saved, want);
  return want;
}

export function selectionCases() {
  const cases = [];
  for (const control of ['native', 'mapped'])
    for (const editor of ['form', 'item'])
      for (const kind of [
        'all',
        'instant',
        'instantRange',
        ...(control === 'mapped' && editor === 'form'
          ? [
              'instantTail',
              'instantEnd',
              'instantEmpty',
              'instantMove',
              'instantPrefix',
            ]
          : []),
        'shadow',
        'partial',
        'caret',
        'external',
        'away',
        'fast',
        'pointer',
        'empty',
        'cross',
        'refusal',
        'supersede',
        'move',
        'newDraft',
        'grouped',
        'preselected',
        'decimal',
        'invalid',
        'integer',
        'reorder',
        'switch',
      ]) {
        const text = [
          'all',
          'shadow',
          'partial',
          'caret',
          'external',
          'away',
          'fast',
          'pointer',
          'empty',
          'cross',
        ].includes(kind);
        const rows = ['reorder', 'switch'].includes(kind);
        if (
          (rows || kind === 'move' || kind === 'newDraft') &&
          editor !== 'item'
        )
          continue;
        if ((text || kind === 'supersede') && editor === 'item') continue;
        const job = {
          control,
          editor,
          action:
            text || kind.startsWith('instant')
              ? 'textEcho'
              : rows
                ? 'revisions'
                : 'discard',
          kind,
        };
        cases.push(job);
      }
  for (const control of ['native', 'mapped', 'textarea', 'custom'])
    for (const kind of [
      ...endCases,
      ...(control === 'textarea' ? ['tabOnly'] : []),
    ])
      cases.push({ control, editor: 'form', action: 'textEcho', kind });
  for (const control of ['native', 'mapped', 'textarea', 'custom'])
    for (const kind of ['typing', 'paste', 'replace', 'erase']) {
      cases.push({ control, editor: 'form', action: 'saveText', kind });
      cases.push({
        control,
        editor: 'form',
        action: 'saveText',
        kind,
        local: true,
      });
    }
  return cases;
}

export async function runSelection(browser, js, version) {
  const engine = browser.browserType().name();
  const passed = [],
    failed = [];
  for (const job of selectionCases()) {
    const { control, editor, kind } = job;
    const text = job.action === 'textEcho';
    const rows = job.action === 'revisions';
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(4000);
    try {
      await page.setContent('<editing-app></editing-app>');
      await page.evaluate((options) => {
        globalThis.options = options;
      }, job);
      await page.addScriptTag({ content: js });
      const field = page.locator('input, textarea').first();
      await field.focus();
      assert.equal(await page.evaluate(() => globalThis.host.version), version);
      const want = await (
        job.action === 'saveText'
          ? saveText
          : kind.startsWith('instant')
            ? instant
            : endCases.includes(kind) || kind === 'tabOnly'
              ? textEnd
              : text
                ? textEcho
                : rows
                  ? reorder
                  : ['supersede', 'move', 'newDraft'].includes(kind)
                    ? supersede
                    : discard
      )(page, field, kind, control);
      await page.waitForFunction(
        () => globalThis.host.stable && globalThis.host.idle(),
      );
      const state = await page.evaluate(() => globalThis.host.state());
      assert.equal(
        await field.inputValue(),
        want === 'absent' ? '' : String(want).replace('.', ','),
      );
      assert.deepEqual(
        state.rows,
        rows ? (kind === 'switch' ? [8, 12.5] : [9, 8]) : [want],
      );
      assert.deepEqual(state.pending, []);
      assert.equal(state.errors, 0);
      assert.equal(state.valid, true);
      if (kind === 'cross') {
        assert.ok(state.feedback.length > 0);
        for (const warning of state.feedback)
          assert.deepEqual(warning, [
            'PENDING_CONFIRMATION',
            'warning',
            ['other'],
            'blur',
          ]);
      } else assert.deepEqual(state.feedback, []);
      assert.deepEqual(errors, []);
      passed.push(job);
    } catch (e) {
      failed.push([control, editor, kind, e.message.slice(0, 180), errors]);
    } finally {
      await page.close();
    }
  }
  console.log(engine, version, passed.length, 'passed', failed);
  assert.equal(failed.length, 0);
  requireCases('selection', passed);
}
