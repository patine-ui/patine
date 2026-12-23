import { Platform, StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { MONO_FONT } from '@/display/kbd/kbd.constants';
import { BUBBLE_MAX_WIDTH, CHAT_LOOK, MESSAGE_FROM, STATUS_LOOK, STREAM_CURSOR } from './chat.constants';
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
  plain: { width: '100%' },
  cursor: {
    width: STREAM_CURSOR.width,
    marginStart: STREAM_CURSOR.gap,
    borderRadius: STREAM_CURSOR.radius,
    opacity: STREAM_CURSOR.opacity,
  },
  /** A short thread stands at the bottom, over the composer. */
  thread: { flexGrow: 1, justifyContent: 'flex-end' },
  status: {
    gap: STATUS_LOOK.gap,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: STATUS_LOOK.radius,
    paddingHorizontal: STATUS_LOOK.paddingHorizontal,
    paddingVertical: STATUS_LOOK.paddingVertical,
  },
  statusText: { fontSize: STATUS_LOOK.fontSize, lineHeight: STATUS_LOOK.fontSize * STATUS_LOOK.lineHeight, letterSpacing: 0 },
  stopGlyph: { width: 12, height: 12, borderRadius: 3 },
});

const SYSTEM_MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: MONO_FONT });

/** What a machine says: in the theme's `mono` font, or the system's. */
export const mono = createStyles((t) => ({ text: { fontFamily: t.typography.fonts?.mono?.regular ?? SYSTEM_MONO } }));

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
    cursor: { height: Math.round(t.typography.sizes.md * STREAM_CURSOR.height), backgroundColor: t.colors.text },
    thread: { gap: t.spacing.md, padding: t.spacing.md },
    status: { borderColor: t.colors.border },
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
