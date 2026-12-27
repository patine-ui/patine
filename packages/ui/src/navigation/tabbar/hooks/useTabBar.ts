import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { useMarker } from '@/core/hooks/useMarker';
import type { Theme } from '@/core/theme/theme.types';
import type { TabBarProps } from '@/navigation/tabbar/tabbar.types';

/** The selected destination. Pressing the selected one calls `onValueChange` again, so an app can scroll to top. */
export const useTabBar = <T extends string>(
  { items, value, defaultValue, onValueChange }: TabBarProps<T>,
  theme: Theme,
  vertical: boolean
) => {
  const { giveFeedback } = useFeedback();
  const [selected, setSelected] = useControllableState<T | undefined>(value, defaultValue ?? items[0]?.value, (next) => {
    if (next !== undefined) onValueChange?.(next);
  });
  const tabs = !items.some((item) => item.href);
  return {
    /** Items that go to an address are links, so the bar isn't a tab list */
    tabs,
    selected,
    /** Slides behind the selected item, and by hand along a bar */
    marker: useMarker(selected, vertical, theme, {
      onPick: tabs
        ? (next) => {
            giveFeedback('press');
            setSelected(next as T);
          }
        : undefined,
      isDisabled: (tab) => !!items.find((item) => item.value === tab)?.disabled,
    }),
    /** The tab list's one Tab stop. Arrow keys move without opening, since a destination is a whole screen */
    roving: useRovingGroup(selected),
    select: (next: T) => setSelected(next),
  };
};
