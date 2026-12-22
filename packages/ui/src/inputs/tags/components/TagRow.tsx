import { type ComponentRef, useRef } from 'react';
import type { ScrollView } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { Scroll } from '@/core/primitives/Scroll';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/inputs/tags/tags.styles';
import type { TagRowProps } from '@/inputs/tags/tags.types';

/** The tags in one row that scrolls, kept at its end so the newest tag shows beside the text. */
export const TagRow = ({ children }: TagRowProps) => {
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const rtl = useDirection() === 'rtl';
  // The browser counts a right-to-left row's scroll down from 0, which `scrollToEnd` doesn't know.
  const toEnd = (width: number) =>
    IS_WEB && rtl ? ref.current?.scrollTo({ x: -width, animated: false }) : ref.current?.scrollToEnd({ animated: false });
  return (
    <Scroll
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      onContentSizeChange={toEnd}
      style={styles.row}
      contentContainerStyle={[cs.rowCenter, themed(useTheme()).rowContent]}
    >
      {children}
    </Scroll>
  );
};
