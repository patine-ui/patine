import { useHydrated } from '@/core/hooks/useHydrated';
import { getEyeDropper } from '@/pickers/color/color.utils';

/** Picks a colour from the screen with the browser's eyedropper, or null where the browser has none. */
export const useEyeDropper = (onPick: (color: string) => void) => {
  const open = useHydrated() ? getEyeDropper() : null;
  if (!open) return null;
  return async () => {
    try {
      onPick(await open());
    } catch {
      // Escape closes the eyedropper without a colour.
    }
  };
};
