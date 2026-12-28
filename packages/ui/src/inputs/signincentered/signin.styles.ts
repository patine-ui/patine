import { type ImageStyle, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { SIGN_IN_LOOK } from './signin.constants';

const { margin, width, height } = SIGN_IN_LOOK;

export const styles = StyleSheet.create({
  page: { flex: 1, alignSelf: 'stretch', overflow: 'hidden' },
  inside: { flexGrow: 1, paddingHorizontal: margin },
  middle: { alignItems: 'center' },
  centered: { textAlign: 'center' },
  head: { justifyContent: 'space-between', paddingTop: 36, paddingBottom: 28, gap: 20 },
  words: { gap: 8 },
  title: { fontSize: 34, lineHeight: 42, fontWeight: '700', letterSpacing: -0.9 },
  titleWide: { fontSize: 46, lineHeight: 56, letterSpacing: -1.5 },
  line: { fontSize: 17, lineHeight: 24 },
  box: { overflow: 'hidden', borderWidth: 1 },
  over: { position: 'absolute', top: 0, start: 0 },
  holds: { flex: 1 },
  unseen: { ...StyleSheet.absoluteFill, opacity: 0 },
  inline: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingStart: 24, paddingEnd: 17 },
  stacked: { flex: 1, padding: 12, gap: 10, justifyContent: 'space-between' },
  lead: { flex: 1, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 14, paddingStart: 6 },
  // The field is as tall as its place in the box and its label lies over it, so a tap on either writes.
  label: { position: 'absolute', start: 0, top: '50%', marginTop: -23, pointerEvents: 'none' },
  email: { flex: 1, alignSelf: 'stretch', paddingTop: 22, paddingBottom: 0, paddingHorizontal: 0 },
  code: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'center' },
  checking: { opacity: 0.5 },
  gone: { opacity: 0 },
  digits: { alignSelf: 'stretch', height: height.row - 40, paddingHorizontal: 12 },
  cell: { height: '100%' },
  digit: { fontSize: 30, lineHeight: 38, fontWeight: '600', fontVariant: ['tabular-nums'] },
  digitWide: { fontSize: 38, lineHeight: 46 },
  caret: { width: 2.5, height: 34, borderRadius: 2 },
  clock: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  check: { transform: [{ scale: 2.6 }] },
  below: { alignSelf: 'stretch', maxWidth: width },
  belowWide: { width: '100%', alignSelf: 'center' },
  or: { flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 20 },
  rule: { flex: 1, height: 1 },
  sideBySide: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  under: { gap: 10 },
  half: { flex: 1, maxWidth: (width - 12) / 2 },
  // Close to the edge, so that the owner's words are never cut short on a narrow page.
  brand: { paddingHorizontal: 8 },
  brandWord: { fontSize: 18, lineHeight: 26, fontWeight: '500' },
  last: { alignItems: 'center', marginTop: 12, gap: 4 },
  after: { alignItems: 'center', marginTop: 22, gap: 8 },
  count: { fontSize: 16, lineHeight: 24, paddingVertical: 10, fontVariant: ['tabular-nums'] },
  foot: { marginTop: 'auto', paddingTop: 24, alignSelf: 'center' },
  turned: { transform: [{ scaleX: -1 }] },
});

export const themed = createStyles((t) => ({
  page: { backgroundColor: t.colors.background },
  box: { backgroundColor: t.colors.surface, borderColor: t.colors.border },
  focused: { borderColor: t.colors.outline },
  offline: { borderStyle: 'dashed', borderWidth: 2, borderColor: t.colors.outline },
  email: { fontSize: 19, color: t.colors.text },
  wrong: { color: t.colors.danger },
  caret: { backgroundColor: t.colors.primaryText },
  rule: { backgroundColor: t.colors.border },
}));

export const headHeight = (minHeight: number): ViewStyle => ({ minHeight });
/** Under the last of it there is room to scroll clear of the keyboard. */
export const pageRoom = (keyboard: number): ViewStyle => ({ paddingBottom: 32 + keyboard });
export const markSize = (size: number): ImageStyle => ({
  width: size,
  height: size,
});
export const markInk = (color: string): ImageStyle => ({ tintColor: color });
export const inked = (color: string): TextStyle => ({ color });
export const ringed = (ground: string, line: string): ViewStyle => ({
  backgroundColor: ground,
  borderColor: line,
});
