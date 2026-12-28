import { Button } from '@/actions/button';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import type { SignInLabels } from '@/core/theme/labels.types';
import { useTheme } from '@/core/theme/ThemeProvider';
import { PROVIDER_LOOK } from '@/inputs/signincentered/signin.constants';
import { inked, ringed, styles, themed } from '@/inputs/signincentered/signin.styles';
import type { SignInProvider, SignInState } from '@/inputs/signincentered/signin.types';
import { isProvider } from '@/inputs/signincentered/signin.utils';
import { SignInMark } from './SignInMark';

interface WaysProps {
  providers: readonly SignInProvider[];
  state: SignInState;
  labels: SignInLabels;
  wide: boolean;
}

/** The ways in besides the email: Apple's and Google's in the buttons their owners ask for, as wide as each other, and the passkey under them. */
export const Ways = ({ providers, state, labels, wide }: WaysProps) => {
  const theme = useTheme();
  const { dark, colors } = theme;
  const { busy } = state;
  const waits = isProvider(busy);
  const common = (provider: SignInProvider) => ({
    loading: busy === provider,
    disabled: Boolean(busy) && busy !== provider,
    onPress: () => state.enter(provider),
    children: busy === provider ? labels.waiting[provider] : labels.providers[provider],
  });
  const brands = providers.filter((provider) => provider !== 'passkey');
  return (
    <View>
      <View aria-hidden style={styles.or}>
        <View style={[styles.rule, themed(theme).rule]} />
        <Text color="textSecondary">{labels.or}</Text>
        <View style={[styles.rule, themed(theme).rule]} />
      </View>
      {brands.length ? (
        <View style={wide ? styles.sideBySide : styles.under}>
          {brands.map((provider) => {
            const { ground, on, line } = PROVIDER_LOOK[provider][dark ? 'dark' : 'light'];
            return (
              <Button
                key={provider}
                {...common(provider)}
                variant="outline"
                size="lg"
                style={[styles.brand, wide && styles.half, ringed(ground, line)]}
                styles={{ label: [styles.brandWord, inked(on)] }}
                startIcon={<SignInMark name={provider} color={provider === 'apple' ? on : undefined} />}
              />
            );
          })}
        </View>
      ) : null}
      <View style={styles.last}>
        {waits && busy !== 'passkey' ? null : providers.includes('passkey') ? (
          <Button {...common('passkey')} variant="ghost" startIcon={<SignInMark name="passkey" color={colors.text} />} />
        ) : null}
        {waits ? (
          // words alone: a quiet way out
          <Button variant="link" onPress={state.stop}>
            {labels.cancel}
          </Button>
        ) : null}
      </View>
    </View>
  );
};
