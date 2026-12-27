import { Platform, StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { CAROUSEL_LOOK } from './carousel.constants';

export const styles = StyleSheet.create({
  viewport: { flexGrow: 1, flexShrink: 1 },
  // The web has no snapToInterval: CSS scroll snapping does the same.
  snapX: Platform.select({ web: { scrollSnapType: 'x mandatory' } as object, default: {} }),
  snapY: Platform.select({ web: { scrollSnapType: 'y mandatory' } as object, default: {} }),
  snapCenter: Platform.select({ web: { scrollSnapAlign: 'center' } as object, default: {} }),
  snapStart: Platform.select({ web: { scrollSnapAlign: 'start' } as object, default: {} }),
  /** A finger's or a trackpad's flick stops at the next slide, as `disableIntervalMomentum` does on a phone. */
  snapEach: Platform.select({ web: { scrollSnapStop: 'always' } as object, default: {} }),
  /** The web's: an open hand over slides the mouse can drag. */
  grab: Platform.select({ web: { cursor: 'grab' } as object, default: {} }),
  // Until it's measured, slides sized in percent are all zero wide and piled up.
  unmeasured: Platform.select({ web: {}, default: { opacity: 0 } }),
  dots: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', height: MIN_TOUCH_TARGET },
  dotSlot: { height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
  activeDot: { position: 'absolute' },
  // Static dots (no onValueChange) aren't disabled controls, so they keep their own look.
  undimmed: { opacity: 1 },
  arrow: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  vertical: { transform: [{ rotate: '90deg' }] },
});

/** The arrows and dots in the theme's colors. */
export const themed = createStyles((t) => {
  const { arrow, indicator } = CAROUSEL_LOOK;
  return {
    arrow: {
      width: arrow.size,
      height: arrow.size,
      borderRadius: t.radius[arrow.radius],
      backgroundColor: t.colors[arrow.fill],
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
      boxShadow: t.shadows[arrow.shadow],
    },
    slot: { width: indicator.slot },
    dot: {
      width: indicator.dot,
      height: indicator.dot,
      borderRadius: indicator.dot / 2,
      backgroundColor: t.colors[indicator.inactiveColor],
    },
    activeDot: {
      start: (indicator.slot - indicator.activeWidth) / 2,
      width: indicator.activeWidth,
      height: indicator.dot,
      borderRadius: indicator.dot / 2,
      backgroundColor: t.colors[indicator.activeColor],
    },
  };
});
