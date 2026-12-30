import type React from 'react';
import type { RefObject } from 'react';
import type {
  Animated,
  BlurEvent,
  FocusEvent,
  GestureResponderHandlers,
  HostInstance,
  KeyDownEvent,
  PanResponderGestureState,
  PressableProps,
  PressableStateCallbackType,
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { DIRECTION, GRID_RANK, KEY, ROVING_AXIS } from '@/core/a11y/a11y.constants';
import type { DragGesture, LiftOptions } from '@/core/animation/animation.types';
import type { FeedbackEvent } from '@/core/feedback/feedback.types';
import type { CONTROL_POSITION, ICON_POSITION, PICKER_DISPLAY } from './core.constants';
import type { TextWeight, Theme } from './theme/theme.types';

// React Native 0.88's types can't be named from outside the package, so a hook returning them couldn't emit its
// declaration. These are the same types under names of our own.
export interface PanHandlers extends GestureResponderHandlers {}
export interface HostRef extends HostInstance {}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

/** The union of an object's values, e.g. the strings of an `as const` lookup. */
export type ValueOf<T> = T[keyof T];

/** Blocks inference from `onValueChange`, so `onValueChange={setState}` doesn't infer `T` as `SetStateAction<…>`. Works before TS 5.4's built-in NoInfer. */
export type NoInferValue<T> = [T][T extends unknown ? 0 : never];

export type PickerDisplay = ValueOf<typeof PICKER_DISPLAY>;

/** `Omit` that keeps a union a union, so discriminated props (like a sheet's `mode`) still narrow. */
export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** A BCP 47 language tag passed to `Intl`, e.g. `'en-US'` or `'ar'`. Default: the device locale. */
export type Locale = string;

/** Where an item sits in its row or column. */
export interface MarkerLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What `useMarker` gives a row or a column of choices. */
export interface Marker {
  style: ViewStyle;
  /** Whether the selected item has been laid out, so the marker has somewhere to be */
  placed: boolean;
  /** `null` when the item goes */
  onItemLayout: (value: string, layout: MarkerLayout | null) => void;
  /** A mouse came over an enabled item, or left it */
  onItemHover: (value: string, over: boolean) => void;
  /** For a `DragArea` around the row; it does nothing without `onPick` */
  drag: { node: React.RefObject<HostInstance | null>; gesture: DragGesture };
  /** A hand can slide it now */
  draggable: boolean;
  /** The item under a marker that's being slid by hand */
  near: string | undefined;
}

/** Per-slot style overrides. Every component exposes its own slot names. */
export type SlotStyles<K extends string> = Partial<Record<K, StyleProp<TextStyle>>>;

export type IconPosition = ValueOf<typeof ICON_POSITION>;
export type ControlPosition = ValueOf<typeof CONTROL_POSITION>;

/** A disclosure icon's turn, in degrees, closed and open. The default chevron points down at 0. */
export interface DisclosureRotation {
  closed: number;
  open: number;
}

/** The icon of anything that opens and closes: Collapsible, Accordion, a tree's rows. Every part is replaceable. */
export interface DisclosureIconOptions {
  /** Replaces the chevron with any node: an icon, a "+", text. It turns with `rotation`. `null` draws none */
  icon?: React.ReactNode;
  /** Draws the icon from the open state, such as "+" closed and "−" open. Wins over `icon` and isn't turned */
  renderIcon?: (state: { open: boolean }) => React.ReactNode;
  /** Before the label, after it, or none. Default: 'end' */
  iconPosition?: IconPosition;
  /** The icon's turn closed and open, in degrees; `false` keeps it still. Default: flips up, 0 to 180 */
  rotation?: DisclosureRotation | false;
}

export interface DisclosureIconProps extends Omit<DisclosureIconOptions, 'iconPosition'> {
  open: boolean;
  theme: Theme;
  /** The turn used when `rotation` is left out */
  defaultRotation: DisclosureRotation;
  /** 0 → 1 as a mouse comes over the trigger: the default chevron dips the way it points */
  hover?: SharedValue<number>;
}

/** How a disclosure trigger draws its icon and label. */
export interface DisclosureLook {
  iconPosition: Exclude<IconPosition, 'none'>;
  rotation: DisclosureRotation;
  labelWeight: TextWeight;
}

export interface DisclosureLabelProps {
  open: boolean;
  theme: Theme;
  /** 0 → 1 as a mouse comes over the trigger */
  hover?: SharedValue<number>;
  look: DisclosureLook;
  options: DisclosureIconOptions;
  /** A string is drawn in the theme's text style; anything else as it is */
  children: React.ReactNode;
  labelStyle?: StyleProp<TextStyle>;
}

/** The open state of an overlay you control: `open` + `onOpenChange`, as Radix names them. */
export interface OpenStateProps {
  /** Shows it. It animates in and out; keep it mounted and flip this. Pair with `onOpenChange`. Default: false */
  open?: boolean;
  /**
   * Called with `false` when the user closes it: a swipe down, a backdrop tap, Cancel, the back button or Escape. Set `open`
   * to false here. Never called when `open` changes from your code
   */
  onOpenChange?: (open: boolean) => void;
}

/**
 * The open state of an overlay that opens itself from its trigger, such as a Select or a DropdownMenu: it keeps its own,
 * or you control it with `open` + `onOpenChange`.
 */
export interface TriggeredOpenProps {
  /** Open, when you control it. Pair with `onOpenChange` */
  open?: boolean;
  /** Open at first, when it keeps its own state. Default: false */
  defaultOpen?: boolean;
  /** Called when the user opens or closes it. Never called when `open` changes from your code */
  onOpenChange?: (open: boolean) => void;
}

/** Where focus goes when an overlay closes. */
export interface ReturnFocusProps {
  /**
   * What gets focus, and a phone's screen reader, when it closes. Default: what opened it. Give it when that is a pressable of your own on
   * Android, or is gone by then, like a menu's item: point it at the menu's button
   */
  returnFocusRef?: RefObject<HostInstance | null>;
}

export interface ThemableProps {
  /** Component-level theme override, merged on top of the provider theme */
  theme?: DeepPartial<Theme>;
}

export interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  autoFocus?: boolean;
  theme: Theme;
  /** The text field itself: its fill, border, corners and text */
  style?: StyleProp<TextStyle>;
  /** The box around the field and its magnifier, for layout (e.g. `flex: 1` in a row) */
  containerStyle?: StyleProp<ViewStyle>;
  /** More `TextInput` props, such as `onSubmitEditing` or `editable`. `onFocus` and `onBlur` run after the field's own */
  inputProps?: Omit<TextInputProps, 'value' | 'onChangeText' | 'placeholder' | 'style'>;
  /** Drawn over the field, after it: a clear button, a spinner */
  children?: React.ReactNode;
}

export interface TouchFeedbackProps {
  /** Hovered or pressed at least once: until then there are no layers to draw */
  touched: boolean;
  /** The hover tint's opacity, 0 → 1, eased in and out */
  hover: SharedValue<number>;
  /** The press dim's opacity, 0 → 1 */
  press: SharedValue<number>;
  theme: Theme;
  /** The element's own style: the tint takes each of its corners and reaches out under its border */
  shape?: StyleProp<ViewStyle>;
  /** Draw the hover and press layers in this color, faded, instead of the theme's neutral ones. */
  feedbackColor?: string;
}

export interface TouchFeedbackState {
  /** Held down right now */
  pressed: boolean;
  handlers: {
    onPressIn: () => void;
    onPressOut: () => void;
    onHoverIn: () => void;
    onHoverOut: () => void;
  };
  feedback: Omit<TouchFeedbackProps, 'shape'>;
}

/** Pressable's state, plus whether keyboard focus is on it (the ring is showing). */
export type TouchableState = PressableStateCallbackType & { focusVisible: boolean };

export type TouchableProps = Omit<PressableProps, 'style' | 'children' | 'role'> & {
  /** A theme override; leave it out to use the one in scope */
  theme?: DeepPartial<Theme>;
  /** What the control is to a screen reader: `button`, `link`, `tab`, `checkbox`… Required */
  role: NonNullable<PressableProps['role']>;
  /** The pressable's view, e.g. to `focus()` it */
  ref?: React.Ref<HostInstance>;
  /** Show press feedback: a dim while held. Default: true */
  ripple?: boolean;
  /** Tint on pointer hover. Turn it off for media and cards that show hover their own way, or a selected row. Default: true */
  hover?: boolean;
  /** The color of the hover tint and press layer, usually what's drawn on the control (`onPrimary` on a filled button), so they show on dark fills. Default: the theme's neutral tint */
  feedbackColor?: string;
  /** Shrink a little while held and spring back on release, as buttons do. Default: false */
  pressScale?: boolean;
  /**
   * Rise a little under a mouse and give under a press, on the theme's `snap` spring: how a button feels, or by how much. Wins
   * over `pressScale`. Default: false
   */
  pressFeel?: boolean | PressFeelOptions;
  /** Draw the theme's ring on keyboard focus; `inset` draws it inside, for controls in a clipping container. Default: true */
  focusRing?: boolean | 'inset';
  /** The sound and haptic a press answers with, when what it does gives none of its own; `false` for none. Default: 'press', or 'stay' for a radio or a tab that is
   *  picked already */
  feedback?: FeedbackEvent | false;
  /** Grow the touch area of a smaller control to 44pt: on phones by the `width`/`height` in `style`, in a browser by its size on screen. Default: true */
  minTarget?: boolean;
  /** Where it goes: a real link (`<a href>`) on the web, opened with `Linking` on iOS and Android after `onPress` unless it calls `event.preventDefault()`. Its role becomes `link` */
  href?: string;
  /** With `href`, opens in a new tab on the web. Default: false */
  external?: boolean;
  style?: StyleProp<ViewStyle> | ((state: TouchableState) => StyleProp<ViewStyle>);
  children?: React.ReactNode | ((state: TouchableState) => React.ReactNode);
};

/** A page sliding in: its fade and its sideways offset. */
export interface SlideStyle {
  opacity: Animated.AnimatedInterpolation<number>;
  transform: { translateX: Animated.AnimatedInterpolation<number> }[];
}

export type Key = ValueOf<typeof KEY>;
export type Direction = ValueOf<typeof DIRECTION>;
export type KeyHandlers = Partial<Record<Key, () => void>>;

export type RovingAxis = ValueOf<typeof ROVING_AXIS>;

/** An item of a group with one Tab stop. */
export interface RovingEntry {
  value: string;
  disabled: boolean;
  ref: React.RefObject<HostInstance | null>;
}

/** A group with one Tab stop, from `useRovingGroup`. */
export interface RovingGroup {
  /** The item Tab stops at */
  stop: string | undefined;
  setFocused: (value: string | undefined) => void;
  /** Adds an item and returns the function that removes it */
  register: (entry: RovingEntry) => () => void;
  /** Focuses the enabled item `step` places from `from`, wrapping around */
  move: (from: string, step: number) => void;
  /** Focuses the first or last enabled item */
  moveToEdge: (last: boolean) => void;
}

/** An app's own ref and handlers on an item, which run along with the group's. */
export type RovingItemOwnProps = Pick<TouchableProps, 'ref' | 'onFocus' | 'onBlur' | 'onKeyDown'>;

/** What `useRovingItem` gives an item. */
export interface RovingItem {
  ref: React.RefCallback<HostInstance>;
  itemProps: {
    focusable: boolean;
    onKeyDown: (e: KeyDownEvent) => void;
    onFocus: (e: FocusEvent) => void;
    onBlur: (e: BlurEvent) => void;
  };
}

export interface GridCellOptions {
  /** What the cell shows, such as a day's key, for `focus` */
  value?: string;
  rank?: ValueOf<typeof GRID_RANK>;
  disabled?: boolean;
}

export type GridCellEntry = Required<Omit<GridCellOptions, 'value'>> & {
  value: string | undefined;
  ref: React.RefObject<HostInstance | null>;
};

/** A grid of cells with one Tab stop, from `useFocusGrid`. */
export interface FocusGrid {
  subscribe: (listener: () => void) => () => void;
  isStop: (cell: GridCellEntry) => boolean;
  /** Adds a cell, or reads one that changed */
  update: (cell: GridCellEntry) => void;
  remove: (cell: GridCellEntry) => void;
  onCellFocus: (cell: GridCellEntry) => void;
  /** The `value` of the cell with focus */
  focusedValue: () => string | undefined;
  /** Focuses the cell showing `value`, unless focus is somewhere else on the page; false when it didn't */
  focus: (value: string) => boolean;
  onKeyDown: (e: KeyDownEvent) => void;
}

/** What `useGridCell` gives a cell. */
export interface GridCellFocus {
  ref: React.RefObject<HostInstance | null>;
  focusable: boolean | undefined;
  onFocus: (() => void) | undefined;
}

export type GridCellProps = Omit<TouchableProps, 'ref' | 'focusable' | 'onFocus' | 'role' | 'aria-selected'> & {
  grid: FocusGrid;
  selected?: boolean;
  role?: TouchableProps['role'];
};

export interface AdjustableOptions {
  /** Default: 'slider' */
  role?: 'slider' | 'spinbutton';
  label?: string;
  /** The value as a number, and its limits, which `aria-valuenow` and the rest carry */
  now?: number;
  min?: number;
  max?: number;
  /** What a screen reader reads as the value */
  valueText: string;
  disabled?: boolean;
  /** 1 to step up, -1 to step down */
  onStep: (direction: 1 | -1) => void;
  /** What stepping down does now, where that isn't just one less: 'Remove Coffee mug' */
  downLabel?: string;
  /** Page Up and Page Down: 1 or -1 */
  onPage?: (direction: 1 | -1) => void;
  onMin?: () => void;
  onMax?: () => void;
}

export interface DragOptions {
  /** Claim drags that are clearly up or down, rather than sideways. Default: false */
  vertical?: boolean;
  /** Leave a mouse's drags alone, where buttons do the same: nothing would say that it can. Default: false */
  touchOnly?: boolean;
  /** The drag is claimed */
  onStart?: () => void;
  onMove?: (gesture: PanResponderGestureState) => void;
  /** The finger lifts */
  onEnd?: (gesture: PanResponderGestureState) => void;
  /** The gesture is taken away, such as by a scroll view */
  onCancel?: () => void;
}

export interface TrackPanOptions {
  /** Where the drag is, 0–1 across and down */
  onMove: (x: number, y: number) => void;
  /** Where the touch lands. Default: `onMove` */
  onStart?: (x: number, y: number) => void;
  /** The finger lifts, or the gesture is taken away */
  onEnd?: () => void;
  /** Keeps the ends this far in, where a slider's thumb center stops */
  insetX?: number;
}

/** The few DOM members arrow-key focus needs; the library is typed without the DOM. */
export interface WebElement {
  getBoundingClientRect: () => Rect;
  focus: (options?: { preventScroll?: boolean }) => void;
  scrollTop: number;
  click: () => void;
  tagName: string;
  getAttribute: (name: string) => string | null;
  contains: (node: WebElement) => boolean;
  compareDocumentPosition: (node: WebElement) => number;
  querySelectorAll: (selectors: string) => ArrayLike<WebElement>;
  parentElement: WebElement | null;
  dispatchEvent: (event: unknown) => boolean;
  ownerDocument: {
    activeElement: WebElement | null;
    defaultView: {
      getComputedStyle: (element: WebElement) => { direction: string; overflowY: string };
      KeyboardEvent: new (type: string, init: { key: string; bubbles: boolean; cancelable: boolean }) => unknown;
    } | null;
  };
}

/** A box on screen, as `getBoundingClientRect` gives it. */
export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface FormNameProps {
  /**
   * The web: a form around it sends the value under this name, checks it when `required`, and resets it to its default; a value you
   * control is yours to reset. The text is plain and the same in every language: a date as 2026-01-05, a time as 09:30, a range as
   * start/end, and an entry for each of several choices. On iOS and Android it does nothing
   */
  name?: string;
}

/** What a form on the web needs from a control that has no label of its own to mark. */
export interface FormProps extends FormNameProps {
  /** Tells screen readers on the web that it has to be filled in, and with a `name` the form isn't sent until it is. Default: false */
  required?: boolean;
}

export interface FormTickProps extends FormProps {
  /** What the form sends under `name` while it's checked. Default: 'on', as a browser's own */
  value?: string;
}

/** A checkbox, switch or radio's checked state. `'mixed'` is a checkbox that's partly checked. */
export type CheckedState = boolean | 'mixed';

export interface PressFeelOptions extends Pick<LiftOptions, 'rise' | 'lift' | 'give'> {
  /** Answer even with no `onPress`, for something a link or a gesture around it handles. Default: false */
  always?: boolean;
}

export interface ChoiceRowProps
  extends Omit<PressableProps, 'children' | 'style' | 'role'>,
    Pick<TouchableProps, 'feedback'>,
    FormTickProps {
  /** The form is being reset. Left out when the app holds the state: then it's the app's to reset */
  onReset?: () => void;
  theme: Theme;
  ref?: React.Ref<HostInstance>;
  role: 'checkbox' | 'switch' | 'radio';
  checked: CheckedState;
  /** The drawn control: the box, track or circle */
  control: React.ReactNode;
  label?: React.ReactNode;
  /** A line of secondary text under the label */
  description?: React.ReactNode;
  /** Put the control after the label, as settings lists do. Default: before */
  controlAtEnd?: boolean;
  /** Tint and dim the whole row. Turn it off where the control itself answers the mouse and the finger. Default: true */
  tint?: boolean;
  /** The whole row rises and gives, for one drawn as a card. Default: false */
  pressFeel?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}
