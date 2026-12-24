import { useState } from 'react';

import { DURATION } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { cs } from '@/core/core.styles';
import type { Theme } from '@/core/theme/theme.types';
import { themed } from '@/feedback/progress/progress.styles';

const Cover = ({ on, from, theme }: { on: boolean; from: number; theme: Theme }) => (
  <FeelView style={[cs.fill, themed(theme).danger, useGlowStyle(useEaseTo(on ? 1 : 0, DURATION.fast, 0, from))]} />
);

/** What a failed bar is covered with: a layer that fades in, since a colour never animates. Not there until the first failure. */
export const Danger = ({ on, theme }: { on: boolean; theme: Theme }) => {
  const [first] = useState(on);
  const [used, setUsed] = useState(on);
  if (on && !used) setUsed(true);
  return used ? <Cover on={on} from={first ? 1 : 0} theme={theme} /> : null;
};
