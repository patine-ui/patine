import type {
  FlatList,
  FlatListProps,
  TextProps as RNTextProps,
  Role,
  ScrollView,
  ScrollViewProps,
  TextInput,
  TextInputProps,
} from 'react-native';

import type { DeepPartial, FormNameProps, ThemableProps } from '@/core/core.types';
import type { FontRole, TextSize, TextWeight, Theme } from '@/core/theme/theme.types';
import type { FormEntry } from '@/core/utils/form.utils';
import type { LEADING, TEXT_VARIANT, TRACKING_EM } from './text.constants';

export type ThemeColor = keyof Theme['colors'];

export type TextVariant = keyof typeof TEXT_VARIANT;
export type TextLeading = keyof typeof LEADING;
export type TextTracking = keyof typeof TRACKING_EM;

export interface TextProps extends Omit<RNTextProps, 'role'>, ThemableProps {
  /**
   * What it is, for screen readers. 'paragraph' makes it a real `<p>` on the web, for running text: not inside another Text, and with no
   * View in it, which a browser doesn't allow there. On iOS and Android, which have no such role, 'paragraph' does nothing
   */
  role?: Role | 'paragraph';
  /**
   * What the words are for, as a ready set of the props below, each of which still wins. 'lead': the paragraph under a title.
   * 'caption': small and quiet, under a picture or a field. 'overline': a small line in capitals over a title. 'quote': someone's
   * words, with a bar at the start. 'code': a name from code, inside a sentence or alone
   */
  variant?: TextVariant;
  /** A step of the theme's type scale. Default: 'md' */
  size?: TextSize;
  /** Default: 'regular' */
  weight?: TextWeight;
  /** Which of the theme's font roles draws it: 'numeric' also lines digits up (tabular figures), 'mono' is fixed-width. Default: 'body' */
  font?: FontRole;
  /** One of the theme's colors. Default: 'text' */
  color?: ThemeColor;
  /** Slanted, for a title of a work or a word that is stressed. Default: false */
  italic?: boolean;
  /** A line under the words. For somewhere to go use Link, which people can press. Default: false */
  underline?: boolean;
  /** A line through the words: an old price, a task that is done. Works together with `underline`. Default: false */
  strikethrough?: boolean;
  /** Marks words as with a pen, on a Text inside a Text: `true` in the theme's accent, or what the words are about, such as 'success' for text that was added. Default: false */
  highlight?: boolean | 'success' | 'warning' | 'danger';
  /** Follows the direction of the layout: 'end' is the left side in right to left. Default: 'start' */
  align?: 'start' | 'center' | 'end';
  /** Space between lines, as a multiple of the size: 'tight' 1.15, 'normal' 1.4, 'relaxed' 1.65. Default: the theme's `lineHeights`, else the font's own */
  leading?: TextLeading;
  /** Space between letters, by the size: 'tight', 'normal' (none), 'wide' or 'wider'. Default: the theme's `tracking` */
  tracking?: TextTracking;
  /** Changes the letters on screen and leaves the string as it is */
  transform?: 'uppercase' | 'lowercase' | 'capitalize';
  /**
   * Where lines break. 'balance': lines of about one length, for a title. 'pretty': no single word on the last line, for a
   * paragraph. The browser does it on the web; iOS only keeps the last word company, and Android's 'pretty' is its default
   */
  wrap?: 'balance' | 'pretty';
}

/** What a form on the web needs to know of an input. */
export interface InputForm extends Required<Pick<FormNameProps, 'name'>> {
  required?: boolean;
  disabled?: boolean;
  /** The form is being reset. `undefined` when the app holds the text: then it's the app's to reset */
  onReset: (() => void) | undefined;
}

export interface FormValueProps extends FormNameProps {
  /** What the form gets: one text ('' when null), or one for each choice. As a function it runs only where there is a form to write it for */
  value: FormEntry | (() => FormEntry);
  /** Makes it a checkbox, which sends `value` while checked */
  checked?: boolean;
  required?: boolean;
  disabled?: boolean;
  /** The form is being reset. `undefined` when the app holds the value: then it's the app's to reset */
  onReset: (() => void) | undefined;
}

/** What the library's own fields give an Input beside its public props. */
export interface InputFormProps {
  /** The web: makes it one of the inputs of the form around it */
  form?: InputForm;
}

export interface InputProps extends TextInputProps {
  /** A theme override; leave it out to use the one in scope */
  theme?: DeepPartial<Theme>;
  /** A step of the theme's type scale. Default: 'md' */
  size?: TextSize;
  ref?: React.Ref<React.ComponentRef<typeof TextInput>>;
}

export interface ScrollProps extends ScrollViewProps {
  ref?: React.Ref<React.ComponentRef<typeof ScrollView>>;
}

export type VirtualListProps<T> = FlatListProps<T> & {
  ref?: React.Ref<FlatList<T>>;
};
