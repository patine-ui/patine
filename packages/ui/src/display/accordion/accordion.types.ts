import type React from 'react';
import type { PressableProps, StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { DisclosureIconOptions, DisclosureLook, RovingGroup, RovingItem, SlotStyles, ThemableProps, ValueOf } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';
import type { ACCORDION_TYPE } from './accordion.constants';

export type AccordionType = ValueOf<typeof ACCORDION_TYPE>;

interface AccordionBaseProps extends ViewProps, ThemableProps {
  /** Disables every item */
  disabled?: boolean;
  /**
   * Keeps closed sections mounted, hidden from sight, from screen readers and from the Tab key, so their state survives. Without it a
   * closed section's content isn't in a server's HTML, where search engines and the browser's find would read it. It costs: every
   * section is drawn, and its effects run, before any is opened, so a long list or a heavy section starts slower and sends more HTML.
   * Default: false
   */
  forceMount?: boolean;
  /** Shorthand: the sections, so you don't compose AccordionItem, AccordionTrigger and AccordionContent */
  items?: AccordionListItem[];
  /** The parts: AccordionItems. Leave out when you give `items` */
  children?: React.ReactNode;
}

/** One section for the shorthand `items`. */
export interface AccordionListItem {
  /** What `value` and `onValueChange` call it. Default: its index, as a string */
  value?: string;
  /** The heading */
  title: React.ReactNode;
  /** What it shows while open */
  content: React.ReactNode;
  disabled?: boolean;
}

export interface AccordionSingleProps extends AccordionBaseProps {
  /** One item open at a time. Default: 'single' */
  type?: 'single';
  /** The open item's value, controlled. `''` when none is open */
  value?: string;
  /** The value at first, when it keeps its own state */
  defaultValue?: string;
  /** Called with the open item's value when the user opens or closes one; `''` when they close it */
  onValueChange?: (value: string) => void;
  /** Let the open item close, leaving none open. Default: false */
  collapsible?: boolean;
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  /** Any number of items open */
  type: 'multiple';
  /** The open items' values, controlled */
  value?: string[];
  /** The value at first, when it keeps its own state */
  defaultValue?: string[];
  /** Called with the open items' values when the user opens or closes one */
  onValueChange?: (value: string[]) => void;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

export interface AccordionItemProps extends ViewProps {
  /** Identifies the item: in the Accordion's `value` while it's open */
  value: string;
  /** Dims it and ignores input. Default: false */
  disabled?: boolean;
  children: React.ReactNode;
}

export interface AccordionTriggerProps extends Omit<PressableProps, 'children' | 'style' | 'onPress' | 'role'>, DisclosureIconOptions {
  /** The heading. A string is drawn in the theme's text style */
  children: React.ReactNode;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Styles for its parts: `label` */
  styles?: SlotStyles<'label'>;
}

export interface AccordionContentProps extends ViewProps {
  children: React.ReactNode;
}

export interface AccordionLook extends DisclosureLook {
  minHeight: number;
}

export interface AccordionContextValue {
  open: readonly string[];
  toggle: (value: string) => void;
  theme: Theme;
  disabled: boolean;
  /** Closed sections stay mounted */
  forceMount: boolean;
  baseId: string;
  /** Arrow-key focus between the triggers */
  roving: RovingGroup;
}

/** What `useAccordionTrigger` gives a trigger. */
export interface AccordionTriggerState extends RovingItem {
  accordion: AccordionContextValue;
  item: AccordionItemContextValue;
}

export interface AccordionItemContextValue {
  value: string;
  open: boolean;
  disabled: boolean;
  triggerId: string;
  contentId: string;
}
