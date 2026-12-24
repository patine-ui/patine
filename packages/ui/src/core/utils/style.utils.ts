import type { TextStyle, ViewStyle } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

/** A fill in a runtime colour: an app's or a data colour, never a theme one (those go through createStyles). */
export const fillOf = (color: string): ViewStyle => ({ backgroundColor: color });

/** A stroke in a runtime colour. */
export const strokeOf = (color: string): ViewStyle => ({ borderColor: color });

/** Text in a runtime colour. */
export const inkOf = (color: string): TextStyle => ({ color });

/** A runtime height. */
export const heightOf = (height: number): ViewStyle => ({ height });

/** A runtime width or height, by name, such as a carousel slide along its axis. */
export const extentOf = (axis: 'width' | 'height', size: number): ViewStyle => ({ [axis]: size });

/** A square of the given side. */
export const squareOf = (side: number) => ({
  width: side,
  height: side,
});

/** Text at a runtime size, with room for tall glyphs such as emoji. */
export const fontSizeOf = (fontSize: number): TextStyle => ({
  fontSize,
  lineHeight: fontSize * 1.2,
});

/** The style key that keeps a place measured from the left edge there: see `fromLeft`. */
export const leftKey = (rtl: boolean) => (rtl && !IS_WEB ? 'end' : 'left');

/** The style key an animated place is measured from the start by: a value animated in the browser is written as plain CSS, which has no `start`. */
export const startKey = (rtl: boolean) => (IS_WEB ? (rtl ? 'right' : 'left') : 'start');

/**
 * A place measured from the left edge, kept there right to left. Where the device itself runs right to left, React Native
 * reads `left` as the right edge; `end`, which is the left one there, it leaves alone. Browsers never swap `left`.
 */
export const fromLeft = <S extends { left: unknown }>(
  { left, ...place }: S,
  rtl: boolean
): Omit<S, 'left'> & ({ left: S['left'] } | { end: S['left'] }) => (rtl && !IS_WEB ? { ...place, end: left } : { ...place, left });
