import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { SWITCH_LOOK } from './switch.constants';

export const styles = StyleSheet.create({
  track: { justifyContent: 'center', overflow: 'hidden' },
  // Anchored at the start, and slid toward the end (Switch flips the slide in right to left), as iOS and Android do.
  thumb: { position: 'absolute', top: 0, start: 0 },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  busy: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', alignItems: 'center' },
});

/** The track and thumb. */
export const themed = createStyles((t) => {
  const look = SWITCH_LOOK;
  return {
    track: {
      width: look.trackWidth,
      height: look.trackHeight,
      borderRadius: look.trackHeight / 2,
      backgroundColor: t.colors.outline,
    },
    on: { backgroundColor: t.colors.primary },
    thumb: {
      width: look.thumb,
      height: look.thumb,
      borderRadius: look.thumb / 2,
      boxShadow: t.shadows.sm,
      top: (look.trackHeight - look.thumb) / 2,
      backgroundColor: t.colors.knob,
    },
    thumbOn: { borderRadius: look.thumb / 2, backgroundColor: t.colors.onPrimary },
    // A three-quarter ring that turns; with reduced motion, three still dots as wide as it.
    spinner: {
      width: look.spinner,
      height: look.spinner,
      borderRadius: look.spinner / 2,
      borderWidth: look.spinnerStroke,
    },
    // The gap after the colour, so it wins on the web, where the shorthand would cover it.
    spinnerOn: { borderColor: t.colors.primary, borderTopColor: 'transparent' },
    spinnerOff: { borderColor: t.colors[look.spinnerOff], borderTopColor: 'transparent' },
    dots: { gap: look.spinner / 8 },
    dot: { width: look.spinner / 4, height: look.spinner / 4, borderRadius: look.spinner / 8 },
    dotOn: { backgroundColor: t.colors.primary },
    dotOff: { backgroundColor: t.colors[look.spinnerOff] },
  };
});
