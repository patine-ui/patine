export const CODE_LENGTH = 6;
export const RESEND_AFTER = 30;
/** How long a wrong code stays to be seen before it is emptied for the next try, in ms. */
export const WRONG_MS = 1100;
/** How long tries are locked when the answer doesn't say until when, in ms. */
export const LOCKED_MS = 60_000;

export const SIGN_IN_PROVIDERS = ['apple', 'google', 'passkey'] as const;
/** From in to your app: long enough for the line to close and the greeting to be read, in ms. */
export const IN_MS = 1500;
/** From this width on, the box is one row and the ways in stand side by side. */
export const WIDE_FROM = 560;
/** The one box: its size at each step, the line round it, and the page's margin on a phone. */
export const SIGN_IN_LOOK = {
  width: 600,
  margin: 24,
  height: { row: 88, stacked: 154 },
  face: { wide: 148, phone: 136 },
  avatar: { wide: 112, phone: 104 },
  check: 46,
  radius: 28,
  faceRadius: 44,
  stroke: 2,
} as const;
/** What is over the box, in parts of the page's height and in points: it holds its place while the words over it change. */
export const HEAD_ROOM = {
  wide: { share: 0.335, least: 208, most: 360 },
  phone: { share: 0.285, least: 204, most: 256 },
} as const;

/**
 * What Apple and Google ask of their buttons (read 28 December 2026). Apple: white on a dark page, black on a light one. Google: its mark
 * always in its own colors, on its own ground with its own line.
 */
export const PROVIDER_LOOK = {
  apple: {
    light: { ground: '#000000', on: '#FFFFFF', line: '#000000' },
    dark: { ground: '#FFFFFF', on: '#000000', line: '#FFFFFF' },
  },
  google: {
    light: { ground: '#FFFFFF', on: '#1F1F1F', line: '#747775' },
    dark: { ground: '#131314', on: '#E3E3E3', line: '#8E918F' },
  },
} as const;
