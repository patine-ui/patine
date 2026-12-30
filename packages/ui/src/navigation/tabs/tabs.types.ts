import type React from 'react';
import type { LayoutChangeEvent, PressableProps, StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native';

import type { Marker, RovingGroup, RovingItem, SlotStyles, ThemableProps, ValueOf } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';
import type { TABS_ORIENTATION, TABS_VARIANT } from './tabs.constants';

export type TabsVariant = ValueOf<typeof TABS_VARIANT>;
export type TabsOrientation = ValueOf<typeof TABS_ORIENTATION>;

export interface TabsProps extends ViewProps, ThemableProps {
  /** The active tab's value, controlled */
  value?: string;
  /** The active tab's value when uncontrolled */
  defaultValue?: string;
  /** Called with the tab's value when the user picks one */
  onValueChange?: (value: string) => void;
  /** 'vertical' puts the list beside the content, and up and down arrows move through it. Default: 'horizontal' */
  orientation?: TabsOrientation;
  /** 'pills': a muted track with the active tab raised on it. 'underline': a line under the active tab. Default: 'pills' */
  variant?: TabsVariant;
  /** Shorthand: the tabs and their panels, so you don't compose TabsList, TabsTrigger and TabsContent. The first enabled one opens first */
  items?: TabsItem[];
  /**
   * Keeps every panel mounted while another tab is active, hidden from sight, from screen readers and from the Tab key, so its state
   * survives. Without it only the active panel is in a server's HTML, where search engines and the browser's find would read the rest.
   * It costs: every panel is drawn, and its effects run, before its tab is opened, so heavy panels start slower and send more HTML.
   * Default: false
   */
  forceMount?: boolean;
  /** The parts: a TabsList of TabsTriggers and a TabsContent for each. Leave out when you give `items` */
  children?: React.ReactNode;
}

/** One tab for the shorthand `items`: its trigger and its panel. */
export interface TabsItem {
  /** Identifies the tab: the Tabs' `value` while it's active */
  value: string;
  /** The tab's label */
  label: React.ReactNode;
  /** The panel shown while it's active */
  content: React.ReactNode;
  /** An icon before the label */
  icon?: React.ReactNode;
  /** Can't be selected, and arrow keys skip it. Default: false */
  disabled?: boolean;
  /** Vertical tabs only: a heading drawn over each run of tabs sharing it, as a settings sidebar's "Advanced" */
  group?: string;
}

export interface TabsGroupLabelProps {
  /** The group's name */
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}

export interface TabsListProps extends ViewProps {
  children: React.ReactNode;
}

export interface TabsTriggerProps extends Omit<PressableProps, 'children' | 'style' | 'onPress' | 'role'> {
  /** Identifies the tab; its TabsContent has the same `value` */
  value: string;
  /** Dims it and ignores input. Default: false */
  disabled?: boolean;
  /** An icon before the label */
  icon?: React.ReactNode;
  /** The label. A string is drawn in the tab's text color */
  children: React.ReactNode;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Styles for its parts: `label` */
  styles?: SlotStyles<'label'>;
}

export interface TabsContentProps extends ViewProps {
  /** The TabsTrigger whose panel this is */
  value: string;
  /** Keep it mounted, hidden, while another tab is active, so its state survives and a server's HTML has it. Default: the Tabs' `forceMount` */
  forceMount?: boolean;
  children: React.ReactNode;
}

export interface TabsLook {
  variant: TabsVariant;
  pillHeight: number;
  underlineHeight: number;
  /** The underline's thickness */
  indicatorSize: number;
  /** The pill track's color */
  track: keyof Theme['colors'];
  /** The active label's color under an underline */
  activeLabel: keyof Theme['colors'];
}

/** What `useTabsTrigger` gives a tab. */
export interface TabsTriggerState extends RovingItem {
  tabs: TabsContextValue;
  selected: boolean;
  /** Drawn as the active one: it is, or the marker is being slid over it */
  lit: boolean;
  ids: { tab: string; panel: string };
  onTabLayout: (e: LayoutChangeEvent) => void;
}

export interface TabsContextValue {
  value: string | undefined;
  select: (value: string) => void;
  theme: Theme;
  variant: TabsVariant;
  vertical: boolean;
  /** Every panel stays mounted */
  forceMount: boolean;
  /** Panels that stay mounted by a `forceMount` of their own */
  kept: readonly string[];
  /** Adds one to `kept`, and returns what takes it out */
  keep: (value: string) => () => void;
  /** Prefix of the tab and panel ids that link them for screen readers */
  baseId: string;
  indicator: Marker;
  /** The marker can be slid by hand: a row, with every tab in view */
  draggable: boolean;
  setFits: (fits: boolean) => void;
  /** The marker passes a disabled tab and doesn't land on it */
  markDisabled: (value: string, disabled: boolean) => void;
  /** The list's one Tab stop, and the arrow keys that move and select */
  roving: RovingGroup;
}
