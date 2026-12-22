import { type ComponentRef, useRef, useState } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { useDirection } from '@/core/theme/ThemeProvider';
import { SCROLL_ARROW_SIZE } from '@/inputs/segmented/segmented.constants';
import type { ChoiceArrowSide, ChoiceItem, ItemLayout, ScrollFrame } from '@/inputs/segmented/segmented.types';
import { getHiddenSides, getPageOffset, getRevealOffset } from '@/inputs/segmented/segmented.utils';

/** Tracks item positions and the scroll window, so pressing an item at the edge scrolls its hidden neighbor into view, and arrows page. */
export const useChoiceList = <T>(onValueChange: ((value: T, item: ChoiceItem<T>) => void) | undefined, peek: number) => {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const layouts = useRef<ItemLayout[]>([]);
  const frame = useRef<ScrollFrame>({
    offset: 0,
    width: 0,
    contentWidth: 0,
  });
  const [hidden, setHidden] = useState(() => getHiddenSides(frame.current));
  const scrolled = useRef(false);
  // Offsets count from the left, and a right-to-left row starts at its right end.
  // ponytail: native only; browsers count down from 0 there, so the web needs its offsets converted too.
  const startsAtEnd = useDirection() === 'rtl' && !IS_WEB;

  const syncHidden = () => {
    if (startsAtEnd && !scrolled.current) frame.current.offset = Math.max(0, frame.current.contentWidth - frame.current.width);
    const next = getHiddenSides(frame.current);
    setHidden((prev) => (prev.left === next.left && prev.right === next.right ? prev : next));
  };

  const scrollTo = (x: number) => {
    scrollRef.current?.scrollTo({ x, animated: true });
    scrolled.current = true;
    frame.current.offset = x;
    syncHidden();
  };

  const onItemLayout = (index: number, layout: ItemLayout) => {
    layouts.current[index] = layout;
  };

  const onLayout = (e: LayoutChangeEvent) => {
    frame.current.width = e.nativeEvent.layout.width;
    syncHidden();
  };

  const onContentSizeChange = (contentWidth: number) => {
    frame.current.contentWidth = contentWidth;
    syncHidden();
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrolled.current = true;
    frame.current.offset = e.nativeEvent.contentOffset.x;
    syncHidden();
  };

  const press = (item: ChoiceItem<T>, index: number) => {
    const x = getRevealOffset(layouts.current, index, frame.current, peek);
    if (x !== null) scrollTo(x);
    onValueChange?.(item.value, item);
  };

  // Overlaid arrows cover both edges, so a page is the visible width less two arrows; beside the list, less a peek of context.
  const scrollPage = (side: ChoiceArrowSide, overlay: boolean) =>
    scrollTo(getPageOffset(frame.current, side, overlay ? SCROLL_ARROW_SIZE * 2 : peek));

  return {
    scrollRef,
    onItemLayout,
    onLayout,
    onContentSizeChange,
    onScroll,
    press,
    hidden,
    scrollPage,
  };
};
