// Documents are immutable. Retain the versions, never the history objects
// themselves, so eviction also releases the oldest document reference.
const limit = 50;

export class History<T> {
  constructor(
    readonly current: T,
    private readonly past: readonly T[] = [],
    private readonly future: readonly T[] = [],
    private readonly group?: string,
  ) {}

  get undoCount() {
    return this.past.length;
  }
  get redoCount() {
    return this.future.length;
  }
  get canUndo() {
    return this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }

  startOf(group: string | undefined): T {
    return group !== undefined && group === this.group
      ? this.past.at(-1)!
      : this.current;
  }

  close(): History<T> {
    return this.group === undefined
      ? this
      : new History(this.current, this.past, this.future);
  }

  record(
    next: T,
    group?: string,
    equal: (a: T, b: T) => boolean = Object.is,
  ): History<T> {
    if (equal(this.current, next)) return this;
    if (group !== undefined && group === this.group) {
      // Only a group already started by record can be extended.
      if (equal(this.past.at(-1)!, next))
        return new History(next, this.past.slice(0, -1));
      return new History(next, this.past, [], group);
    }
    const past = this.past.slice(1 - limit);
    past.push(this.current);
    return new History(next, past, [], group);
  }

  undo(): History<T> {
    if (!this.canUndo) return this;
    return new History(this.past.at(-1)!, this.past.slice(0, -1), [
      ...this.future,
      this.current,
    ]);
  }

  redo(): History<T> {
    if (!this.canRedo) return this;
    return new History(
      this.future.at(-1)!,
      [...this.past, this.current],
      this.future.slice(0, -1),
    );
  }
}
