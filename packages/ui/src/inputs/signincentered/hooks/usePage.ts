import { type RefObject, useRef, useState } from 'react';
import { type HostInstance, type LayoutChangeEvent, useWindowDimensions } from 'react-native';

import { useKeyboardHeight } from '@/core/animation/hooks/useKeyboardHeight';
import { WIDE_FROM } from '@/inputs/signincentered/signin.constants';

interface Page {
  width: number;
  height: number;
  wide: boolean;
  fontScale: number;
  /** How much of it the keyboard covers */
  keyboard: number;
  ref: RefObject<HostInstance | null>;
  onLayout: (event: LayoutChangeEvent) => void;
}

/** The room the page has. It is laid out for the window at once, and for its own room once that is measured. */
export const usePage = (): Page => {
  const { width, height, fontScale } = useWindowDimensions();
  const [room, setRoom] = useState({ width, height });
  const [keyboard, setKeyboard] = useState(0);
  const ref = useRef<HostInstance>(null);
  useKeyboardHeight({ view: ref, onChange: setKeyboard });
  return {
    ...room,
    wide: room.width >= WIDE_FROM,
    fontScale,
    keyboard,
    ref,
    onLayout: ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
      if (layout.width !== room.width || layout.height !== room.height) setRoom({ width: layout.width, height: layout.height });
    },
  };
};
