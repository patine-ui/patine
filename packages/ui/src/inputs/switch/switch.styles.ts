import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { SWITCH_LOOK } from './switch.constants';

export const styles = StyleSheet.create({
  /** A gesture's root fills its parent by default. */
  root: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto' },
  track: { justifyContent: 'center', overflow: 'hidden' },
  // Anchored at the start, and slid toward the end (Switch flips the slide in right to left), as iOS and Android do.
  thumb: { position: 'absolute', top: 0, start: 0 },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  busy: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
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
  };
});
