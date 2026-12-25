import type { EmojiCategory, EmojiTabKey, SkinTone } from './emoji.types';

export const EMOJI_CATEGORY = {
  smileys: 'smileys',
  people: 'people',
  animals: 'animals',
  food: 'food',
  travel: 'travel',
  activities: 'activities',
  objects: 'objects',
  symbols: 'symbols',
  flags: 'flags',
} as const;

/** Sections that aren't categories: recently used, and search results while searching. */
export const EMOJI_SECTION = {
  recent: 'recent',
  search: 'search',
} as const;

/** `auto`: on top. */
export const CATEGORY_BAR_POSITION = {
  auto: 'auto',
  top: 'top',
  bottom: 'bottom',
} as const;

export const EMOJI_ROW_TYPE = {
  header: 'header',
  emojis: 'emojis',
} as const;

export const EMOJI_CATEGORIES: EmojiCategory[] = Object.values(EMOJI_CATEGORY);

export const DEFAULT_CATEGORY_ICONS: Record<EmojiTabKey, string> = {
  recent: '🕘',
  smileys: '😀',
  people: '👋',
  animals: '🐻',
  food: '🍔',
  travel: '✈️',
  activities: '⚽',
  objects: '💡',
  symbols: '❤️',
  flags: '🏳️',
};

/** Emojibase group number → category. Group 2 (components: skin tones, hair) is not shipped. */
export const GROUP_TO_CATEGORY: Record<string, EmojiCategory> = {
  '0': EMOJI_CATEGORY.smileys,
  '1': EMOJI_CATEGORY.people,
  '3': EMOJI_CATEGORY.animals,
  '4': EMOJI_CATEGORY.food,
  '5': EMOJI_CATEGORY.travel,
  '6': EMOJI_CATEGORY.activities,
  '7': EMOJI_CATEGORY.objects,
  '8': EMOJI_CATEGORY.symbols,
  '9': EMOJI_CATEGORY.flags,
};

/** Index = skin tone. */
export const TONE_SWATCHES = ['✋', '✋🏻', '✋🏼', '✋🏽', '✋🏾', '✋🏿'];

export const SKIN_TONES: SkinTone[] = [0, 1, 2, 3, 4, 5];

/** An emoji pops toward a mouse and gives under a press. */
export const EMOJI_FEEL = { rise: 0, lift: 0.15, give: 0.12 } as const;

/** Padding inside the long-press popover of an emoji's skin tones, and its gap from the pressed emoji. */
export const TONE_POPOVER_PADDING = 4;
export const TONE_POPOVER_GAP = 4;
/** How far below its place it starts, over the emoji it came from. */
export const TONE_POPOVER_RISE = 8;

export const DEFAULT_COLUMNS = 8;
export const DEFAULT_HEIGHT = 380;
export const DEFAULT_SHEET_HEIGHT = 420;
export const DEFAULT_MAX_RECENT = 24;

/** The newest emojis shown where the font isn't known, as in a browser: fonts take a year or more to draw a new version. */
export const DEFAULT_MAX_EMOJI_VERSION = 16;
/** The newest emojis each system's own font draws, from which version of it on, newest first: past them are empty boxes. */
export const FONT_EMOJI_VERSIONS: Partial<Record<string, readonly (readonly [since: number, emoji: number])[]>> = {
  android: [
    [36, 16],
    [35, 15.1],
    [34, 15],
    [32, 14],
    [31, 13.1],
    [30, 13],
    [29, 12],
    [28, 11],
    [26, 5],
    [0, 4],
  ],
  ios: [
    [18.04, 16],
    [17.04, 15.1],
    [16.04, 15],
    [15.04, 14],
    [14.05, 13.1],
    [0, 13],
  ],
};
export const SECTION_HEADER_HEIGHT = 32;
/** Cell size before the grid has been measured. */
export const FALLBACK_CELL_SIZE = 44;
export const EMOJI_TO_CELL_RATIO = 0.62;
/** Extra rows rendered beyond the first screen. */
export const INITIAL_ROW_BUFFER = 2;

/** Scroll events are ignored this long after a category jump, so the bar doesn't flicker through the sections it scrolls past. */
export const JUMP_LOCK_MS = 450;
/** Probe a few points below the top edge so a section counts as active once its header reaches the top. */
export const SCROLL_PROBE_OFFSET = 4;

export const INACTIVE_TAB_OPACITY = 0.45;
export const TAB_INDICATOR_WIDTH = 20;
