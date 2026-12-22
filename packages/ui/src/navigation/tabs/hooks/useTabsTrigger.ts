import { useRef } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import type { RovingItemOwnProps } from '@/core/core.types';
import { useTabs } from '@/navigation/tabs/TabsContext';
import { INDICATOR_FIT, TABS_DESIGN, TABS_VARIANT } from '@/navigation/tabs/tabs.constants';
import type { TabLayout, TabsTriggerState } from '@/navigation/tabs/tabs.types';
import { indicatorBox, tabIds } from '@/navigation/tabs/tabs.utils';

/** A tab's state, its place in the group's keyboard order, its ids, and the layout it reports to the indicator. */
export const useTabsTrigger = (value: string, disabled: boolean, own: RovingItemOwnProps): TabsTriggerState => {
  const tabs = useTabs();
  const { ref, itemProps } = useRovingItem(
    tabs.roving,
    value,
    disabled,
    tabs.vertical ? ROVING_AXIS.vertical : ROVING_AXIS.horizontal,
    own
  );
  const boxes = useRef<{ tab?: TabLayout; content?: TabLayout }>({});
  const look = TABS_DESIGN[tabs.theme.design];
  // Material 3 puts the line under the label only; the pill and vertical bars cover the whole tab.
  const fitContent = tabs.variant === TABS_VARIANT.underline && !tabs.vertical && look.indicatorFit === INDICATOR_FIT.content;

  const report = () => {
    const { tab, content } = boxes.current;
    if (!tab || (fitContent && !content)) return;
    tabs.indicator.onTabLayout(value, indicatorBox(tab, fitContent ? content : undefined));
  };

  return {
    tabs,
    ref,
    look,
    selected: tabs.value === value,
    ids: tabIds(tabs.baseId, value),
    onTabLayout: (e: LayoutChangeEvent) => {
      boxes.current.tab = e.nativeEvent.layout;
      report();
    },
    onContentLayout: (e: LayoutChangeEvent) => {
      boxes.current.content = e.nativeEvent.layout;
      report();
    },
    itemProps,
  };
};
