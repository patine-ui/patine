import { StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { SEARCH_HEIGHT } from '@/core/core.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { INACTIVE_TAB_OPACITY, SECTION_HEADER_HEIGHT, TAB_INDICATOR_WIDTH, TONE_POPOVER_PADDING } from './emoji.constants';

export const styles = StyleSheet.create({
  inactiveTab: { opacity: INACTIVE_TAB_OPACITY },
  fillArea: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  popoverPad: { padding: TONE_POPOVER_PADDING },
  flex: { flex: 1 },
  /** Its height, or what a short screen leaves the sheet: the grid scrolls in less. */
  inSheet: { flexShrink: 1 },
  row: { flexDirection: 'row' },
  header: { flexDirection: 'row', alignItems: 'center' },
  toneButton: { alignItems: 'center', justifyContent: 'center' },
  toneButtonText: { fontSize: 20 },
  toneMenu: { flexDirection: 'row', justifyContent: 'space-around', padding: 4, marginTop: 6 },
  toneOption: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  toneOptionText: { fontSize: 22 },
  tonePopover: { position: 'absolute', flexDirection: 'row', borderWidth: StyleSheet.hairlineWidth },
  bar: { flexDirection: 'row', marginTop: 6 },
  barTop: { borderBottomWidth: StyleSheet.hairlineWidth },
  barBottom: { borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  tabIcon: { fontSize: 18 },
  tabMarker: { position: 'absolute', alignItems: 'center' },
  tabIndicator: { width: TAB_INDICATOR_WIDTH, height: 3, borderRadius: 2 },
  tabIndicatorTop: { bottom: 0 },
  tabIndicatorBottom: { top: 0 },
  sectionHeader: { height: SECTION_HEADER_HEIGHT, justifyContent: 'flex-end', paddingHorizontal: 4, paddingBottom: 6 },
  cell: { alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center' },
});

/** The picker's header, category bar, tabs and skin-tone menus in the theme's colours. */
export const themed = createStyles((t) => ({
  container: { backgroundColor: t.colors.background },
  list: { paddingHorizontal: t.spacing.xs },
  empty: { padding: t.spacing.xl },
  bar: { borderColor: t.colors.border },
  tab: { borderRadius: t.radius.sm },
  indicatorOn: { backgroundColor: t.colors.primaryText },
  header: { paddingHorizontal: t.spacing.sm, paddingTop: t.spacing.sm, gap: t.spacing.sm },
  toneButton: { width: SEARCH_HEIGHT, height: SEARCH_HEIGHT, backgroundColor: t.colors.surface, borderRadius: t.radius.md },
  toneMenu: { marginHorizontal: t.spacing.sm, backgroundColor: t.colors.surface, borderRadius: t.radius.md },
  toneOption: { borderRadius: t.radius.sm },
  toneOn: { backgroundColor: t.colors.primaryMuted },
  popover: { backgroundColor: t.colors.sheet, borderColor: t.colors.border, borderRadius: t.radius.md, boxShadow: t.shadows.lg },
  cell: { borderRadius: t.radius.sm },
}));
