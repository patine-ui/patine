import type { Design } from '@/core/theme/theme.types';
import type { TagDesign } from './tags.types';

/** What ends a tag as it's typed. A line break or a tab in pasted text always does. */
export const DEFAULT_SEPARATORS: readonly string[] = [','];

/** Suggestions shown at once: a short list needs no scrolling, and typing narrows it. */
export const SUGGESTION_LIMIT = 6;

/** Backspaces closer than this are one held key: phones repeat about every 50 to 100 ms, and quick taps are slower. */
export const HELD_KEY_MS = 130;

/** Room the text always keeps beside the tags; with less, it goes to the next line. */
export const MIN_INPUT_WIDTH = 96;

/** Each design's tag: a soft block, iOS's capsule, Material's outlined input chip, and the web's compact one. */
export const TAG_DESIGN: Record<Design, TagDesign> = {
  brand: { height: 30, radius: 'sm', outlined: false },
  ios: { height: 32, radius: 'full', outlined: false },
  material: { height: 32, radius: 'sm', outlined: true },
  web: { height: 26, radius: 'sm', outlined: false },
};
