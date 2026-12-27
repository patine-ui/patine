import { Animated, FlatList } from 'react-native';

import { IS_WEB, SHOWS_SCROLL_INDICATOR } from '@/core/core.constants';
import { useDirection } from '@/core/theme/ThemeProvider';
import { getSystemDirection } from '@/core/theme/theme.utils';
import type { VirtualListProps } from './primitives.types';

/** A FlatList with Scroll's defaults: taps on its rows work while the keyboard is up, and no scrollbar track on the web. */
export const VirtualList = <T,>({
  ref,
  showsVerticalScrollIndicator = SHOWS_SCROLL_INDICATOR,
  showsHorizontalScrollIndicator = SHOWS_SCROLL_INDICATOR,
  keyboardShouldPersistTaps = 'handled',
  initialNumToRender,
  ...rest
}: VirtualListProps<T>) => {
  // FlatList counts a sideways list's cells from the system's side (`I18nManager.isRTL`), whatever way it's laid out. In a
  // provider that runs the other way it would leave visible cells blank, so there every cell is drawn.
  // ponytail: no windowing in that one case, until FlatList reads the layout's direction.
  const all = useDirection() !== getSystemDirection() && !IS_WEB && rest.horizontal && rest.data?.length;
  return (
    <FlatList
      ref={ref}
      initialNumToRender={all || initialNumToRender}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      showsHorizontalScrollIndicator={showsHorizontalScrollIndicator}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      {...rest}
    />
  );
};

/** The FlatList a native-driver scroll event drives (the wheel), for the few lists that animate with their scroll. */
export const AnimatedVirtualList = Animated.FlatList;
