import { useState } from 'react';

import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { useDirection } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { CANCEL_FROM } from '@/inputs/textfield/textfield.constants';

/** The Cancel beside a search field: it comes with the focus and leaves after it. */
export const useCancel = (focused: boolean, theme: Theme) => {
  // A press on Cancel blurs the field first (on the web, on pointer down), so it stays while held, or it'd vanish mid-press.
  const [holding, setHolding] = useState(false);
  const showCancel = focused || holding;
  const { mounted, progress } = useSpringPresence({ visible: showCancel, spring: theme.motion.springs.snap, appear: false });
  const arrive = useArriveStyle(progress, { x: useDirection() === 'rtl' ? -CANCEL_FROM : CANCEL_FROM });
  return {
    showCancel,
    mounted,
    arrive,
    hold: {
      onPressIn: () => setHolding(true),
      onPressOut: () => setHolding(false),
    },
  };
};
