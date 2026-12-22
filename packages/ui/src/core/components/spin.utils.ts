import type { ViewStyle } from 'react-native';

/** One turn, in ms. */
export const SPIN_MS = 800;

/** Three quarters of a ring. The gap comes after the colour, so it wins on the web, where the shorthand would cover it. */
export const spinRing = (size: number, color: string): ViewStyle => ({
  width: size,
  height: size,
  borderRadius: size / 2,
  borderWidth: Math.max(2, size / 10),
  borderColor: color,
  borderTopColor: 'transparent',
});

/** The still dots' row, as large as the ring, and one of them. */
export const spinDots = (size: number): ViewStyle => ({
  width: size,
  height: size,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
});
export const spinDot = (size: number, color: string): ViewStyle => ({
  width: size / 4,
  height: size / 4,
  borderRadius: size / 8,
  backgroundColor: color,
});
