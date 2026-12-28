import { StyleSheet } from 'react-native';

const LINE = 1.8;

export const marks = StyleSheet.create({
  box: { width: 18, height: 18 },
  large: { transform: [{ scale: 2.8 }] },
  hump: { position: 'absolute', top: 1.5, left: 5.5, width: 7, height: 4, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  body: { position: 'absolute', top: 4, left: 0.5, width: 17, height: 12.5, borderWidth: LINE, borderRadius: 3.5 },
  lens: { position: 'absolute', top: 7, left: 5.75, width: 6.5, height: 6.5, borderWidth: LINE, borderRadius: 4 },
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
