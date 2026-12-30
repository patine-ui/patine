import { CURVE, DEFAULT_SVG_INK, INK, MIN_POINT_DISTANCE } from './signature.constants';
import type { InkLine, SegmentBox, SignaturePoint, SignatureStroke, SvgOptions } from './signature.types';

const round = (n: number) => Math.round(n * 10) / 10;

/** Adds a point unless it's too close to the last one. */
export const addPoint = (stroke: SignatureStroke, point: SignaturePoint): SignatureStroke => {
  const last = stroke[stroke.length - 1];
  if (last && Math.hypot(point.x - last.x, point.y - last.y) < MIN_POINT_DISTANCE) return stroke;
  return [...stroke, { x: round(point.x), y: round(point.y) }];
};

/** The box of a bar `width` thick from one point to another, rotated about its center; a dot when they're the same point. */
export const segmentBox = (x1: number, y1: number, x2: number, y2: number, width: number): SegmentBox => {
  const length = Math.hypot(x2 - x1, y2 - y1) + width;
  return {
    left: (x1 + x2) / 2 - length / 2,
    top: (y1 + y2) / 2 - width / 2,
    width: length,
    height: width,
    angle: (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI,
  };
};

/** A point `t` of the way from `b` to `c`, on a smooth curve through `a`, `b`, `c` and `d` (Catmull-Rom). */
const onCurve = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/**
 * A stroke as ink: a smooth curve through its points, thinner where they're far apart. Touches come at a steady beat, so the
 * gap between two is the pen's speed, and a saved signature redraws as it was signed. A tap is one dot.
 */
export const inkLines = (stroke: SignatureStroke, width: number): InkLine[] => {
  const [first] = stroke;
  if (!first) return [];
  if (stroke.length === 1) return [{ from: first, to: first, width }];
  const lines: InkLine[] = [];
  let share = 1;
  let from = first;
  for (let i = 1; i < stroke.length; i++) {
    const b = stroke[i - 1] as SignaturePoint;
    const c = stroke[i] as SignaturePoint;
    const a = stroke[i - 2] ?? b;
    const d = stroke[i + 1] ?? c;
    const gap = Math.hypot(c.x - b.x, c.y - b.y);
    const target = INK.slow - (INK.slow - INK.fast) * Math.min(1, gap / INK.fastAt);
    const before = share;
    share += (target - share) * INK.blend;
    const pieces = Math.min(CURVE.most, Math.max(1, Math.ceil(gap / CURVE.piece)));
    for (let k = 1; k <= pieces; k++) {
      const t = k / pieces;
      const to = { x: round(onCurve(a.x, b.x, c.x, d.x, t)), y: round(onCurve(a.y, b.y, c.y, d.y, t)) };
      lines.push({ from, to, width: Math.round((before + (share - before) * t) * width * 100) / 100 });
      from = to;
    }
  }
  return lines;
};

export const isSignatureEmpty = (strokes: readonly SignatureStroke[]) => strokes.every((stroke) => stroke.length === 0);

/** An SVG path `d` for the strokes at one width, to draw with react-native-svg or in a browser. A tap becomes a zero-length line. */
export const signatureToPath = (strokes: readonly SignatureStroke[]) =>
  strokes
    .filter((stroke) => stroke.length > 0)
    .map((stroke) => {
      const [first, ...rest] = stroke as [SignaturePoint, ...SignaturePoint[]];
      const tail = rest.length ? rest : [first];
      return `M${first.x} ${first.y} ${tail.map((p) => `L${p.x} ${p.y}`).join(' ')}`;
    })
    .join(' ');

const escapeAttribute = (value: string) => value.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** A standalone SVG document of the signature as it was drawn, thick and thin, to save, upload or show in an <img>. */
export const signatureToSvg = (
  strokes: readonly SignatureStroke[],
  { width, height, color = DEFAULT_SVG_INK, strokeWidth = 3, backgroundColor }: SvgOptions
) => {
  const background = backgroundColor ? `<rect width="100%" height="100%" fill="${escapeAttribute(backgroundColor)}"/>` : '';
  const lines = strokes.flatMap((stroke) => inkLines(stroke, strokeWidth));
  const line = lines.length
    ? `<g fill="none" stroke="${escapeAttribute(color)}" stroke-linecap="round">${lines
        .map(({ from, to, width: thick }) => `<path d="M${from.x} ${from.y}L${to.x} ${to.y}" stroke-width="${thick}"/>`)
        .join('')}</g>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${background}${line}</svg>`;
};

/** One segment of a stroke as a rounded bar, turned to its angle, in the stroke's color. */
export const getSegmentStyle = (s: { left: number; top: number; width: number; height: number; angle: number }, color: string) => ({
  left: s.left,
  top: s.top,
  width: s.width,
  height: s.height,
  borderRadius: s.height / 2,
  backgroundColor: color,
  transform: [{ rotate: `${s.angle}deg` }],
});

/** What a form sends: the signature as an SVG document, as wide as what's drawn, or nothing before it's signed. */
export const signatureForForm = (strokes: readonly SignatureStroke[], options: Omit<SvgOptions, 'width'>) => {
  if (isSignatureEmpty(strokes)) return null;
  const right = Math.max(...strokes.flatMap((stroke) => stroke.map((point) => point.x)));
  return signatureToSvg(strokes, { ...options, width: Math.ceil(right + (options.strokeWidth ?? 0)) });
};

/** The drawing's height, from the prop. */
export const getPadHeight = (height: number) => ({ height });
