import { StyleSheet } from 'react-native';

import type { FlipPart } from './flip.types';

export const styles = StyleSheet.create({
  /** The finger is on what holds it: a browser drops a drag whose own element goes, and a face goes as soon as it is passed. */
  picture: { pointerEvents: 'none' },
  half: { flex: 1, overflow: 'hidden' },
  shade: StyleSheet.absoluteFill,
});

/** Each half turns about the line between them. */
export const hinges = StyleSheet.create({
  top: { transformOrigin: 'center bottom' },
  bottom: { transformOrigin: 'center top' },
});

/** The box of a half, and the whole face in it, by the face's height. */
export const flipBoxes = (height: number) => {
  const across = { position: 'absolute', start: 0, end: 0 } as const;
  // Its corners cut the shade over it too.
  const face = { ...across, height, overflow: 'hidden' } as const;
  const place = { ...across, height: height / 2 };
  return {
    root: { height },
    whole: { ...face, top: 0 },
    place: { top: { ...place, top: 0 }, bottom: { ...place, top: height / 2 } } satisfies Record<FlipPart, object>,
    face: { top: { ...face, top: 0 }, bottom: { ...face, top: -height / 2 } } satisfies Record<FlipPart, object>,
  };
};
