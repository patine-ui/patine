import { useRef } from 'react';
import type { HostInstance, LayoutChangeEvent } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { usePanelInView, usePanelRoom } from '@/core/animation/hooks/useFieldInView';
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
  const { room, measure } = usePanelRoom(visible && typing, panel);
  if (!unfold.mounted) return null;
  // Kept above the keyboard: what's in the panel shrinks to it and scrolls.
  const cap = room === undefined ? undefined : { maxHeight: room };
  const onLayout = (e: LayoutChangeEvent) => {
    unfold.onContentLayout(e);
    measure();
  };

  return (
    <FeelView style={[styles.inline, unfold.style]} pointerEvents={visible ? 'auto' : 'none'}>
      <View ref={panel} style={[sheetStyles(theme).inline, cap]} onLayout={onLayout}>
        <OwnScroll>{children}</OwnScroll>
      </View>
    </FeelView>
  );
};
