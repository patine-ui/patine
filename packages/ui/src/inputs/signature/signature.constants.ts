import type { SignatureLook } from './signature.types';

export const SIGNATURE_DEFAULTS = { strokeWidth: 3, height: 200 } as const;

/** A new point closer than this (pt) to the last one is skipped, which keeps strokes light without losing shape. */
export const MIN_POINT_DISTANCE = 1.5;

/**
 * The ink's width, as a share of `strokeWidth`: `slow` for a pen that barely moves, down to `fast` for one that covers
 * `fastAt` points between two touches. `blend` is how much of each new width counts, so it swells and thins smoothly.
 */
export const INK = { slow: 1.3, fast: 0.5, fastAt: 14, blend: 0.3 } as const;

/** A curve is drawn as straight pieces this long, in points, and at most this many between two touches. */
export const CURVE = { piece: 4, most: 6 } as const;

/** Custom screen-reader actions. */
export const CLEAR_ACTION = 'clear';
export const UNDO_ACTION = 'undo';

/** A quiet surface with a signature line near the bottom. */
export const SIGNATURE_LOOK: SignatureLook = { fill: 'surface', borderColor: 'border', radius: 'lg' };

/** `signatureToSvg`'s stroke colour when none is given: a saved file is ink on paper, whatever the app's theme. */
export const DEFAULT_SVG_INK = '#000000';

/** Around the buttons under the drawing, in points: with a small button's 36 it makes a 44 point target. */
export const BUTTON_GAP = 4;
