import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { GLYPH } from './image.constants';

export const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  // A picture from the app itself comes with a size of its own, which wins over the four sides unless these are said.
  picture: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  glyph: { width: GLYPH.width, height: GLYPH.height, borderRadius: GLYPH.inset, borderWidth: GLYPH.stroke },
  sun: { position: 'absolute', top: GLYPH.inset, end: GLYPH.inset, width: GLYPH.sun, height: GLYPH.sun, borderRadius: GLYPH.sun / 2 },
  layer: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const themed = createStyles((t) => ({
  frame: { backgroundColor: t.colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: t.colors.border },
  glyph: { borderColor: t.colors.textSecondary },
  sun: { backgroundColor: t.colors.textSecondary },
}));
