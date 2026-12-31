// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

// Example application state. Rows are immutable. Persistence only acknowledges
// a sent row. Authoritative documents arrive separately through external().
export class TableOwner {
  #entries = new Map();
  #revision = 0;
  #closed = false;

  constructor(rows) {
    this.replace(rows);
  }

  replace(rows) {
    if (this.#closed) throw new Error('Editor closed');
    const entries = new Map();
    for (const row of rows) {
      if (typeof row.id !== 'string' || !row.id || entries.has(row.id))
        throw new Error('Expected unique row ids');
      entries.set(row.id, { row, saved: row, status: 'saved' });
    }
    this.#entries = entries;
  }

  #entry(id) {
    const entry = this.#entries.get(id);
    if (!entry) throw new Error('Unknown row');
    return entry;
  }

  get rows() {
    return Array.from(this.#entries.values(), (entry) => entry.row);
  }

  reorder(ids) {
    if (
      this.#closed ||
      ids.length !== this.#entries.size ||
      new Set(ids).size !== ids.length
    )
      throw new Error('Expected live row permutation');
    this.#entries = new Map(ids.map((id) => [id, this.#entry(id)]));
  }

  saved(id) {
    return this.#entry(id).saved;
  }
  status(id) {
    return this.#entry(id).status;
  }
  conflict(id) {
    return this.#entry(id).remote;
  }

  // Call synchronously in itemChange. Publish rows before starting the save.
  edit(row) {
    const entry = this.#entry(row.id);
    if (this.#closed || entry.remote) throw new Error('Editing unavailable');
    const revision = ++this.#revision;
    entry.row = row;
    entry.revision = revision;
    entry.status = 'pending';
    return {
      revision,
      finish: (ok) => {
        // Entry identity also fences reloads that reuse an id.
        if (
          this.#closed ||
          this.#entries.get(row.id) !== entry ||
          entry.revision !== revision ||
          entry.status !== 'pending'
        )
          return false;
        entry.status = ok === true ? 'saved' : 'failed';
        if (ok === true) entry.saved = row;
        return true;
      },
    };
  }

  external(row) {
    if (this.#closed) throw new Error('Editor closed');
    const entry = this.#entry(row.id);
    if (entry.status !== 'saved') {
      entry.remote = row;
      entry.status = 'conflict';
      return 'conflict';
    }
    entry.row = entry.saved = row;
    return 'applied';
  }

  useExternal(id) {
    const entry = this.#entry(id);
    if (this.#closed || !entry.remote) throw new Error('No active conflict');
    entry.row = entry.saved = entry.remote;
    delete entry.remote;
    entry.status = 'saved';
  }

  destroy() {
    this.#closed = true;
  }
}
