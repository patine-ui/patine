import { StyleSheet, type ViewStyle } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { FIELD_HEIGHT } from '@/overlays/sheet/sheet.constants';
import { CARET_HEIGHT_RATIO, CARET_WIDTH, NO_ZOOM_FONT_SIZE, OTP_CELL_MAX_WIDTH, OTP_CELL_WIDTH } from './otp.constants';

// Codes read left to right, so the first cell stays on the left in a right-to-left app too. react-native-web has no
// `direction` style (it warns at load); its `writingDirection` sets CSS `direction`.
const row: ViewStyle = {
  flexDirection: 'row',
  justifyContent: 'center',
  ...((IS_WEB ? { writingDirection: 'ltr' } : { direction: 'ltr' }) as ViewStyle),
};

export const styles = StyleSheet.create({
  row,
  cell: {
    flexGrow: 1,
    flexShrink: 1,
    width: OTP_CELL_WIDTH,
    minWidth: 0,
    maxWidth: OTP_CELL_MAX_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bare: { maxWidth: '100%' },
  caret: { width: CARET_WIDTH },
  // Over the cells, so a tap anywhere focuses it and a long press offers to paste; the cells draw what it holds.
  input: { ...StyleSheet.absoluteFill, fontSize: NO_ZOOM_FONT_SIZE },
});

/** A cell drawn like a text field, resting and invalid; `FieldEdge` draws its hover, focus and halo over it. */
export const themed = createStyles((t) => ({
  row: { gap: t.spacing.sm },
  cell: {
    height: FIELD_HEIGHT,
    backgroundColor: t.colors.background,
    borderWidth: 1,
    borderColor: t.colors.outline,
    borderRadius: t.radius.md,
  },
  divider: { borderLeftWidth: 1, borderLeftColor: t.colors.border },
  invalid: { borderColor: t.colors.danger },
  caret: { height: t.typography.sizes.xl * CARET_HEIGHT_RATIO, backgroundColor: t.colors.primary },
}));
