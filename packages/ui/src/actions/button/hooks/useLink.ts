import { useState } from 'react';

import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { IS_WEB } from '@/core/core.constants';

/**
 * Whether a link is under a mouse, held or focused from the keyboard. A link is text inside a sentence, which can't be moved
 * on its own on a phone, so it answers in ink rather than on the press springs.
 */
export const useLink = (disabled: boolean) => {
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const { focusVisible, onFocus, onBlur } = useFocusVisible();
  const press = () => setHeld(true);
  const release = () => setHeld(false);
  return {
    hovered: hovered && !disabled,
    held: held && !disabled,
    focusVisible,
    handlers: {
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => {
        setHovered(false);
        release();
      },
      // The browser's Text has no press-in of its own.
      ...(IS_WEB
        ? {
            onPointerDown: press,
            onPointerUp: release,
            onPointerCancel: release,
            onFocus,
            onBlur,
          }
        : { onPressIn: press, onPressOut: release }),
    },
  };
};
