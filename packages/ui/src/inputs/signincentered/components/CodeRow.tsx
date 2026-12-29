import { useEffect, useRef } from 'react';

import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import type { SignInLabels } from '@/core/theme/labels.types';
import { useTheme } from '@/core/theme/ThemeProvider';
import { InputOTP, type InputOTPHandle } from '@/inputs/otp';
import { useSecondsLeft } from '@/inputs/signincentered/hooks/useSecondsLeft';
import { styles, themed } from '@/inputs/signincentered/signin.styles';
import type { SignInState } from '@/inputs/signincentered/signin.types';
import { clockText } from '@/inputs/signincentered/signin.utils';
import { SignInMark } from './SignInMark';

interface CodeRowProps {
  state: SignInState;
  labels: SignInLabels;
  wide: boolean;
}

const Clock = ({ until, labels, wide }: { until: number; labels: SignInLabels; wide: boolean }) => {
  const time = clockText(useSecondsLeft(until));
  return (
    <View accessible role="timer" aria-label={labels.opensIn.replace('{time}', time)} style={[styles.clock, cs.ltr]}>
      <SignInMark name="lock" size={24} color={useTheme().colors.textSecondary} />
      <Text style={[styles.digit, wide && styles.digitWide]}>{time}</Text>
    </View>
  );
};

/** The code, with a hairline between its characters; after too many tries, the time until it opens again. */
export const CodeRow = ({ state, labels, wide }: CodeRowProps) => {
  const theme = useTheme();
  const sheet = themed(theme);
  const { lockedUntil, busy, problem } = state;
  const wrong = Boolean(problem) && problem?.why !== 'offline';
  const field = useRef<InputOTPHandle>(null);
  const wasLocked = useRef(false);
  const locked = lockedUntil > 0;
  useEffect(() => {
    if (wasLocked.current && !locked) field.current?.focus();
    wasLocked.current = locked;
  }, [locked]);
  return (
    <>
      <InputOTP
        ref={field}
        variant="bare"
        autoFocus
        length={state.codeLength}
        value={state.code}
        onValueChange={state.changeCode}
        onComplete={state.check}
        disabled={locked}
        style={[styles.code, busy === 'code' && styles.checking, locked && styles.gone]}
        styles={{
          container: styles.digits,
          cell: styles.cell,
          cellText: [styles.digit, wide && styles.digitWide, wrong && sheet.wrong],
          caret: [styles.caret, sheet.caret],
        }}
      />
      {locked ? <Clock until={lockedUntil} labels={labels} wide={wide} /> : null}
    </>
  );
};
