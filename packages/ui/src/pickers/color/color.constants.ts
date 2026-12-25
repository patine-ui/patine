import type { ColorLook, ColorOption } from './color.types';

export const DEFAULT_COLOR = '#2196F3';

/** A spectrum of clear hues, then greys, each named for screen readers. */
export const DEFAULT_COLORS: ColorOption[] = [
  { value: '#F44336', label: 'Red' },
  { value: '#E91E63', label: 'Pink' },
  { value: '#9C27B0', label: 'Purple' },
  { value: '#673AB7', label: 'Deep purple' },
  { value: '#3F51B5', label: 'Indigo' },
  { value: '#2196F3', label: 'Blue' },
  { value: '#03A9F4', label: 'Light blue' },
  { value: '#00BCD4', label: 'Cyan' },
  { value: '#009688', label: 'Teal' },
  { value: '#4CAF50', label: 'Green' },
  { value: '#8BC34A', label: 'Light green' },
  { value: '#CDDC39', label: 'Lime' },
  { value: '#FFEB3B', label: 'Yellow' },
  { value: '#FFC107', label: 'Amber' },
  { value: '#FF9800', label: 'Orange' },
  { value: '#FF5722', label: 'Deep orange' },
  { value: '#795548', label: 'Brown' },
  { value: '#607D8B', label: 'Blue gray' },
  { value: '#000000', label: 'Black' },
  { value: '#616161', label: 'Dark gray' },
  { value: '#9E9E9E', label: 'Gray' },
  { value: '#E0E0E0', label: 'Light gray' },
  { value: '#F5F5F5', label: 'Off-white' },
  { value: '#FFFFFF', label: 'White' },
];

/** Slices that draw a gradient without a gradient library; more than the eye tells apart at these sizes. */
export const SLIDER_SEGMENTS = 36;
export const PAD_SEGMENTS = 32;
/** How far a screen reader's step moves a slider or pad: 1/36 of the hue circle is 10°. */
export const COLOR_STEP = 1 / 36;
export const PAD_THUMB_SIZE = 22;
/** The pad's second axis, for screen readers, which step one axis at a time. */
export const PAD_ACTION = { up: 'up', down: 'down' } as const;
export const COPIED_MS = 1500;
export const CHECKER_SIZE = 6;
export const CHECKER_COLUMNS = 80;

export const PAD_WHITE = '#FFFFFF';
export const PAD_BLACK = '#000000';
export const CHECKER_LIGHT = '#FFFFFF';
export const CHECKER_DARK = '#D9D9D9';
/** The check on a swatch, dark on light colours and light on dark ones. */
export const CHECK_ON_LIGHT = '#0B1218';
export const CHECK_ON_DARK = '#FFFFFF';
/** Above this relative luminance a colour counts as light. */
export const LIGHT_LUMINANCE = 0.45;
export const HEX_MAX_LENGTH = 9;

/** The swatches, the sliders' track and the square. */
export const COLOR_LOOK: ColorLook = { swatchShape: 'circle', swatchSize: 32, trackHeight: 14, padHeight: 168 };

/** A swatch pops toward a mouse and gives under a press. */
export const SWATCH_FEEL = { rise: 0, lift: 0.12, give: 0.1 } as const;

/** Notches a hand feels along a colour slider or either way across the pad. */
export const COLOR_NOTCHES = 24;

/** How much a thumb grows under a mouse and while held, as a share of its size. */
export const COLOR_THUMB_GROW = { hover: 0.08, held: 0.25 } as const;

/** What an unreadable hex becomes. */
export const FALLBACK_HEX = '#000000';

/** The colour is none of the swatches. */
export const NO_SWATCH = '';
