import type { SwitchLook } from './switch.types';

/** Where the thumb's left edge sits, off and on, so it stays centred in the track's ends. */
export const getThumbTravel = ({ trackWidth, trackHeight, thumb }: SwitchLook) => ({
  off: (trackHeight - thumb) / 2,
  on: trackWidth - (trackHeight + thumb) / 2,
});
