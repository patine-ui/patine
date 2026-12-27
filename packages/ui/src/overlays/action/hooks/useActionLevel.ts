import { useState } from 'react';

import type { SpringShape } from '@/core/animation/animation.types';
import { useSpringSlide } from '@/core/animation/hooks/useSpringSlide';
import type { ActionLevel, ActionSheetAction } from '@/overlays/action/action.types';
import { getLevel } from '@/overlays/action/action.utils';
import { useActionPress } from '@/overlays/action/hooks/useActionPress';

/** The list a menu shows: its actions, or a submenu's once one is pressed. It starts over each time the menu closes. */
export const useActionLevel = (
  actions: readonly ActionSheetAction[],
  spring: SpringShape,
  onClose: () => void,
  onClosed?: () => void
): ActionLevel => {
  // Labels, not the actions, so a submenu follows the app's state while it's open.
  const [path, setPath] = useState<readonly string[]>([]);
  const [left, setLeft] = useState<string>();
  const { style: slide, from } = useSpringSlide(spring);
  const parent = path[path.length - 1];
  const action = useActionPress(onClose, () => {
    setPath([]);
    setLeft(undefined);
    onClosed?.();
  });

  return {
    rows: getLevel(actions, path),
    parent,
    left,
    slide,
    press: (pressed) => {
      if (!pressed.actions) return action.press(pressed);
      setPath([...path, pressed.label]);
      setLeft(undefined);
      from(1);
    },
    back: () => {
      setPath(path.slice(0, -1));
      setLeft(parent);
      from(-1);
    },
    onClosed: action.onClosed,
  };
};
