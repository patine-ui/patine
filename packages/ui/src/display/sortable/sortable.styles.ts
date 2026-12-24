import { Platform, StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { ROW_BAR } from '@/core/components/softRow.constants';
import { cs } from '@/core/core.styles';
import { createStyles } from '@/core/theme/theme.utils';
import { GRIP_LOOK } from './sortable.constants';

const { dot, step, chevron, stroke, away } = GRIP_LOOK;
const GRIP_HEIGHT = step * 2 + dot;

export const styles = StyleSheet.create({
  root: { flexGrow: 1, flexShrink: 1 },
  raised: { zIndex: 2 },
  /** Nothing to scroll, so nothing to clip: the browser needs each axis said. */
  whole: Platform.select({ web: { overflowX: 'visible', overflowY: 'visible' } as object, default: { overflow: 'visible' } }),
  slot: { position: 'absolute', top: 0, start: 0, end: 0 },
  handle: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({ web: { cursor: 'grab' } as object, default: {} }),
  },
  mark: { width: ROW_BAR.width, height: ROW_BAR.height, alignItems: 'center' },
  column: { position: 'absolute', top: (ROW_BAR.height - GRIP_HEIGHT) / 2, width: dot, height: GRIP_HEIGHT },
  dot: { position: 'absolute', width: dot, height: dot, borderRadius: dot / 2 },
  dotTop: { top: 0 },
  dotMiddle: { top: step },
  dotBottom: { top: step * 2 },
  bar: { position: 'absolute', top: 0 },
  chevron: { ...cs.ltr, position: 'absolute', width: chevron, height: chevron, borderTopWidth: stroke, borderLeftWidth: stroke },
  chevronUp: { top: away - 2, transform: [{ rotate: '45deg' }] },
  chevronDown: { bottom: away - 2, transform: [{ rotate: '225deg' }] },
});

export const themed = createStyles((t) => ({
  frame: { borderRadius: t.radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: t.colors.border },
  window: { borderRadius: t.radius.lg },
  inside: { padding: t.spacing.xs },
  slotInside: { start: t.spacing.xs, end: t.spacing.xs },
  slot: { backgroundColor: t.colors.indicator, borderRadius: Math.max(0, t.radius.lg - t.spacing.xs) },
  bar: { backgroundColor: t.colors.primary },
  chevron: { borderColor: t.colors.primary },
}));
