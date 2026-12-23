import { IS_WEB } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { HIDDEN } from '@/core/primitives/VisuallyHidden';
import { useLabels } from '@/core/theme/ThemeProvider';
import { sheetStyles, styles } from '@/overlays/sheet/sheet.styles';
import type { CloseStopProps } from '@/overlays/sheet/sheet.types';

/**
 * The way out for a keyboard, on the web, of an overlay with no ✕ of its own: the last Tab stop, out of sight until the
 * keyboard reaches it. Phones have the backdrop, a swipe and Back.
 */
export const CloseStop = ({ label, onPress, theme }: CloseStopProps) => {
  const words = useLabels();
  if (!IS_WEB) return null;
  return (
    <Touchable
      theme={theme}
      role="button"
      onPress={onPress}
      style={({ focusVisible }) => (focusVisible ? [styles.closeStop, sheetStyles(theme).closeStop] : HIDDEN)}
    >
      <Text theme={theme} weight="medium">
        {label ?? words.close}
      </Text>
    </Touchable>
  );
};
