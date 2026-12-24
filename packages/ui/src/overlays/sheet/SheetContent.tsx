import { OwnScroll } from '@/core/primitives/OwnScroll';
import { Scroll } from '@/core/primitives/Scroll';
import { View } from '@/core/primitives/View';
import { useInSheet } from './hooks/useFieldSheet';
import { styles } from './sheet.styles';
import type { SheetContentProps } from './sheet.types';

/** A picker's content, padded. In a sheet too short for all of it, it scrolls above the footer. */
export const SheetContent = ({ children, compact }: SheetContentProps) => {
  const inSheet = useInSheet();
  const padding = [styles.content, compact && styles.compactContent];
  if (!inSheet) return <View style={padding}>{children}</View>;
  return (
    <Scroll style={styles.bodyScroll} contentContainerStyle={[padding, styles.scrolledContent]} bounces={false} nestedScrollEnabled>
      <OwnScroll>{children}</OwnScroll>
    </Scroll>
  );
};
