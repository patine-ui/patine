import { type RefObject, useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { FOCUS_TARGETS } from '@/core/a11y/a11y.constants';
import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { IS_WEB } from '@/core/core.constants';
import type { WebElement } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';
import type { AnchorRect } from '@/overlays/sheet/sheet.types';
import { usePopoverContext } from './usePopoverContext';

interface PopoverPanelState extends ReturnType<typeof useSpringPresence> {
  open: boolean;
  close: () => void;
  panel: RefObject<HostInstance | null>;
  trigger: AnchorRect | null;
  focusText: () => void;
}

/** A popover's coming and going, the place of its trigger, and the focus it takes and gives back. */
export const usePopoverPanel = (theme: Theme): PopoverPanelState => {
  const { open, setOpen, anchor, returnFocusRef } = usePopoverContext();
  const { mounted, progress } = useSpringPresence({ visible: open, spring: theme.motion.springs.snap });
  useReturnFocus(mounted, returnFocusRef);
  const panel = useRef<HostInstance>(null);
  // With only text in it, focus would go past it to Close, and a screen reader with it.
  const focusText = () => {
    const element = panel.current as unknown as WebElement | null;
    if (IS_WEB && element?.querySelectorAll(FOCUS_TARGETS).length === 0) element.focus();
  };
  const { measure, rect: trigger } = anchor;
  // Measured on every open, also when `open` is set from outside, since the trigger may have scrolled.
  useEffect(() => {
    if (open) measure();
  }, [open, measure]);
  return {
    open,
    close: () => setOpen(false),
    mounted,
    progress,
    panel,
    trigger,
    focusText,
  };
};
