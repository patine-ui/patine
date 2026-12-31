import { Platform, StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { IS_ANDROID } from '@/core/core.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { fade } from '@/core/utils/color.utils';

/** Past the text to the field's edges, so a press anywhere in the box finds the line. */
const REACH = 11;

export const styles = StyleSheet.create({
  cell: { flex: 1, justifyContent: 'center' },
  lines: { position: 'absolute', top: -REACH, bottom: -REACH, left: 0, right: 0, flexDirection: 'row', alignItems: 'stretch' },
  /** Over the calendar there is no date in words to give the box its height. */
  still: { minHeight: 24 },
  /** One date: as wide as the field. */
  line: { flex: 1, justifyContent: 'center' },
  /** The line's own direction, whatever the app's is: 'left' in it is the left edge on every platform. */
  isLtr: Platform.select({ web: {}, default: { direction: 'ltr' } }),
  isRtl: Platform.select({ web: {}, default: { direction: 'rtl' } }),
  /** As wide as a whole date, whatever is typed of it. */
  hug: { justifyContent: 'center', flexShrink: 1 },
  dash: { alignSelf: 'center', paddingHorizontal: 8 },
  digits: { fontVariant: ['tabular-nums'] },
  /** Gives the box its width and is never seen. */
  sizer: { opacity: 0 },
  /** Its own height is the line's, which is over it. */
  width: { height: 0 },
  rest: { position: 'absolute', ...Platform.select({ web: { left: 0, right: 0 }, default: { start: 0, end: 0 } }) },
  /** Digits followed by letters can be a little wider than a date of either. */
  restOver: { maxWidth: 'none', ...Platform.select({ web: { right: -12 }, default: { end: -12 } }) },
  restOverRtl: { maxWidth: 'none', ...Platform.select({ web: { left: -12 }, default: { end: -12 } }) },
  input: { alignSelf: 'stretch', flexGrow: 1, padding: 0, margin: 0 },
  /** The caret stands after the last digit, just past the date's own width. */
  hugInput: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    padding: 0,
    margin: 0,
    ...Platform.select({ web: { left: 0, right: -2 }, default: { start: 0, end: -2 } }),
  },
  ltr: { textAlign: 'left', writingDirection: 'ltr' },
  /** An iOS input's 'right' is the right edge in every layout; Text's is swapped, so there it is left out. */
  rtlInput: { textAlign: 'right', writingDirection: 'rtl' },
  rtlText: { writingDirection: 'rtl', ...Platform.select({ web: { textAlign: 'right' }, default: {} }) },
  ltrText: { writingDirection: 'ltr', textAlign: 'left' },
  typing: Platform.select({ web: { cursor: 'text' as 'auto' }, default: {} }),
  /** Over the chevron, a touch target wide, and as tall as the field. */
  calendarButton: { position: 'absolute', top: 0, bottom: 0, end: 0, width: MIN_TOUCH_TARGET },
  clearButton: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
});

export const themed = createStyles((t) => ({
  /** Text that keeps its room and is drawn by what is over or under it. Android reads `transparent` as no color and draws it in black. */
  unseen: { color: IS_ANDROID ? fade(t.colors.text, 1 / 255) : 'transparent' },
  round: { borderRadius: t.radius.full },
  calendarButton: { borderRadius: t.radius.md },
  /** At the head of a panel, in line with the calendar's own title. */
  head: { paddingHorizontal: t.spacing.sm, paddingBottom: t.spacing.sm },
}));
