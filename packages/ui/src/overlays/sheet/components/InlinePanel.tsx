import { FeelView } from '@/core/animation/feel';
import { useUnfold } from '@/core/animation/hooks/useUnfold';
import { OwnScroll } from '@/core/primitives/OwnScroll';
import { View } from '@/core/primitives/View';
import { sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { InlinePanelProps } from '@/overlays/sheet/sheet.types';

/** The picker expanded under its field, pushing the content below down. The content lays out at full height and is clipped while the panel grows. */
export const InlinePanel = ({ visible, children, theme }: InlinePanelProps) => {
  const unfold = useUnfold(visible, theme.motion.springs.heavy);
  if (!unfold.mounted) return null;

  return (
    <FeelView style={[styles.inline, unfold.style]} pointerEvents={visible ? 'auto' : 'none'}>
      <View style={sheetStyles(theme).inline} onLayout={unfold.onContentLayout}>
        <OwnScroll>{children}</OwnScroll>
      </View>
    </FeelView>
  );
};
