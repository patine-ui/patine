import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { BOX_BORDER, CHECKBOX_DESIGN } from './checkbox.constants';

export const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', borderWidth: BOX_BORDER },
  /** Over the box and its edge. */
  layer: {
    position: 'absolute',
    top: -BOX_BORDER,
    right: -BOX_BORDER,
    bottom: -BOX_BORDER,
    left: -BOX_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warm: { borderWidth: BOX_BORDER },
  groupRow: { flexDirection: 'row', flexWrap: 'wrap' },
  /** Two sides of a turned box, drawn: the same check in every font. Not mirrored right to left (its parent lays out from the left). */
  check: {
    width: '30%',
    height: '56%',
    borderRightWidth: 2.2,
    borderBottomWidth: 2.2,
    marginTop: '-12%',
    transform: [{ rotate: '42deg' }],
  },
  dash: { width: '46%', height: 2.2, borderRadius: 1.1 },
});

export const themed = createStyles((t) => {
  const look = CHECKBOX_DESIGN[t.design];
  const borderRadius = look.radius === 'full' ? look.size / 2 : look.radius;
  return {
    box: { width: look.size, height: look.size, borderRadius, borderColor: t.colors[look.offColor] },
    warm: { borderRadius, borderColor: t.colors.primary, backgroundColor: t.colors.primaryMuted },
    fill: { borderRadius, backgroundColor: t.colors.primary },
    check: { borderColor: t.colors.onPrimary },
    dash: { backgroundColor: t.colors.onPrimary },
    groupRow: { columnGap: t.spacing.lg },
    groupGap: { gap: t.spacing.lg },
    indented: { paddingStart: t.spacing.xl },
  };
});
