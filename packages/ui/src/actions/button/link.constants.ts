export const LINK_UNDERLINE = {
  always: 'always',
  hover: 'hover',
  none: 'none',
} as const;

/** What eases on the web as a link answers a mouse. */
export const LINK_TRANSITION = 'color, text-decoration-color';

/** U+FE0E asks for the plain arrow: iOS and Android would draw the emoji, a blue square. */
export const EXTERNAL_MARK = ' ↗\uFE0E';

/** The FAB's sizes; the icon grows with it. */
export const FAB_SIZE = {
  sm: { side: 40, icon: 24 },
  md: { side: 56, icon: 24 },
  lg: { side: 96, icon: 36 },
} as const;

export const DEFAULT_FAB_OFFSET = 16;
export const COPY_TIMEOUT = 2000;
/** The drawn copy mark: two sheets, one behind the other, in a check's box. */
export const COPY_MARK = { sheet: 11, offset: 3.5, inset: 1.75, radius: 3, stroke: 1.5 } as const;
