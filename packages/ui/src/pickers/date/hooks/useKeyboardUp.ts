import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

import { IS_WEB, PLATFORM } from '@/core/core.constants';

/** iOS says so as the keyboard sets off, and Android once it is there. */
const [SHOWS, HIDES] =
  Platform.OS === PLATFORM.ios ? (['keyboardWillShow', 'keyboardWillHide'] as const) : (['keyboardDidShow', 'keyboardDidHide'] as const);

/** Whether a phone's keyboard is up, while `active`. Never on the web, where the page isn't told. */
export const useKeyboardUp = (active: boolean) => {
  const [up, setUp] = useState(false);
  useEffect(() => {
    if (IS_WEB || !active) return;
    const shows = Keyboard.addListener(SHOWS, () => setUp(true));
    const hides = Keyboard.addListener(HIDES, () => setUp(false));
    return () => {
      shows.remove();
      hides.remove();
      setUp(false);
    };
  }, [active]);
  return up;
};
