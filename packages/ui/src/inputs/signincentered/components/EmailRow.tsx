import { Button } from '@/actions/button';
import { cs } from '@/core/core.styles';
import { Input } from '@/core/primitives/Input';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import type { SignInLabels } from '@/core/theme/labels.types';
import { useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/inputs/signincentered/signin.styles';
import type { SignInState } from '@/inputs/signincentered/signin.types';
import { SignInMark } from './SignInMark';

interface EmailRowProps {
  state: SignInState;
  labels: SignInLabels;
  wide: boolean;
  /** What is wrong with the address, for a screen reader on the field */
  error?: string;
  onFocus: () => void;
  onBlur: () => void;
}

/** The email and the button that sends it, in the box: in one row, or one over the other on a phone. */
export const EmailRow = ({ state, labels, wide, error, onFocus, onBlur }: EmailRowProps) => {
  const theme = useTheme();
  const { colors } = theme;
  const { busy, problem } = state;
  const offline = problem?.why === 'offline';
  return (
    <View style={wide ? styles.inline : styles.stacked}>
      <View style={styles.lead}>
        <SignInMark name={offline ? 'offline' : 'mail'} size={22} color={colors.textSecondary} />
        <View style={cs.flex1}>
          <Text aria-hidden size="sm" color="textSecondary" style={styles.label}>
            {labels.email}
          </Text>
          <Input
            aria-label={labels.email}
            accessibilityHint={error}
            aria-invalid={Boolean(error)}
            placeholder={labels.emailHint}
            value={state.email}
            onChangeText={state.changeEmail}
            onSubmitEditing={state.sendEmail}
            onFocus={onFocus}
            onBlur={onBlur}
            submitBehavior="submit"
            inputMode="email"
            keyboardType="email-address"
            autoComplete="email"
            textContentType="username"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            returnKeyType="go"
            style={[styles.email, themed(theme).email]}
          />
        </View>
      </View>
      <Button
        size="lg"
        loading={busy === 'email'}
        disabled={Boolean(busy) && busy !== 'email'}
        onPress={offline ? state.retry : state.sendEmail}
        startIcon={offline ? <SignInMark name="again" color={colors.onPrimary} /> : undefined}
        endIcon={offline ? undefined : <SignInMark name="arrowRight" color={colors.onPrimary} />}
      >
        {offline ? labels.retry : labels.continue}
      </Button>
    </View>
  );
};
