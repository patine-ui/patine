import { Platform, StyleSheet } from 'react-native';

import { TINT_HOVER_OPACITY, TINT_PRESS_OPACITY } from '@/core/core.constants';
import { createStyles } from '@/core/theme/theme.utils';

export const styles = StyleSheet.create({
  /**
   * iOS hands a used input to the next one that mounts, and keeps its line height unless the new one says how it aligns:
   * after a multiline input the placeholder would sit low. 'auto' is the default, said aloud.
   */
  oneLine: { lineHeight: undefined, ...Platform.select({ ios: { textAlign: 'auto' }, default: {} }) },
  /** Unlike `Text`, an input's 'left' and 'right' are never mirrored. An empty one has no text for the web's dir="auto" to read. */
  inputRtl: { textAlign: 'right' },
  /** The default cursor over what can't be pressed. */
  still: Platform.select({ web: { cursor: 'auto' }, default: {} }),
  /** A form's input behind a control: there for the browser to focus and to point at, and never seen or pressed. */
  formInput: { position: 'absolute', width: 1, height: 1, margin: 0, opacity: 0, pointerEvents: 'none' },
  tintHover: { opacity: TINT_HOVER_OPACITY },
  tintPress: { opacity: TINT_PRESS_OPACITY },
});

export const themed = createStyles((t) => ({
  hover: { backgroundColor: t.colors.hover },
  press: { backgroundColor: t.colors.ripple },
}));
