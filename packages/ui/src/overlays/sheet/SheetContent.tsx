import { OwnScroll } from '@/core/primitives/OwnScroll';
import { Scroll } from '@/core/primitives/Scroll';
import { View } from '@/core/primitives/View';
import { BodyEdge } from './components/BodyEdge';
import { useInSheet } from './hooks/useFieldSheet';
import { useHiddenEdges } from './hooks/useHiddenEdges';
import { styles } from './sheet.styles';
import type { SheetContentProps } from './sheet.types';

/** A picker's content, padded. In a sheet too short for all of it, it scrolls above the footer, with a hairline where it is cut. */
export const SheetContent = ({ children, compact }: SheetContentProps) => {
  const inSheet = useInSheet();
  const { above, below, scrollProps } = useHiddenEdges();
  const padding = [styles.content, compact && styles.compactContent];
  if (!inSheet) return <View style={padding}>{children}</View>;
  return (
    <View style={styles.body}>
      <Scroll
        {...scrollProps}
        style={styles.bodyScroll}
        contentContainerStyle={[padding, styles.scrolledContent]}
        bounces={false}
        nestedScrollEnabled
      >
        <OwnScroll>{children}</OwnScroll>
      </Scroll>
      <BodyEdge side="top" on={above} />
      <BodyEdge side="bottom" on={below} />
    </View>
  );
};
