import { StyleSheet } from 'react-native';

import { FOCUS_RING } from '@/core/a11y/a11y.constants';
import type { Theme } from '@/core/theme/theme.types';
import { createStyles } from '@/core/theme/theme.utils';
import { ROW_BAR } from './softRow.constants';

/** Concentric with the frame round the rows, `spacing.xs` away. */
const cornerOf = (t: Theme) => Math.max(0, t.radius.lg - t.spacing.xs);

/** The rows a hand can take hold of, in SortableList and SwipeableRow: one ground, face, line and bar for both. */
export const softRow = createStyles((t) => ({
  corner: { borderRadius: cornerOf(t) },
  ground: { backgroundColor: t.colors.hover, borderRadius: cornerOf(t) },
  face: {
    backgroundColor: t.colors.sheet,
    borderRadius: cornerOf(t),
    borderWidth: 1,
    borderColor: t.colors.ripple,
  },
  floats: { boxShadow: t.shadows.lg },
  ring: { borderRadius: cornerOf(t), borderWidth: FOCUS_RING.width, borderColor: t.colors.primary },
  line: {
    position: 'absolute',
    start: t.spacing.lg,
    end: t.spacing.lg,
    bottom: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: t.colors.border,
  },
  bar: { width: ROW_BAR.width, height: ROW_BAR.height, borderRadius: ROW_BAR.width / 2 },
}));
