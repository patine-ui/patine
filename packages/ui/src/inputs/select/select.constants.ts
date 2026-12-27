import { FIELD_PRESENTATION } from '@/overlays/sheet/sheet.constants';

/** Lists with more options than this get a search field unless `searchable` says otherwise. */
export const SEARCH_THRESHOLD = 8;

/** The sheet height of a long built-in list (countries, languages, time zones), as a fraction of the screen. */
export const BUILT_IN_LIST_SHEET_HEIGHT = 0.8;
export const SELECT_PRESENTATION = FIELD_PRESENTATION;

export const SELECT_ROW_TYPE = {
  header: 'header',
  option: 'option',
  create: 'create',
} as const;

/** One empty list for a missing `options`, so memos that depend on it don't rerun every render. */
export const NO_OPTIONS: ReadonlyArray<never> = [];

export const DEFAULT_SEARCH_PROMPT = 'Type to search';
export const CREATE_ICON = '+';
/** Wait for a pause in typing before searching a server. */
export const DEFAULT_SEARCH_DEBOUNCE_MS = 300;

export const DISABLED_OPTION_OPACITY = 0.45;

/** A dropdown opened from a narrow trigger, such as a `renderTrigger` button, still fits a row's icon and label. */
export const SELECT_DROPDOWN_MIN_WIDTH = 240;

/** A row's height, before a description grows it. */
export const ROW_HEIGHT = 44;
