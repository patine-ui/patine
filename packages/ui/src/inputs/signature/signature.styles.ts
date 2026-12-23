import { Platform, StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { SIGNATURE_LOOK } from './signature.constants';

export const styles = StyleSheet.create({
  pad: { overflow: 'hidden' },
  canvas: { ...StyleSheet.absoluteFill },
  segment: { position: 'absolute' },
  drawable: Platform.select({ web: { cursor: 'crosshair', touchAction: 'none' } as object, default: {} }),
  baseline: { position: 'absolute', left: 24, right: 24, bottom: 40, height: StyleSheet.hairlineWidth },
  cross: { position: 'absolute', start: 24, bottom: 50 },
  placeholderBox: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  buttons: { position: 'absolute', top: 8, end: 8, flexDirection: 'row', gap: 4 },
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
