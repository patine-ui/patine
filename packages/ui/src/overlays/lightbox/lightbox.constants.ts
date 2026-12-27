export const ZOOM = {
  /** The most an image grows */
  max: 4,
  /** A double tap or the + key zooms to this */
  step: 2.5,
} as const;

/** Two taps closer than this (ms) are a double tap. */
export const DOUBLE_TAP_MS = 280;

/** A downward drag past this (pt), or a flick faster than `velocity` (pt/ms), closes the viewer. By `fade` the backdrop is gone and the image is `small`. */
export const DISMISS = { distance: 120, velocity: 1, back: 0.1, fade: 400, small: 0.85 } as const;

/** The size the viewer opens from. */
export const VIEWER_SCALE = 0.94;

/** The keys that zoom, and how far. */
export const ZOOM_KEYS: Record<string, number> = { '+': ZOOM.step, '=': ZOOM.step, '-': 1, '0': 1 };
