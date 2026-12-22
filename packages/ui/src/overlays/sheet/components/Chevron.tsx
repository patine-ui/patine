import { FeelView, useTurnStyle } from '@/core/animation';
import { View } from '@/core/primitives/View';
import { CHEVRON_DIP, FIELD_ARROW, FIELD_DESIGN } from '@/overlays/sheet/sheet.constants';
import { sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { ChevronProps } from '@/overlays/sheet/sheet.types';

/** A drawn chevron (a rotated corner, so no SVG dependency), or a filled triangle in Material, that flips up while the field is open and dips under a mouse; `renderChevron` swaps the icon, not the flip. */
export const Chevron = ({ open, renderChevron, hover, theme, style }: ChevronProps) => {
  const turned = useTurnStyle(open, theme.motion.springs.snap, hover, CHEVRON_DIP);
  const tint = open ? sheetStyles(theme).chevronOpen : sheetStyles(theme).chevronClosed;
  const triangle = FIELD_DESIGN[theme.design].arrow === FIELD_ARROW.triangle;

  return (
    <FeelView pointerEvents="none" style={[styles.chevron, turned]}>
      {renderChevron ? (
        renderChevron({ open, theme })
      ) : (
        <View style={[triangle ? styles.chevronTriangle : styles.chevronMark, tint, style]} />
      )}
    </FeelView>
  );
};
