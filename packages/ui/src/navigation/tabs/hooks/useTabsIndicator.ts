import { useEffect, useRef, useState } from 'react';

import { useGlide } from '@/core/animation';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { leftKey } from '@/core/utils/style.utils';
import { INDICATOR_REACH } from '@/navigation/tabs/tabs.constants';
import type { TabLayout, TabsIndicator } from '@/navigation/tabs/tabs.types';

/** Slides the indicator to the active tab, and leans it toward the one under the mouse; it jumps into place on first layout. */
export const useTabsIndicator = (selected: string | undefined, vertical: boolean, theme: Theme): TabsIndicator => {
  const left = leftKey(useDirection() === 'rtl');
  const glide = useGlide({
    spring: theme.motion.springs.snap,
    keys: vertical ? { place: 'top', length: 'height' } : { place: left, length: 'width' },
    reach: INDICATOR_REACH,
  });
  const layouts = useRef(new Map<string, TabLayout>());
  const [placed, setPlaced] = useState(false);
  const startOf = (layout: TabLayout) => (vertical ? layout.y : layout.x);
  const lengthOf = (layout: TabLayout) => (vertical ? layout.height : layout.width);

  const onTabLayout = (value: string, layout: TabLayout) => {
    layouts.current.set(value, layout);
    if (value !== selected) return;
    glide.jumpTo(startOf(layout), lengthOf(layout));
    setPlaced(true);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the selection moves; the values it moves never change
  useEffect(() => {
    const layout = selected === undefined ? undefined : layouts.current.get(selected);
    setPlaced(!!layout);
    if (layout) glide.glideTo(startOf(layout), lengthOf(layout));
  }, [selected, vertical]);

  return {
    style: glide.style,
    placed,
    onTabLayout,
    onTabHover: (value, over) => {
      const from = selected === undefined ? undefined : layouts.current.get(selected);
      const to = layouts.current.get(value);
      glide.reachFor(over && from && to ? Math.sign(startOf(to) - startOf(from)) : 0);
    },
  };
};
