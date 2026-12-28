import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import type { ArriveOptions } from '@/core/animation/animation.types';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useFieldInView } from '@/core/animation/hooks/useFieldInView';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { IS_WEB } from '@/core/core.constants';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useScrollLock } from '@/core/hooks/useScrollLock';
import type { DialogContextValue } from '@/overlays/dialog/dialog.types';

/**
 * Brings the window in `from` where it starts, on the `heavy` spring, and out again, turning round if it's reopened on its way.
 * Wires how it closes: the backdrop (not for an AlertDialog), and Escape, Android back
 * or the iOS screen-reader escape gesture, unless it isn't dismissible. Focus goes back to the opener when it closes, and
 * the web page behind doesn't scroll while it's open.
 */
export const useDialogContent = (
  { open, setOpen, dismissible, alert, initialFocus, returnFocusRef, theme }: DialogContextValue,
  from: ArriveOptions
) => {
  const { giveFeedback } = useFeedback();
  const { mounted, progress } = useSpringPresence({ visible: open, spring: theme.motion.springs.heavy });
  useReturnFocus(mounted, returnFocusRef);
  useScrollLock(mounted);
  useFieldInView(mounted);
  const fade = useGlowStyle(progress);
  const arrive = useArriveStyle(progress, from);
  // While it fades out, a second press or Escape doesn't report closing again.
  const close = () => {
    if (!open) return;
    giveFeedback('drop');
    setOpen(false);
  };
  const onRequestClose = () => {
    if (dismissible) close();
  };

  return {
    mounted,
    /** The backdrop's fade */
    fade,
    /** The window's way in and out */
    arrive,
    onRequestClose,
    onBackdropPress: dismissible && !alert ? close : undefined,
    /** The web's modal gives focus to the first control, or to Cancel if there is one */
    onShow: () => {
      if (IS_WEB) initialFocus.current?.focus();
    },
  };
};
