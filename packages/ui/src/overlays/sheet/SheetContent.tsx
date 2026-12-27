import { OwnScroll } from '@/core/primitives/OwnScroll';
import { View } from '@/core/primitives/View';
import { ScrollBody } from './components/ScrollBody';
import { useInSheet } from './hooks/useFieldSheet';
import { styles } from './sheet.styles';
import type { SheetContentProps } from './sheet.types';

/** A picker's content, padded. In a sheet too short for all of it, it scrolls above the footer, with a hairline where it is cut. */
export const SheetContent = ({ children, compact }: SheetContentProps) => {
  const inSheet = useInSheet();
  const padding = [styles.content, compact && styles.compactContent];
  if (!inSheet) return <View style={padding}>{children}</View>;
  return (
    <ScrollBody contentStyle={padding}>
      <OwnScroll>{children}</OwnScroll>
    </ScrollBody>
  );
};
