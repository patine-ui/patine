import { StyleSheet, type ViewStyle } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { PHOTO_LOOK } from './photofield.constants';

export const styles = StyleSheet.create({
  field: { alignItems: 'center', alignSelf: 'stretch' },
  bare: { alignSelf: 'stretch' },
  card: { alignSelf: 'center', width: '100%', maxWidth: PHOTO_LOOK.card, padding: 24 },
  column: { alignItems: 'center', gap: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 32 },
  box: { alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  picture: { position: 'absolute' },
  dashed: { borderWidth: PHOTO_LOOK.ring, borderStyle: 'dashed', backgroundColor: 'transparent' },
  desaturate: { mixBlendMode: 'saturation' },
  edge: { position: 'absolute', left: 0, right: 0, height: PHOTO_LOOK.edge + 2, borderTopWidth: 1, borderBottomWidth: 1 },
  status: { alignItems: 'center', gap: 10, minHeight: 82 },
  sideStatus: { flex: 1, minWidth: 0, alignItems: 'flex-start', gap: 14 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  actionsStart: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  previews: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  disabled: { opacity: PHOTO_LOOK.disabled },
});

export const themed = createStyles((t) => ({
  // A picture as light as the page still has an edge.
  hairline: { borderWidth: 1, borderColor: t.colors.border },
  card: { backgroundColor: t.colors.surface, borderColor: t.colors.border, borderWidth: 1, borderRadius: t.radius.lg },
  held: { borderColor: t.colors.primaryText, borderStyle: 'dashed', backgroundColor: t.colors.primaryMuted },
  empty: { borderColor: t.colors.outline },
  over: { borderColor: t.colors.primaryText },
  drain: { backgroundColor: t.colors.media },
  dim: { backgroundColor: t.colors.scrim },
  edge: { backgroundColor: t.colors.primary, borderColor: t.colors.onMedia },
  // A ring of whatever is behind keeps a button apart from the picture under it.
  onPage: { borderWidth: 3, borderColor: t.colors.background },
  onCard: { borderWidth: 3, borderColor: t.colors.surface },
}));

/** Where the edge line starts: just under the picture. */
export const below = (top: number): ViewStyle => ({
  top,
});

/** A side by itself. */
export const squareOf = (side: number): ViewStyle => ({
  width: side,
  height: side,
});

/** Buttons on the photo's edge, low on both sides, or one at the lower end. `corner`: the photo's own corner radius. */
export const edgePlaces = (size: number, corner: number) => {
  // How far from the middle, along each axis, the edge is on the diagonal: a circle's, or a soft square's corner.
  const out = size / 2 - corner * (1 - Math.SQRT1_2);
  const half = PHOTO_LOOK.button / 2;
  const top = size / 2 + out - half;
  const at = (start: number): ViewStyle => ({
    position: 'absolute',
    top,
    start,
  });
  return {
    pair: [at(size / 2 - out - half), at(size / 2 + out - half)],
    corner: at(size / 2 + out - half),
  };
};
