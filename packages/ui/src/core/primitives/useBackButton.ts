import { useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

/** While `onBack` is given, Android's back button calls it and goes no further. */
export const useBackButton = (onBack: (() => void) | undefined) => {
  const latest = useRef(onBack);
  latest.current = onBack;
  const active = !!onBack;
  useEffect(() => {
    if (!active || IS_WEB) return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      latest.current?.();
      return true;
    });
    return () => listener.remove();
  }, [active]);
};
