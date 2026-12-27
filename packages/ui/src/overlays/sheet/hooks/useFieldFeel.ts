import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import type { Theme } from '@/core/theme/theme.types';
import { HALO_STRENGTH, LABEL_REST } from '@/overlays/sheet/sheet.constants';

/** How a field answers: its edge and label come up under a mouse, and the accent edge and its halo grow in with the caret, or under a press that opens a picker. */
export const useFieldFeel = (theme: Theme, focused: boolean, editable: boolean) => {
  const feel = usePressFeel(theme, !editable);
  const focus = useSpringTo(focused ? 1 : 0, theme.motion.springs.snap);
  return {
    onHoverIn: feel.handlers.onHoverIn,
    onHoverOut: feel.handlers.onHoverOut,
    /** For a field that is pressed, not typed in: it answers before what it opens has come */
    onPressIn: feel.handlers.onPressIn,
    onPressOut: feel.handlers.onPressOut,
    label: useGlowStyle(feel.hover, { from: LABEL_REST, or: focus }),
    /** The mouse's own value, for a chevron that answers it too */
    over: feel.hover,
    hover: useGlowStyle(feel.hover),
    focus: useGlowStyle(focus, { or: feel.held }),
    halo: useGlowStyle(focus, { to: HALO_STRENGTH }),
  };
};
