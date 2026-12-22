import { useEffect, useRef, useState } from 'react';

import { useGlide } from '@/core/animation';
import type { Marker, MarkerLayout } from '@/core/core.types';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { leftKey } from '@/core/utils/style.utils';

/** How far the marker reaches toward the item under the mouse. */
const MARKER_REACH = 4;

/** The marker behind the selected item of a row or a column (tabs, a tab bar): it glides to a new one, leans toward the one under the mouse, and jumps into place on first layout. */
export const useMarker = (selected: string | undefined, vertical: boolean, theme: Theme): Marker => {
  const left = leftKey(useDirection() === 'rtl');
  const glide = useGlide({
    spring: theme.motion.springs.snap,
    keys: vertical ? { place: 'top', length: 'height' } : { place: left, length: 'width' },
    reach: MARKER_REACH,
  });
  const layouts = useRef(new Map<string, MarkerLayout>());
  const [placed, setPlaced] = useState(false);
  const startOf = (layout: MarkerLayout) => (vertical ? layout.y : layout.x);
  const lengthOf = (layout: MarkerLayout) => (vertical ? layout.height : layout.width);

  const onItemLayout = (value: string, layout: MarkerLayout) => {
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
    onItemLayout,
    onItemHover: (value, over) => {
      const from = selected === undefined ? undefined : layouts.current.get(selected);
      const to = layouts.current.get(value);
      glide.reachFor(over && from && to ? Math.sign(startOf(to) - startOf(from)) : 0);
    },
  };
};
