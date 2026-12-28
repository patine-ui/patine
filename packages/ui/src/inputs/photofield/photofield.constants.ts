export const PHOTO_LOOK = {
  size: 208,
  /** The crop stage at its widest, and its margin round the window. */
  stage: 390,
  /** From this width the field is a card with the photo beside its words. */
  wide: 700,
  card: 760,
  previews: [96, 48, 28],
  maxBytes: 10 * 1024 * 1024,
  rim: 10,
  ring: 2,
  edge: 3,
  empty: 0.25,
  /** How far an arrow key moves the picture, in points, and a zoom key zooms. */
  nudge: 16,
  zoomStep: 0.25,
  /** How much of the wheel's turn is zoom. */
  wheel: 0.002,
  maxSize: 512,
  quality: 0.9,
  disabled: 0.5,
} as const;
