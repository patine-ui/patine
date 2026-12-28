import { Button } from '@/actions/button';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import type { SignInLabels } from '@/core/theme/labels.types';
import { useTheme } from '@/core/theme/ThemeProvider';
import { useSecondsLeft } from '@/inputs/signincentered/hooks/useSecondsLeft';
import { styles } from '@/inputs/signincentered/signin.styles';
import type { SignInState } from '@/inputs/signincentered/signin.types';
import { clockText } from '@/inputs/signincentered/signin.utils';
import { SignInMark } from './SignInMark';

/** Another code, once its clock has run out, or what couldn't be reached again. Strong after a code that was wrong, quiet before. */
const Next = ({ state, labels }: { state: SignInState; labels: SignInLabels }) => {
  const { colors } = useTheme();
  const { busy, problem } = state;
  const seconds = useSecondsLeft(state.resendAt);
  if (problem?.why === 'offline')
    return (
      <Button size="lg" onPress={state.retry} startIcon={<SignInMark name="again" color={colors.onPrimary} />}>
        {labels.retry}
      </Button>
    );
  if (busy === 'code')
    return (
      <Button variant="ghost" loading>
        {labels.checking}
      </Button>
    );
  if (seconds && problem?.why !== 'expired')
    return (
      <Text color="textSecondary" style={styles.count}>
        {labels.againIn.replace('{time}', clockText(seconds))}
      </Text>
    );
  return (
    <Button
      variant={problem ? 'default' : 'ghost'}
      size={problem ? 'lg' : 'default'}
      loading={busy === 'again'}
      onPress={state.resend}
      startIcon={<SignInMark name="again" color={problem ? colors.onPrimary : colors.text} />}
    >
      {labels.again}
    </Button>
  );
};

/** What can be done while the code is on its way. */
export const AfterCode = ({ state, labels }: { state: SignInState; labels: SignInLabels }) => (
  <View style={styles.after}>
    {state.lockedUntil ? null : <Next state={state} labels={labels} />}
    <Button variant="ghost" onPress={state.back} startIcon={<SignInMark name="mail" color={useTheme().colors.text} />}>
      {labels.back}
    </Button>
  </View>
);
