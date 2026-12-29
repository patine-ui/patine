import { StyleSheet, type ViewStyle } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { cs } from '@/core/core.styles';

/** The chevron drawn with views: two sides of a turned square. Marks like it take `cs.ltr`, as a phone swaps a left and a right border right to left. */
export const CHEVRON_SIZE = 8;

import { CLOSE_MARK, DISCLOSURE_CHEVRON, SEARCH_HEIGHT, SEARCH_ICON_SIZE } from '@/core/core.constants';
import { createStyles } from '@/core/theme/theme.utils';

export const styles = StyleSheet.create({
  searchContainer: { justifyContent: 'center' },
  /** Android pads an input by itself, which leaves large text no room in a set height. */
  searchInput: { borderWidth: 1, paddingVertical: 0 },
  searchIconBox: { position: 'absolute' },
  chevronMark: { ...cs.ltr, width: CHEVRON_SIZE, height: CHEVRON_SIZE, borderTopWidth: 2, borderRightWidth: 2, borderRadius: 1 },
  chevronForward: { transform: [{ rotate: '45deg' }] },
  chevronBack: { transform: [{ rotate: '-135deg' }] },
  closeMark_sm: { width: CLOSE_MARK.sm, height: CLOSE_MARK.sm, alignItems: 'center', justifyContent: 'center' },
  closeMark_md: { width: CLOSE_MARK.md, height: CLOSE_MARK.md, alignItems: 'center', justifyContent: 'center' },
  closeBar_sm: { position: 'absolute', width: CLOSE_MARK.sm * Math.SQRT2, height: CLOSE_MARK.stroke, borderRadius: 1 },
  closeBar_md: { position: 'absolute', width: CLOSE_MARK.md * Math.SQRT2, height: CLOSE_MARK.stroke, borderRadius: 1 },
  closeBarDown: { transform: [{ rotate: '45deg' }] },
  closeBarUp: { transform: [{ rotate: '-45deg' }] },
  /** One half of a ring of ink: a window half as wide, and a half circle that turns behind it. A ring with two sides coloured is one, a quarter turn askew. */
  inkHalf: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
  inkArc: { position: 'absolute', top: 0, borderLeftColor: 'transparent', borderBottomColor: 'transparent' },
  inkCap: { position: 'absolute' },
  outlinePart: { position: 'absolute' },
  gridMarker: { position: 'absolute' },
  hidden: { opacity: 0 },
  checkMark: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  /** The Checkbox's check: two sides of a turned box. */
  checkArms: {
    ...cs.ltr,
    width: 7,
    height: 12,
    borderRightWidth: 2.2,
    borderBottomWidth: 2.2,
    marginTop: -3,
    transform: [{ rotate: '42deg' }],
  },
  /** Left to right always: the lens would move away from its handle. */
  searchIcon: { ...cs.ltr, width: SEARCH_ICON_SIZE, height: SEARCH_ICON_SIZE },
  searchLens: { width: 11, height: 11, borderRadius: 6, borderWidth: 1.6 },
  searchHandle: { position: 'absolute', left: 10.4, top: 8.7, width: 1.6, height: 5, borderRadius: 1, transform: [{ rotate: '-45deg' }] },
  choiceRow: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH_TARGET },
  choiceRowReverse: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  choiceText: { flexShrink: 1, gap: 2 },
  disclosureLabel: { flex: 1 },
  disclosureIcon: { minWidth: 20, minHeight: 20, alignItems: 'center', justifyContent: 'center' },
  /** Two sides of a square turned 45°: a chevron pointing down, nudged up to sit centred. */
  disclosureChevron: {
    ...cs.ltr,
    width: DISCLOSURE_CHEVRON.size,
    height: DISCLOSURE_CHEVRON.size,
    borderRightWidth: DISCLOSURE_CHEVRON.stroke,
    borderBottomWidth: DISCLOSURE_CHEVRON.stroke,
    marginTop: -DISCLOSURE_CHEVRON.size / 2,
    transform: [{ rotate: '45deg' }],
  },
});

export const outlineSideInk = (color: string): ViewStyle => ({ backgroundColor: color });

/** A ring with one side coloured is a quarter of one. The colour comes after the clear ones, so it wins on the web. */
export const outlineArcInk = (stroke: number, color: string): ViewStyle => ({
  borderWidth: stroke,
  borderColor: 'transparent',
  borderTopColor: color,
});

export const themed = createStyles((t) => {
  const iconStart = t.spacing.md;
  return {
    // The hover tint gets room around the text, and the negative margin keeps the label in line with the content around it.
    choiceRow: {
      gap: t.spacing.md,
      borderRadius: t.radius.md,
      paddingHorizontal: t.spacing.sm,
      paddingVertical: t.spacing.xs,
      marginHorizontal: -t.spacing.sm,
    },
    disclosureChevron: { borderColor: t.colors.textSecondary },
    search: {
      height: SEARCH_HEIGHT,
      backgroundColor: t.colors.background,
      borderColor: t.colors.outline,
      borderRadius: t.radius.md,
      paddingStart: iconStart + SEARCH_ICON_SIZE + t.spacing.sm,
      paddingEnd: t.spacing.md,
    },
    searchIcon: { start: iconStart },
  };
});

/** The side of the box the check is drawn in. */
export const CHECK_SIZE = 18;

/** The check drawn larger, its line and all. */
export const checkOf = (size: number): { box: ViewStyle; arms: ViewStyle } => {
  const k = size / CHECK_SIZE;
  const { width, height, borderRightWidth, borderBottomWidth, marginTop } = styles.checkArms;
  return {
    box: { width: size, height: size },
    arms: {
      width: width * k,
      height: height * k,
      borderRightWidth: borderRightWidth * k,
      borderBottomWidth: borderBottomWidth * k,
      marginTop: marginTop * k,
    },
  };
};
