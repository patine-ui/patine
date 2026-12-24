import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { cs } from '@/core/core.styles';
import { Touchable } from '@/core/primitives/Touchable';
import { useLabels } from '@/core/theme/ThemeProvider';
import { GRAB_HAND } from '@/core/utils/cursor.utils';
import { Chevron } from '@/overlays/sheet/components/Chevron';
import { HandleBar } from '@/overlays/sheet/components/HandleBar';
import { styles } from '@/pickers/calendar/calendar.styles';
import type { ExpandHandleProps } from '@/pickers/calendar/calendar.types';

/** Under the days: the bar a sheet has, to drag or press, or a chevron that flips where it can only be pressed. */
export const ExpandHandle = ({ expanded, draggable, onPress, theme, slots }: ExpandHandleProps) => {
  const words = useLabels();
  const feel = usePressFeel(theme);
  return (
    <Touchable
      theme={theme}
      ripple={false}
      {...(draggable ? { ...feel.handlers, ...GRAB_HAND, hover: false } : null)}
      onPress={onPress}
      // Android: held from the touch on, so in a scrolling page the drag opens the month (the web's `touchAction` does the same).
      // iOS has no such hold for a view inside a scroll view: there the page scrolls, and a tap opens.
      blockNativeResponder={draggable}
      role="button"
      aria-label={expanded ? words.calendar.collapse : words.calendar.expand}
      aria-expanded={expanded}
      style={[styles.expandHandle, draggable && [styles.expandDrag, cs.grab], slots?.expandHandle]}
    >
      {draggable ? <HandleBar feel={feel} theme={theme} /> : <Chevron open={expanded} theme={theme} />}
    </Touchable>
  );
};
