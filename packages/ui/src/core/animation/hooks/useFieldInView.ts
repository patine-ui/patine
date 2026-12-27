import { useEffect } from 'react';
import { Keyboard, TextInput } from 'react-native';

import { isReducedMotion } from '@/core/animation/motion.utils';
import { IS_WEB } from '@/core/core.constants';
import { type FieldNode, scrollToField } from '@/core/utils/scroll.utils';

/** Scrolls the focused field into view, with the line under it. Browsers do it themselves. */
export const showFocusedField = () => {
  const field = IS_WEB ? null : (TextInput.State.currentlyFocusedInput() as unknown as FieldNode | null);
  if (field) scrollToField(field, !isReducedMotion());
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
