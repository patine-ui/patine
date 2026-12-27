import type React from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps, ValueOf } from '@/core/core.types';
import type { ScrollProps } from '@/core/primitives/primitives.types';
import type { ChatComposerLabels } from '@/core/theme/labels.types';
import type { Theme } from '@/core/theme/theme.types';
import type { MESSAGE_FROM, MESSAGE_VARIANT } from './chat.constants';

export type MessageFrom = ValueOf<typeof MESSAGE_FROM>;

export type MessageVariant = ValueOf<typeof MESSAGE_VARIANT>;

export interface MessageBubbleProps extends ViewProps, ThemableProps {
  /** The message: a string, or any content such as an image */
  children?: React.ReactNode;
  /** 'me' sits at the end in the primary color; 'them' at the start. Default: 'them' */
  from?: MessageFrom;
  /** 'plain' has no bubble: text across the whole thread, for an assistant's answers. Default: 'bubble' */
  variant?: MessageVariant;
  /** Still being written: a block stands after the last letter. For text that grows as it arrives. Default: false */
  streaming?: boolean;
  /** The sender's name above the bubble, for group chats and assistants */
  name?: string;
  /** Under the bubble: a string such as "9:41" or "Read" in small muted text, or any node, such as a colored status with an inline Retry */
  meta?: React.ReactNode;
  /** Springs in from its sender's side when it's first drawn. Turn it off for messages that were already there. Default: true */
  appear?: boolean;
  /** Styles for its parts: `bubble`, `text` */
  styles?: SlotStyles<'bubble' | 'text'>;
}

export interface ChatStatusProps extends Omit<ViewProps, 'children'>, ThemableProps {
  /** What happened: "Connected to patine" */
  title: string;
  /** More about it, quieter and under it */
  description?: string;
  /** Styles for its parts: `title`, `description` */
  styles?: SlotStyles<'title' | 'description'>;
}

export interface ChatThreadProps extends ScrollProps, ThemableProps {
  /** The messages, oldest first */
  children?: React.ReactNode;
  /** Stays on the newest message as messages come and grow, until the user scrolls up; back at the end it follows again. Default: true */
  follow?: boolean;
}

export interface ChatComposerProps extends ThemableProps {
  /** The value, when you control it */
  value?: string;
  /** Initial text when uncontrolled. Default: '' */
  defaultValue?: string;
  /** Called as the user types; never when `value` changes from your code */
  onValueChange?: (text: string) => void;
  /** Called with the trimmed text when the user sends it; the composer then clears itself */
  onSend: (text: string) => void;
  /** Default: `labels.input`, 'Message' */
  placeholder?: string;
  /** Blocks typing and sending */
  disabled?: boolean;
  /** Shows a spinner on the send button and blocks sending, e.g. while an assistant replies */
  sending?: boolean;
  /** Turns the send button into a stop button while `sending`, e.g. to stop an assistant's reply. Escape stops too */
  onStop?: () => void;
  /** Before the input, e.g. an attach button */
  leading?: React.ReactNode;
  /** The most lines the input grows to before it scrolls. Default: 5 */
  maxRows?: number;
  /** Its built-in text, for translation */
  labels?: Partial<ChatComposerLabels>;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Styles for its parts: `field` (the box), `input` (its text), `button` (send and stop) */
  styles?: SlotStyles<'field' | 'input' | 'button'>;
}

export interface ChatLook {
  radius: number;
  /** The corner on the sender's side, nearest the next bubble */
  tailRadius: number;
  mine: keyof Theme['colors'];
  theirs: keyof Theme['colors'];
}

export type { ChatComposerLabels } from '@/core/theme/labels.types';
