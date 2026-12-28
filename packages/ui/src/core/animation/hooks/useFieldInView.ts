import { type RefObject, useCallback, useEffect } from 'react';
import { type HostInstance, Keyboard, TextInput } from 'react-native';

import { isReducedMotion } from '@/core/animation/motion.utils';
import { IS_WEB, PLATFORM, SYSTEM } from '@/core/core.constants';
import { type FieldNode, scrollToField } from '@/core/utils/scroll.utils';

/** Scrolls the focused field into view, with the line under it. Browsers do it themselves. */
export const showFocusedField = () => showField();

const showField = (panel?: FieldNode | null) => {
  const field = IS_WEB ? null : (TextInput.State.currentlyFocusedInput() as unknown as FieldNode | null);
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
 * While `active`, brings `panel`, a list open under the focused field, into view with it: Android stops at the field, which leaves
 * the list under the keyboard. Call what it returns once the panel is at its full height too, since until then the page may
 * be too short to scroll that far. It subscribes as the panel opens, so it has the last word after a `useFieldInView` around it.
 */
export const usePanelInView = (active: boolean, panel: RefObject<HostInstance | null>) => {
  const wanted = active && SYSTEM.os === PLATFORM.android;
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
