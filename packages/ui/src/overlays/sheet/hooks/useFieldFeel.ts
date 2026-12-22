import { useGlowStyle, usePressFeel, useSpringTo } from '@/core/animation';
import type { Theme } from '@/core/theme/theme.types';
import { HALO_STRENGTH, LABEL_REST } from '@/overlays/sheet/sheet.constants';

/** How a field answers: its edge and label come up under a mouse, and the accent edge and its halo grow in with the caret. */
export const useFieldFeel = (theme: Theme, focused: boolean, editable: boolean) => {
  const feel = usePressFeel(theme, !editable);
  const focus = useSpringTo(focused ? 1 : 0, theme.motion.springs.snap);
  return {
    onHoverIn: feel.handlers.onHoverIn,
    onHoverOut: feel.handlers.onHoverOut,
    label: useGlowStyle(feel.hover, { from: LABEL_REST, or: focus }),
    /** The mouse's own value, for a chevron that answers it too */
    over: feel.hover,
    hover: useGlowStyle(feel.hover),
    focus: useGlowStyle(focus),
    halo: useGlowStyle(focus, { to: HALO_STRENGTH }),
  };
};
