import { useEffect, useRef, useState } from 'react';

import { useGlide } from '@/core/animation';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { leftKey } from '@/core/utils/style.utils';
import { THUMB_REACH } from '@/inputs/segmented/segmented.constants';
import type { ItemLayout, SegmentThumb } from '@/inputs/segmented/segmented.types';

/** Slides the segmented thumb under the selected item, and leans it toward the one under the mouse; it jumps into place on first layout. */
export const useSegmentThumb = (selectedIndex: number, theme: Theme): SegmentThumb => {
  const place = leftKey(useDirection() === 'rtl');
  const glide = useGlide({ spring: theme.motion.springs.snap, keys: { place, length: 'width' }, reach: THUMB_REACH });
  const layouts = useRef<ItemLayout[]>([]);
  const [placed, setPlaced] = useState(false);

  const onItemLayout = (index: number, layout: ItemLayout) => {
    layouts.current[index] = layout;
    if (index !== selectedIndex) return;
    glide.jumpTo(layout.x, layout.width);
    setPlaced(true);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the selection moves; the values it moves never change
  useEffect(() => {
    const layout = layouts.current[selectedIndex];
    setPlaced(!!layout);
    if (layout) glide.glideTo(layout.x, layout.width);
  }, [selectedIndex]);

  return {
    style: glide.style,
    placed,
    onItemLayout,
    onItemHover: (index, over) => {
      const from = layouts.current[selectedIndex];
      const to = layouts.current[index];
      glide.reachFor(over && from && to ? Math.sign(to.x - from.x) : 0);
    },
  };
};
