import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { type HostInstance, Keyboard, type KeyboardMetrics, Platform, TextInput } from 'react-native';

import { isReducedMotion } from '@/core/animation/motion.utils';
import { IS_WEB, PLATFORM } from '@/core/core.constants';
import { type FieldNode, panelRoom, scrollToField } from '@/core/utils/scroll.utils';
import { aboveWindow } from '@/core/utils/window.utils';

/** Scrolls the focused field into view, with the line under it. Browsers do it themselves. */
export const showFocusedField = () => showField();

const focusedField = () => (IS_WEB ? null : (TextInput.State.currentlyFocusedInput() as unknown as FieldNode | null));

const showField = (panel?: FieldNode | null) => {
  const field = focusedField();
  if (field) scrollToField(field, !isReducedMotion(), panel);
};

/**
 * While `active`, keeps the focused field in view in whatever scrolls it: an overlay gets smaller above the keyboard, and iOS
 * doesn't scroll for that; Android's window does, and Android scrolls no further than the text. Once the keyboard is up, not before: iOS would stop the scroll at the caret.
 * Browsers do it themselves.
 */
export const useFieldInView = (active: boolean) => {
  useEffect(() => {
    if (IS_WEB || !active) return;
    const sub = Keyboard.addListener('keyboardDidShow', showFocusedField);
    return () => sub.remove();
  }, [active]);
};

/**
 * While `active`, brings `panel`, a list open under the focused field, into view with it: the field alone would leave the list
 * under the keyboard. Call what it returns once the panel is at its full height too, since until then the page may be too short
 * to scroll that far. It subscribes as the panel opens, so it has the last word after a `useFieldInView` around it.
 */
export const usePanelInView = (active: boolean, panel: RefObject<HostInstance | null>) => {
  const wanted = active && !IS_WEB;
  const show = useCallback(() => {
    if (wanted) showField(panel.current as unknown as FieldNode | null);
  }, [wanted, panel]);
  useEffect(() => {
    if (!wanted) return;
    const sub = Keyboard.addListener('keyboardDidShow', show);
    return () => sub.remove();
  }, [wanted, show]);
  return show;
};

// iOS says where a keyboard is going, and again as its height changes (emoji, the bar of suggestions); Android once it is up.
const FRAMES = Platform.OS === PLATFORM.ios ? (['keyboardWillChangeFrame', 'keyboardDidShow'] as const) : (['keyboardDidShow'] as const);

/**
 * While `active`, how tall `panel`, a list open under the focused field, may be so that all of it can be seen above the
 * keyboard: `room` is undefined with no keyboard up. Call `measure` when the panel is laid out, for a keyboard already there.
 */
export const usePanelRoom = (active: boolean, panel: RefObject<HostInstance | null>) => {
  const wanted = active && !IS_WEB;
  const [room, setRoom] = useState<number>();
  const keyboard = useRef<KeyboardMetrics>(undefined);
  const measure = useCallback(() => {
    const field = wanted ? focusedField() : null;
    const at = keyboard.current ?? Keyboard.metrics();
    // iOS reports the top as 0 when the keyboard cross-fades: nothing to go by.
    if (!field || !panel.current || !at?.screenY) return;
    setRoom(panelRoom(field, panel.current as unknown as FieldNode, at.screenY - aboveWindow()));
  }, [wanted, panel]);
  useEffect(() => {
    if (!wanted) return;
    const subscriptions = [
      ...FRAMES.map((name) =>
        Keyboard.addListener(name, (event) => {
          keyboard.current = event.endCoordinates;
          measure();
        })
      ),
      Keyboard.addListener('keyboardDidHide', () => {
        keyboard.current = undefined;
        setRoom(undefined);
      }),
    ];
    return () => {
      keyboard.current = undefined;
      for (const subscription of subscriptions) subscription.remove();
    };
  }, [wanted, measure]);
  return {
    room,
    measure,
  };
};
