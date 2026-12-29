import { Platform, StyleSheet } from 'react-native';

import { FOCUS_RING, MIN_TOUCH_TARGET } from '@/core/a11y/a11y.constants';
import { cs } from '@/core/core.styles';
import { createStyles } from '@/core/theme/theme.utils';
import { DIALOG_MARGIN, DROPDOWN_PADDING, FIELD_HEIGHT, FOCUS_EDGE, HALO_WIDTH, SHEET_MAX_WIDTH } from './sheet.constants';

/** Room at the top of a scrolling body for a focus ring, which it would cut. The header's bottom padding is as much. */
const RING_ROOM = FOCUS_RING.width + FOCUS_RING.offset;

export const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  container: { flex: 1, justifyContent: 'flex-end' },
  dialogContainer: { flex: 1, justifyContent: 'center', padding: DIALOG_MARGIN },
  sheetFrame: { width: '100%', alignSelf: 'center', maxWidth: SHEET_MAX_WIDTH },
  sheet: { width: '100%', overflow: 'hidden' },
  /** Sheet-coloured, under the sheet: what shows below it while it's dragged above its height. Overlaps by a pixel: a sheet caught
   * between two pixels would show a hairline there. */
  filler: { position: 'absolute', top: '100%', left: 0, right: 0, marginTop: -1 },
  dialogHeader: { paddingTop: 12 },
  /** A mouse that drags the sheet by its header would select the text it passes. */
  dragArea: Platform.select({ web: { userSelect: 'none', cursor: 'grab' } as object, default: {} }),
  handleArea: { alignItems: 'center', paddingTop: 8, paddingBottom: 10 },
  /** Over the strip and the top of the header, so its 44pt touch area takes no room of its own. */
  contents: { display: 'contents' },
  snapHandleStrip: { height: 25 },
  snapHandle: { position: 'absolute', top: 0, alignSelf: 'center' },
  handleButton: { width: 88, height: MIN_TOUCH_TARGET, alignItems: 'center', paddingTop: 10 },
  handle: { width: 40, height: 5, borderRadius: 3 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH_TARGET, paddingBottom: 4 },
  headerSide: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  headerRight: { justifyContent: 'flex-end' },
  headerTitle: { flex: 2, alignItems: 'flex-start' },
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  /** Padded for a comfortable hover and press area; the negative margin keeps the label lined up with the edge. */
  button: { paddingVertical: 6, paddingHorizontal: 8, marginHorizontal: -8 },
  /** Its glyph lines up with the header's edge; the rest of the 44pt is touch room. */
  close: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: 'center', justifyContent: 'center', marginEnd: -14 },
  /** Over everything, at the top of the window. */
  closeStop: { position: 'absolute', top: 16, alignSelf: 'center', minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  unplaced: { opacity: 0 },
  dropdownOverlay: { position: 'absolute' },
  dropdown: { position: 'absolute', borderWidth: StyleSheet.hairlineWidth, paddingVertical: DROPDOWN_PADDING, overflow: 'hidden' },
  fromTop: { transformOrigin: 'center top' },
  fromBottom: { transformOrigin: 'center bottom' },
  dropdownScroll: { flexGrow: 0, flexShrink: 1 },
  inline: { overflow: 'hidden' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 24 },
  dropdownFooter: {
    paddingTop: 8,
    paddingBottom: 2,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  content: { paddingHorizontal: 16, paddingBottom: 8 },
  compactContent: { paddingHorizontal: 8 },
  /** Gives way to the footer on a short screen and scrolls. */
  body: { flexShrink: 1, marginTop: -RING_ROOM },
  bodyScroll: { flexGrow: 0, flexShrink: 1 },
  /** On the edge the content goes under, over the content. */
  bodyEdge: { position: 'absolute', left: 0, right: 0 },
  bodyTop: { top: 0 },
  bodyBottom: { bottom: 0 },
  fillingContent: { flexGrow: 1 },
  scrolledContent: { paddingTop: RING_ROOM },
  fieldLabel: { marginBottom: 6 },
  /** Beside a counter it is in a row, where a long message would run past the field instead of wrapping. */
  messageBox: { flexShrink: 1 },
  fieldMessage: { marginTop: 4 },
  centeredMessage: { textAlign: 'center' },
  trigger: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  /** Over a field's own 1pt border. */
  fieldEdge: { position: 'absolute', top: -1, right: -1, bottom: -1, left: -1 },
  /** Inside the search input's own border, where `fieldEdge` expects to be. */
  searchEdge: { position: 'absolute', top: 1, right: 1, bottom: 1, left: 1 },
  triggerRow: { flexDirection: 'row', alignItems: 'center' },
  triggerIcon: { marginEnd: 8 },
  clearButton: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  chevron: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center', marginStart: 4 },
  chevronMark: {
    ...cs.ltr,
    width: 8,
    height: 8,
    borderRightWidth: 1.75,
    borderBottomWidth: 1.75,
    marginTop: -4,
    transform: [{ rotate: '45deg' }],
  },
});

/**
 * The text-field box, shared by TextField, picker fields and PhoneField, resting and invalid; `FieldEdge` draws the rest
 * over it.
 */
export const fieldStyles = createStyles((t) => {
  const inset = (width: number) => t.spacing.md - (width - 1);
  return {
    box: {
      minHeight: FIELD_HEIGHT,
      gap: t.spacing.sm,
      backgroundColor: t.colors.background,
      borderWidth: 1,
      borderColor: t.colors.outline,
      borderRadius: t.radius.md,
      paddingHorizontal: inset(1),
    },
    invalid: { borderColor: t.colors.danger },
    multiline: { paddingVertical: inset(1) },
  };
});

/** What `FieldEdge` draws over that box: the hovered edge, the focused one and its halo. */
export const edgeStyles = createStyles((t) => ({
  hover: { borderRadius: t.radius.md, borderWidth: 1, borderColor: t.colors.textSecondary },
  focus: { borderRadius: t.radius.md, borderWidth: FOCUS_EDGE, borderColor: t.colors.primary },
  invalid: { borderColor: t.colors.danger },
  halo: { borderRadius: t.radius.md, boxShadow: `0px 0px 0px ${HALO_WIDTH}px ${t.colors.primary}` },
  haloInvalid: { boxShadow: `0px 0px 0px ${HALO_WIDTH}px ${t.colors.danger}` },
}));

/** The sheet's surface: the backdrop, the sheet and its filler, the handle, the footer, and its corners as a sheet or a dialog. */
export const sheetStyles = createStyles((t) => ({
  backdrop: { backgroundColor: t.colors.backdrop },
  surface: { backgroundColor: t.colors.sheet },
  closeStop: {
    backgroundColor: t.colors.sheet,
    borderRadius: t.radius.full,
    paddingHorizontal: t.spacing.lg,
    boxShadow: t.shadows.lg,
  },
  dropdown: { backgroundColor: t.colors.sheet, borderColor: t.colors.border, borderRadius: t.radius.md, boxShadow: t.shadows.lg },
  dropdownFooter: { borderTopColor: t.colors.border, paddingHorizontal: t.spacing.lg },
  chevronOpen: { borderColor: t.colors.primaryText },
  chevronClosed: { borderColor: t.colors.textSecondary },
  pressArea: { borderRadius: t.radius.md },
  round: { borderRadius: t.radius.full },
  button: { borderRadius: t.radius.sm },
  inline: { paddingTop: t.spacing.sm },
  header: { paddingHorizontal: t.spacing.lg },
  handle: { backgroundColor: t.colors.handle },
  footer: { paddingHorizontal: t.spacing.lg, paddingTop: t.spacing.md },
  dialog: { borderRadius: t.radius.sheet, paddingBottom: t.spacing.md },
  sheet: { borderTopLeftRadius: t.radius.sheet, borderTopRightRadius: t.radius.sheet },
}));
