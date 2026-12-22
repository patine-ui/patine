import { useRef } from 'react';

import type { ActionPress, ActionSheetAction } from '@/overlays/action/action.types';

/**
 * Closes the sheet on a press and runs the action once it's gone, so the action can present another modal (iOS shows one at a
 * time). A checkbox, or an action with `keepOpen`, runs at once and leaves it open.
 */
export const useActionPress = (onClose: () => void, onClosed?: () => void): ActionPress => {
  const pending = useRef<ActionSheetAction | null>(null);
  return {
    press: (action) => {
      const checkbox = action.checked !== undefined;
      if (checkbox) action.onCheckedChange?.(!action.checked);
      if (action.keepOpen ?? checkbox) {
        action.onPress?.();
        return;
      }
      pending.current = action;
      onClose();
    },
    onClosed: () => {
      const action = pending.current;
      pending.current = null;
      onClosed?.();
      action?.onPress?.();
    },
  };
};
