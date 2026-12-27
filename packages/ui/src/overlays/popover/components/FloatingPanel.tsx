import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { useDirection } from '@/core/theme/ThemeProvider';
import { fromLeft } from '@/core/utils/style.utils';
import { PANEL_FROM, POPOVER_ALIGN, POPOVER_SIDE } from '@/overlays/popover/popover.constants';
import { styles } from '@/overlays/popover/popover.styles';
import type { FloatingPanelProps, Size } from '@/overlays/popover/popover.types';
import {
  getArrowClip,
  getArrowFrame,
  getArrowSquare,
  getArrowTint,
  getPanelOrigin,
  getPanelPlace,
  getPlacement,
} from '@/overlays/popover/popover.utils';

/** A panel beside its trigger: measured, then placed, flipped and kept in `area`. It arrives out of the point facing the trigger, and leaves back into it. */
export const FloatingPanel = ({
  trigger,
  area,
  side = POPOVER_SIDE.bottom,
  align = POPOVER_ALIGN.center,
  sideOffset,
  progress,
  arrowColor,
  ready = true,
  style,
  children,
  ...rest
}: FloatingPanelProps) => {
  const rtl = useDirection() === 'rtl';
  const [size, setSize] = useState<Size | null>(null);
  const placement = size && getPlacement({ trigger, size, area, side, align, sideOffset, rtl });
  // The arrow takes the panel's own border, so the two read as one shape.
  const { borderColor, borderWidth = 0, boxShadow } = StyleSheet.flatten(style) ?? {};
  const arrive = useArriveStyle(progress, PANEL_FROM[placement?.side ?? side]);

  return (
    <FeelView
      {...rest}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setSize((prev) => (prev?.width === width && prev.height === height ? prev : { width, height }));
      }}
      style={[
        styles.panel,
        style,
        fromLeft(getPanelPlace(placement, area.width), rtl),
        placement && size && getPanelOrigin(placement, size),
        // Once it's placed.
        ready && placement ? arrive : styles.unplaced,
      ]}
    >
      {children}
      {arrowColor && placement && size ? (
        <View
          pointerEvents="none"
          style={[styles.arrowClip, cs.ltr, getArrowClip(borderWidth), fromLeft(getArrowFrame(placement, size, borderWidth), rtl)]}
        >
          <View style={[styles.arrow, getArrowSquare(borderWidth), getArrowTint(arrowColor, borderColor, borderWidth, boxShadow)]} />
        </View>
      ) : null}
    </FeelView>
  );
};
