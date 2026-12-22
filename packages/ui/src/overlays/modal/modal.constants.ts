import type { ModalLook } from './modal.types';

/** A centered modal's widest, and a drawer's width, by size. 'full' fills the screen. */
export const MODAL_SIZE = {
  sm: { modal: 400, drawer: 320 },
  md: { modal: 520, drawer: 400 },
  lg: { modal: 720, drawer: 560 },
  xl: { modal: 960, drawer: 720 },
  full: { modal: Number.POSITIVE_INFINITY, drawer: Number.POSITIVE_INFINITY },
} as const;

export const MODAL_LAYOUT = {
  centered: 'centered',
  fullScreen: 'fullScreen',
  drawer: 'drawer',
} as const;

export const DRAWER_SIDE = {
  start: 'start',
  end: 'end',
} as const;

/** Below this width, a modal fills the screen, as phones show rich content. */
export const COMPACT_WIDTH = 600;
/** A drawer leaves at least this much of the screen showing, so the backdrop can close it. */
export const DRAWER_MAX_RATIO = 0.85;
/** A full-screen modal rises this far as it fades in. */
export const FULL_SCREEN_RISE = 48;
/** Room for the close button beside the header text. */
export const CLOSE_BUTTON_ROOM = 44;

/** A card grown from 95%. */
export const MODAL_LOOK: ModalLook = {
  radius: 'lg',
  padding: 24,
  gap: 16,
  headerGap: 6,
  shadow: 'xl',
  scaleFrom: 0.95,
};
