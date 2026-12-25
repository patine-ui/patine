import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { CARD_WIDTH, RADIO_LOOK } from './radio.constants';

export const styles = StyleSheet.create({
  contents: { display: 'contents' },
  message: { paddingStart: 0 },
  share: { flexGrow: 1, flexShrink: 1, width: CARD_WIDTH },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  circle: { alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});

export const themed = createStyles((t) => {
  const look = RADIO_LOOK;
  return {
    circle: { width: look.size, height: look.size, borderRadius: look.size / 2, borderWidth: look.ringWidth },
    off: { borderColor: t.colors[look.offColor] },
    dot: { width: look.dot, height: look.dot, borderRadius: look.dot / 2, backgroundColor: t.colors.onPrimary },
    /** Over the circle and its ring. */
    layer: {
      top: -look.ringWidth,
      right: -look.ringWidth,
      bottom: -look.ringWidth,
      left: -look.ringWidth,
      borderRadius: look.size / 2,
    },
    warm: { borderWidth: look.ringWidth, borderColor: t.colors.primary, backgroundColor: t.colors.primaryMuted },
    fill: { backgroundColor: t.colors.primary },
    invalid: { borderColor: t.colors.danger },
    cards: { gap: t.spacing.sm },
    card: {
      marginHorizontal: 0,
      paddingHorizontal: t.spacing.md,
      paddingVertical: t.spacing.md,
      borderWidth: 1,
      borderColor: t.colors.border,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.background,
    },
    cardOn: { borderColor: t.colors.primary, backgroundColor: t.colors.primaryMuted },
    row: { columnGap: t.spacing.lg },
  };
});
