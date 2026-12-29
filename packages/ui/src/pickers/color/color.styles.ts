import { Platform, StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { KNOB_SIZE } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { createStyles } from '@/core/theme/theme.utils';
import { CHECKER_DARK, CHECKER_LIGHT, CHECKER_SIZE, PAD_THUMB_SIZE } from './color.constants';

/** The thumbs ring the colour in white, so it shows on any colour. */
const thumb = {
  position: 'absolute',
  borderWidth: 3,
} as const;

export const styles = StyleSheet.create({
  checkerLight: { backgroundColor: CHECKER_LIGHT },
  checkerDark: { backgroundColor: CHECKER_DARK },
  row: { flexDirection: 'row' },
  column: { flexDirection: 'column' },
  center: { alignItems: 'center', justifyContent: 'center' },
  fill: { flex: 1 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap' },
  swatch: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  slider: {
    height: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    ...cs.grab,
    ...Platform.select({ web: { touchAction: 'pan-y' } as object, default: {} }),
  },
  rail: { justifyContent: 'center' },
  track: { ...StyleSheet.absoluteFill, flexDirection: 'row', overflow: 'hidden' },
  sliderThumb: {
    ...thumb,
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    marginLeft: -KNOB_SIZE / 2,
  },
  // Every way is the pad's: a browser that scrolled the page would take the drag away.
  pad: { overflow: 'hidden', ...Platform.select({ web: { touchAction: 'none' } as object, default: {} }) },
  layer: { ...StyleSheet.absoluteFill },
  layerRow: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  layerColumn: { ...StyleSheet.absoluteFill, flexDirection: 'column' },
  padThumb: {
    ...thumb,
    width: PAD_THUMB_SIZE,
    height: PAD_THUMB_SIZE,
    borderRadius: PAD_THUMB_SIZE / 2,
    marginLeft: -PAD_THUMB_SIZE / 2,
    marginTop: -PAD_THUMB_SIZE / 2,
  },
  checker: { ...StyleSheet.absoluteFill, flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' },
  checkerCell: { width: CHECKER_SIZE, height: CHECKER_SIZE },
  hexField: { justifyContent: 'center' },
  /** Without Android's own padding, which leaves large text no room. */
  hexInput: { height: MIN_TOUCH_TARGET, borderWidth: 1, paddingVertical: 0 },
  hexButton: { position: 'absolute', end: 4, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  /** Over the copy icon, whose place it takes. */
  copied: { position: 'absolute' },
  preview: { width: 36, height: 36, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth },
  iconButton: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  fieldSwatch: { width: 20, height: 20, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  copyIcon: { width: 15, height: 15 },
  copyBack: { position: 'absolute', top: 0, left: 0, width: 10, height: 10, borderWidth: 1.5, borderRadius: 2 },
  copyFront: { position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderWidth: 1.5, borderRadius: 2 },
  dropperIcon: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '45deg' }] },
  dropperBulb: { width: 6, height: 6, borderRadius: 3 },
  dropperBody: { width: 4, height: 7, borderWidth: 1.5, borderTopWidth: 0 },
  dropperTip: { width: 1.5, height: 3 },
});

/** The thumbs' ring, in the theme's knob color so they show on any color. */
export const knobStyles = createStyles((t) => ({
  ring: { borderColor: t.colors.knob },
}));

/** The picker's frames, inputs and buttons in the theme's corners, borders and spacing. */
export const themed = createStyles((t) => ({
  iconButton: { borderRadius: t.radius.full, backgroundColor: t.colors.surface },
  small: { borderRadius: t.radius.sm, borderColor: t.colors.border },
  large: { borderRadius: t.radius.md, borderColor: t.colors.border },
  shadow: { boxShadow: t.shadows.sm },
  border: { borderColor: t.colors.border },
  swatchGap: { gap: t.spacing.sm },
  hexInput: { borderRadius: t.radius.md, borderColor: t.colors.outline, backgroundColor: t.colors.background, paddingStart: t.spacing.md },
  hexPad: { paddingEnd: t.spacing.md },
  hexPadCopy: { paddingEnd: MIN_TOUCH_TARGET },
}));
