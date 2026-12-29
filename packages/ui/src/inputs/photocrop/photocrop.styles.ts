import { StyleSheet, type ViewStyle } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { CROP_LOOK } from './photocrop.constants';
import type { CropSizePixels } from './photocrop.types';

const { tick } = CROP_LOOK;

export const styles = StyleSheet.create({
  root: { alignSelf: 'stretch', alignItems: 'center' },
  card: { alignSelf: 'center', width: '100%', maxWidth: CROP_LOOK.card, padding: 24, alignItems: 'center' },
  column: { alignSelf: 'stretch', alignItems: 'center', gap: 16 },
  row: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'center', gap: 32 },
  box: { alignItems: 'center', justifyContent: 'center' },
  stage: { overflow: 'hidden' },
  picture: { position: 'absolute' },
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  // Past the edges, where a blur would fade into what is behind it.
  backdrop: { transform: [{ scale: 1.25 }] },
  zoom: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hairline: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  words: { gap: 6 },
  side: { flex: 1, minWidth: 0, alignSelf: 'stretch', gap: 18 },
  below: { alignSelf: 'center', width: '100%', alignItems: 'center', gap: 14, maxWidth: CROP_LOOK.narrow, paddingHorizontal: 16 },
  full: { alignSelf: 'stretch' },
  spring: { flex: 1 },
  previewBlock: { gap: 8 },
  previews: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  // Where both words don't fit whole, one stands over the other, the main one first.
  pair: { flexDirection: 'row', flexWrap: 'wrap-reverse', gap: 10, alignSelf: 'stretch' },
  endPair: { flexDirection: 'row', flexWrap: 'wrap-reverse', justifyContent: 'flex-end', gap: 10 },
  // Equal while both words fit, and the longer one's button is the wider where they don't.
  half: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto' },
  ruler: { alignSelf: 'stretch', gap: 6 },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  ticks: { height: tick.height, overflow: 'hidden' },
  tick: { position: 'absolute', bottom: 0, left: '50%', width: 2, marginLeft: -1, height: tick.short, borderRadius: 1 },
  long: { height: tick.long },
  needle: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    width: 3,
    marginLeft: -1.5,
    height: tick.needle,
    borderRadius: 2,
  },
  third: { position: 'absolute', opacity: 0.55 },
  across: { left: 0, right: 0, height: 1 },
  down: { top: 0, bottom: 0, width: 1 },
  first: { top: '33.33%' },
  second: { top: '66.66%' },
  firstDown: { left: '33.33%' },
  secondDown: { left: '66.66%' },
  warning: { alignSelf: 'stretch', flexDirection: 'row', gap: 12, padding: 14 },
  warningWords: { flex: 1, gap: 2 },
  tint: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.14 },
});

export const themed = createStyles((t) => ({
  card: { backgroundColor: t.colors.surface, borderColor: t.colors.border, borderWidth: 1, borderRadius: t.radius.lg },
  stage: { borderRadius: t.radius.lg, backgroundColor: t.colors.media },
  veil: { borderColor: t.colors.scrim },
  rim: { borderColor: t.colors.onMedia },
  line: { backgroundColor: t.colors.onMedia },
  lit: { backgroundColor: t.colors.primaryText },
  unlit: { backgroundColor: t.colors.outline },
  warning: { borderRadius: t.radius.md, overflow: 'hidden' },
  tint: { backgroundColor: t.colors.warning },
  // A picture as light as the page still has an edge.
  hairline: { borderWidth: 1, borderColor: t.colors.border },
}));

/** Where the window lies in the stage, the veil outside its round or soft corner, which is its border, and the ring along it. */
export const stageStyles = (stage: CropSizePixels, window: CropSizePixels, corner: number) => {
  const reach = Math.max(stage.width, stage.height);
  const left = (stage.width - window.width) / 2;
  const top = (stage.height - window.height) / 2;
  return {
    window: { position: 'absolute', top, left, ...window } as ViewStyle,
    around: {
      position: 'absolute',
      top: top - reach,
      left: left - reach,
      width: window.width + reach * 2,
      height: window.height + reach * 2,
      borderWidth: reach,
      borderRadius: corner + reach,
    } as ViewStyle,
    ring: { borderWidth: CROP_LOOK.ring, borderRadius: corner } as ViewStyle,
  };
};

/** The crop window made `width` wide: a clip, and the window at its own size scaled into it. */
export const previewStyles = (width: number, window: CropSizePixels, radius: number) => {
  const scale = width / window.width;
  return {
    clip: { width, height: window.height * scale, borderRadius: radius, overflow: 'hidden' } as ViewStyle,
    window: {
      position: 'absolute',
      left: (width - window.width) / 2,
      top: (window.height * scale - window.height) / 2,
      ...window,
      transform: [{ scale }],
    } as ViewStyle,
  };
};

export const rounded = (borderRadius: number): ViewStyle => ({
  borderRadius,
});

export const sized = ({ width, height }: CropSizePixels): ViewStyle => ({
  width,
  height,
});

/** A tick's place on the ruler, `offset` points from the needle, fading toward the ends. */
export const tickAt = (offset: number, fade: number) =>
  ({
    transform: [{ translateX: offset }],
    opacity: fade,
  }) as ViewStyle;
