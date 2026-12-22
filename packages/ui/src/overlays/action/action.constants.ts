/** How tall an action sheet's rows are, at least. */
export const SHEET_ROW_HEIGHT = 52;

export const MENU_ALIGN = {
  auto: 'auto',
  start: 'start',
  end: 'end',
} as const;

export const MENU_PRESENTATION = {
  menu: 'menu',
  sheet: 'sheet',
} as const;

/** A menu's own width and rows, and the denser rows of one driven by a mouse or trackpad. */
export const MENU_WIDTH = 220;
export const MENU_ROW_HEIGHT = 44;
export const COMPACT_ROW_HEIGHT = 34;
