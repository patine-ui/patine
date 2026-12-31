import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  FocusEvent,
  TextInput,
  TextInputChangeEvent,
  TextInputKeyPressEvent,
  TextInputSelectionChangeEvent,
  TextInputSubmitEditingEvent,
} from 'react-native';

import { focusedElement, swallowKeyUp } from '@/core/a11y/keyboard.utils';
import { IS_ANDROID, IS_WEB } from '@/core/core.constants';
import type { WebElement } from '@/core/core.types';
import type { InputProps } from '@/core/primitives/primitives.types';
import { submitOnEnter } from '@/core/utils/form.utils';
import { TYPED_ENTRY, TYPED_PLACE } from '@/pickers/date/date.constants';
import type { TypedDateFieldProps } from '@/pickers/date/date.types';
import { focusDays } from '@/pickers/date/typed.utils';

type InputNode = React.ComponentRef<typeof TextInput>;
type End = 0 | 1;

interface FocusMove {
  target: WebElement;
  relatedTarget: WebElement | null;
}

/** Another window took over and this one still has its caret: the date may be on its way from there. */
const isWindowLeft = (target: WebElement) => IS_WEB && focusedElement() === target;

/** The keys, the caret and the focus of a date's input, or of a range's two, over what `useTypedDate` holds. */
export const useTypedField = ({ typed, place, range, formName, open, enter, onOpen, onEnter }: TypedDateFieldProps) => {
  const start = useRef<InputNode>(null);
  const end = useRef<InputNode>(null);
  const inputs = [start, end] as const;
  const box = useRef<unknown>(null);
  const button = useRef<{ focus: () => void }>(null);
  const [focused, setFocused] = useState(false);
  /** The input with the caret in it, whose caret is ours to place on a phone */
  const [writing, setWriting] = useState<End | null>(null);
  /** On a phone, where the caret is after the change that comes next */
  const nativeCaret = useRef<number>(undefined);
  /** A press in a line that already had the caret, which is one to place it */
  const places = useRef(false);
  const touching = useRef(false);
  const pressed = useRef(false);
  const inField = place === TYPED_PLACE.field;

  // Text that comes with no caret in it was filled in by the browser: that is a finished date.
  const [fills, setFills] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once for each text filled in, after it is drawn.
  useEffect(() => {
    if (fills) typed.leave();
  }, [fills]);

  // Until then the text is no stop: the modal would put the caret in it first, and a phone's browser its keyboard over the days.
  const [arrived, setArrived] = useState(enter !== TYPED_ENTRY.days);
  useEffect(() => {
    if (!IS_WEB || enter !== TYPED_ENTRY.days) return;
    // The days say which of them Tab stops at just after they are drawn.
    const timer = setTimeout(() => {
      focusDays(start.current);
      setArrived(true);
    });
    return () => clearTimeout(timer);
  }, [enter]);

  // The open calendar's own line stands in for the field under it.
  const { goToEnd } = typed;
  useEffect(() => {
    if (range && !(inField && open)) goToEnd.current = () => end.current?.focus();
  }, [range, inField, open, goToEnd]);

  /** The field is left for good: its own buttons are still part of it, and a range half typed waits for them. */
  const onLeave = (e: { nativeEvent: unknown }) => {
    if (!inField || open) return;
    const { target, relatedTarget } = e.nativeEvent as FocusMove;
    const stays = !!relatedTarget && !!(box.current as WebElement | null)?.contains(relatedTarget);
    if (!stays && !isWindowLeft(target)) typed.leave();
  };

  // In digits now, or back with the caret still in it: selected whole at once, so the next digit starts another date.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `focused` turns the words into digits, which drops a selection.
  useLayoutEffect(() => {
    if (!IS_WEB || typed.touched) return;
    const node = [start.current, end.current].find((input) => input && (input as unknown) === focusedElement());
    (node as unknown as HTMLInputLike | undefined)?.select?.();
  }, [focused, typed.touched]);

  const onSubmit = (e: TextInputSubmitEditingEvent) => {
    if (!onEnter()) e.preventDefault();
  };

  const getInput = (at: End) => ({
    ref: inputs[at] as InputProps['ref'],
    tabIndex: IS_WEB && !arrived ? (-1 as const) : undefined,
    // On a phone our texts and the caret in them go down as one, so the next key always goes on from the last.
    selection: !IS_WEB && writing === at ? typed.getCaret(at) : undefined,
    onChange: (e: TextInputChangeEvent) => {
      const { selection } = e.nativeEvent as { selection?: { end: number } };
      nativeCaret.current = IS_WEB ? undefined : selection?.end;
    },
    onChangeText: (text: string) => {
      if (typed.change(at, text, nativeCaret.current) && focused) end.current?.focus();
      if (inField && !focused && !open) setFills((count) => count + 1);
    },
    onPressIn: () => {
      places.current = writing === at;
    },
    onFocus: () => {
      places.current = false;
      setFocused(true);
      setWriting(at);
      if (!IS_WEB) return;
      const node = inputs[at].current as unknown as HTMLInputLike | null;
      // Text begun in the closed field goes on over it: the caret stands after it.
      const { length } = typed.texts[at];
      if (typed.edited[at]) node?.setSelectionRange?.(length, length);
      else node?.select?.();
    },
    onSelectionChange: (e: TextInputSelectionChangeEvent) => {
      const { selection, text } = e.nativeEvent as typeof e.nativeEvent & { text?: string };
      // Android puts the caret where the press that entered the line was: the date is selected whole there, and `selection` does it again.
      const enters = IS_ANDROID && !typed.edited[at] && !places.current && selection.start === selection.end;
      if (enters) return;
      if (IS_WEB) typed.moveCaret(at, selection.start);
      else typed.select(at, selection, text);
    },
    onBlur: (e: FocusEvent) => {
      typed.settle();
      setWriting((now) => (now === at ? null : now));
      const { target, relatedTarget } = e.nativeEvent as unknown as FocusMove;
      const stays = inputs.some(({ current }) => current && (current as unknown) === relatedTarget);
      if (!stays && !isWindowLeft(target)) setFocused(false);
      onLeave(e);
    },
    onKeyPress: (e: TextInputKeyPressEvent) => {
      const { key, isComposing } = e.nativeEvent as { key: string; isComposing?: boolean };
      if (isComposing) return;
      if (key === 'Backspace' && at === 1 && typed.texts[1] === '') return start.current?.focus();
      if (!IS_WEB) return;
      if (key === 'ArrowDown') {
        e.preventDefault();
        if (inField) onOpen?.(TYPED_ENTRY.days);
        else focusDays(start.current);
      }
      if (key === 'Escape' && inField && typed.touched) {
        typed.cancel();
        swallowKeyUp();
      }
    },
    onSubmitEditing: (e: TextInputSubmitEditingEvent) => submitOnEnter(e, onSubmit, inField ? formName : undefined, undefined),
  });

  return {
    focused,
    getInput,
    /** On the web a finger opens the calendar and brings no keyboard, which would cover it; the open line's own tap does */
    press: {
      onPointerDown: (e: { nativeEvent: { pointerType?: string } }) => {
        pressed.current = true;
        touching.current = e.nativeEvent.pointerType === 'touch';
      },
      onMouseDown: (e: { preventDefault: () => void }) => {
        if (inField && touching.current) e.preventDefault();
      },
    },
    box: box as React.RefObject<never>,
    onLeave,
    button: button as React.RefObject<never>,
    onCalendarPress: () => onOpen?.(TYPED_ENTRY.days),
    onPress: () => {
      const byLabel = !pressed.current;
      pressed.current = false;
      // A press on the label clicks the input too, with no pointer on the field: it only brings the caret, as in any input.
      if (!inField || byLabel) return start.current?.focus();
      // The button takes it for a finger, so the focus comes back to the field and brings no keyboard.
      if (touching.current) button.current?.focus();
      else start.current?.focus();
      onOpen?.(touching.current ? TYPED_ENTRY.days : TYPED_ENTRY.caret);
    },
  };
};

/** The DOM members this needs; the library is typed without the DOM. */
interface HTMLInputLike {
  select?: () => void;
  setSelectionRange?: (start: number, end: number) => void;
}
