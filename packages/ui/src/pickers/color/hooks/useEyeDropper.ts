import type { GestureResponderEvent } from 'react-native';

import { useHydrated } from '@/core/hooks/useHydrated';
import { getEyeDropper } from '@/pickers/color/color.utils';

/**
 * Picks a colour from the screen with the browser's eyedropper, or null where the browser has none. It covers the whole screen, so only a
 * person's own press opens it: a mouse, a finger, a key or a screen reader, never a click a script made.
 */
export const useEyeDropper = (onPick: (color: string) => void) => {
  const open = useHydrated() ? getEyeDropper() : null;
  if (!open) return null;
  return async ({ nativeEvent }: GestureResponderEvent) => {
    if (!(nativeEvent as { isTrusted?: boolean }).isTrusted) return;
    try {
      onPick(await open());
    } catch {
      // Escape closes the eyedropper without a colour.
    }
  };
};
