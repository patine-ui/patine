import { FeelView } from '@/core/animation';
import { useTheme } from '@/core/theme/ThemeProvider';
import type { useFieldFeel } from '@/inputs/textfield/hooks/useFieldFeel';
import { styles, themed } from '@/inputs/textfield/textfield.styles';

/** The field's hover edge, focus edge and halo: three still layers that only fade, so nothing is laid out while they move. */
export const FieldEdge = ({ feel, invalid }: { feel: ReturnType<typeof useFieldFeel>; invalid: boolean }) => {
  const sheet = themed(useTheme());
  return (
    <>
      <FeelView pointerEvents="none" style={[styles.edge, sheet.halo, invalid && sheet.haloInvalid, feel.halo]} />
      <FeelView pointerEvents="none" style={[styles.edge, sheet.edgeHover, invalid && sheet.edgeInvalid, feel.hover]} />
      <FeelView pointerEvents="none" style={[styles.edge, sheet.edgeFocus, invalid && sheet.edgeInvalid, feel.focus]} />
    </>
  );
};
