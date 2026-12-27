import { StyleSheet, type ViewStyle } from 'react-native';

import { cs } from '@/core/core.styles';
import { createStyles } from '@/core/theme/theme.utils';
import { APPSHELL_LOOK } from './appshell.constants';

const LOOK = APPSHELL_LOOK;
const GLYPH_STROKE = 1.5;

export const styles = StyleSheet.create({
  // Grows without a basis of 0, so an app can give it a height of its own.
  root: { flexGrow: 1, flexShrink: 1, minHeight: 0, overflow: 'hidden' },
  body: { flex: 1, flexDirection: 'row', minHeight: 0 },
  bodyEnd: { flexDirection: 'row-reverse' },
  main: { flex: 1, minWidth: 0 },
  /** The column clips its rows as it closes over their labels. */
  column: { height: '100%', overflow: 'hidden', flexShrink: 0 },
  sidebar: { flex: 1, padding: LOOK.padding },
  scroll: { flexGrow: 1, flexShrink: 1 },
  scrollContent: { flexGrow: 1 },
  list: { flexGrow: 1 },
  gap: { flexGrow: 1, minHeight: LOOK.group.gap },
  menu: { gap: LOOK.rowGap },
  traveller: { position: 'absolute', start: 0, end: 0 },
  clip: { overflow: 'hidden' },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: LOOK.row.gap, paddingHorizontal: LOOK.row.padding, height: '100%' },
  rowText: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: LOOK.row.gap },
  rowFolds: { paddingEnd: 24 },
  rowLabel: { flex: 1, minWidth: 0 },
  rowNamed: {
    width: LOOK.row.named.size,
    height: LOOK.row.named.size,
    alignItems: 'center',
    justifyContent: 'center',
    gap: LOOK.row.named.gap,
  },
  nameText: { fontSize: LOOK.row.named.text, lineHeight: 13, letterSpacing: 0, maxWidth: LOOK.row.named.textWidth, textAlign: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  /** An amount reads left to right in any layout, or its minus would end up after it. */
  count: { flexShrink: 0, fontSize: 12, letterSpacing: 0, writingDirection: 'ltr' },
  badge: {
    minWidth: LOOK.badge.size,
    height: LOOK.badge.size,
    paddingHorizontal: LOOK.badge.padding,
    borderRadius: LOOK.badge.size / 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  badgeText: { lineHeight: undefined },
  badgeDot: { width: LOOK.badge.dot, height: LOOK.badge.dot, borderRadius: LOOK.badge.dot / 2, flexShrink: 0 },
  // From the icon's side, so it stays by the icon while the row's far end is still travelling.
  cornerRail: { position: 'absolute', top: 4, start: LOOK.action.rail - 2 - LOOK.badge.dot },
  cornerNamed: { position: 'absolute', top: 6, end: 10 },
  fold: {
    position: 'absolute',
    top: '50%',
    marginTop: -14,
  },
  foldButton: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  subRows: { paddingTop: LOOK.rowGap },
  accountText: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: LOOK.account.gap },
  accountNamed: { alignSelf: 'center', width: 44 },
  groupLabel: { flexDirection: 'row', alignItems: 'center', gap: 4, height: LOOK.group.label, paddingHorizontal: LOOK.row.padding },
  groupLabelBox: { borderRadius: 8, overflow: 'hidden' },
  groupGap: { marginTop: LOOK.group.gap },
  action: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden', flexShrink: 0 },
  actionFull: { marginTop: LOOK.action.above, marginBottom: LOOK.action.under },
  // The same room as the wide one, so the rows under it stay where they are.
  actionRail: {
    // As wide as the rail lets it, and a hairline more: a pill that closes into a circle.
    marginEnd: -StyleSheet.hairlineWidth,
    height: LOOK.action.rail,
    borderRadius: LOOK.action.rail / 2,
    marginTop: LOOK.action.above - 2,
    marginBottom: LOOK.action.under - 2,
  },
  actionNamed: { alignSelf: 'center', width: LOOK.action.rail, marginEnd: 0 },
  actionWord: { flexShrink: 1, minWidth: 0 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, height: LOOK.brand.height, paddingHorizontal: 6 },
  mark: {
    width: LOOK.brand.mark,
    height: LOOK.brand.mark,
    borderRadius: LOOK.brand.radius,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  account: { flexDirection: 'row', alignItems: 'center', gap: LOOK.account.gap, height: LOOK.account.height, paddingHorizontal: 6 },
  named: { paddingHorizontal: 12 },
  headerButton: {
    width: LOOK.header.button,
    height: LOOK.header.button,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBar: {
    height: LOOK.header.height,
    flexDirection: 'row',
    alignItems: 'center',
    gap: LOOK.header.gap,
    paddingStart: LOOK.header.start,
    paddingEnd: LOOK.header.end,
  },
  headerTitle: { flex: 1, minWidth: 0 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: LOOK.header.gap },
  heading: { margin: 0 },
  trigger: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  /** The picture is smaller than its target: this puts its edge on the page's margin. */
  picture: { marginStart: 8 },
  sheetLayer: { position: 'absolute', top: 0, bottom: 0, start: 0, end: 0, zIndex: 3, overflow: 'hidden' },
  panel: { position: 'absolute', top: 0, bottom: 0 },
  panelStart: { start: 0 },
  panelEnd: { end: 0 },
  bar: { position: 'absolute', start: 0, end: 0, bottom: 0, zIndex: 2 },
  fab: { position: 'absolute', end: LOOK.fabOffset, bottom: '100%', marginBottom: LOOK.fabOffset, zIndex: 1 },
  skip: { position: 'absolute', start: 12, top: 12, zIndex: 4, paddingHorizontal: 14, height: 44, justifyContent: 'center' },
  // Clipped to nothing, as `VisuallyHidden` is: Tab still reaches it.
  skipAway: { clip: 'rect(0 0 0 0)' } as ViewStyle,
  tip: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tipKeys: { marginStart: 10 },
  crumb: { fontWeight: '600' },
  tipCount: { opacity: 0.6, writingDirection: 'ltr' },
  subText: { fontSize: 15 },
  menuHeading: { paddingHorizontal: LOOK.row.padding, paddingTop: 6, paddingBottom: 4 },
  menuList: { maxHeight: 420 },

  glyph: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  glyphPanel: { width: 16.5, height: 16.5, borderRadius: 3.5, borderWidth: GLYPH_STROKE },
  glyphRule: { position: 'absolute', top: 0, bottom: 0, start: 4, width: GLYPH_STROKE },
  glyphArrow: {
    ...cs.ltr,
    position: 'absolute',
    top: 4.5,
    start: 7.8,
    width: 4.5,
    height: 4.5,
    borderTopWidth: GLYPH_STROKE,
    borderRightWidth: GLYPH_STROKE,
  },
  pointsRight: { transform: [{ translateX: -1 }, { rotate: '45deg' }] },
  pointsLeft: { transform: [{ translateX: 1 }, { rotate: '-135deg' }] },
  glyphMenu: { width: 18, gap: 4.5 },
  glyphBar: { height: 1.6, borderRadius: 1 },
  chevron: { width: LOOK.group.chevron, height: LOOK.group.chevron, alignItems: 'center', justifyContent: 'center' },
  chevronArms: {
    ...cs.ltr,
    width: 6,
    height: 6,
    borderRightWidth: GLYPH_STROKE,
    borderBottomWidth: GLYPH_STROKE,
    marginTop: -3,
    transform: [{ rotate: '45deg' }],
  },
  upDown: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center', gap: 4 },
  upArms: { ...cs.ltr, width: 5, height: 5, borderTopWidth: GLYPH_STROKE, borderLeftWidth: GLYPH_STROKE, transform: [{ rotate: '45deg' }] },
  downArms: {
    ...cs.ltr,
    width: 5,
    height: 5,
    borderRightWidth: GLYPH_STROKE,
    borderBottomWidth: GLYPH_STROKE,
    transform: [{ rotate: '45deg' }],
  },
});

export const themed = createStyles((t) => {
  const { row, badge, action, drawer, menu } = LOOK;
  const rows = Object.fromEntries(
    (['mouse', 'touch', 'drawer'] as const).flatMap((density) => {
      const { height, sub, icon } = row[density];
      return [
        [`${density}Row`, { height }],
        [`${density}Sub`, { height: sub }],
        [`${density}Icon`, { width: icon, height: icon }],
      ];
    })
  );
  const hairline = StyleSheet.hairlineWidth;
  return {
    ...rows,
    root: { backgroundColor: t.colors.background },
    column: { backgroundColor: t.colors[LOOK.background] },
    edgeEnd: { borderEndWidth: hairline, borderEndColor: t.colors.border },
    edgeStart: { borderStartWidth: hairline, borderStartColor: t.colors.border },
    row: { borderRadius: t.radius[row.radius], overflow: 'hidden' },
    marker: {
      borderRadius: t.radius[row.radius],
      backgroundColor: t.colors.sheet,
      borderWidth: hairline,
      borderColor: t.colors.border,
      boxShadow: t.shadows.xs,
    },
    badge: { backgroundColor: t.colors.primary },
    badgeText: { color: t.colors.onPrimary },
    // The ring cuts the dot out of the icon under it.
    corner: { boxShadow: `0 0 0 ${badge.ring}px ${t.colors[LOOK.background]}` },
    action: { backgroundColor: t.colors.primary },
    actionLabel: { color: t.colors.onPrimary },
    actionFull: { height: action.height, borderRadius: t.radius[row.radius] },
    actionDrawer: { height: action.drawer, borderRadius: t.radius.md },
    mark: { backgroundColor: t.colors.primary },
    account: { borderRadius: t.radius[row.radius] },
    rule: { height: hairline, backgroundColor: t.colors.border, marginVertical: 8, marginHorizontal: 6 },
    headerBar: { borderBottomWidth: hairline, borderBottomColor: t.colors.border },
    headerRule: { width: hairline, height: LOOK.header.rule, backgroundColor: t.colors.border, marginHorizontal: 4 },
    raised: { boxShadow: t.shadows.xl },
    drawerStart: { borderTopEndRadius: t.radius[drawer.radius], borderBottomEndRadius: t.radius[drawer.radius], overflow: 'hidden' },
    drawerEnd: { borderTopStartRadius: t.radius[drawer.radius], borderBottomStartRadius: t.radius[drawer.radius], overflow: 'hidden' },
    scrim: { backgroundColor: t.colors.backdrop },
    menu: { width: menu.width, padding: menu.padding, borderRadius: t.radius.md, marginTop: -8 },
    skip: { borderRadius: t.radius[row.radius], backgroundColor: t.colors.primary },
    glyphFill: { backgroundColor: t.colors.textSecondary },
    glyphLine: { borderColor: t.colors.textSecondary },
  };
});
