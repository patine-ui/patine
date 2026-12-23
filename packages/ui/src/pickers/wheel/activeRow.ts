/** Which row is under the band, for the rows and the picker to listen to: a tick then draws two rows, not the whole list. */
export interface ActiveRow {
  get: () => number;
  set: (dataIndex: number) => void;
  subscribe: (listener: () => void) => () => void;
}

export const createActiveRow = (initial: number): ActiveRow => {
  let now = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => now,
    set: (dataIndex) => {
      if (dataIndex === now) return;
      now = dataIndex;
      for (const listener of [...listeners]) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
