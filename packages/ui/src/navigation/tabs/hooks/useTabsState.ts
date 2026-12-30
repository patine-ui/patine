import { useCallback, useId, useRef, useState } from 'react';

import { useRovingGroup } from '@/core/a11y/hooks/useRovingFocus';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { useMarker } from '@/core/hooks/useMarker';
import type { Theme } from '@/core/theme/theme.types';
import type { TabsContextValue, TabsVariant } from '@/navigation/tabs/tabs.types';

interface Params {
  value: string | undefined;
  defaultValue: string | undefined;
  onValueChange: ((value: string) => void) | undefined;
  theme: Theme;
  variant: TabsVariant;
  vertical: boolean;
  forceMount: boolean;
}

/** The active tab, arrow-key movement between the tabs, and the sliding indicator. */
export const useTabsState = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  theme,
  variant,
  vertical,
  forceMount,
}: Params): TabsContextValue => {
  const { giveFeedback } = useFeedback();
  const [value, setValue] = useControllableState<string | undefined>(valueProp, defaultValue);
  const baseId = useId();
  const select = (next: string) => {
    if (next === value) return;
    giveFeedback('press');
    setValue(next);
    onValueChange?.(next);
  };

  const disabled = useRef(new Set<string>()).current;
  const [fits, setFits] = useState(false);
  // One each, as a marker that mounts again starts from its first style: a row's width would stay on in the column.
  const across = useMarker(value, false, theme, {
    onPick: fits && !vertical ? select : undefined,
    isDisabled: (tab) => disabled.has(tab),
  });
  const down = useMarker(value, true, theme);
  const indicator = vertical ? down : across;

  const [kept, setKept] = useState<readonly string[]>([]);
  const keep = useCallback((tab: string) => {
    setKept((all) => [...all, tab]);
    return () => setKept((all) => all.filter((one) => one !== tab));
  }, []);

  const roving = useRovingGroup(value, select);

  return {
    value,
    select,
    theme,
    variant,
    vertical,
    forceMount,
    kept,
    keep,
    baseId,
    indicator,
    draggable: fits && !vertical,
    setFits,
    markDisabled: (tab, off) => {
      if (off) disabled.add(tab);
      else disabled.delete(tab);
    },
    roving,
  };
};
