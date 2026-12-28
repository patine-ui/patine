import { useId, useMemo, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { useControllableState } from '@/core/hooks/useControllableState';
import { useTheme } from '@/core/theme/ThemeProvider';
import type { DialogContextValue, DialogProps } from '@/overlays/dialog/dialog.types';

/** A dialog's shared state: open or not (controlled or its own), the ids that label it, and its theme. */
export const useDialog = (
  { open: openProp, defaultOpen = false, onOpenChange, dismissible = true, returnFocusRef, theme: themeProp }: DialogProps,
  alert: boolean
): DialogContextValue => {
  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
  const theme = useTheme(themeProp);
  const id = useId();
  const initialFocus = useRef<HostInstance | null>(null);
  return useMemo(
    () => ({
      open,
      setOpen,
      dismissible,
      alert,
      titleId: `${id}-title`,
      descriptionId: `${id}-description`,
      initialFocus,
      returnFocusRef,
      theme,
      themeOverride: themeProp,
    }),
    [open, setOpen, dismissible, alert, id, returnFocusRef, theme, themeProp]
  );
};
