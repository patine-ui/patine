import { type ComponentRef, useCallback, useId, useRef, useState } from 'react';
import type { HostInstance, KeyDownEvent, TextInput, TextInputProps } from 'react-native';

import { announce } from '@/core/a11y/a11y.utils';
import { swallowKeyUp } from '@/core/a11y/keyboard.utils';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { useDirection, useLabels, usePlatform } from '@/core/theme/ThemeProvider';
import { submitOnEnter } from '@/core/utils/form.utils';
import { DEFAULT_SEPARATORS, HELD_KEY_MS, SUGGESTION_LIMIT } from '@/inputs/tags/tags.constants';
import type { TagInputProps, WebTextInput } from '@/inputs/tags/tags.types';
import {
  addTags,
  backKey,
  countSeparators,
  isCaretAtStart,
  matchSuggestions,
  splitTags,
  stepActive,
  tagKeyAction,
} from '@/inputs/tags/tags.utils';
import { usePasteList } from './usePasteList';

type TextInputInstance = ComponentRef<typeof TextInput>;
type EventOf<K extends 'onFocus' | 'onBlur' | 'onKeyPress' | 'onChange' | 'onSubmitEditing'> = Parameters<
  NonNullable<TextInputProps[K]>
>[0];

/** The tags, the text being typed, the message, the suggestions and the keys behind a TagInput. */
export const useTagInput = ({
  value,
  defaultValue = [],
  onValueChange,
  separators = DEFAULT_SEPARATORS,
  max,
  validate,
  suggestions,
  addOnBlur = !suggestions,
  disabled,
  readOnly,
  labels: labelsProp,
  onFocus,
  onBlur,
  onKeyPress,
  onChange,
  onSubmitEditing,
  name,
  returnKeyType,
  ref,
}: TagInputProps) => {
  const { giveFeedback } = useFeedback();
  const labels = { ...useLabels().tagInput, ...labelsProp };
  const rtl = useDirection() === 'rtl';
  const platform = usePlatform();
  const listId = useId();
  const [tags, setTags, , reset] = useControllableState(value, defaultValue, onValueChange);
  const [text, setText] = useState('');
  const [message, setMessage] = useState<string>();
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<TextInputInstance | null>(null);
  const buttons = useRef(new Map<string, HostInstance>());
  const composing = useRef(false);
  // How many separators the text had when it was last looked at, so a refused list isn't added again at every key.
  const settled = useRef(0);
  const backspaceAt = useRef(0);
  const editable = !disabled && !readOnly;

  const matches =
    suggestions && focused && editable && !dismissed && (max === undefined || tags.length < max)
      ? matchSuggestions(suggestions, tags, text, SUGGESTION_LIMIT)
      : [];

  // The panel folds away with the rows it had.
  const shown = useRef(matches);
  if (matches.length > 0) shown.current = matches;

  const type = (next: string) => {
    settled.current = countSeparators(next, separators);
    setText(next);
    setActive(-1);
    setDismissed(false);
  };

  const add = (incoming: string[]) => {
    const result = addTags(tags, incoming, { max, validate, labels });
    type(result.refused.join(`${separators[0] ?? ','} `));
    setMessage(result.message);
    if (result.added.length > 0) {
      giveFeedback('pop');
      setTags(result.tags);
      announce(labels.added.replace('{tag}', () => result.added.join(', ')));
    }
    // The line under the field is a live region everywhere but iOS.
    if (result.message && platform === 'ios') announce(result.message);
  };

  const commit = (typed: string) => add(splitTags(typed, separators));

  const removeAt = (index: number) => {
    const tag = tags[index];
    if (tag === undefined) return;
    giveFeedback('delete');
    setTags(tags.filter((_, i) => i !== index));
    setMessage(undefined);
    announce(labels.removed.replace('{tag}', () => tag));
  };

  const focusInput = () => input.current?.focus();
  const focusAt = (index: number) => {
    const tag = tags[index];
    if (tag === undefined) focusInput();
    else buttons.current.get(tag)?.focus();
  };

  usePasteList(input, editable, commit);

  return {
    labels,
    listId,
    tags,
    text,
    message,
    editable,
    open: matches.length > 0,
    shown: shown.current,
    active,
    pick: (tag: string) => add([tag]),
    /** With its form: back to `defaultValue`, and nothing half typed */
    reset:
      reset &&
      (() => {
        type('');
        setMessage(undefined);
        reset();
      }),
    /** Removing with ✕ on the web leaves the caret in the text; on a phone it doesn't call up the keyboard */
    remove: (index: number) => {
      removeAt(index);
      if (platform === 'web') focusInput();
    },
    buttonRef: (tag: string) => (node: HostInstance | null) => {
      if (node) buttons.current.set(tag, node);
      else buttons.current.delete(tag);
    },
    onTagKeyDown: (index: number) => (e: KeyDownEvent) => {
      const action = tagKeyAction(e.nativeEvent.key, index, tags.length, rtl);
      if (!action) return;
      e.preventDefault();
      e.stopPropagation();
      focusAt(action.focus);
      if (action.remove) removeAt(index);
    },
    input: {
      ref: useCallback(
        (node: TextInputInstance | null) => {
          input.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        },
        [ref]
      ),
      onChange: (e: EventOf<'onChange'>) => {
        composing.current = (e.nativeEvent as { isComposing?: boolean }).isComposing === true;
        onChange?.(e);
      },
      onValueChange: (next: string) => {
        if (composing.current) {
          setText(next);
          return;
        }
        if (countSeparators(next, separators) > settled.current) {
          commit(next);
          return;
        }
        type(next);
        setMessage(undefined);
      },
      onSubmitEditing: (e: EventOf<'onSubmitEditing'>) => {
        const picked = matches[active];
        if (picked !== undefined) add([picked]);
        else if (text.trim()) commit(text);
        else submitOnEnter(e, onSubmitEditing, name, returnKeyType);
      },
      onKeyPress: (e: EventOf<'onKeyPress'>) => {
        onKeyPress?.(e);
        const { key, repeat, isComposing } = e.nativeEvent as { key: string; repeat?: boolean; isComposing?: boolean };
        if (isComposing || !editable) return;
        if (key === 'Backspace') {
          // A held Backspace that just emptied the text stops there. Phones don't say it's held, but it comes faster than taps.
          const held = repeat || Date.now() - backspaceAt.current < HELD_KEY_MS;
          backspaceAt.current = Date.now();
          if (text === '' && !held) removeAt(tags.length - 1);
        }
        if (platform !== 'web') return;
        if (key === backKey(rtl) && tags.length > 0 && isCaretAtStart(e.target as unknown as WebTextInput)) {
          e.preventDefault();
          focusAt(tags.length - 1);
        }
        if (key === 'Escape' && matches.length > 0) {
          setDismissed(true);
          swallowKeyUp();
        }
        if ((key === 'ArrowDown' || key === 'ArrowUp') && suggestions) {
          e.preventDefault();
          setDismissed(false);
          setActive(stepActive(active, key === 'ArrowDown' ? 1 : -1, matches.length));
        }
      },
      onFocus: (e: EventOf<'onFocus'>) => {
        setFocused(true);
        setDismissed(false);
        onFocus?.(e);
      },
      onBlur: (e: EventOf<'onBlur'>) => {
        setFocused(false);
        setActive(-1);
        if (addOnBlur && text.trim()) commit(text);
        onBlur?.(e);
      },
    },
  };
};
