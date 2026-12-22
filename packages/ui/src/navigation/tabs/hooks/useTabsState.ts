import { useId } from 'react';

import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { useControllableState } from '@/core/hooks/useControllableState';
import type { Theme } from '@/core/theme/theme.types';
import type { TabsContextValue, TabsVariant } from '@/navigation/tabs/tabs.types';
import { useTabsIndicator } from './useTabsIndicator';

interface Params {
  value: string | undefined;
  defaultValue: string | undefined;
  onValueChange: ((value: string) => void) | undefined;
  theme: Theme;
  variant: TabsVariant;
  vertical: boolean;
}

/** The active tab, arrow-key movement between the tabs, and the sliding indicator. */
export const useTabsState = ({ value: valueProp, defaultValue, onValueChange, theme, variant, vertical }: Params): TabsContextValue => {
  const [value, setValue] = useControllableState<string | undefined>(valueProp, defaultValue);
  const baseId = useId();
  const indicator = useTabsIndicator(value, vertical, theme.animation.duration);

  const select = (next: string) => {
    if (next === value) return;
    setValue(next);
    onValueChange?.(next);
  };

  const roving = useRovingGroup(value, select);

  return {
    value,
    select,
    theme,
    variant,
    vertical,
    baseId,
    indicator,
    roving,
  };
};
