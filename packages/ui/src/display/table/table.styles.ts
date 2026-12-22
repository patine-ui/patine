import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { SELECT_WIDTH, TABLE_LOOK } from './table.constants';

export const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { justifyContent: 'center' },
  // Cells line up their content by the column's align, and the text inside follows.
  start: { alignItems: 'flex-start' },
  center: { alignItems: 'center' },
  end: { alignItems: 'flex-end' },
  textCenter: { textAlign: 'center' },
  numbers: { fontVariant: ['tabular-nums'] },
  selectCell: { width: SELECT_WIDTH, justifyContent: 'center' },
  pressable: { flex: 1, flexDirection: 'row' },
  empty: { alignItems: 'center', justifyContent: 'center' },
  scrollContent: { flexGrow: 1 },
});

/** The header, rows and box in the theme's colors and spacing. */
export const themed = createStyles((t) => {
  const look = TABLE_LOOK;
  return {
    root: { gap: t.spacing.sm },
    cell: { paddingHorizontal: t.spacing.md },
    header: { minHeight: look.headerHeight, backgroundColor: t.colors[look.headerFill] },
    // A header the rows scroll under has to cover them.
    pinned: { backgroundColor: t.colors[look.headerFill] },
    selectCell: { paddingStart: t.spacing.md },
    // Out to the row's own edges, so the hover tint fills it.
    pressable: { marginVertical: -t.spacing.xs, paddingVertical: t.spacing.xs },
    selected: { backgroundColor: t.colors.primaryMuted },
    footer: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.colors.border },
    row: { minHeight: look.rowHeight, paddingVertical: t.spacing.xs },
    hairline: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.colors.border },
    stripe: { backgroundColor: t.colors.surface },
    sorted: { color: t.colors.text },
    box: { borderWidth: StyleSheet.hairlineWidth, borderColor: t.colors.border, borderRadius: t.radius[look.radius], overflow: 'hidden' },
    empty: { minHeight: look.rowHeight * 2 },
  };
});
