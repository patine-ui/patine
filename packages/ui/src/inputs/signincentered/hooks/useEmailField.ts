import { useState } from 'react';
import { Platform } from 'react-native';

import { useFocus } from '@/core/a11y/hooks/useFocus';
import { PLATFORM } from '@/core/core.constants';
import type { SignInState } from '@/inputs/signincentered/signin.types';

/**
 * The email's field, for a screen of your own over `useSignIn`. Android closes the keyboard with the field that had it, even as the
 * code's field asks for it. So while `stays` is true, keep the email drawn, out of sight, beside the code: the keyboard never moves. It is
 * over with the first digit, when the keyboard is sure to be the code's.
 */
export const useEmailField = ({ step, code }: Pick<SignInState, 'step' | 'code'>) => {
  const { focused, onFocus, onBlur } = useFocus();
  const [typed, setTyped] = useState(false);
  const typedNow = step === 'code' && (typed || code !== '');
  if (typedNow !== typed) setTyped(typedNow);
  return {
    focused: focused && step === 'email',
    stays: step === 'code' && !typedNow && Platform.OS === PLATFORM.android,
    onFocus,
    onBlur,
  };
};
