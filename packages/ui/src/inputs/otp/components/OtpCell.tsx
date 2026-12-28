import type { StyleProp, ViewStyle } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { useBlinkStyle } from '@/core/animation/hooks/useBlinkStyle';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useOtpCell } from '@/inputs/otp/hooks/useOtpCell';
import { styles, themed } from '@/inputs/otp/otp.styles';
import type { OtpCellProps } from '@/inputs/otp/otp.types';
import { FieldEdge } from '@/overlays/sheet/components/FieldEdge';

/** It mounts in each cell it moves to, so it starts solid there. */
const Caret = ({ style }: { style: StyleProp<ViewStyle> }) => <FeelView style={[style, useBlinkStyle()]} />;

/** One character of the code in a box drawn like the text fields, with the caret while it's next to fill. */
export const OtpCell = ({ cell, hover, invalid, bare, divided, theme, slots, testID }: OtpCellProps) => {
  const sheet = themed(theme);
  const { edge, pop } = useOtpCell(cell, hover, theme);

  return (
    <View
      style={[
        styles.cell,
        bare ? styles.bare : sheet.cell,
        bare && divided && sheet.divider,
        !bare && invalid && sheet.invalid,
        slots?.cell,
        cell.filled && slots?.filledCell,
        cell.focused && slots?.focusedCell,
      ]}
      testID={testID}
    >
      {bare ? null : <FieldEdge feel={edge} invalid={invalid} />}
      {cell.caret ? (
        <Caret style={[styles.caret, sheet.caret, slots?.caret]} />
      ) : (
        <FeelView style={pop}>
          <Text size="2xl" weight="medium" style={slots?.cellText}>
            {cell.char}
          </Text>
        </FeelView>
      )}
    </View>
  );
};
