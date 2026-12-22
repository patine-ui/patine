import type { TagLook } from './tags.types';

/** What ends a tag as it's typed. A line break or a tab in pasted text always does. */
export const DEFAULT_SEPARATORS: readonly string[] = [','];

/** Suggestions shown at once: a short list needs no scrolling, and typing narrows it. */
export const SUGGESTION_LIMIT = 6;

/** Backspaces closer than this are one held key: phones repeat about every 50 to 100 ms, and quick taps are slower. */
export const HELD_KEY_MS = 130;

/** Room the text always keeps beside the tags; with less, it goes to the next line. */
export const MIN_INPUT_WIDTH = 96;

/** A tag: a soft block. */
export const TAG_LOOK: TagLook = { height: 30, radius: 'sm' };
