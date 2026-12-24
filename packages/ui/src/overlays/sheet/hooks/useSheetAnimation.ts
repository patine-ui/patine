import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import type { SheetAnimationOptions } from '@/overlays/sheet/sheet.types';

/** Brings the sheet in on the `heavy` spring when `visible` turns on, and unmounts it once it has left. */
export const useSheetAnimation = ({ visible, theme, onOpened, onClosed }: SheetAnimationOptions) =>
  useSpringPresence({
    visible,
    spring: theme.motion.springs.heavy,
    onShown: onOpened,
    onHidden: onClosed,
  });
