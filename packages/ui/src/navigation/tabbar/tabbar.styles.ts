import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { TABBAR_LOOK } from './tabbar.constants';

export const styles = StyleSheet.create({
  bar: { flexDirection: 'row' },
  items: { flex: 1, flexDirection: 'row' },
  rail: { alignItems: 'center' },
  marker: { position: 'absolute' },
  item: { alignItems: 'center', justifyContent: 'center' },
  itemInBar: { flex: 1, alignSelf: 'stretch' },
  icon: { alignItems: 'center', justifyContent: 'center', minWidth: 28, minHeight: 28 },
  badge: {
    position: 'absolute',
    top: -4,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { position: 'absolute', top: 2, width: 8, height: 8, borderRadius: 4 },
  badgeText: { fontSize: 10, lineHeight: 14 },
});

/** The bar, rail, items and selected look in the theme's colors. */
export const themed = createStyles((t) => {
  const look = TABBAR_LOOK;
  return {
    bar: {
      height: look.height,
      paddingHorizontal: t.spacing.xs,
      backgroundColor: t.colors[look.background],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: t.colors.border,
    },
    rail: {
      width: look.railWidth,
      gap: t.spacing.lg,
      backgroundColor: t.colors[look.background],
      borderEndWidth: StyleSheet.hairlineWidth,
      borderEndColor: t.colors.border,
    },
    railItems: { gap: t.spacing.xs },
    item: { gap: 2, borderRadius: t.radius.md },
    itemInRail: { width: look.railWidth, paddingVertical: t.spacing.sm },
    marker: { backgroundColor: t.colors[look.marker], borderRadius: t.radius.md },
    markerInBar: { top: look.markerInset, bottom: look.markerInset },
    markerInRail: { start: look.markerInset, end: look.markerInset },
    badge: { backgroundColor: t.colors.danger, start: 18 },
    badgeText: { color: t.colors.onDanger },
    selected: { color: t.colors[look.selectedColor] },
    unselected: { color: t.colors.text },
  };
});
