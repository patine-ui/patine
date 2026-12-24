import { type RefObject, useEffect } from 'react';
import type { AccessibilityActionEvent, HostInstance, KeyDownEvent } from 'react-native';

import type { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { IS_WEB } from '@/core/core.constants';
import type { useSpokenHint } from '@/core/primitives/SpokenHint';
import { MOVE_ACTION } from '@/display/sortable/sortable.constants';
import type { SortableRowProps } from '@/display/sortable/sortable.types';

interface RowKeysOptions extends Pick<SortableRowProps, 'id' | 'index' | 'count' | 'free' | 'grabbed' | 'label' | 'labels' | 'keyboard'> {
  ref: RefObject<HostInstance | null>;
  focus: ReturnType<typeof useFocusVisible>;
  hint: ReturnType<typeof useSpokenHint>;
}

/** A row for a keyboard on the web, and for a screen reader's "move up" and "move down" in an app. */
export const useRowKeys = ({ id, index, count, free, grabbed, label, labels, keyboard, ref, focus, hint }: RowKeysOptions) => {
  useEffect(() => keyboard.join(id, () => ref.current as unknown as { focus?: () => void } | null), [keyboard, id, ref]);
  // A keyboard move re-renders the row elsewhere in the list: keep focus on it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: refocus when the index changes.
  useEffect(() => {
    if (grabbed) keyboard.focus(index);
  }, [index, grabbed]);

  const onKeyDown = (e: KeyDownEvent) => {
    if (!free || e.target !== e.currentTarget || !keyboard.press(e.nativeEvent.key, id, index)) return;
    e.preventDefault();
    e.stopPropagation();
  };
  const actions = [
    ...(index > 0 ? [{ name: MOVE_ACTION.up, label: labels.moveUp }] : []),
    ...(index < count - 1 ? [{ name: MOVE_ACTION.down, label: labels.moveDown }] : []),
  ];
  return IS_WEB
    ? {
        role: 'listitem' as const,
        'aria-label': label,
        ...hint?.describedBy,
        focusable: free,
        onKeyDown,
        onFocus: focus.onFocus,
        onBlur: () => {
          focus.onBlur();
          if (grabbed) keyboard.put();
        },
      }
    : {
        accessible: true,
        'aria-label': label,
        accessibilityActions: free ? actions : undefined,
        onAccessibilityAction: (e: AccessibilityActionEvent) =>
          keyboard.move(index, index + (e.nativeEvent.actionName === MOVE_ACTION.up ? -1 : 1)),
      };
};
