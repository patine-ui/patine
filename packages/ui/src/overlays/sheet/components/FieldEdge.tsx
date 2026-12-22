import { FeelView } from '@/core/animation';
import { useTheme } from '@/core/theme/ThemeProvider';
import type { useFieldFeel } from '@/overlays/sheet/hooks/useFieldFeel';
import { edgeStyles, styles } from '@/overlays/sheet/sheet.styles';

/** A field's hover edge, focus edge and halo: three still layers that only fade, so nothing is laid out while they move. */
export const FieldEdge = ({ feel, invalid }: { feel: ReturnType<typeof useFieldFeel>; invalid: boolean }) => {
  const edge = edgeStyles(useTheme());
  return (
    <>
      <FeelView pointerEvents="none" style={[styles.fieldEdge, edge.halo, invalid && edge.haloInvalid, feel.halo]} />
      <FeelView pointerEvents="none" style={[styles.fieldEdge, edge.hover, invalid && edge.invalid, feel.hover]} />
      <FeelView pointerEvents="none" style={[styles.fieldEdge, edge.focus, invalid && edge.invalid, feel.focus]} />
    </>
  );
};
