import type React from 'react';
import type { RefObject } from 'react';
import type {
  GestureResponderHandlers,
  HostInstance,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { SlotStyles, ThemableProps, Theme } from '@/core';
import type { DragGesture, PressFeel, SpringShape } from '@/core/animation/animation.types';
import type {
  DistributiveOmit,
  FormNameProps,
  OpenStateProps,
  ReturnFocusProps,
  TouchableProps,
  TriggeredOpenProps,
  ValueOf,
} from '@/core/core.types';
import type { FormEntry } from '@/core/utils/form.utils';
import type { FIELD_PRESENTATION, SHEET_PRESENTATION, SHEET_SNAP, SNAP_CONTENT } from './sheet.constants';

/** `auto`: a centered modal on web windows wider than the sheet, a bottom sheet everywhere else. */
export type SheetPresentation = ValueOf<typeof SHEET_PRESENTATION>;

/** A sheet presentation, `dropdown`: a popover under the field, or `inline`: expanded in place under the field. */
export type FieldPresentation = ValueOf<typeof FIELD_PRESENTATION>;

export interface FieldSheetContextValue {
  presentation: FieldPresentation;
  /** The field, measured when a dropdown opens */
  anchor: AnchorRect | null;
}

/** A height a sheet rests at: a fraction of the window when <= 1, px above that, or `'content'`, as tall as what's in it. */
export type SnapPoint = number | typeof SNAP_CONTENT;

export type BottomSheetSlot = 'backdrop' | 'sheet' | 'handle' | 'header' | 'title' | 'content' | 'footer';

export interface BottomSheetProps extends ThemableProps, TriggeredOpenProps, ReturnFocusProps {
  children: React.ReactNode;
  /** One pressable element, such as a Button, that opens it. Its own `onPress` still runs. Without it, control `open` */
  trigger?: React.ReactElement<{ onPress?: (...args: never[]) => void }>;
  /** The header's title. A string is also the sheet's name for screen readers */
  title?: React.ReactNode;
  /** The sheet's name for screen readers, when `title` isn't a string */
  'aria-label'?: string;
  /** Rendered on the right side of the header (e.g. a Done button) */
  headerRight?: React.ReactNode;
  /** Rendered on the left side of the header (e.g. a Cancel button) */
  headerLeft?: React.ReactNode;
  /** Pinned under the content, e.g. a row of buttons */
  footer?: React.ReactNode;
  /** Drag the sheet down (wheel down on the web) to dismiss. Default: true */
  enableSwipeToClose?: boolean;
  /** The header row is a drag area too, not just the handle. Default: true on native, false on the web (where mouse drags there would select text) */
  draggable?: boolean;
  /** Let the sheet grow to `expandedHeight`: drag the handle up, or wheel up on the web. Default: true */
  expandable?: boolean;
  /** Expanded height (px, or a fraction of the window when <= 1). Default: the window below the status bar */
  expandedHeight?: number;
  /**
   * Heights the sheet rests at, dragged or stepped between: fractions of the window (<= 1), px, or `'content'`. Takes the
   * place of `height`, `expandable`, `expandedHeight` and `maxHeightRatio`; ignored in a centered modal
   */
  snapPoints?: readonly SnapPoint[];
  /** The stop it's at, one of `snapPoints`. Leave it out to let the sheet keep its own */
  activeSnapPoint?: SnapPoint;
  /** The stop it opens at. Default: the first of `snapPoints` */
  defaultActiveSnapPoint?: SnapPoint;
  /** Called with the stop a person moves the sheet to; not when it closes, or when `activeSnapPoint` changes */
  onActiveSnapPointChange?: (snapPoint: SnapPoint) => void;
  /** The grab bar at the top of a bottom sheet. With `snapPoints` it's also the control for keyboards and screen readers. Default: true */
  showHandle?: boolean;
  /** Tap the backdrop to dismiss. Default: true */
  closeOnBackdropPress?: boolean;
  /** Max sheet height as a fraction of the window. Default: 0.9 */
  maxHeightRatio?: number;
  /** Fixed sheet height (px or fraction of the window when <= 1) */
  height?: number;
  /**
   * Scrolls the content between the header and the footer when the sheet has no room for all of it, as with the keyboard up. Turn it
   * off for content that scrolls itself, such as a list. Default: true, false with a `height` or `snapPoints`
   */
  scrollable?: boolean;
  /** Extra bottom padding for home indicators. Default: 24 on iOS, 12 elsewhere. At most 12 above the keyboard */
  bottomInset?: number;
  /** 'bottomSheet', 'modal' (a centered card), or 'auto': a card on wide web windows, a sheet elsewhere. Default: 'auto' */
  presentation?: SheetPresentation;
  /** What a screen reader says for the backdrop and the ✕, which close the sheet. Default: 'Close' */
  closeLabel?: string;
  /** A ✕ in the header of the centered modal, unless `headerRight` takes its place. A bottom sheet has its handle instead. Default: true */
  showCloseButton?: boolean;
  /** Per-part style overrides */
  styles?: SlotStyles<BottomSheetSlot>;
  /** Called once the open animation ends */
  onOpened?: () => void;
  /** Called once the close animation ends and the sheet unmounts */
  onClosed?: () => void;
  testID?: string;
}

export interface SheetChromeProps extends ThemableProps, OpenStateProps {
  /** The header title */
  title?: React.ReactNode;
  /** Default: `labels.done` ('Done') */
  confirmLabel?: string;
  /** Default: 'Cancel' */
  cancelLabel?: string;
  /** Show the cancel button. Default: true */
  showCancel?: boolean;
  /** Bottom sheet or centered modal. Default: 'auto' (modal on wide web windows) */
  presentation?: SheetPresentation;
  /** Passed through to the underlying BottomSheet */
  sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>;
}

export interface PickerSheetProps extends Omit<SheetChromeProps, 'presentation'> {
  /** Default: the field's presentation, else 'auto' */
  presentation?: FieldPresentation;
  /** Called when the user presses Done */
  onConfirm?: () => void;
  /** Dims Done and blocks it, e.g. until a choice is valid. Default: false */
  confirmDisabled?: boolean;
  /** In a field's dropdown: drawn exactly over the field while open, to go on typing in it */
  overlay?: React.ReactNode;
  /** In a dropdown: a press outside it, where that isn't the same as Cancel. Default: closes it */
  onPressOutside?: () => void;
  children: React.ReactNode;
}

export interface DraftOptions<V> {
  /** Resets the draft to `value` when it changes, open or not */
  resetKey?: unknown;
  /** Called with each change in an `inline` field, which has no Done button */
  commit?: (v: V) => void;
}

export interface SheetContentProps {
  children: React.ReactNode;
  /** Narrower side padding, for content with its own inner spacing (e.g. a calendar). */
  compact?: boolean;
}

export interface ScrollBodyProps {
  children: React.ReactNode;
  /** As tall as the room it is given, instead of its content */
  fills?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

export interface BodyEdgeProps {
  side: 'top' | 'bottom';
  /** The content goes on past this side */
  on: boolean;
}

export interface SheetHeaderProps {
  title?: React.ReactNode;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  theme: Theme;
  slots?: SlotStyles<BottomSheetSlot>;
}

export interface SheetCloseButtonProps {
  label: string;
  onPress: () => void;
  theme: Theme;
}

export interface SheetButtonProps {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  theme: Theme;
}

/** Where a drag or a wheel gesture leaves the sheet. */
export type SheetSnap = ValueOf<typeof SHEET_SNAP>;

export interface SheetDragFrame {
  height: number;
  /** How far the sheet is pulled below its base height, toward closing. */
  offset: number;
}

export interface SheetResizeOptions {
  /** True while the sheet is shown. */
  active: boolean;
  /** 0 off the window → 1 in place */
  progress: SharedValue<number>;
  spring: SpringShape;
  /** How far it comes in from. Default: its own height */
  distance?: number;
  draggable: boolean;
  expandable: boolean;
  swipeToClose: boolean;
  expandedHeight: number;
  onClose: () => void;
}

/** Scroll offsets of the drag area where the sheet is closed, at its base height and expanded; pulling down lowers it. */
export interface SheetDragStops {
  base: number;
  expanded: number;
}

export interface SheetResize {
  sheetRef: RefObject<HostInstance | null>;
  /** For the `DragArea` around the handle, or the handle and the header */
  gesture: DragGesture;
  onLayout: (e: LayoutChangeEvent) => void;
  expanded: boolean;
  /** The sheet frame's slide and drag. Expanded, it hangs below the window by the extra height and is lifted back by the drag. */
  frameStyle: StyleProp<ViewStyle>;
  dimStyle: StyleProp<ViewStyle>;
}

/** The parts of a DOM element the web wheel handling reads; the library builds without DOM typings. */
export interface ScrollNode {
  parentElement: ScrollNode | null;
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

export interface WheelEventLike {
  deltaY: number;
  target: ScrollNode | null;
  preventDefault: () => void;
}

export interface TouchEventLike {
  touches: ArrayLike<{ clientX: number; clientY: number }>;
  target: ScrollNode | null;
  cancelable: boolean;
  preventDefault: () => void;
}

export interface TouchHost extends ScrollNode {
  addEventListener: (type: string, listener: (e: TouchEventLike) => void, options: { passive: boolean }) => void;
  removeEventListener: (type: string, listener: (e: TouchEventLike) => void) => void;
}

/** What `snapPoints` are measured against, in px. */
export interface SnapRoom {
  /** The window, which fractions are of */
  area: number;
  /** The tallest a sheet can be now: under the status bar and above the keyboard */
  room: number;
  content: number;
}

export interface SnapLimits {
  lowest: number;
  highest: number;
  /** Below the lowest stop is closed, rather than past the end */
  canClose: boolean;
}

export interface SheetSnapOptions
  extends Pick<BottomSheetProps, 'snapPoints' | 'activeSnapPoint' | 'defaultActiveSnapPoint' | 'onActiveSnapPointChange'> {
  mounted: boolean;
  visible: boolean;
  progress: SharedValue<number>;
  spring: SpringShape;
  area: number;
  /** Kept clear above the sheet, for the status bar */
  topInset: number;
  /** What the keyboard takes of the area */
  keyboard: number;
  /** The tallest a `'content'` stop gets */
  maxContent: number;
  canClose: boolean;
  onClose: () => void;
  /** The handle's name for screen readers */
  label: string;
}

/** What a scroller inside the sheet tells it, and is told, so one drag can pass between them. */
export interface SheetScrollContextValue {
  register: () => () => void;
  scrollEnabled: boolean;
  onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

export interface SheetSnapState {
  sheetRef: RefObject<HostInstance | null>;
  /** The sheet's own height: its tallest stop's. */
  box: number;
  /** How much of it hangs below the window at rest, which the content stays out of. */
  cut: number;
  fitsContent: boolean;
  frameStyle: StyleProp<ViewStyle>;
  dimStyle: StyleProp<ViewStyle>;
  footerStyle: StyleProp<ViewStyle>;
  handleGesture: DragGesture;
  headerGesture: DragGesture;
  contentHandlers: GestureResponderHandlers;
  scrollContext: SheetScrollContextValue | null;
  /**
   * Takes a touch nothing in the content wants, on phones. Otherwise React Native's Modal does, and moves are then offered only
   * to what's above it, never to the sheet. It goes on a view with `display: 'contents'`: that one has no native view, and iOS
   * doesn't scroll a list inside a native view that holds the touch.
   */
  holdsTouch: (() => boolean) | undefined;
  /** On the space left under the content, which says how tall the content is. */
  onSpaceLayout: (e: LayoutChangeEvent) => void;
  handle: Omit<TouchableProps, 'role' | 'children'> & { role: 'slider' };
}

export interface SnapSheetProps extends Pick<BottomSheetProps, 'title' | 'headerLeft' | 'headerRight' | 'footer' | 'children'> {
  snap: SheetSnapState;
  /** What a screen reader calls it */
  name?: string;
  showHandle: boolean;
  draggable: boolean;
  bottomInset: number;
  onClose: () => void;
  theme: Theme;
  slots?: SlotStyles<BottomSheetSlot>;
}

export interface WheelHost extends ScrollNode {
  addEventListener: (type: 'wheel', listener: (e: WheelEventLike) => void, options: { passive: boolean }) => void;
  removeEventListener: (type: 'wheel', listener: (e: WheelEventLike) => void) => void;
}

export interface SheetAnimationOptions {
  visible: boolean;
  theme: Theme;
  onOpened?: () => void;
  onClosed?: () => void;
}

/** The field a dropdown opens from: attach `ref`, call `measure` on open, and read `rect`. Named so the build can emit the hooks returning it. */
export interface FieldAnchor {
  ref: RefObject<HostInstance | null>;
  rect: AnchorRect | null;
  measure: () => void;
}

/** A view's position in window coordinates, from `measureInWindow`. */
export interface AnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface InlinePanelProps {
  visible: boolean;
  /** It's a list under a field being typed in, so the two stay in view together over the keyboard. */
  typing?: boolean;
  children: React.ReactNode;
  theme: Theme;
}

export interface DropdownFrame {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}

export interface DropdownProps extends ThemableProps {
  visible: boolean;
  /** The field the dropdown opens from; nothing renders until it's measured. */
  anchor: AnchorRect | null;
  onClose: () => void;
  /** A press outside it, or its way out for a keyboard, where that isn't the same as Escape. Default: `onClose` */
  onPressOutside?: () => void;
  /** Makes it a dialog by this name. Leave it out for a menu or a list, which say what they are themselves */
  'aria-label'?: string;
  children: React.ReactNode;
  /** Drawn exactly over the anchor field, e.g. an input that stands in for it while open */
  overlay?: React.ReactNode;
  maxHeight?: number;
  /** Wider than the anchor when it's narrower than this, still within the window */
  minWidth?: number;
  /** Stays invisible while false, e.g. until its content is measured and it knows which side of the field it fits on. Default: true */
  ready?: boolean;
  /** After it has faded out and unmounted */
  onClosed?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface ChevronInfo {
  open: boolean;
  theme: Theme;
}

export interface ChevronProps {
  open: boolean;
  /** 0 → 1 as a mouse comes over what it belongs to: it dips the way it points */
  hover?: PressFeel['hover'];
  renderChevron?: (info: ChevronInfo) => React.ReactNode;
  theme: Theme;
  style?: StyleProp<ViewStyle>;
}

export type PickerFieldSlot = 'label' | 'trigger' | 'triggerText' | 'placeholder' | 'chevron' | 'clear' | 'helperText';

/** A field's error: a message shown under it, or `true` to mark it invalid without one. */
export type FieldError = string | boolean;

/** A field's validation state, set from your form: the field shows it, it doesn't check the value. */
/** The three fading layers `FieldEdge` draws, from `useFieldFeel`. */
export interface FieldEdgeFeel {
  hover: ViewStyle;
  focus: ViewStyle;
  halo: ViewStyle;
}

export interface FieldStatusProps {
  /** Shows the field as invalid, with the message under it when it's a string */
  error?: FieldError;
  /** Shown under the field, replaced by the `error` message */
  helperText?: string;
  /** Marks the label with an asterisk and tells screen readers the field is required. With a `name`, a form on the web isn't sent without it */
  required?: boolean;
}

export interface PickerFieldTriggerInfo {
  /** With the `inline` presentation, a second call collapses the picker */
  open: () => void;
  displayValue: string;
  disabled: boolean;
  /** The field's `error`, to show your trigger as invalid */
  error?: FieldError;
}

/** The props every `*PickerField` shares; `styles` also reaches the picker inside the sheet, so it takes the picker's slots `S` too. */
export interface PickerFieldBaseProps<S extends string = never> extends ThemableProps, FieldStatusProps, FormNameProps, TriggeredOpenProps {
  /** Label rendered above the field, and the sheet title unless `title` is set */
  label?: string;
  /** Default: 'Select…' */
  placeholder?: string;
  /** Text shown in the field. Default: the value, formatted for `locale` */
  displayValue?: string;
  /** Dims it and ignores input. Default: false */
  disabled?: boolean;
  /** Show a clear (✕) button while the field has a value; it calls `onValueChange` with `null` */
  clearable?: boolean;
  /** Custom trigger: render anything and call `open()` */
  renderTrigger?: (info: PickerFieldTriggerInfo) => React.ReactNode;
  /** Custom chevron icon; it still rotates as the field opens and closes */
  renderChevron?: (info: ChevronInfo) => React.ReactNode;
  /**
   * Where the picker opens: `dropdown` under the field, `bottomSheet`, `modal`, `inline`: expanded in place under the field, committing each
   * change (no Cancel / Done) and collapsing on a second tap, or `auto`: a dropdown on the web, a bottom sheet on native. Default: 'auto'
   */
  presentation?: FieldPresentation;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<PickerFieldSlot | S>;
  /** On the default trigger */
  testID?: string;
}

export interface PickerFieldProps extends PickerFieldBaseProps {
  /** Called by the clear (✕) button: empty your value here */
  onClear?: () => void;
  /** With a `name`, what the form on the web gets: your value as plain text, '' when null, or one for each of several */
  formValue?: FormEntry | (() => FormEntry);
  /** The form is being reset: put a value you don't leave to the app back to its default */
  onReset?: () => void;
  /** Shown before the value, such as a color swatch or a flag */
  icon?: React.ReactNode;
  /** With a `renderTrigger` that is typed in, the `id` of its input: the label names it, and `getMessageId` of it is the message's */
  inputId?: string;
  /** Render the sheet the field opens: spread the state on it */
  children: (sheet: FieldSheetState) => React.ReactNode;
}

/** What a PickerField hands the sheet it renders. */
export interface FieldSheetState {
  open: boolean;
  /** Closes the field's sheet; it's only ever called with `false` */
  onOpenChange: (open: boolean) => void;
}

/** A picker field's value: the field keeps its own from `defaultValue`, or you control it with `value`. */
export interface FieldValueProps<V> {
  /** The value, when you control it; `null` for none */
  value?: V | null;
  /** The value at first, when the field keeps its own. Default: none */
  defaultValue?: V | null;
  /** Called with the confirmed value (Done, or each change when `inline`), and with `null` when the user clears the field. Never when `value` changes from your code */
  onValueChange?: (value: V | null) => void;
}

/** A sheet's `value` + `onConfirm` turned into a field's `value`, `defaultValue` and `onValueChange`, one union member (mode) at a time. */
type ToFieldValue<P> = P extends { onConfirm: (value: infer V) => void } ? Omit<P, 'value' | 'onConfirm'> & FieldValueProps<V> : P;

/** A sheet's props turned into a field's: no `open` (the field owns the open state), the value as `value` + `onValueChange`, and the field props in place of the picker's own `style`, `testID`... */
export type WithPickerField<SheetProps, S extends string> = ToFieldValue<DistributiveOmit<SheetProps, keyof PickerFieldBaseProps>> &
  PickerFieldBaseProps<S>;

export interface FieldLabelProps {
  label: string;
  /** The web: the `id` of the input it names, which makes it a real `<label>`: pressing it puts the caret there */
  htmlFor?: string;
  invalid?: boolean;
  required?: boolean;
  theme: Theme;
  style?: StyleProp<TextStyle>;
}

export interface CloseStopProps {
  /** Default: the labels' `close` */
  label?: string;
  onPress: () => void;
  theme: Theme;
}

export interface FieldTriggerProps extends Omit<FieldStatusProps, 'helperText'> {
  /** The button that opens it */
  ref?: React.Ref<HostInstance>;
  displayValue: string;
  /** Leading element before `displayValue` */
  icon?: React.ReactNode;
  /** Replaces the value or placeholder, e.g. with chips */
  children?: React.ReactNode;
  placeholder: string;
  label?: string;
  open: boolean;
  /** What it opens, for screen readers on the web. Default: 'dialog' */
  popup?: 'dialog' | 'listbox';
  disabled: boolean;
  clearable: boolean;
  onOpen: () => void;
  onClear?: () => void;
  renderChevron?: (info: ChevronInfo) => React.ReactNode;
  theme: Theme;
  slots?: SlotStyles<PickerFieldSlot>;
  testID?: string;
}

export interface FieldFrameProps extends FieldStatusProps {
  label?: string;
  /** The `id` of the text input inside, which the label names and the message describes */
  inputId?: string;
  /** The message centered under the box, for content centered in its row */
  centered?: boolean;
  theme: Theme;
  slots?: SlotStyles<'label' | 'helperText'>;
  /** The field's box */
  children: React.ReactNode;
}

export interface FieldMessageProps extends Omit<FieldStatusProps, 'required'> {
  /** The field's own id, which the message's is made from (`getMessageId`), so the field can point at it */
  fieldId?: string;
  /** Under content centered in its row, such as a code's boxes, rather than a field's text */
  centered?: boolean;
  style?: StyleProp<TextStyle>;
}

export interface FieldAccessibilityOptions extends Omit<FieldStatusProps, 'helperText'> {
  /** What the field is called: its label, or the placeholder without one */
  name: string;
  value?: string;
}

export interface ClearButtonProps {
  /** There is something to clear */
  shown: boolean;
  /** What a screen reader calls it */
  label: string;
  onPress?: () => void;
  hitSlop?: TouchableProps['hitSlop'];
  theme: Theme;
  style?: StyleProp<ViewStyle>;
  /** The caller's slot, whose text color the ✕ takes */
  color?: StyleProp<TextStyle>;
}
