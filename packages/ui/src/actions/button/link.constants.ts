export const LINK_UNDERLINE = {
  always: 'always',
  hover: 'hover',
  none: 'none',
} as const;

/** What eases on the web as a link answers a mouse. */
export const LINK_TRANSITION = 'color, text-decoration-color';

export const EXTERNAL_MARK = ' ↗';

/** The FAB's sizes; the icon grows with it. */
export const FAB_SIZE = {
  sm: { side: 40, icon: 24 },
  md: { side: 56, icon: 24 },
  lg: { side: 96, icon: 36 },
} as const;

export const DEFAULT_FAB_OFFSET = 16;
export const COPY_TIMEOUT = 2000;
export const COPY_GLYPH = '⧉';
export const COPIED_GLYPH = '✓';
