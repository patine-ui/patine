import { useEffect, useRef, useState } from 'react';
import { useWindowDimensions } from 'react-native';

import { useGlide } from '@/core/animation/hooks/useGlide';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { leftKey } from '@/core/utils/style.utils';
import { MARKER_REACH, PAGINATION_LOOK } from '@/navigation/pagination/pagination.constants';
import { getPagePlace, getPageWidth } from '@/navigation/pagination/pagination.utils';

/** The marker behind the current page: it glides to a new one, and leans toward the page under the mouse. `index` is its place among what's drawn. */
export const usePageMarker = (index: number, pageCount: number, theme: Theme) => {
  const rtl = useDirection() === 'rtl';
  const width = getPageWidth(pageCount, useWindowDimensions().fontScale);
  const gap = theme.spacing.xs;
  const [room, setRoom] = useState(0);
  const { left, top } = getPagePlace(index, { room, width, height: PAGINATION_LOOK.side, gap, rtl });
  const glide = useGlide({
    spring: theme.motion.springs.snap,
    trail: theme.motion.springs.heavy,
    keys: { place: leftKey(rtl), length: 'width' },
    reach: MARKER_REACH,
  });
  const drawn = useRef({ room: 0, top: 0 });

  useEffect(() => {
    // Laid out anew, or on another row, it's simply there.
    if (drawn.current.room !== room || drawn.current.top !== top) glide.jumpTo(left, width);
    else glide.glideTo(left, width);
    drawn.current = { room, top };
  }, [glide, left, room, top, width]);

  return {
    pageSize: { width },
    pagesGap: { gap },
    placed: room > 0,
    style: [glide.style, { top }],
    onLayout: (e: { nativeEvent: { layout: { width: number } } }) => setRoom(e.nativeEvent.layout.width),
    onPageHover: (at: number, over: boolean) => glide.reachFor(over ? Math.sign(at - index) * (rtl ? -1 : 1) : 0),
  };
};
