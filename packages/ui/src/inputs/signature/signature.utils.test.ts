import { addPoint, inkLines, isSignatureEmpty, segmentBox, signatureToPath, signatureToSvg } from './signature.utils';

describe('signature utils', () => {
  it('skips points too close to the last one, and rounds to a tenth', () => {
    const one = addPoint([], { x: 10.04, y: 20 });
    expect(one).toEqual([{ x: 10, y: 20 }]);
    expect(addPoint(one, { x: 10.5, y: 20.5 })).toBe(one);
    expect(addPoint(one, { x: 14, y: 20 })).toEqual([
      { x: 10, y: 20 },
      { x: 14, y: 20 },
    ]);
  });

  it('lays a segment as a rotated, capped bar', () => {
    expect(segmentBox(0, 0, 10, 0, 2)).toEqual({ left: -1, top: -1, width: 12, height: 2, angle: 0 });
    expect(segmentBox(0, 0, 0, 10, 2).angle).toBe(90);
  });

  it('draws a tap as one dot, and thins as the pen speeds up', () => {
    const dot = { x: 5, y: 5 };
    expect(inkLines([dot], 4)).toEqual([{ from: dot, to: dot, width: 4 }]);
    expect(inkLines([], 4)).toEqual([]);
    const lastWidth = (gap: number) => {
      const lines = inkLines(
        [0, 1, 2, 3, 4].map((i) => ({
          x: i * gap,
          y: 0,
        })),
        4
      );
      return lines[lines.length - 1]?.width;
    };
    expect(lastWidth(2)).toBeGreaterThan(4);
    expect(lastWidth(30)).toBeLessThan(4);
  });

  it('curves through every point, and only its end changes as it grows', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 0 },
      { x: 30, y: 10 },
    ];
    const ends = inkLines(points, 2).map((ink) => ink.to);
    for (const point of points.slice(1)) expect(ends).toContainEqual(point);
    const before = inkLines(points.slice(0, 3), 2);
    expect(inkLines(points, 2).slice(0, 4)).toEqual(before.slice(0, 4));
  });

  it('knows an empty pad', () => {
    expect(isSignatureEmpty([])).toBe(true);
    expect(isSignatureEmpty([[]])).toBe(true);
    expect(isSignatureEmpty([[{ x: 1, y: 1 }]])).toBe(false);
  });

  it('exports an SVG path and document', () => {
    const strokes = [
      [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
      ],
      [{ x: 9, y: 9 }],
    ];
    expect(signatureToPath(strokes)).toBe('M1 2 L3 4 M9 9 L9 9');
    expect(signatureToPath([])).toBe('');
    const svg = signatureToSvg(strokes, { width: 100, height: 50, color: '#123"x', backgroundColor: '#fff' });
    expect(svg).toContain('viewBox="0 0 100 50"');
    expect(svg).toContain('<rect width="100%" height="100%" fill="#fff"/>');
    expect(svg).toContain('stroke="#123&#34;x"');
    expect(signatureToSvg([], { width: 10, height: 10 })).not.toContain('<path');
  });
});
