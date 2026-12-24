/** Which row is under the band, and whether a mouse is on the wheel, for the rows and the picker to listen to: a tick then draws two rows, not the whole list. */
export interface ActiveRow {
  get: () => number;
  set: (dataIndex: number) => void;
  /** A mouse came on the wheel, or left: the rows beside the band come up, as the ones to turn to */
  hover: (on: boolean) => void;
  /** Whether this row is beside the band of a wheel under a mouse */
  isUp: (dataIndex: number) => boolean;
  subscribe: (listener: () => void) => () => void;
}

export const createActiveRow = (initial: number): ActiveRow => {
  let now = initial;
  let hovered = false;
  const listeners = new Set<() => void>();
  const tell = () => {
    for (const listener of [...listeners]) listener();
  };
  return {
    get: () => now,
    set: (dataIndex) => {
      if (dataIndex === now) return;
      now = dataIndex;
      tell();
    },
    hover: (on) => {
      if (on === hovered) return;
      hovered = on;
      tell();
    },
    isUp: (dataIndex) => hovered && Math.abs(dataIndex - now) === 1,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
