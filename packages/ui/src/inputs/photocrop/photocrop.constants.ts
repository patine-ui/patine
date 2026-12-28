export const CROP_LOOK = {
  /** The stage beside its controls: at most this big, and this much room for the controls. */
  stage: 664,
  side: 340,
  /** The stage's height for its width. */
  tall: 0.82,
  /** On a phone. */
  narrow: 390,
  narrowTall: 0.95,
  /** From this width the controls stand beside the stage. */
  wide: 760,
  card: 1120,
  /** The least room between the window and the stage's sides. */
  margin: { x: 12, y: 22 },
  shapes: ['circle', 'square', 'wide'],
  wideRatio: 3,
  ring: 2,
  /** The picture blurred, where it doesn't reach under the dark. */
  blur: 28,
  /** How far an arrow key moves the picture, in points, and a zoom key zooms. */
  nudge: 16,
  zoomStep: 0.25,
  /** While a zoom button is held, a step this often, in ms. */
  repeat: 110,
  /** How much of the wheel's turn is zoom. */
  wheel: 0.002,
  maxSize: 1600,
  quality: 0.9,
  /** Degrees either way, the room a degree takes on the ruler, and how far a finger pulls before leaving 0. */
  turn: 15,
  degree: 11,
  detent: 14,
  tick: { short: 12, long: 20, needle: 32, height: 38 },
  previews: { circle: [72, 40, 24], square: [96, 48] },
} as const;
