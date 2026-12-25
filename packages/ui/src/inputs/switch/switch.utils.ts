import type { SwitchLook } from './switch.types';

/** Where the thumb's left edge sits, off and on, so it stays centered in the track's ends. */
export const getThumbTravel = ({ trackWidth, trackHeight, thumb }: SwitchLook) => ({
  off: (trackHeight - thumb) / 2,
  on: trackWidth - (trackHeight + thumb) / 2,
});

/** Whether a thumb let go at `progress` lands on: over half way, once its `speed` (of the way, a millisecond) has run on for `flickMs`. */
export const landsOn = (progress: number, speed: number, flickMs: number): boolean => {
  'worklet';
  return progress + speed * flickMs > 0.5;
};
