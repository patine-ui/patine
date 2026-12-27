import { FeelView } from '@/core/animation/feel';
import { useTurnStyle } from '@/core/animation/hooks/useTurnStyle';
import { View } from '@/core/primitives/View';
import { CHEVRON_DIP } from '@/overlays/sheet/sheet.constants';
import { sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { ChevronProps } from '@/overlays/sheet/sheet.types';

/** A drawn chevron (a rotated corner, so no SVG dependency), that flips up while the field is open and dips under a mouse; `renderChevron` swaps the icon, not the flip. */
export const Chevron = ({ open, renderChevron, hover, theme, style }: ChevronProps) => {
  const turned = useTurnStyle(open, theme.motion.springs.snap, hover, CHEVRON_DIP);
  const tint = open ? sheetStyles(theme).chevronOpen : sheetStyles(theme).chevronClosed;

  return (
    <FeelView pointerEvents="none" style={[styles.chevron, turned]}>
      {renderChevron ? renderChevron({ open, theme }) : <View style={[styles.chevronMark, tint, style]} />}
    </FeelView>
  );
};
