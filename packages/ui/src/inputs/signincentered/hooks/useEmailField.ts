import { Platform } from 'react-native';

import { useFocus } from '@/core/a11y/hooks/useFocus';
import { PLATFORM } from '@/core/core.constants';
import type { SignInStep } from '@/inputs/signincentered/signin.types';

/**
 * The focus of the email's field, for a screen of your own over `useSignIn`. Android closes the keyboard with the field that has it, though
 * the code's field asks for it in the same moment. So while `stays` is true, keep the email drawn, out of sight, beside the code: it is
 * over as soon as the code's field has taken the focus, and the keyboard never moves.
 */
export const useEmailField = (step: SignInStep) => {
  const { focused, onFocus, onBlur } = useFocus();
  return {
    focused: focused && step === 'email',
    stays: focused && step === 'code' && Platform.OS === PLATFORM.android,
    onFocus,
    onBlur,
  };
};
