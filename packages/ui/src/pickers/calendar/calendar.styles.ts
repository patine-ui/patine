import { Platform, StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { createStyles } from '@/core/theme/theme.utils';

export const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleButton: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 8 },
  arrows: { flexDirection: 'row', gap: 4 },
  arrow: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row' },
  /** Days that turn with a drag: a mouse would select the numbers instead, and a touch would pan the page sideways. */
  turnable: Platform.select({ web: { userSelect: 'none', touchAction: 'pan-y' } as object, default: {} }),
  weekdays: { marginBottom: 4 },
  weekdayText: { textAlign: 'center' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dayInner: { alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute' },
  dayLabel: { fontSize: 9, marginTop: -2 },
  dots: { flexDirection: 'row', gap: 2, position: 'absolute', bottom: 4 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  presets: { marginBottom: 8 },
  expandClip: { overflow: 'hidden' },
  expandHandle: { alignItems: 'center', justifyContent: 'center', height: 28 },
  /** On the web, a touch on it doesn't scroll the page */
  expandDrag: Platform.select({ web: { touchAction: 'none' } as object, default: {} }),
  quickCell: { flex: 1, marginHorizontal: 6, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  quickMark: { alignSelf: 'stretch', marginHorizontal: 6, height: MIN_TOUCH_TARGET },
  /** Each row in the middle of an equal share of the height, where the marker behind the chosen one looks for it. */
  quickCells: { justifyContent: 'space-around', flex: 1 },
});

/** The calendar's header, grid cells and days in the theme's colours. */
export const themed = createStyles((t) => ({
  container: { paddingVertical: t.spacing.sm },
  expandableContainer: { paddingTop: t.spacing.sm },
  header: { paddingHorizontal: t.spacing.sm, marginBottom: t.spacing.sm },
  title: { borderRadius: t.radius.sm },
  round: { borderRadius: t.radius.full },
  quickGrid: { paddingHorizontal: t.spacing.sm },
  quickOn: { backgroundColor: t.colors.primary },
  band: { backgroundColor: t.colors.primaryMuted },
  filled: { backgroundColor: t.colors.primary },
  todaySurface: { backgroundColor: t.colors.surface },
  labelOnFill: { color: t.colors.onPrimary },
  label: { color: t.colors.textSecondary },
  dotOnFill: { backgroundColor: t.colors.onPrimary },
}));
