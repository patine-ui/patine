import { StyleSheet } from 'react-native';

const LINE = 1.8;

export const marks = StyleSheet.create({
  box: { width: 18, height: 18 },
  knob: { position: 'absolute', top: 0.5, left: 6, width: 6, height: 4, borderWidth: LINE, borderRadius: 2 },
  lid: { position: 'absolute', top: 3.5, left: 1.5, width: 15, height: LINE, borderRadius: 1 },
  can: {
    position: 'absolute',
    top: 5,
    left: 3.5,
    width: 11,
    height: 12,
    borderWidth: LINE,
    borderTopWidth: 0,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  ring: { position: 'absolute', top: 2, left: 2, width: 14, height: 14, borderWidth: LINE, borderRadius: 7 },
  gap: { borderTopColor: 'transparent', transform: [{ rotate: '45deg' }] },
  head: { position: 'absolute', top: 1.5, left: 2.5, width: 5, height: 5, borderWidth: 0, borderLeftWidth: LINE, borderBottomWidth: LINE },
  bar: { position: 'absolute', top: 8.1, left: 2, width: 14, height: LINE, borderRadius: 1 },
  square: { position: 'absolute', top: 2, left: 2, width: 14, height: 14, borderWidth: LINE, borderRadius: 3.5 },
  wide: { position: 'absolute', top: 4.5, left: 1, width: 16, height: 9, borderWidth: LINE, borderRadius: 3 },
  sun: { position: 'absolute', top: 5.5, left: 5.5, width: 3, height: 3, borderRadius: 1.5 },
  hill: { position: 'absolute', top: 10.5, left: 7, width: 6, height: 3, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  stem: { position: 'absolute', top: 5, left: 8.1, width: LINE, height: 5, borderRadius: 1 },
  dot: { position: 'absolute', top: 11.5, left: 8.1, width: LINE, height: LINE, borderRadius: 1 },
  upright: { transform: [{ rotate: '90deg' }] },
});

const cameraOf = (size: number) => {
  const k = size / 18;
  return StyleSheet.create({
    box: { width: size, height: size },
    hump: {
      position: 'absolute',
      top: 1.5 * k,
      left: 5.5 * k,
      width: 7 * k,
      height: 4 * k,
      borderTopLeftRadius: 2 * k,
      borderTopRightRadius: 2 * k,
    },
    body: {
      position: 'absolute',
      top: 4 * k,
      left: 0.5 * k,
      width: 17 * k,
      height: 12.5 * k,
      borderWidth: LINE * k,
      borderRadius: 3.5 * k,
    },
    lens: { position: 'absolute', top: 7 * k, left: 5.75 * k, width: 6.5 * k, height: 6.5 * k, borderWidth: LINE * k, borderRadius: 4 * k },
  });
};

/** Drawn at its size, never scaled up: iOS stretches a small round border into a jagged one. */
export const camera = { small: cameraOf(18), large: cameraOf(50) };
