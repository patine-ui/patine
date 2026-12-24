import { Platform, StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { BUTTON_GAP, SIGNATURE_LOOK } from './signature.constants';

export const styles = StyleSheet.create({
  surface: { overflow: 'hidden', flexGrow: 1 },
  canvas: { ...StyleSheet.absoluteFill },
  segment: { position: 'absolute' },
  drawable: Platform.select({ web: { cursor: 'crosshair', touchAction: 'none' } as object, default: {} }),
  baseline: { position: 'absolute', left: 24, right: 24, bottom: 40, height: StyleSheet.hairlineWidth },
  cross: { position: 'absolute', start: 24, bottom: 50 },
  placeholderBox: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  /** Under the drawing, never over it: as tall as a touch target, and taller with larger text. */
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: BUTTON_GAP,
    paddingVertical: BUTTON_GAP,
    paddingHorizontal: BUTTON_GAP * 2,
  },
});

export const themed = createStyles((t) => {
  const look = SIGNATURE_LOOK;
  return {
    pad: {
      backgroundColor: t.colors[look.fill],
      borderRadius: t.radius[look.radius],
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors[look.borderColor],
    },
    baseline: { backgroundColor: t.colors.textDisabled },
  };
});
