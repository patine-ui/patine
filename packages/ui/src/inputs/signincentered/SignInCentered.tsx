import { CheckMark } from '@/core/components/CheckMark';
import { cs } from '@/core/core.styles';
import { Scroll } from '@/core/primitives/Scroll';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { Avatar } from '@/display/avatar';
import { AfterCode } from './components/AfterCode';
import { CodeRow } from './components/CodeRow';
import { EmailRow } from './components/EmailRow';
import { Head } from './components/Head';
import { TheBox } from './components/TheBox';
import { Ways } from './components/Ways';
import { useEmailField } from './hooks/useEmailField';
import { usePage } from './hooks/usePage';
import { useSaidSignIn } from './hooks/useSaidSignIn';
import { SIGN_IN_LOOK, SIGN_IN_PROVIDERS } from './signin.constants';
import { pageRoom, styles, themed } from './signin.styles';
import type { SignInCenteredProps } from './signin.types';
import { boxOf, headRoom, isWrong, lineOf } from './signin.utils';

/**
 * A whole sign in, on one box that never leaves its place: the email, the code sent to it, then the person. A line runs round it as they
 * get further. Your callbacks do the signing in, and it keeps no secret.
 */
export const SignInCentered = (props: SignInCenteredProps) => {
  const { onProvider, providers = SIGN_IN_PROVIDERS, brand, footer, style, styles: slots, theme: themeProp, testID } = props;
  const theme = useTheme(themeProp);
  const page = usePage();
  const { wide } = page;
  const { state, labels, head, moment } = useSaidSignIn(props);
  const { step, problem, person } = state;
  const size = boxOf(moment, page);
  const field = useEmailField(state);
  const email = (
    <EmailRow
      state={state}
      labels={labels}
      wide={wide}
      error={problem?.work === 'email' ? head.line : undefined}
      onFocus={field.onFocus}
      onBlur={field.onBlur}
    />
  );
  return (
    <ThemeScope theme={themeProp}>
      <View ref={page.ref} onLayout={page.onLayout} style={[styles.page, themed(theme).page, style]} testID={testID}>
        <Scroll style={cs.flex1} contentContainerStyle={[styles.inside, wide && styles.middle, pageRoom(page.keyboard)]}>
          <Head head={head} brand={brand} wide={wide} height={headRoom(page.height, wide)} slots={slots} />
          <TheBox
            moment={moment}
            size={size}
            progress={lineOf(state)}
            wrong={isWrong(state)}
            offline={problem?.why === 'offline'}
            focused={field.focused}
            leaving={field.stays ? email : null}
            slots={slots}
          >
            {step === 'in' ? (
              <View style={[cs.flex1, cs.center]}>
                {person?.name || person?.image ? (
                  <Avatar src={person.image} name={person.name} size={wide ? SIGN_IN_LOOK.avatar.wide : SIGN_IN_LOOK.avatar.phone} />
                ) : (
                  <CheckMark on size={SIGN_IN_LOOK.check} />
                )}
              </View>
            ) : step === 'code' ? (
              <CodeRow state={state} labels={labels} wide={wide} />
            ) : (
              email
            )}
          </TheBox>
          <View style={[styles.below, wide && styles.belowWide]}>
            {step === 'code' ? <AfterCode state={state} labels={labels} /> : null}
            {step === 'email' && onProvider && providers.length ? (
              <Ways providers={providers} state={state} labels={labels} wide={wide} />
            ) : null}
          </View>
          {step === 'email' && footer ? <View style={styles.foot}>{footer}</View> : null}
        </Scroll>
      </View>
    </ThemeScope>
  );
};
