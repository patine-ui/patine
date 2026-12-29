import type { PlatformOSType } from 'react-native';

import { IS_WEB, PLATFORM } from '@/core/core.constants';
import type { DistributiveOmit } from '@/core/core.types';
import { DEFAULT_LABELS } from '@/core/theme/labels.constants';
import type { Labels } from '@/core/theme/labels.types';
import { clamp } from '@/core/utils/track.utils';
import {
  DEFAULT_BOTTOM_INSET,
  DIALOG_MARGIN,
  DISMISS_DISTANCE,
  DISMISS_HEIGHT_RATIO,
  DISMISS_VELOCITY,
  DRAG_START_DISTANCE,
  DROPDOWN_EDGE_MARGIN,
  DROPDOWN_GAP,
  EXPAND_FLICK_VELOCITY,
  EXPANDED_TOP_INSET,
  FIELD_PRESENTATION,
  FIELD_PROP_KEYS,
  FIELD_VALUE_KEYS,
  IOS_BOTTOM_INSET,
  RETURN_DISTANCE,
  RETURN_VELOCITY,
  SCROLLABLE_OVERFLOW,
  SHEET_MAX_WIDTH,
  SHEET_PRESENTATION,
  SHEET_SNAP,
} from './sheet.constants';
import type {
  AnchorRect,
  DropdownFrame,
  FieldAccessibilityOptions,
  FieldError,
  FieldPresentation,
  PickerFieldBaseProps,
  PickerFieldProps,
  ScrollNode,
  SheetDragFrame,
  SheetDragStops,
  SheetPresentation,
  SheetSnap,
} from './sheet.types';

/** A backdrop is a screen reader's way to close on phones; on the web the overlay's `CloseStop` is, and the backdrop goes unnamed. */
export const backdropRole = (label: string) => (IS_WEB ? null : ({ role: 'button', 'aria-label': label } as const));

/** `height` is px, or a fraction of the window when <= 1. */
export const resolveSheetHeight = (height: number | undefined, windowHeight: number) =>
  height === undefined ? undefined : height <= 1 ? windowHeight * height : height;

export const isVerticalDrag = (dx: number, dy: number) => Math.abs(dy) > DRAG_START_DISTANCE && Math.abs(dy) > Math.abs(dx);

/** `back` is how far the finger has brought the sheet up again from its lowest point. */
export const shouldDismiss = (dy: number, vy: number, sheetHeight: number, back = 0) => {
  'worklet';
  if (vy > DISMISS_VELOCITY) return true;
  if (vy < -RETURN_VELOCITY || back > RETURN_DISTANCE) return false;
  return dy > Math.min(DISMISS_DISTANCE, sheetHeight * DISMISS_HEIGHT_RATIO);
};

/** Above `base` the sheet grows (up to `max`); below it, it's pulled down toward closing. */
export const getDragFrame = (startHeight: number, dy: number, base: number, max: number, canClose: boolean): SheetDragFrame => {
  'worklet';
  const height = startHeight - dy;
  return {
    height: clamp(height, base, Math.max(max, base)),
    offset: canClose ? Math.max(0, base - height) : 0,
  };
};

export const getReleaseTarget = (frame: SheetDragFrame, vy: number, base: number, max: number, canClose: boolean, back = 0): SheetSnap => {
  'worklet';
  if (frame.offset > 0) return canClose && shouldDismiss(frame.offset, vy, base, back) ? SHEET_SNAP.close : SHEET_SNAP.base;
  if (max <= base) return SHEET_SNAP.base;
  if (vy < -EXPAND_FLICK_VELOCITY) return SHEET_SNAP.expanded;
  if (vy > EXPAND_FLICK_VELOCITY) return SHEET_SNAP.base;
  return frame.height - base > (max - base) / 2 ? SHEET_SNAP.expanded : SHEET_SNAP.base;
};

/** How far down from its place the sheet is for a drag frame: negative above it. */
export const toDragShift = (frame: SheetDragFrame, base: number) => {
  'worklet';
  return frame.offset - (frame.height - base);
};

/** Where the sheet settles for each snap that keeps it open, down from its place. */
export const getDragStops = (base: number, max: number): SheetDragStops => ({
  base: 0,
  // Not -0.
  expanded: Math.min(0, base - max) || 0,
});

/** Wheel up expands, wheel down collapses an expanded sheet or closes one at its base height. */
export const getWheelTarget = (deltaY: number, expanded: boolean, expandable: boolean, canClose: boolean): SheetSnap | null => {
  if (deltaY < 0) return expandable && !expanded ? SHEET_SNAP.expanded : null;
  if (expanded) return SHEET_SNAP.base;
  return canClose ? SHEET_SNAP.close : null;
};

/** Whether a scroll container between `target` and `root` can still scroll that way, so the wheel belongs to it. */
export const canScrollWithin = (
  target: ScrollNode | null,
  root: ScrollNode,
  deltaY: number,
  overflowOf: (node: ScrollNode) => string
): boolean => {
  for (let node = target; node && node !== root; node = node.parentElement) {
    if (!SCROLLABLE_OVERFLOW.includes(overflowOf(node))) continue;
    if (deltaY < 0 ? node.scrollTop > 0 : node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
  }
  return false;
};

/** Whether `target` is in content that scrolls, wherever it now stands in it. */
export const isInScroller = (target: ScrollNode | null, root: ScrollNode, overflowOf: (node: ScrollNode) => string): boolean => {
  for (let node = target; node && node !== root; node = node.parentElement)
    if (SCROLLABLE_OVERFLOW.includes(overflowOf(node)) && node.scrollHeight > node.clientHeight + 1) return true;
  return false;
};

/** `auto` picks a modal on web windows wider than the sheet, where a bottom sheet looks cut off. */
export const resolvePresentation = (
  presentation: SheetPresentation,
  platform: PlatformOSType,
  windowWidth: number
): Exclude<SheetPresentation, typeof SHEET_PRESENTATION.auto> => {
  if (presentation !== SHEET_PRESENTATION.auto) return presentation;
  return platform === PLATFORM.web && windowWidth >= SHEET_MAX_WIDTH + DIALOG_MARGIN * 2
    ? SHEET_PRESENTATION.modal
    : SHEET_PRESENTATION.bottomSheet;
};

/** A field's `auto`: a dropdown on the web, where options are expected under the field; on native, a sheet (`auto` again, resolved by the sheet). */
export const resolveFieldPresentation = (presentation: FieldPresentation, platform: PlatformOSType): FieldPresentation =>
  presentation === FIELD_PRESENTATION.auto && platform === PLATFORM.web ? FIELD_PRESENTATION.dropdown : presentation;

/** A tap on an open inline field collapses it; any other tap opens the picker. */
export const shouldCollapseOnPress = (presentation: FieldPresentation, open: boolean) => open && presentation === FIELD_PRESENTATION.inline;

/** Platform defaults for a bottom sheet. Mouse drags on the header would select its text on the web, so there only the handle drags. */
export const getSheetDefaults = (platform: PlatformOSType) => ({
  bottomInset: platform === PLATFORM.ios ? IOS_BOTTOM_INSET : DEFAULT_BOTTOM_INSET,
  draggable: platform !== PLATFORM.web,
  expandedTopInset: EXPANDED_TOP_INSET[platform] ?? 0,
});

/** `rect`, measured in the window, as it sits inside `area`. */
export const toLocalRect = (rect: AnchorRect, area: AnchorRect): AnchorRect => ({
  ...rect,
  x: rect.x - area.x,
  y: rect.y - area.y,
});

/** Opens below the anchor, or above it when there's more room there and not enough below. Grows to `minWidth`, kept inside the window. */
export const getDropdownFrame = (
  anchor: AnchorRect,
  windowSize: { width: number; height: number },
  preferredHeight: number,
  minWidth = 0
): DropdownFrame => {
  const windowHeight = windowSize.height;
  const width = Math.max(anchor.width, Math.min(minWidth, windowSize.width - DROPDOWN_EDGE_MARGIN * 2));
  const left = Math.max(0, Math.min(anchor.x, windowSize.width - DROPDOWN_EDGE_MARGIN - width));
  const below = windowHeight - (anchor.y + anchor.height) - DROPDOWN_GAP - DROPDOWN_EDGE_MARGIN;
  const above = anchor.y - DROPDOWN_GAP - DROPDOWN_EDGE_MARGIN;
  if (below < preferredHeight && above > below) {
    return {
      left,
      width,
      bottom: windowHeight - anchor.y + DROPDOWN_GAP,
      maxHeight: Math.min(preferredHeight, above),
    };
  }
  return {
    left,
    width,
    top: anchor.y + anchor.height + DROPDOWN_GAP,
    maxHeight: Math.min(preferredHeight, below),
  };
};

type FieldPropKey = (typeof FIELD_PROP_KEYS)[number];
type SharedFieldPropKey = 'theme' | 'styles';

/** Splits a `*PickerField`'s props into the field's and its sheet's; both get `theme` and `styles`. */
export const splitFieldProps = <P extends PickerFieldBaseProps<string>>(props: P) => {
  const field: Partial<Record<FieldPropKey | SharedFieldPropKey, unknown>> = {
    theme: props.theme,
    styles: props.styles,
  };
  const sheet: Record<string, unknown> = { ...(props as object) };
  for (const key of FIELD_PROP_KEYS) {
    field[key] = (props as Partial<PickerFieldProps>)[key];
    delete sheet[key];
  }
  // The field owns the value (useFieldValue) and hands the sheet its own `value` and `onConfirm`.
  for (const key of FIELD_VALUE_KEYS) delete sheet[key];
  return {
    field: field as Pick<PickerFieldProps, FieldPropKey | SharedFieldPropKey>,
    sheet: sheet as DistributiveOmit<P, FieldPropKey | (typeof FIELD_VALUE_KEYS)[number]>,
  };
};

/** The line under a field: the `error` message, or the helper text while there's none. */
export const getFieldMessage = (error?: FieldError, helperText?: string) => (typeof error === 'string' && error ? error : helperText);

/** The id of a field's message, for `aria-describedby`. An error's ends in `-error`, so a form can find its first one. */
export const getMessageId = (fieldId: string, error?: FieldError) => `${fieldId}-${error ? 'error' : 'help'}`;

/** What a screen reader says on a field: its name and whether it's required, then its value and error. */
export const getFieldAccessibility = (
  { name, value, error, required }: FieldAccessibilityOptions,
  words: Pick<Labels, 'required' | 'invalid'> = DEFAULT_LABELS
) => {
  const errorHint = typeof error === 'string' && error ? error : error ? words.invalid : '';
  return {
    'aria-label': required ? `${name}, ${words.required}` : name,
    accessibilityHint: [value, errorHint].filter(Boolean).join('. ') || undefined,
  };
};

/** Says what a field opens. A React Native Web prop, missing from React Native's types; phones have no word for it. */
export const popupProps = (popup: 'dialog' | 'listbox') => (IS_WEB ? { 'aria-haspopup': popup } : null);

/** The sheet's height: the expanded height while expanded, else its own height up to `maxHeight`. */
export const getSheetBox = (expanded: boolean, expandedPx: number, maxHeight: number, height: number | undefined) => ({
  maxHeight: expanded ? expandedPx : maxHeight,
  height: expanded ? expandedPx : height,
});

/** Room under a sheet's content for the home indicator. */
export const getBottomInset = (inset: number) => ({ paddingBottom: inset });

/** Keeps the content off the part of the sheet that hangs below the window. */
export const getSnapCut = (cut: number) => ({ marginBottom: cut });

/** A plain height, from a measured or computed number. */
export const getHeight = (height: number) => ({ height });

/** A box at a measured rectangle. */
export const getRectBox = (rect: { x: number; y: number; width: number; height: number }) => ({
  left: rect.x,
  top: rect.y,
  width: rect.width,
  height: rect.height,
});

/** Which edges a scroller's content goes on past. Under a point is rounding, and so is a bounce beyond the end. */
export const getHiddenEdges = (offset: number, box: number, content: number) => {
  const room = content - box;
  return {
    above: Math.min(offset, room) >= 1,
    below: room - offset >= 1,
  };
};
