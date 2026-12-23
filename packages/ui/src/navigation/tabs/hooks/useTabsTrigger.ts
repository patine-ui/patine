import { useEffect } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import type { RovingItemOwnProps } from '@/core/core.types';
import { useTabs } from '@/navigation/tabs/TabsContext';
import type { TabsTriggerState } from '@/navigation/tabs/tabs.types';
import { tabIds } from '@/navigation/tabs/tabs.utils';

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

  const { indicator, markDisabled } = tabs;
  useEffect(() => markDisabled(value, disabled));
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a tab that goes gives up its place
  useEffect(() => () => indicator.onItemLayout(value, null), [value]);

  return {
    tabs,
    ref,
    selected: tabs.value === value,
    lit: (indicator.near ?? tabs.value) === value,
    ids: tabIds(tabs.baseId, value),
    onTabLayout: (e: LayoutChangeEvent) => tabs.indicator.onItemLayout(value, e.nativeEvent.layout),
    itemProps,
  };
};
