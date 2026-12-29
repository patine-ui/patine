import { Platform, StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { createStyles } from '@/core/theme/theme.utils';

export const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flex: 1, overflow: 'hidden' },
  /** The web's: what a click does, and a pinch that is ours, not the browser's to zoom the page with. Sideways still pages. */
  zoomable: Platform.select({ web: { cursor: 'zoom-in', touchAction: 'pan-x' } as object, default: {} }),
  zoomed: Platform.select({ web: { touchAction: 'none' } as object, default: {} }),
  image: { width: '100%', height: '100%' },
  bar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row-reverse', alignItems: 'center' },
  counter: { position: 'absolute', left: 0, right: 0, textAlign: 'center' },
  close: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  backdropFill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
});

/** Lightboxes sit on the theme's `media` (black in light and dark alike, so photos read true), with `onMedia` controls on a `scrim`. */
export const themed = createStyles((t) => ({
  backdrop: { backgroundColor: t.colors.media },
  bar: { backgroundColor: t.colors.scrim, paddingHorizontal: t.spacing.sm },
  close: { borderRadius: t.radius.full },
  counter: { color: t.colors.onMedia, paddingHorizontal: t.spacing.sm },
}));
