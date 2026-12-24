import { useRef, useState } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { getHiddenEdges } from '@/overlays/sheet/sheet.utils';

/** Follows a scroller and says which of its edges hide more content. Draws again only when that changes. */
export const useHiddenEdges = () => {
  const at = useRef({ offset: 0, box: 0, content: 0 }).current;
  const [edges, setEdges] = useState({ above: false, below: false });
  const measure = (next: Partial<typeof at>) => {
    Object.assign(at, next);
    // Not until both are known: before that everything would count as hidden.
    if (!at.box || !at.content) return;
    const now = getHiddenEdges(at.offset, at.box, at.content);
    setEdges((last) => (last.above === now.above && last.below === now.below ? last : now));
  };
  return {
    ...edges,
    scrollProps: {
      scrollEventThrottle: 16,
      onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => measure({ offset: e.nativeEvent.contentOffset.y }),
      onLayout: (e: LayoutChangeEvent) => measure({ box: e.nativeEvent.layout.height }),
      onContentSizeChange: (_width: number, content: number) => measure({ content }),
    },
  };
};
