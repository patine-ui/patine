import type { SignatureLook } from './signature.types';

export const SIGNATURE_DEFAULTS = { strokeWidth: 3, height: 200 } as const;

/** A new point closer than this (pt) to the last one is skipped, which keeps strokes light without losing shape. */
export const MIN_POINT_DISTANCE = 1.5;

/** Custom screen-reader action that clears the pad. */
export const CLEAR_ACTION = 'clear';

/** A dashed drop-zone border, with a signature line near the bottom. */
export const SIGNATURE_LOOK: SignatureLook = { fill: 'background', borderColor: 'outline', radius: 'lg' };

/** `signatureToSvg`'s stroke colour when none is given: a saved file is ink on paper, whatever the app's theme. */
export const DEFAULT_SVG_INK = '#000000';
