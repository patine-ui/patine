import { useEffect, useImperativeHandle, useRef } from 'react';
import { Keyboard, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';

import { THREAD_FOLLOW } from '@/ai/chat/chat.constants';
import type { ChatThreadProps } from '@/ai/chat/chat.types';
import { followsAfterScroll } from '@/ai/chat/chat.utils';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { IS_WEB } from '@/core/core.constants';

type Handlers = Pick<ChatThreadProps, 'ref' | 'onScroll' | 'onContentSizeChange' | 'onLayout'>;

/** Keeps a scroll view at its end while its content grows, unless the user has scrolled up. The caller's own handlers still run. */
export const useFollow = (follow: boolean, { ref, onScroll, onContentSizeChange, onLayout }: Handlers) => {
  const view = useRef<ScrollViewInstance>(null);
  const still = useReducedMotion();
  const now = useRef({ following: true, offset: 0, height: 0 });
  useImperativeHandle(ref, () => view.current as ScrollViewInstance);
  const toEnd = (animated: boolean) => {
    if (follow && now.current.following) view.current?.scrollToEnd({ animated });
  };
  const latest = useRef(toEnd);
  latest.current = toEnd;
  // While iOS moves the page up with its keyboard, the end is still where it was. Once the keyboard is there it can be gone to.
  useEffect(() => {
    if (IS_WEB) return;
    const sub = Keyboard.addListener('keyboardDidShow', () => latest.current(!still));
    return () => sub.remove();
  }, [still]);
  return {
    ref: view,
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const to = contentOffset.y;
      const left = contentSize.height - layoutMeasurement.height - to;
      now.current.following = followsAfterScroll(now.current.following, { from: now.current.offset, to, left });
      now.current.offset = to;
      onScroll?.(event);
    },
    onContentSizeChange: (width: number, height: number) => {
      const before = now.current.height;
      now.current.height = height;
      toEnd(!still && before > 0 && height - before > THREAD_FOLLOW.glide);
      onContentSizeChange?.(width, height);
    },
    // The keyboard came up, or the composer grew.
    onLayout: (event: LayoutChangeEvent) => {
      toEnd(false);
      onLayout?.(event);
    },
  };
};
