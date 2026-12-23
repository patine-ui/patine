import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { BUBBLE_MAX_WIDTH, CHAT_LOOK, MESSAGE_FROM } from './chat.constants';
import { getBubbleColors, getBubbleCorners } from './chat.utils';

export const styles = StyleSheet.create({
  message: { width: '100%', gap: 2 },
  mine: { alignItems: 'flex-end' },
  theirs: { alignItems: 'flex-start' },
  composer: { flexDirection: 'row', alignItems: 'flex-end' },
  input: { flex: 1 },
  arrow: { width: 16, height: 16, alignItems: 'center' },
  arrowStem: { width: 2, height: 14, borderRadius: 1, marginTop: 1 },
  /** Two sides of a turned square, its corner at the stem's top. */
  arrowHead: {
    position: 'absolute',
    top: 2.5,
    width: 9,
    height: 9,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderRadius: 1,
    transform: [{ rotate: '45deg' }],
  },
  stopGlyph: { width: 12, height: 12, borderRadius: 3 },
});

/** Each side's bubble (`me`, `them`) and its text (`meText`, `themText`). */
export const themed = createStyles((t) => {
  const look = CHAT_LOOK;
  const bubble = (from: (typeof MESSAGE_FROM)[keyof typeof MESSAGE_FROM]) => {
    const colors = getBubbleColors(t.colors, look, from);
    return {
      ...getBubbleCorners(look, from),
      maxWidth: BUBBLE_MAX_WIDTH,
      backgroundColor: colors.background,
      paddingHorizontal: t.spacing.md,
      paddingVertical: t.spacing.sm,
    };
  };
  return {
    me: bubble(MESSAGE_FROM.me),
    them: bubble(MESSAGE_FROM.them),
    meText: { color: getBubbleColors(t.colors, look, MESSAGE_FROM.me).text },
    themText: { color: getBubbleColors(t.colors, look, MESSAGE_FROM.them).text },
    caption: { paddingHorizontal: t.spacing.sm },
    composer: { gap: t.spacing.sm, padding: t.spacing.sm },
    onPrimaryStroke: { borderColor: t.colors.onPrimary },
    onPrimaryFill: { backgroundColor: t.colors.onPrimary },
    // The typing indicator: an incoming bubble's shape and fill, and its dots.
    typing: {
      borderRadius: look.radius,
      borderBottomStartRadius: look.tailRadius,
      backgroundColor: t.colors[look.theirs],
    },
    chips: { gap: t.spacing.sm, paddingHorizontal: t.spacing.sm },
  };
});
