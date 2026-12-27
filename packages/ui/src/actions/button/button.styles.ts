import { StyleSheet } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { RELIEF } from '@/core/theme/kit.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { BUTTON_LOOK, BUTTON_VARIANT, MARK_SIZE } from './button.constants';
import { getButtonColors } from './button.utils';
import { COPY_MARK, FAB_SIZE } from './link.constants';
import { TOGGLE_LOOK, TOGGLE_VARIANT } from './toggle.constants';
import { getToggleColors } from './toggle.utils';

export const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  // A one-line label clips its overflow. At 1x, rounding can cut a glyph's overhang at the start edge (the last letter in
  // RTL); a pixel of padding each side keeps it inside the clip. No negative margin to give it back: the button sizes the
  // label by its margin box, so the padding would come out of the text's room and every label would get an ellipsis.
  label: { textAlign: 'center', paddingHorizontal: 1 },
  /** Holds every state's content, so the button is as wide as the widest and never moves between them. */
  status: { flexShrink: 1, alignItems: 'center', justifyContent: 'center', minWidth: MARK_SIZE },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', maxWidth: '100%' },
  sizer: { height: 0, overflow: 'hidden' },
  /** As wide as the widest state with a label, in the middle: their marks all stand at its start. */
  anchorBox: { alignItems: 'center' },
  anchor: { flexGrow: 1, maxWidth: '100%' },
  word: { flexShrink: 1 },
  anchored: { justifyContent: 'flex-start' },
  /** Its strokes are placed from the left, and a check isn't mirrored right to left. The browser never swaps `left`. */
  mark: {
    width: MARK_SIZE,
    height: MARK_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    ...(IS_WEB ? null : { direction: 'ltr' as const }),
  },
  sheet: {
    position: 'absolute',
    width: COPY_MARK.sheet,
    height: COPY_MARK.sheet,
    borderRadius: COPY_MARK.radius,
    borderWidth: COPY_MARK.stroke,
  },
  sheetFront: { left: COPY_MARK.inset, top: COPY_MARK.inset + COPY_MARK.offset },
  /** Only the two sides that show past the sheet in front. */
  sheetBehind: {
    left: COPY_MARK.inset + COPY_MARK.offset,
    top: COPY_MARK.inset,
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  /** The label's own color, thin, is the ground of its icon. */
  socket: { alignItems: 'center', justifyContent: 'center' },
  hollow: { ...StyleSheet.absoluteFill, borderRadius: 9999, opacity: 0.12 },
  underline: { textDecorationLine: 'underline' },
  fab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  groupRow: { flexDirection: 'row', alignItems: 'center' },
  groupColumn: { flexDirection: 'column', alignItems: 'stretch' },
  fabIcon_sm: { minWidth: FAB_SIZE.sm.icon, alignItems: 'center' },
  fabIcon_md: { minWidth: FAB_SIZE.md.icon, alignItems: 'center' },
  fabIcon_lg: { minWidth: FAB_SIZE.lg.icon, alignItems: 'center' },
});

/** Each variant's fill, border and text in the theme's colors, and the button's corners, gap and lift. */
export const buttonStyles = createStyles((t) => {
  const look = BUTTON_LOOK;
  return {
    root: { gap: t.spacing.sm, borderRadius: t.radius.md < look.pillFrom ? t.radius.md : t.radius[look.radius] },
    content: { gap: t.spacing.sm },
    raised: { boxShadow: t.shadows[look.shadow] },
    relief: { boxShadow: `${RELIEF.face}, ${t.shadows[look.shadow]}` },
    ...Object.fromEntries(
      Object.values(BUTTON_VARIANT).flatMap((variant) => {
        const colors = getButtonColors(t.colors, variant);
        return [
          [variant, { backgroundColor: colors.background, borderColor: colors.border }],
          [`${variant}Label`, { color: colors.text }],
        ];
      })
    ),
  };
});

/** A link's underline at rest, a step behind its text, and its corners while the focus ring is on. */
export const linkStyles = createStyles((t) => ({
  quiet: { textDecorationColor: t.colors.outline },
  focused: { borderRadius: t.spacing.xs },
}));

export const fabStyles = createStyles((t) => ({
  root: { gap: t.spacing.sm, backgroundColor: t.colors.primary, boxShadow: t.shadows.lg },
  extended: { paddingHorizontal: t.spacing.lg },
  label: { color: t.colors.onPrimary },
}));

export const groupStyles = createStyles((t) => ({
  dividerTop: { borderTopColor: t.colors.fillDivider },
  dividerStart: { borderStartColor: t.colors.fillDivider },
  apart: { gap: t.spacing.xs },
}));

/** A toggle's fill, border and text for each variant, pressed and not: `default_on`, `outline_off`… */
export const toggleStyles = createStyles((t) =>
  Object.fromEntries(
    Object.values(TOGGLE_VARIANT).flatMap((variant) =>
      [true, false].flatMap((pressed) => {
        const colors = getToggleColors(t.colors, TOGGLE_LOOK, variant, pressed);
        const key = `${variant}_${pressed ? 'on' : 'off'}`;
        return [
          [key, { backgroundColor: colors.background, borderColor: colors.border }],
          [`${key}_label`, { color: colors.text }],
        ];
      })
    )
  )
);
