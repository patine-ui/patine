import type { ReactNode } from 'react';
import type { Role } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import type { AddTagsResult, AddTagsRules, TagKeyAction, WebTextInput } from './tags.types';

const LINE_ENDS = ['\n', '\r', '\t'];

/** The text cut at the separators, at line breaks and at tabs: trimmed, without the empty pieces. */
export const splitTags = (text: string, separators: readonly string[]): string[] =>
  [...separators, ...LINE_ENDS]
    .reduce((parts, separator) => parts.flatMap((part) => part.split(separator)), [text])
    .map((part) => part.trim())
    .filter(Boolean);

/** How many separators the text has, to tell one just typed from one left in a refused list. */
export const countSeparators = (text: string, separators: readonly string[]): number =>
  separators.reduce((count, separator) => count + text.split(separator).length - 1, 0);

/** "Design" and "design" are the same tag. */
export const isSameTag = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

const problemWith = (tag: string, tags: string[], { max, validate, labels }: AddTagsRules): string | undefined => {
  if (tags.some((t) => isSameTag(t, tag))) return labels.duplicate.replace('{tag}', () => tag);
  if (max !== undefined && tags.length >= max) return labels.max.replace('{max}', String(max));
  return validate?.(tag) || undefined;
};

/** Adds what the rules allow and hands back the rest, with the first thing that was wrong. */
export const addTags = (tags: string[], incoming: string[], rules: AddTagsRules): AddTagsResult => {
  const next = [...tags];
  const added: string[] = [];
  const refused: string[] = [];
  let message: string | undefined;
  for (const tag of incoming) {
    const problem = problemWith(tag, next, rules);
    if (problem) {
      refused.push(tag);
      message ??= problem;
    } else {
      next.push(tag);
      added.push(tag);
    }
  }
  return {
    tags: next,
    added,
    refused,
    message,
  };
};

/** Suggestions that contain the text and aren't added yet, those that start with it first. */
export const matchSuggestions = (suggestions: readonly string[], tags: string[], text: string, limit: number): string[] => {
  const query = text.trim().toLowerCase();
  const matches = suggestions.filter((s) => s.toLowerCase().includes(query) && !tags.some((t) => isSameTag(t, s)));
  const first = matches.filter((s) => s.toLowerCase().startsWith(query));
  return [...first, ...matches.filter((s) => !first.includes(s))].slice(0, limit);
};

/** The key that goes toward the first tag, as drawn. */
export const backKey = (rtl: boolean) => (rtl ? 'ArrowRight' : 'ArrowLeft');

/** What `key` does on the tag at `index` of `count`, or null for keys tags leave alone. A `focus` of `count` is the text. */
export const tagKeyAction = (key: string, index: number, count: number, rtl: boolean): TagKeyAction | null => {
  const move = (focus: number, remove = false): TagKeyAction => ({
    remove,
    focus,
  });
  switch (key) {
    case backKey(rtl):
      return move(Math.max(0, index - 1));
    case backKey(!rtl):
      return move(index + 1);
    case 'Home':
      return move(0);
    case 'End':
      return move(count);
    case 'Backspace':
      return move(index > 0 ? index - 1 : index + 1, true);
    case 'Delete':
      return move(index + 1, true);
    default:
      return null;
  }
};

/** Whether the caret is before all the text, with nothing selected. */
export const isCaretAtStart = (input: Pick<WebTextInput, 'selectionStart' | 'selectionEnd'>) =>
  input.selectionStart === 0 && input.selectionEnd === 0;

/** The highlighted suggestion after an arrow key, wrapping around; -1 is none. */
export const stepActive = (active: number, step: 1 | -1, count: number) => {
  if (count === 0) return -1;
  if (active < 0) return step === 1 ? 0 : count - 1;
  return (active + step + count) % count;
};

export const optionId = (listId: string, index: number) => `${listId}-${index}`;

/** Ties the text to its suggestions on the web, where the caret stays while the highlight moves. */
export const comboboxProps = (open: boolean, listId: string, active: number) =>
  IS_WEB
    ? {
        role: 'combobox' as const,
        'aria-expanded': open,
        'aria-autocomplete': 'list',
        'aria-controls': open ? listId : undefined,
        'aria-activedescendant': open && active >= 0 ? optionId(listId, active) : undefined,
      }
    : null;

/** Without a label the placeholder names the field, and it goes away with the first tag; its words stay the name. */
export const getInputName = (spokenName: string | undefined, label: ReactNode, placeholder: string | undefined) => {
  const name = spokenName ?? (label ? undefined : placeholder);
  return name ? { 'aria-label': name } : null;
};

/** Spread on what's pressed beside the text: on the web the press leaves the caret where it is, so nothing blurs. */
export const KEEP_FOCUS = IS_WEB ? { onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault() } : {};

/** React Native has no listbox role; the browser does, and phones read the rows as buttons in order. */
export const LISTBOX = IS_WEB ? { role: 'listbox' as Role } : {};
