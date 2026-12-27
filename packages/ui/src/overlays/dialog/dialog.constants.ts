import type { DialogLook } from './dialog.types';

/**
 * An alert is a short question, so it's narrower than a dialog with a form: over another dialog it reads as its own card.
 */
export const ALERT_DIALOG_MAX_WIDTH = 360;

/** How far below its place a dialog starts, so it lands with some weight. */
export const DIALOG_RISE = 28;

/** Space kept around the dialog, so the backdrop shows on every side. */
// ponytail: fixed margins instead of safe-area insets (core has no inset API); a tall dialog scrolls inside them.
export const DIALOG_SCREEN_MARGIN = { horizontal: 24, vertical: 48 } as const;

/** A centered card that fades and grows in. */
export const DIALOG_LOOK: DialogLook = {
  radius: 'lg',
  maxWidth: 448,
  padding: 24,
  gap: 16,
  headerGap: 6,
  shadow: 'xl',
  scaleFrom: 0.9,
};
