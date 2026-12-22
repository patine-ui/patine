import { FeelView } from '@/core/animation';
import { Text } from '@/core/primitives/Text';
import { AnimatedView, View } from '@/core/primitives/View';
import { useOtpCell } from '@/inputs/otp/hooks/useOtpCell';
import { styles, themed } from '@/inputs/otp/otp.styles';
import type { OtpCellProps } from '@/inputs/otp/otp.types';
import { FieldEdge } from '@/overlays/sheet/components/FieldEdge';

/** One character of the code in a box drawn like the text fields, with the caret while it's next to fill. */
export const OtpCell = ({ cell, hover, caretOpacity, invalid, theme, slots, testID }: OtpCellProps) => {
  const sheet = themed(theme);
  const { edge, pop } = useOtpCell(cell, hover, theme);
  // An animated value: the caret blinks.
  const blink = { opacity: caretOpacity };

  return (
    <View
      style={[
        styles.cell,
        sheet.cell,
        invalid && sheet.invalid,
        slots?.cell,
        cell.filled && slots?.filledCell,
        cell.focused && slots?.focusedCell,
      ]}
      testID={testID}
    >
      <FieldEdge feel={edge} invalid={invalid} />
      {cell.caret ? (
        <AnimatedView style={[styles.caret, sheet.caret, blink, slots?.caret]} />
      ) : (
        <FeelView style={pop}>
          <Text size="xl" weight="medium" style={slots?.cellText}>
            {cell.char}
          </Text>
        </FeelView>
      )}
    </View>
  );
};
