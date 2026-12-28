import type { ReactNode } from 'react';

import { DURATION } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useEaseTo } from '@/core/animation/hooks/useEaseTo';
import { useOutline } from '@/core/animation/hooks/useOutline';
import { useShake } from '@/core/animation/hooks/useShake';
import { OutlineLine } from '@/core/components/OutlineLine';
import { useTheme } from '@/core/theme/ThemeProvider';
import { SIGN_IN_LOOK } from '@/inputs/signincentered/signin.constants';
import { styles, themed } from '@/inputs/signincentered/signin.styles';
import type { SignInCenteredProps, SignInMoment } from '@/inputs/signincentered/signin.types';
import type { boxOf } from '@/inputs/signincentered/signin.utils';

interface TheBoxProps {
  moment: SignInMoment;
  size: ReturnType<typeof boxOf>;
  /** How far round it the line is, 0 to 1 */
  progress: number;
  /** The whole line in red, and a knock */
  wrong: boolean;
  /** Nobody is there: the edge is in dashes */
  offline: boolean;
  focused: boolean;
  slots: SignInCenteredProps['styles'];
  children: ReactNode;
}

const RISE = { y: 8 };

/** What a step puts in the box comes up in it. */
const Holds = ({ children }: { children: ReactNode }) => {
  const at = useEaseTo(1, DURATION.base, 0, 0);
  return <FeelView style={[styles.holds, useArriveStyle(at, RISE)]}>{children}</FeelView>;
};

/** The one box, which never leaves its place. A line runs round it as you get further, and closes round your face when you are in. */
export const TheBox = ({ moment, size, progress, wrong, offline, focused, slots, children }: TheBoxProps) => {
  const theme = useTheme();
  const { heavy, bounce } = theme.motion.springs;
  const { outline, box } = useOutline({ ...size, progress, at: moment, spring: heavy });
  const shake = useShake(wrong, bounce);
  const sheet = themed(theme);
  return (
    <FeelView style={shake}>
      <FeelView style={[styles.box, sheet.box, focused && sheet.focused, offline && sheet.offline, box, slots?.box]}>
        <Holds key={moment === 'locked' ? 'code' : moment}>{children}</Holds>
      </FeelView>
      <FeelView pointerEvents="none" style={[styles.over, box]}>
        <OutlineLine outline={outline} stroke={SIGN_IN_LOOK.stroke} color={wrong ? theme.colors.danger : theme.colors.primaryText} />
      </FeelView>
    </FeelView>
  );
};
