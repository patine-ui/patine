import { useEffect, useReducer, useState } from 'react';
import type { KeyDownEvent } from 'react-native';

import { useSharedValue } from 'react-native-reanimated';

import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { springTo } from '@/core/animation/feel.utils';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { usePulledStyle } from '@/core/animation/hooks/usePulledStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useScrollLock } from '@/core/hooks/useScrollLock';
import type { Theme } from '@/core/theme/theme.types';
import { DISMISS, VIEWER_SCALE, ZOOM_KEYS } from '@/overlays/lightbox/lightbox.constants';
import type { ImageViewerProps } from '@/overlays/lightbox/lightbox.types';

/** How the viewer comes, is pulled away and leaves, and the keys that zoom the image in it. */
export const useImageViewer = ({ open, onOpenChange, theme }: Pick<ImageViewerProps, 'open' | 'onOpenChange'> & { theme: Theme }) => {
  const { giveFeedback } = useFeedback();
  const [command, setCommand] = useState<{ scale: number; id: number } | null>(null);
  const { snap, heavy } = theme.motion.springs;
  const { mounted, progress } = useSpringPresence({ visible: open, spring: heavy });
  const pulled = useSharedValue(0);
  const [asked, askAgain] = useReducer((n: number) => n + 1, 0);
  // Pulled away, but whoever opened it kept it open: the image comes back. Opened anew, it starts in its place.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `asked` only says that a close was asked for
  useEffect(() => {
    if (open) springTo(pulled, 0, snap);
  }, [open, asked, pulled, snap]);
  const backdrop = usePulledStyle(progress, pulled, DISMISS.fade);
  const arrive = useArriveStyle(progress, { scaleFrom: VIEWER_SCALE });
  const shown = useGlowStyle(progress);
  useReturnFocus(mounted);
  useScrollLock(mounted);

  const close = () => {
    if (open) {
      giveFeedback('drop');
      onOpenChange(false);
    }
    askAgain();
  };
  const onKeyDown = (e: KeyDownEvent) => {
    const scale = ZOOM_KEYS[e.nativeEvent.key];
    if (scale === undefined) return;
    e.preventDefault();
    setCommand((c) => ({
      scale,
      id: (c?.id ?? 0) + 1,
    }));
  };
  return {
    mounted,
    pulled,
    backdrop,
    arrive,
    shown,
    command,
    close,
    onKeyDown,
  };
};
