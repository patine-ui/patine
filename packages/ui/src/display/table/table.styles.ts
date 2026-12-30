import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { SELECT_WIDTH, TABLE_LOOK } from './table.constants';

export const styles = StyleSheet.create({
  /** Around a caption of the app's own, to name the table by: it draws nothing and takes no space. */
  contents: { display: 'contents' },
  row: { flexDirection: 'row' },
  cell: { justifyContent: 'center' },
  // Cells line up their content by the column's align, and the text inside follows.
  start: { alignItems: 'flex-start' },
  group: { flex: 1, justifyContent: 'center' },
  center: { alignItems: 'center' },
  end: { alignItems: 'flex-end' },
  textCenter: { textAlign: 'center' },
  headerTitle: { flexDirection: 'row', alignItems: 'center', maxWidth: '100%' },
  shrink: { flexShrink: 1 },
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
    // With the cells' own padding, the text starts where a list's does, clear of the corners.
    header: { minHeight: look.headerHeight, backgroundColor: t.colors[look.headerFill], paddingHorizontal: t.spacing.xs },
    headerTitle: { gap: t.spacing.xs },
    // A header the rows scroll under has to cover them.
    pinned: { backgroundColor: t.colors[look.headerFill] },
    selectCell: { paddingStart: t.spacing.md },
    // Out to the row's own edges, so the hover tint fills it.
    pressable: { marginVertical: -t.spacing.xs, paddingVertical: t.spacing.xs },
    selected: { backgroundColor: t.colors.primaryMuted },
    footer: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.colors.border },
    row: { minHeight: look.rowHeight, padding: t.spacing.xs },
    group: { minHeight: look.groupHeight, paddingHorizontal: t.spacing.xs, backgroundColor: t.colors[look.headerFill] },
    hairline: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.colors.border },
    stripe: { backgroundColor: t.colors.surface },
    sorted: { color: t.colors.text },
    box: { borderWidth: StyleSheet.hairlineWidth, borderColor: t.colors.border, borderRadius: t.radius[look.radius], overflow: 'hidden' },
    empty: { minHeight: look.rowHeight * 2 },
  };
});
