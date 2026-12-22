/** How strong the label is at rest, before a mouse or the caret brings it up to full ink, and the halo around a focused field. */
export const LABEL_REST = 0.7;
export const HALO_STRENGTH = 0.16;
/** The focused edge, a little heavier than the resting one and drawn over it, so the text never shifts. */
export const FOCUS_EDGE = 1.5;
export const HALO_WIDTH = 4;

export const DEFAULT_MIN_ROWS = 3;
/** A TextArea's line height, as a multiple of its font size; its rows are this tall. */
export const LINE_HEIGHT_RATIO = 1.4;
/** Extra touch area around the clear and Show / Hide buttons, to reach 44pt. */
export const ACTION_HIT_SLOP = 10;

/** Room at the end of a search field for its clear button. */
export const SEARCH_CLEAR_SPACE = 36;
/** The clear ✕ button's round box, in points; its hit slop takes the touch area to 44. */
export const CLEAR_SIZE = 28;
