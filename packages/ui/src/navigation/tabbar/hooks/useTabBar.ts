import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { useControllableState } from '@/core/hooks/useControllableState';
import type { TabBarProps } from '@/navigation/tabbar/tabbar.types';

/** The selected destination. Pressing the selected one calls `onValueChange` again, so an app can scroll to top. */
export const useTabBar = <T extends string>({ items, value, defaultValue, onValueChange }: TabBarProps<T>) => {
  const [selected, setSelected] = useControllableState<T | undefined>(value, defaultValue ?? items[0]?.value, (next) => {
    if (next !== undefined) onValueChange?.(next);
  });
  return {
    /** Items that go to an address are links, so the bar isn't a tab list */
    tabs: !items.some((item) => item.href),
    selected,
    /** The tab list's one Tab stop. Arrow keys move without opening, since a destination is a whole screen */
    roving: useRovingGroup(selected),
    select: (next: T) => setSelected(next),
  };
};
