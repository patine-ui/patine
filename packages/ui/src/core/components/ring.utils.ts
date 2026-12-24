import type { ViewStyle } from 'react-native';

/** A ring's box, its two halves (windows half as wide) and the half circle that turns behind each. */
export const ringShape = (size: number, stroke: number, color: string) => {
  const ring = {
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth: stroke,
  };
  // The coloured sides come after the arc's own clear ones, so they win on the web.
  const arc = {
    ...ring,
    borderTopColor: color,
    borderRightColor: color,
  };
  return {
    box: { width: size, height: size },
    ring: { ...ring, borderColor: color },
    right: { left: size / 2, width: size / 2 },
    left: { left: 0, width: size / 2 },
    rightArc: { ...arc, left: -size / 2 },
    leftArc: { ...arc, left: 0 },
  };
};

/** One round end of the stroke. It's laid out in the corner and moved from there: a browser rounds a place in the layout to whole points. */
export const ringCap = (stroke: number, color: string): ViewStyle => ({
  width: stroke,
  height: stroke,
  borderRadius: stroke / 2,
  backgroundColor: color,
  left: 0,
  top: 0,
});
