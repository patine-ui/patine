import { StyleSheet } from 'react-native';

import { createStyles } from '@/core/theme/theme.utils';
import { TOOL_LOOK } from './toolcall.constants';

const { name, result } = TOOL_LOOK;

export const styles = StyleSheet.create({
  box: { borderWidth: StyleSheet.hairlineWidth, borderRadius: TOOL_LOOK.radius },
  row: {
    borderRadius: TOOL_LOOK.radius,
    paddingHorizontal: TOOL_LOOK.paddingHorizontal,
    paddingVertical: TOOL_LOOK.paddingVertical,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: TOOL_LOOK.gap, minHeight: TOOL_LOOK.tile },
  tile: {
    width: TOOL_LOOK.tile,
    height: TOOL_LOOK.tile,
    borderRadius: TOOL_LOOK.tileRadius,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { flex: 1 },
  /** The name and what is between its brackets: a Text in a Text has a size of its own. */
  call: { fontSize: name.fontSize, lineHeight: name.fontSize * name.lineHeight, letterSpacing: 0 },
  mark: { width: TOOL_LOOK.mark, height: TOOL_LOOK.mark },
  layer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
  ring: { width: TOOL_LOOK.mark, height: TOOL_LOOK.mark, borderRadius: TOOL_LOOK.mark / 2, borderWidth: TOOL_LOOK.ring },
  /** Under the name, clear of the icon. */
  result: { flexDirection: 'row', alignItems: 'baseline', gap: TOOL_LOOK.gap, marginTop: result.above },
  indented: { paddingStart: TOOL_LOOK.tile + TOOL_LOOK.gap },
  resultText: { fontSize: result.fontSize, lineHeight: result.fontSize * result.lineHeight, letterSpacing: 0 },
  answer: { flex: 1 },
});

export const themed = createStyles((t) => ({
  box: { backgroundColor: t.colors.background, borderColor: t.colors.border },
  tile: { backgroundColor: t.colors.surface, borderColor: t.colors.border },
  // The side after the box: the shorthand would cover it on the web.
  ring: { borderColor: t.colors.border, borderTopColor: t.colors.primary },
  content: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.colors.border, padding: t.spacing.md },
}));
