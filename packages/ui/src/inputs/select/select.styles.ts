import { StyleSheet, type ViewStyle } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { DROPDOWN_MAX_HEIGHT } from '@/overlays/sheet/sheet.constants';
import { DISABLED_OPTION_OPACITY, ROW_HEIGHT, SELECT_PRESENTATION } from './select.constants';
import type { SelectPresentation } from './select.types';

export const styles = StyleSheet.create({
  /** A browser's input is never narrower than its own width unless told: in a narrow field the arrow would leave it. */
  flex: { flex: 1, minWidth: 0 },
  option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, marginVertical: 1 },
  icon: { alignItems: 'center', justifyContent: 'center' },
  description: { marginTop: 2 },
  groupHeaderText: { textTransform: 'uppercase', letterSpacing: 0.6 },
  empty: { alignItems: 'center' },
  error: { alignItems: 'center' },
  loading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  searchField: { height: '100%' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 4 },
  dropdownList: { flexShrink: 1 },
  sheetList: { flexGrow: 1, flexShrink: 1 },
  /** Inline, the list scrolls on its own instead of stretching the page. */
  inlineList: { maxHeight: DROPDOWN_MAX_HEIGHT },
  disabledOption: { opacity: DISABLED_OPTION_OPACITY },
});

export const LIST_STYLE: Record<SelectPresentation, ViewStyle> = {
  [SELECT_PRESENTATION.auto]: styles.sheetList,
  [SELECT_PRESENTATION.bottomSheet]: styles.sheetList,
  [SELECT_PRESENTATION.modal]: styles.sheetList,
  [SELECT_PRESENTATION.dropdown]: styles.dropdownList,
  [SELECT_PRESENTATION.inline]: styles.inlineList,
};

/** The rows (inset blocks, tinted when chosen), checks and the search field. */
export const themed = createStyles((t) => ({
  groupHeader: { paddingHorizontal: t.spacing.lg, paddingTop: t.spacing.md, paddingBottom: t.spacing.xs },
  row: {
    minHeight: ROW_HEIGHT,
    paddingHorizontal: t.spacing.lg,
    marginHorizontal: t.spacing.sm,
    borderRadius: t.radius.md,
  },
  rowActive: { backgroundColor: t.colors.hover },
  rowOn: { backgroundColor: t.colors.primaryMuted },
  leading: { marginEnd: t.spacing.md },
  trailing: { marginStart: t.spacing.md },
  search: { paddingHorizontal: t.spacing.lg, paddingBottom: t.spacing.sm },
  empty: { padding: t.spacing.xl },
  error: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.sm },
  loading: { padding: t.spacing.lg, gap: t.spacing.sm },
  chip: { backgroundColor: t.colors.primaryMuted, borderRadius: t.radius.full },
}));
