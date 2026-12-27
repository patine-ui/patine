import { FeelView } from '@/core/animation/feel';
import { useTheme } from '@/core/theme/ThemeProvider';
import { edgeStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { FieldEdgeFeel } from '@/overlays/sheet/sheet.types';

/** A field's hover edge, focus edge and halo: three still layers that only fade, so nothing is laid out while they move. */
export const FieldEdge = ({ feel, invalid }: { feel: FieldEdgeFeel; invalid: boolean }) => {
  const edge = edgeStyles(useTheme());
  return (
    <>
      <FeelView pointerEvents="none" style={[styles.fieldEdge, edge.halo, invalid && edge.haloInvalid, feel.halo]} />
      <FeelView pointerEvents="none" style={[styles.fieldEdge, edge.hover, invalid && edge.invalid, feel.hover]} />
      <FeelView pointerEvents="none" style={[styles.fieldEdge, edge.focus, invalid && edge.invalid, feel.focus]} />
    </>
  );
};
