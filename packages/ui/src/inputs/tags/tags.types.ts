import type { ReactNode } from 'react';
import type { HostInstance, KeyDownEvent } from 'react-native';

import type { SlotStyles } from '@/core/core.types';
import type { TagInputLabels } from '@/core/theme/labels.types';
import type { TextFieldBaseProps } from '@/inputs/textfield/textfield.types';

export type TagInputSlot = 'label' | 'field' | 'input' | 'helperText' | 'tag' | 'tagLabel' | 'suggestions' | 'suggestion';

export interface TagInputProps
  extends Omit<
    TextFieldBaseProps,
    'value' | 'defaultValue' | 'onValueChange' | 'startIcon' | 'prefix' | 'suffix' | 'clearable' | 'showCount' | 'labels' | 'styles'
  > {
  /** The tags, when you control them */
  value?: string[];
  /** Initial tags when uncontrolled. Default: [] */
  defaultValue?: string[];
  /** Called with every tag when the user adds or removes one; never when `value` changes from your code */
  onValueChange?: (tags: string[]) => void;
  /** Characters that end a tag as it's typed, besides Enter. Pasted lines are always split. Default: [','] */
  separators?: readonly string[];
  /** The most tags it takes. One more stays in the text with a message under the field. Default: no limit */
  max?: number;
  /** Checks a tag before it's added: return what's wrong, shown under the field, or nothing to accept it */
  validate?: (tag: string) => string | undefined;
  /** Tags to offer under the field while it has focus, narrowed by the text and without the ones already added */
  suggestions?: readonly string[];
  /** The tags wrap and the field grows; off, they stay in one row that scrolls. Default: true */
  wrap?: boolean;
  /** Adds the typed text when the field loses focus. Default: true, or false with `suggestions` */
  addOnBlur?: boolean;
  /** Its built-in text, for translation */
  labels?: Partial<TagInputLabels>;
  styles?: SlotStyles<TagInputSlot>;
}

/** A tag as drawn: one just removed stays until it has folded away. */
export interface DrawnTag {
  tag: string;
  /** Added since the field was first drawn */
  fresh: boolean;
  leaving: boolean;
}

export interface AddTagsRules {
  max?: number;
  validate?: (tag: string) => string | undefined;
  labels: Pick<TagInputLabels, 'duplicate' | 'max'>;
}

export interface AddTagsResult {
  tags: string[];
  added: string[];
  /** The texts that weren't taken, for the user to fix */
  refused: string[];
  /** Why the first of them wasn't */
  message?: string;
}

/** What a key does on a focused tag: remove it, or move to the tag at `focus`; the text follows the last tag. */
export interface TagKeyAction {
  remove: boolean;
  focus: number;
}

export interface TagChipProps extends DrawnTag {
  onGone: () => void;
  removeLabel: string;
  /** Left out when the tags can't change */
  onRemove?: () => void;
  onKeyDown: (e: KeyDownEvent) => void;
  buttonRef: (node: HostInstance | null) => void;
  slots?: SlotStyles<TagInputSlot>;
}

export interface TagRowProps {
  children: ReactNode;
}

export interface SuggestionListProps {
  id: string;
  label: string;
  items: string[];
  active: number;
  onPick: (tag: string) => void;
  slots?: SlotStyles<TagInputSlot>;
}

/** The DOM members pasting a list needs on the web; the library is typed without the DOM. */
export interface WebTextInput {
  value: string;
  selectionStart: number | null;
  selectionEnd: number | null;
  addEventListener(type: 'paste', listener: (e: WebPasteEvent) => void): void;
  removeEventListener(type: 'paste', listener: (e: WebPasteEvent) => void): void;
}

export interface WebPasteEvent {
  clipboardData: { getData: (type: string) => string } | null;
  preventDefault: () => void;
}

export type { TagInputLabels } from '@/core/theme/labels.types';
