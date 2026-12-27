import { Scroll } from '@/core/primitives/Scroll';
import { View } from '@/core/primitives/View';
import { useHiddenEdges } from '@/overlays/sheet/hooks/useHiddenEdges';
import { styles } from '@/overlays/sheet/sheet.styles';
import type { ScrollBodyProps } from '@/overlays/sheet/sheet.types';
import { BodyEdge } from './BodyEdge';

/** Content that scrolls between a sheet's header and footer when there is no room for all of it, with a hairline where it is cut. */
export const ScrollBody = ({ children, fills = false, contentStyle }: ScrollBodyProps) => {
  const { above, below, scrollProps } = useHiddenEdges();
  return (
    <View style={[styles.body, fills && styles.flex]}>
      <Scroll
        {...scrollProps}
        style={fills ? styles.flex : styles.bodyScroll}
        contentContainerStyle={[fills && styles.fillingContent, contentStyle, styles.scrolledContent]}
        bounces={false}
        nestedScrollEnabled
      >
        {children}
      </Scroll>
      <BodyEdge side="top" on={above} />
      <BodyEdge side="bottom" on={below} />
    </View>
  );
};
