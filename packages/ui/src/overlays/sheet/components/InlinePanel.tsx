import { useRef } from 'react';
import type { HostInstance } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { usePanelInView } from '@/core/animation/hooks/useFieldInView';
import { useUnfold } from '@/core/animation/hooks/useUnfold';
import { OwnScroll } from '@/core/primitives/OwnScroll';
import { View } from '@/core/primitives/View';
import { sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { InlinePanelProps } from '@/overlays/sheet/sheet.types';

/** The picker expanded under its field, pushing the content below down. The content lays out at full height and is clipped while the panel grows. */
export const InlinePanel = ({ visible, typing = false, children, theme }: InlinePanelProps) => {
  const panel = useRef<HostInstance>(null);
  const showPanel = usePanelInView(visible && typing, panel);
  const unfold = useUnfold(visible, theme.motion.springs.heavy, showPanel);
  if (!unfold.mounted) return null;

  return (
    <FeelView style={[styles.inline, unfold.style]} pointerEvents={visible ? 'auto' : 'none'}>
      <View ref={panel} style={sheetStyles(theme).inline} onLayout={unfold.onContentLayout}>
        <OwnScroll>{children}</OwnScroll>
      </View>
    </FeelView>
  );
};
