import { StyleSheet, type ViewStyle } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { PHOTO_LOOK } from './photofield.constants';

export const styles = StyleSheet.create({
  field: { alignItems: 'center', alignSelf: 'stretch', gap: 20 },
  layer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  picture: { position: 'absolute' },
  dashed: { borderWidth: PHOTO_LOOK.ring, borderStyle: 'dashed', backgroundColor: 'transparent' },
  desaturate: { mixBlendMode: 'saturation' },
  edge: { position: 'absolute', left: 0, right: 0, height: PHOTO_LOOK.edge },
  status: { alignItems: 'center', gap: 10, minHeight: 82 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  cropper: { alignSelf: 'stretch', alignItems: 'center', gap: 14 },
  stageBox: { alignSelf: 'stretch', maxWidth: PHOTO_LOOK.stage, alignItems: 'center' },
  stage: { overflow: 'hidden', direction: 'ltr' },
  zoom: { alignSelf: 'stretch' },
  pair: { flexDirection: 'row', gap: 10, alignSelf: 'stretch' },
  half: { flex: 1 },
  disabled: { opacity: PHOTO_LOOK.disabled },
});

export const themed = createStyles((t) => ({
  empty: { borderColor: t.colors.border },
  over: { borderColor: t.colors.primaryText },
  drain: { backgroundColor: t.colors.media },
  dim: { backgroundColor: t.colors.scrim },
  edge: { backgroundColor: t.colors.primary },
  stage: { borderRadius: t.radius.lg, backgroundColor: t.colors.media },
  round: { borderRadius: t.radius.full },
  softened: { borderRadius: t.radius.md },
  veil: { borderColor: t.colors.scrim },
  rim: { borderColor: t.colors.onMedia },
}));

/** Where the edge line starts: just under the picture. */
export const below = (top: number): ViewStyle => ({ top });

/** A side by itself, and the box centred in the field with it. */
export const squareOf = (side: number): ViewStyle => ({
  width: side,
  height: side,
});

/** The window in the middle of the stage, and the veil round it, which is its border. */
export const stageStyles = (stage: number, round: boolean, corner: number) => {
  const side = stage - PHOTO_LOOK.rim * 2;
  return {
    window: { position: 'absolute', top: PHOTO_LOOK.rim, left: PHOTO_LOOK.rim, width: side, height: side } as ViewStyle,
    around: {
      position: 'absolute',
      top: PHOTO_LOOK.rim - stage,
      left: PHOTO_LOOK.rim - stage,
      width: side + stage * 2,
      height: side + stage * 2,
      borderWidth: stage,
      borderRadius: round ? side / 2 + stage : corner + stage,
    } as ViewStyle,
    ring: { borderWidth: PHOTO_LOOK.ring, borderRadius: round ? side / 2 : corner } as ViewStyle,
  };
};
