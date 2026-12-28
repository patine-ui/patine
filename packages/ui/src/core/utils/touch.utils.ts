import type { PanResponderGestureState, ViewStyle } from 'react-native';

const numeric = (value: unknown) => (typeof value === 'number' ? value : undefined);

/**
 * A control's drawn size from its flattened style: its width and height, or their minimums; undefined when not a number. A minimum
 * of 0 only lets it shrink: taken for its size, a touch area would reach 22pt over the control beside it.
 */
export const touchSize = (style: ViewStyle | undefined): [number | undefined, number | undefined] => [
  numeric(style?.width) ?? (numeric(style?.minWidth) || undefined),
  numeric(style?.height) ?? (numeric(style?.minHeight) || undefined),
];

/** Corners that follow the pressable's own. */
const CORNERS = [
  'borderRadius',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomLeftRadius',
  'borderBottomRightRadius',
  'borderTopStartRadius',
  'borderTopEndRadius',
  'borderBottomStartRadius',
  'borderBottomEndRadius',
  'borderStartStartRadius',
  'borderStartEndRadius',
  'borderEndStartRadius',
  'borderEndEndRadius',
] as const;

/**
 * The feedback layer's box, from the element's style: each of its corners (a joined group squares its inner ones), reaching out
 * under its border. An absolute fill stops inside the border, so a framed button's tint left a ring between it and the frame.
 */
export const shapeOf = (style: ViewStyle | undefined): ViewStyle => {
  const shape: ViewStyle = Object.fromEntries(
    CORNERS.flatMap((corner) => {
      const radius = style?.[corner];
      // A string too: '50%', and on the web 'var(--radius)'. Left out, the layer is square and shows past the corners.
      return typeof radius === 'number' || typeof radius === 'string' ? [[corner, radius]] : [];
    })
  );
  const border = numeric(style?.borderWidth) ?? 0;
  return border
    ? {
        ...shape,
        top: -border,
        right: -border,
        bottom: -border,
        left: -border,
      }
    : shape;
};

interface Measurable {
  offsetWidth: number;
  getBoundingClientRect(): { width: number };
}

const isMeasurable = (node: unknown): node is Measurable =>
  typeof node === 'object' && node !== null && 'offsetWidth' in node && 'getBoundingClientRect' in node;

/**
 * Layout pixels per pointer pixel on the touched element. 1 on native; on the web, more than 1 inside a CSS-zoomed or
 * scaled-down region (a phone mock, a thumbnail), where touches come in screen pixels and sizes in the element's own.
 */
export const toLayoutScale = (node: unknown) => {
  if (!isMeasurable(node)) return 1;
  const shown = node.getBoundingClientRect().width;
  return shown > 0 && node.offsetWidth > 0 ? node.offsetWidth / shown : 1;
};

/** A drag's distance and speed in layout pixels, from the pointer's screen pixels and `toLayoutScale`. */
export const scaleGesture = (g: PanResponderGestureState, scale: number): PanResponderGestureState =>
  scale === 1
    ? g
    : {
        ...g,
        dx: g.dx * scale,
        dy: g.dy * scale,
        vx: g.vx * scale,
        vy: g.vy * scale,
      };
