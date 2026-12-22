export const DEFAULT_RATING_MAX = 5;
export const DEFAULT_RATING_STEP = 1;
export const DEFAULT_RATING_SIZE = 32;
/** Stars are gold everywhere, whatever the theme's primary colour. */
export const STAR_GLYPH = '★';
/** An outline, so an empty star differs from a filled one by shape and not only by colour. */
export const EMPTY_STAR_GLYPH = '☆';
export const RATING_DISABLED_OPACITY = 0.38;
/** Decimals kept when dividing by the step, so float noise (2.0000001) never rounds up a star. */
export const STEP_PRECISION = 6;
