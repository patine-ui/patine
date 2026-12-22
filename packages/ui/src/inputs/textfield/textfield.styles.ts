import { Platform, StyleSheet, type ViewStyle } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { createStyles } from '@/core/theme/theme.utils';
import { FIELD_DESIGN } from '@/overlays/sheet/sheet.constants';
import { CLEAR_SIZE, FOCUS_EDGE, HALO_WIDTH, SEARCH_CLEAR_SPACE } from './textfield.constants';

export const styles = StyleSheet.create({
  /** Over the field's own 1pt border. */
  edge: { position: 'absolute', top: -1, right: -1, bottom: -1, left: -1 },
  /** A click anywhere on the field puts the caret in it, so the whole box says so. */
  typing: Platform.select({ web: { cursor: 'text' as ViewStyle['cursor'] }, default: {} }),
  /** The box grows to the input's height; icons and buttons sit on its first line. */
  multilineField: { alignItems: 'flex-start' },
  /** Padding sits on the box, so a TextArea's content height is its text's alone. */
  input: { flex: 1, minWidth: 0, alignSelf: 'stretch', padding: 0, margin: 0 },
  multilineInput: { alignSelf: 'auto', textAlignVertical: 'top' },
  action: { paddingHorizontal: 6 },
  /** The clear ✕: a round button, so its hover and press fill is a circle around the mark. */
  clear: { width: CLEAR_SIZE, height: CLEAR_SIZE, borderRadius: CLEAR_SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'flex-start' },
  message: { flex: 1 },
  counter: { marginTop: 4, marginStart: 'auto' },
  searchRow: { flexDirection: 'row', alignItems: 'center' },
  searchInput: { flex: 1 },
  searchClear: { position: 'absolute' },
  searchInputPad: { paddingEnd: SEARCH_CLEAR_SPACE },
  cancel: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
});

export const themed = createStyles((t) => ({
  label: { color: t.colors.text },
  edgeHover: { borderRadius: t.radius.md, borderWidth: 1, borderColor: t.colors[FIELD_DESIGN[t.design].hoverOutline] },
  edgeFocus: { borderRadius: t.radius.md, borderWidth: FOCUS_EDGE, borderColor: t.colors.primary },
  edgeInvalid: { borderColor: t.colors.danger },
  halo: { borderRadius: t.radius.md, boxShadow: `0px 0px 0px ${HALO_WIDTH}px ${t.colors.primary}` },
  haloInvalid: { boxShadow: `0px 0px 0px ${HALO_WIDTH}px ${t.colors.danger}` },
  button: { borderRadius: t.radius.sm },
  searchRow: { gap: t.spacing.sm },
  searchClear: { end: t.spacing.xs },
  cancel: { borderRadius: t.radius.sm, paddingHorizontal: t.spacing.xs },
  counterFloating: { paddingEnd: t.spacing.md },
}));
