import type { ListNav } from './select.types';

/** The next row that can be picked, from `from` going `step`; stays where it is past either end. */
export const stepRow = (from: number, step: 1 | -1, count: number, canPick: (index: number) => boolean) => {
  for (let i = from + step; i >= 0 && i < count; i += step) if (canPick(i)) return i;
  return from;
};

/**
 * Which row of an open list the arrow keys are on, outside React's state: the search field that drives the list may be
 * drawn elsewhere, as Select's own field is.
 */
export const createListNav = (id: string): ListNav => {
  const listeners = new Set<() => void>();
  const nav: ListNav = {
    id,
    active: null,
    publish: (active) => {
      if (active === nav.active) return;
      nav.active = active;
      for (const listener of listeners) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    onKey: () => false,
    onLeave: () => undefined,
  };
  return nav;
};
