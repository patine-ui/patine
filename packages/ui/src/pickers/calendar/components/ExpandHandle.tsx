import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useLabels } from '@/core/theme/ThemeProvider';
import { Chevron } from '@/overlays/sheet/components/Chevron';
import { CALENDAR_DESIGN } from '@/pickers/calendar/calendar.constants';
import { styles, themed } from '@/pickers/calendar/calendar.styles';
import type { ExpandHandleProps } from '@/pickers/calendar/calendar.types';

/** Under the days: a grabber on iOS, as a sheet has, and a chevron that flips in Material and on the web. */
export const ExpandHandle = ({ expanded, draggable, onPress, theme, slots }: ExpandHandleProps) => {
  const words = useLabels();
  return (
    <Touchable
      theme={theme}
      ripple={false}
      onPress={onPress}
      // Android: held from the touch on, so in a scrolling page the drag opens the month (the web's `touchAction` does the same).
      // iOS has no such hold for a view inside a scroll view: there the page scrolls, and a tap opens.
      blockNativeResponder={draggable}
      role="button"
      aria-label={expanded ? words.calendar.collapse : words.calendar.expand}
      aria-expanded={expanded}
      style={[styles.expandHandle, draggable && styles.expandDrag, slots?.expandHandle]}
    >
      {CALENDAR_DESIGN[theme.design].expandHandle === 'grabber' ? (
        <View style={[styles.grabber, themed(theme).handle]} />
      ) : (
        <Chevron open={expanded} theme={theme} />
      )}
    </Touchable>
  );
};
