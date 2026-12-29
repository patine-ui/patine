import { useEffect, useRef, useState } from 'react';
import type { TextInputProps } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

type Handlers = Pick<TextInputProps, 'onChangeText' | 'onSubmitEditing' | 'onEndEditing' | 'onBlur' | 'onKeyPress'>;

/**
 * A field's handlers, with the ones that end its writing kept waiting for the last letter. On a phone the done key, or leaving
 * the field, can come before the last letter has been drawn, and `onSubmitEditing={() => send(text)}` would send all but that
 * letter. So they run once it is drawn, as the handlers of that drawing. A browser draws between two keys, so nothing waits there.
 */
export const useLastLetter = ({ onChangeText, onSubmitEditing, onEndEditing, onBlur, onKeyPress }: Handlers): Handlers => {
  const handlers = { onChangeText, onSubmitEditing, onEndEditing, onBlur, onKeyPress };
  const latest = useRef(handlers);
  latest.current = handlers;
  const typed = useRef(0);
  const drawn = useRef(0);
  // Set along with the app's own state, so the two are drawn together.
  const [change, setChange] = useState(0);
  const waiting = useRef<{ change: number; run: () => void }[]>([]);

  // After the layout effects, where an app may keep its latest handler for itself.
  useEffect(() => {
    drawn.current = change;
    const due = waiting.current.filter((one) => one.change <= change);
    waiting.current = waiting.current.filter((one) => one.change > change);
    for (const { run } of due) run();
  }, [change]);

  if (IS_WEB) return handlers;

  const whenDrawn = (run: () => void) => {
    if (drawn.current === typed.current) run();
    else waiting.current.push({ change: typed.current, run });
  };
  return {
    onChangeText: (text) => {
      typed.current += 1;
      setChange(typed.current);
      latest.current.onChangeText?.(text);
    },
    onSubmitEditing: onSubmitEditing && ((event) => whenDrawn(() => latest.current.onSubmitEditing?.(event))),
    onEndEditing: onEndEditing && ((event) => whenDrawn(() => latest.current.onEndEditing?.(event))),
    onBlur: onBlur && ((event) => whenDrawn(() => latest.current.onBlur?.(event))),
    // Only Enter, which sends from a field of many lines: any other key comes before the letter it writes.
    onKeyPress:
      onKeyPress &&
      ((event) => {
        if (event.nativeEvent.key === 'Enter') whenDrawn(() => latest.current.onKeyPress?.(event));
        else latest.current.onKeyPress?.(event);
      }),
  };
};
