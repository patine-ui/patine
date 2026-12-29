import { type KeyboardAvoidingViewProps, Platform, type PlatformOSType, type TextStyle } from 'react-native';

/** The `Platform.OS` values pickers tell apart. Anything else (windows, macos) behaves like native. */
export const PLATFORM = {
  ios: 'ios',
  android: 'android',
  web: 'web',
} as const satisfies Record<string, PlatformOSType>;

/** Desktop browsers can draw a permanent scrollbar track, which looks out of place in phone-style lists. */
export const SHOWS_SCROLL_INDICATOR = Platform.select({ web: false, default: true });

export const IS_WEB = Platform.OS === PLATFORM.web;
export const IS_ANDROID = Platform.OS === PLATFORM.android;

/** What it runs on, for what the system itself draws, not for behavior (`usePlatform`). `version` is an API level on Android and "18.4" on iOS. */
export const SYSTEM = { os: Platform.OS, version: String(Platform.Version ?? '') } as const;

/** Android pads custom fonts for accents above the line, which pushes labels off-center in buttons. */
export const FONT_PADDING: TextStyle = Platform.OS === PLATFORM.android ? { includeFontPadding: false } : {};

/**
 * Padding lifts a modal's content above the keyboard, by as much as the keyboard covers: nothing where Android has made the window
 * smaller by itself, which it doesn't do edge to edge. Browsers move the page themselves.
 */
export const KEYBOARD_AVOID_BEHAVIOR: KeyboardAvoidingViewProps['behavior'] = IS_WEB ? undefined : 'padding';

/** The system's fixed-width font, for a theme with no `mono` font of its own. */
export const SYSTEM_MONO = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'ui-monospace, SFMono-Regular, Menlo, monospace',
});

export const PICKER_DISPLAY = {
  calendar: 'calendar',
  wheel: 'wheel',
} as const;

/** What eases on the web as a control changes state: a toggle pressed, a button that takes another variant. */
export const COLOR_CHANGES = 'background-color, border-color, color';

/** The drawn chevron of Accordion, Collapsible and tree rows: its arm length and stroke, and how far it dips under a mouse, in points. */
export const DISCLOSURE_CHEVRON = { size: 8, stroke: 1.75, dip: 2 } as const;
/** The drawn ✕ of close and clear buttons: the square it fills, per size, and its stroke. Drawn, so every font shows the same mark. */
export const CLOSE_MARK = { sm: 9, md: 11, stroke: 1.6 } as const;

/** Which side of its label a checkbox or switch sits on. */
export const CONTROL_POSITION = {
  start: 'start',
  end: 'end',
} as const;

/** Where a disclosure trigger draws its icon: before the label, after it, or not at all. */
export const ICON_POSITION = {
  start: 'start',
  end: 'end',
  none: 'none',
} as const;

/** How far a button shrinks while held (`pressScale` on Touchable). */
export const PRESS_SCALE = 0.97;

/** The search field's height, in points. */
export const SEARCH_HEIGHT = 44;
export const SEARCH_ICON_SIZE = 16;

/** A `feedbackColor` layer's strength on hover and while held, strong enough to read on dark fills. Press adds to hover while held. */
export const TINT_HOVER_OPACITY = 0.12;
export const TINT_PRESS_OPACITY = 0.14;
/** How much of `primary` selected text has behind it: plain to see, and the letters still read. */
export const SELECTION_OPACITY = 0.3;

/** A finger that has held still this long, in ms, lets go with no speed. */
export const REST_MS = 100;

export const SWIPE = {
  /** Horizontal travel before a pager claims the gesture */
  activateDistance: 14,
  /** How much more horizontal than vertical a move must be */
  directionRatio: 1.5,
  /** A release past either threshold changes the page */
  minDistance: 50,
  minVelocity: 0.5,
  /** Faster than this back towards where it began, it changes nothing: the finger changed its mind */
  backVelocity: 0.1,
} as const;

/** How far (px) a new page slides in from. */
export const SLIDE_DISTANCE = 40;

/** iOS's slider knob: white on any color, with the theme's `sm` shadow. */
export const KNOB_SIZE = 28;
