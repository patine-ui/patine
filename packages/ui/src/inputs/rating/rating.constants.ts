export const DEFAULT_RATING_MAX = 5;
export const DEFAULT_RATING_STEP = 1;
export const DEFAULT_RATING_SIZE = 32;
/** Stars are gold everywhere, whatever the theme's primary color. */
export const STAR_GLYPH = '★';
/** An outline, so an empty star differs from a filled one by shape and not only by color. */
export const EMPTY_STAR_GLYPH = '☆';
/** Sideways for this many points before a finger rates by dragging; up or down, it is the page's. */
export const RATING_SLOP = 4;
/** How much a star grows as the rating reaches it, as a share of its size. */
export const STAR_LIFT = 0.08;
/** Decimals kept when dividing by the step, so float noise (2.0000001) never rounds up a star. */
export const STEP_PRECISION = 6;
