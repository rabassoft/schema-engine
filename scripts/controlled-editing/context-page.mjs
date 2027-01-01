// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

// Serialized by Playwright. Only install on the isolated synthetic page.
export function observe({ kind, delay }) {
  const { host, document, performance } = globalThis;
  const events = [];
  const proposed = [];
  const held = [];
  let waiting = 0;
  let released = false;
  function record(type, detail) {
    const field = document.querySelector('input,textarea');
    const active = document.activeElement;
    const { value, itemId } = host.config();
    events.push({
      time: performance.now(),
      type,
      detail,
      id: itemId,
      focus: active?.id || active?.tagName,
      focused: !!field && active === field,
      text: field?.value,
      range: [
        field?.selectionStart,
        field?.selectionEnd,
        field?.selectionDirection,
      ],
      value,
      waiting,
      pending: host.editor.hasPendingInput?.(),
      outstanding: host.outstanding,
      saved: host.owner?.rows.map(({ id }) => host.owner.saved(id)),
      persistence: host.owner?.rows.map(({ id }) => [
        id,
        host.owner.status(id),
      ]),
    });
  }
  for (const name of [
    'focus',
    'blur',
    'keydown',
    'beforeinput',
    'input',
    'compositionstart',
    'compositionupdate',
    'compositionend',
  ]) {
    document.addEventListener(
      name,
      (event) =>
        record(name, {
          key: event.key,
          inputType: event.inputType,
          data: event.data,
          composing: event.isComposing,
          trusted: event.isTrusted,
        }),
      true,
    );
  }
  if (host.owner) {
    const change = host.change.bind(host);
    host.change = (row) => {
      proposed.push([row.id, row.n]);
      record('itemChange', row);
      const publish = () => {
        waiting--;
        change(row);
        record('apply', row);
      };
      waiting++;
      if (delay === 'held' && !released) held.push(publish);
      else if (typeof delay === 'number') globalThis.setTimeout(publish, delay);
      else publish();
    };
    if (kind === 'refuse')
      host.config.update((c) => ({
        ...c,
        acceptItemChange: (op) => {
          record('decision', op.value);
          return op.value !== 57;
        },
      }));
  } else {
    const operation = host.operation.bind(host);
    host.operation = (op) => {
      record('operation', op.value);
      operation(op);
      record('accepted', op.value);
    };
  }
  globalThis.probe = {
    events,
    proposed,
    record,
    idle: () => !waiting && host.stable && host.idle(),
    flip() {
      host.owner.reorder(['b', 'a']);
      host.config.update((c) => ({ ...c, value: { rows: host.owner.rows } }));
      record('reorder');
      if (kind === 'render') globalThis.app.tick();
    },
    release() {
      released = true;
      for (const apply of held.splice(0)) apply();
    },
  };
  record('ready');
}

// Observational input only. These events do not represent a system IME or clipboard.
export function simulate(field, kind) {
  const composition = kind === 'composition';
  const compose = (type, data) =>
    field.dispatchEvent(
      new globalThis.CompositionEvent(type, { bubbles: true, data }),
    );
  const insert = (inputType, data, isComposing = false) => {
    const init = { inputType, data, isComposing, bubbles: true };
    field.dispatchEvent(new globalThis.InputEvent('beforeinput', init));
    field.setRangeText(data, field.selectionStart, field.selectionEnd, 'end');
    field.dispatchEvent(new globalThis.InputEvent('input', init));
  };
  if (kind === 'accent') {
    field.dispatchEvent(
      new globalThis.KeyboardEvent('keydown', { key: 'Dead', bubbles: true }),
    );
    insert('insertText', 'á');
  } else if (composition) {
    compose('compositionstart', '');
    compose('compositionupdate', 'に');
    insert('insertCompositionText', 'に', true);
    compose('compositionend', 'に');
  } else
    insert(
      kind === 'paste' ? 'insertFromPaste' : 'insertReplacementText',
      'XY',
    );
}
