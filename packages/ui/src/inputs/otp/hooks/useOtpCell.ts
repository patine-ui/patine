import type { SharedValue } from 'react-native-reanimated';

import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import type { Theme } from '@/core/theme/theme.types';
import type { OtpCellState } from '@/inputs/otp/otp.types';
import { HALO_STRENGTH } from '@/overlays/sheet/sheet.constants';

/** How a cell answers: a text field's edges, the focus one in the cell that's next, and its character popping in. */
export const useOtpCell = ({ focused, filled }: OtpCellState, hover: SharedValue<number>, theme: Theme) => {
  const { snap } = theme.motion.springs;
  const focus = useSpringTo(focused ? 1 : 0, snap);
  return {
    edge: {
      hover: useGlowStyle(hover),
      focus: useGlowStyle(focus),
      halo: useGlowStyle(focus, { to: HALO_STRENGTH }),
    },
    pop: useSpringPop(filled, snap),
  };
};
