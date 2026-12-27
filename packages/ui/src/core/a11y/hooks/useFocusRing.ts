import { focusRing } from '@/core/a11y/a11y.utils';
import { cs } from '@/core/core.styles';
import type { Theme } from '@/core/theme/theme.types';
import { useFocusVisible } from './useFocusVisible';

/**
 * The theme's focus ring for a view that takes keys and isn't a `Touchable`, in place of the browser's own: spread `handlers`
 * on it, and give `style` to it or to the part of it that should wear the ring.
 */
export const useFocusRing = (theme: Theme) => {
  const { focusVisible, onFocus, onBlur } = useFocusVisible();
  return {
    style: focusVisible ? focusRing(theme.colors.primary) : cs.noOutline,
    handlers: {
      onFocus,
      onBlur,
    },
  };
};
