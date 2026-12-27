import { ScrollView, StyleSheet, View } from 'react-native';

import { IS_WEB, SHOWS_SCROLL_INDICATOR } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { isCentredColumn } from '@/core/utils/scroll.utils';
import type { ScrollProps } from './primitives.types';

/**
 * A ScrollView that keeps taps on its controls while the keyboard is up, and hides the scrollbar track on the web. Content
 * capped at a `maxWidth` and centered stays centered right to left, where iOS puts a content container at the right edge.
 */
export const Scroll = ({
  ref,
  showsVerticalScrollIndicator = SHOWS_SCROLL_INDICATOR,
  showsHorizontalScrollIndicator = SHOWS_SCROLL_INDICATOR,
  keyboardShouldPersistTaps = 'handled',
  contentContainerStyle,
  children,
  ...rest
}: ScrollProps) => {
  // In both directions, so switching one doesn't mount the content again. Sticky headers have to be direct children.
  const column = !IS_WEB && !rest.stickyHeaderIndices && isCentredColumn(StyleSheet.flatten(contentContainerStyle));
  return (
    <ScrollView
      ref={ref}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      showsHorizontalScrollIndicator={showsHorizontalScrollIndicator}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      {...rest}
      contentContainerStyle={column ? cs.grow : contentContainerStyle}
    >
      {column ? <View style={contentContainerStyle}>{children}</View> : children}
    </ScrollView>
  );
};
