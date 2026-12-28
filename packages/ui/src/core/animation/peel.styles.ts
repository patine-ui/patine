import { StyleSheet, type ViewStyle } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import type { Peel } from './peel.types';
import { marginOf } from './peel.utils';

/** How far an open sheet's corner moves back toward flat under a mouse. */
export const FLAP_GIVE = 10;

/** A browser scrolls a field into view as it is typed in, inside a box with `hidden` too, and the sheet went with it. */
const CUT: ViewStyle = { overflow: IS_WEB ? ('clip' as ViewStyle['overflow']) : 'hidden' };

export const styles = StyleSheet.create({
  /** The front, folded or not, keeps its own corners. */
  cut: CUT,
  fill: { position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 },
  above: { zIndex: 1 },
  /** While a mouse is on it: the flap gives way under the mouse, which must not count as leaving it. */
  reach: { position: 'absolute', top: -FLAP_GIVE - 2, bottom: -FLAP_GIVE - 2, start: -FLAP_GIVE - 2, end: -FLAP_GIVE - 2 },
  grab: { position: 'absolute', top: 0, start: 0, zIndex: 2 },
});

export const cornersOf = (borderRadius: number): ViewStyle => ({ borderRadius });

/** A box `out` past what is in it on every side, which takes up no more room for that: the front keeps its natural height inside. */
const around = (out: number): ViewStyle => ({
  margin: -out,
  padding: out,
  ...CUT,
});

/** Every runtime size of the layers, from the sheet's own. */
export const layersOf = ({ width, height, corner, reveal, grab, still }: Peel['sheet']) => {
  const out = marginOf({ width, height });
  const top = corner === 'top-end';
  const sheet: ViewStyle = { position: 'absolute', width, height };
  const edge: ViewStyle = top ? { top: 0 } : { bottom: 0 };
  return {
    /**
     * A browser counts the turned box as something to scroll to, though nothing of it is seen. This stops it at the two edges the corner
     * is on, where a page grows; past the other two the folded part shows, and is seen.
     */
    window: IS_WEB
      ? ({
          ...CUT,
          marginStart: -width,
          paddingStart: width,
          ...(top ? { marginBottom: -height / 2, paddingBottom: height / 2 } : { marginTop: -height, paddingTop: height }),
        } as ViewStyle)
      : undefined,
    clip: around(out),
    /** The clip once more, over the shade, for the finger. */
    clipOver: {
      ...sheet,
      ...around(out),
      width: width + 2 * out,
      height: height + 2 * out,
      start: IS_WEB ? width : 0,
      top: IS_WEB && !top ? height : 0,
    } as ViewStyle,
    /** In a clip: over the front. */
    inClip: { ...sheet, top: out, start: out } as ViewStyle,
    /** In the window: over the sheet. */
    over: { ...sheet, start: IS_WEB ? width : 0, top: IS_WEB && !top ? height : 0 } as ViewStyle,
    /** What is under, whole; with reduce motion only the part that would show. */
    band: still ? ({ position: 'absolute', start: 0, end: 0, height: Math.min(reveal, height), ...edge } as ViewStyle) : styles.fill,
    under: { ...sheet, start: 0, ...edge } as ViewStyle,
    grab: { width: grab, height: grab } as ViewStyle,
  };
};
