import type React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps, Theme } from '@/core';
import type { SlideStyle, TriggeredOpenProps, ValueOf } from '@/core/core.types';
import type { BottomSheetProps, FieldAnchor, SheetPresentation } from '@/overlays/sheet/sheet.types';
import type { MENU_ALIGN, MENU_PRESENTATION } from './action.constants';

export interface ActionSheetAction {
  label: string;
  /** Runs after the sheet has closed, so it can open another sheet or modal */
  onPress?: () => void;
  /** A second line under the label */
  description?: string;
  /** Shown before the label, such as a 24px icon */
  icon?: React.ReactNode;
  /** Marks the current choice with a ✓, as in a Sort by sheet. For on and off, use `checked` */
  selected?: boolean;
  /** Makes it a checkbox: a ✓ while true. A press calls `onCheckedChange` at once and leaves the menu open */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Leaves the menu open after a press, and runs `onPress` at once. Default: true with `checked`, else false */
  keepOpen?: boolean;
  /** Its own list: a press opens it in place, under a row that goes back */
  actions?: ActionSheetAction[];
  /** The keys that do the same, such as '⌘D', shown where there's a mouse or trackpad. Your app listens for them */
  shortcut?: string;
  /** A line above it, to set it apart from the ones before */
  separator?: boolean;
  /** Drawn in the theme's `danger` colour, for Delete and the like */
  destructive?: boolean;
  disabled?: boolean;
  /** Actions sharing a group are gathered under its heading, in the order the groups first appear */
  group?: string;
  testID?: string;
}

export type ActionSheetSlot =
  | 'group'
  | 'header'
  | 'title'
  | 'message'
  | 'groupHeading'
  | 'action'
  | 'actionLabel'
  | 'actionDescription'
  | 'check'
  | 'cancel'
  | 'cancelLabel';

/** `onOpenChange(false)` is called on Cancel, a backdrop tap, a swipe down or Back, and before any action runs. */
export interface ActionSheetProps extends ThemableProps, TriggeredOpenProps {
  /** One pressable element, such as a Button, that opens it. Its own `onPress` still runs. Without it, control `open` */
  trigger?: BottomSheetProps['trigger'];
  /** The rows, in order. A press closes the sheet, then runs the action's `onPress` */
  actions: ActionSheetAction[];
  /** A heading over the actions */
  title?: string;
  /** A line under the title, such as what a Delete removes */
  message?: string;
  /** Default: 'Cancel' */
  cancelLabel?: string;
  /** A Cancel button after the actions. Default: true in the brand and iOS designs; Material and web sheets close on a backdrop tap */
  showCancel?: boolean;
  /** Bottom sheet or centered modal. Default: 'auto' (modal on wide web windows) */
  presentation?: SheetPresentation;
  /** Passed through to the underlying BottomSheet */
  sheetProps?: Partial<Omit<BottomSheetProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'trigger' | 'children'>>;
  /** Per-part style overrides */
  styles?: SlotStyles<ActionSheetSlot>;
  testID?: string;
}

export interface ActionSheetDesign {
  /** Rounded cards floating over the backdrop, Cancel in a card of its own (iOS), or rows on a plain sheet */
  grouped: boolean;
  showCancel: boolean;
  rowHeight: number;
}

export interface ActionSheetHeaderProps {
  title?: string;
  /** A mouse-driven menu: the title is a quiet small caption */
  compact?: boolean;
  message?: string;
  grouped: boolean;
  theme: Theme;
  slots?: SlotStyles<ActionSheetSlot>;
}

export interface ActionGroupHeadingProps {
  group: string;
  /** A mouse-driven menu: tighter padding */
  compact?: boolean;
  theme: Theme;
  slots?: SlotStyles<'groupHeading'>;
}

export interface ActionSheetRowProps {
  action: ActionSheetAction;
  onPress: (action: ActionSheetAction) => void;
  grouped: boolean;
  /** The Cancel button: bold in the iOS design */
  cancel?: boolean;
  /** A hairline above the row, between grouped actions */
  separated: boolean;
  rowHeight: number;
  /** A mouse-driven menu: smaller text and tighter padding */
  compact?: boolean;
  /** After the label, as iOS menus put it */
  iconAtEnd?: boolean;
  /** In a web menu, the row is a `menuitem` rather than a button */
  menu?: boolean;
  theme: Theme;
  slots?: SlotStyles<ActionSheetSlot>;
}

export interface ActionBackRowProps {
  /** The submenu's name */
  label: string;
  onPress: () => void;
  rowHeight: number;
  compact: boolean;
  menu: boolean;
  theme: Theme;
  slots?: SlotStyles<ActionSheetSlot>;
}

/** The rows of one level of a menu or sheet, under its title, or under the way back from a submenu. */
export interface ActionRowsProps {
  level: ActionLevel;
  /** The title on the first level; a submenu shows its own label */
  header: React.ReactNode;
  hasHeader: boolean;
  grouped: boolean;
  /** Hairlines between the rows */
  separators: boolean;
  rowHeight: number;
  compact?: boolean;
  iconAtEnd?: boolean;
  /** Set in a menu: names the list for screen readers, and its rows are menu items on the web */
  menuLabel?: string;
  menu?: boolean;
  onContentSizeChange?: (width: number, height: number) => void;
  theme: Theme;
  slots?: SlotStyles<ActionSheetSlot>;
}

/** What `useActionLevel` hands the rows. Named so the build can emit the hook returning it. */
export interface ActionLevel extends ActionPress {
  rows: ActionSheetAction[];
  /** The submenu it shows; undefined on the first level */
  parent: string | undefined;
  /** The submenu it just came back from, which takes focus again */
  left: string | undefined;
  back: () => void;
  slide: SlideStyle;
}

/** `show()` takes the sheet's props without `open`; `onOpenChange` is optional. */
export type ActionSheetOptions = Omit<ActionSheetProps, 'open' | 'defaultOpen' | 'trigger'>;

/** What `useActionSheet` returns: render `actionSheet` once, then call `show` from anywhere in the component. */
export interface ActionSheetController {
  show: (options: ActionSheetOptions) => void;
  hide: () => void;
  actionSheet: React.ReactElement | null;
}

/** What `useActionPress` hands the sheet. Named so the build can emit the hook returning it. */
export interface ActionPress {
  press: (action: ActionSheetAction) => void;
  onClosed: () => void;
}

/** A menu takes the same actions as an action sheet. */
export type DropdownMenuAction = ActionSheetAction;

/** Which edge of the trigger the menu lines up with; `auto`: its end when the trigger is in the window's far half. */
export type DropdownMenuAlign = ValueOf<typeof MENU_ALIGN>;

/** `menu`: a popover by the trigger; `sheet`: an ActionSheet. */
export type DropdownMenuPresentation = ValueOf<typeof MENU_PRESENTATION>;

export interface DropdownMenuTriggerInfo {
  open: () => void;
  visible: boolean;
}

export type DropdownMenuSlot =
  | 'trigger'
  | 'menu'
  | 'header'
  | 'title'
  | 'groupHeading'
  | 'action'
  | 'actionLabel'
  | 'actionDescription'
  | 'check';

export interface DropdownMenuProps extends ThemableProps, TriggeredOpenProps {
  /** The items, in order. A press closes the menu and runs the item */
  actions: DropdownMenuAction[];
  /**
   * The trigger. A Button or anything given `onPress` becomes the trigger itself (one button, Radix's `asChild`); other content
   * is wrapped in a pressable; a function gets `open` for your own button
   */
  children: React.ReactNode | ((info: DropdownMenuTriggerInfo) => React.ReactNode);
  /** A small heading above the actions */
  title?: string;
  /** Default: 'auto' */
  align?: DropdownMenuAlign;
  /** Default: 250 in the iOS design, 200 otherwise */
  width?: number;
  /** Default: 'menu' */
  presentation?: DropdownMenuPresentation;
  /** Open on a long press instead of a tap, as a context menu. Default: false */
  openOnLongPress?: boolean;
  /** Dims it and ignores input. Default: false */
  disabled?: boolean;
  /** What screen readers call the trigger, such as 'More options' */
  'aria-label'?: string;
  /** The box around the trigger */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<DropdownMenuSlot>;
  /** On the trigger; the menu gets `${testID}-menu` */
  testID?: string;
}

export interface DropdownMenuDesign {
  width: number;
  rowHeight: number;
  /** iOS puts icons after the label and a hairline between actions */
  iconAtEnd: boolean;
  separators: boolean;
  /** A small centered title (iOS), or one at the start */
  centeredTitle: boolean;
}

/** What `useDropdownMenu` hands the menu. Named so the build can emit the hook returning it. */
export interface DropdownMenuState {
  anchor: FieldAnchor;
  visible: boolean;
  open: () => void;
  close: () => void;
}
