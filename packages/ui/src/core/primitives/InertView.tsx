import type React from 'react';
import { useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { type HostInstance, View, type ViewProps } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

interface InertViewProps extends ViewProps {
  ref?: React.Ref<HostInstance | null>;
  /** Nothing inside can be reached: by a finger, the keyboard or a screen reader */
  inert: boolean;
}

/** What iOS and Android have for `inert`. */
const UNREAD = { importantForAccessibility: 'no-hide-descendants', accessibilityElementsHidden: true } as const;
const READ = { importantForAccessibility: 'auto', accessibilityElementsHidden: false } as const;

/** A view that can be put out of reach while something modal covers it, or while it's out of sight. */
export const InertView = ({ ref, inert, pointerEvents, ...rest }: InertViewProps) => {
  const node = useRef<HostInstance>(null);
  useImperativeHandle(ref, () => node.current as HostInstance, []);
  // React Native Web leaves `inert` out of the props it passes on.
  useLayoutEffect(() => {
    if (!IS_WEB) return;
    (node.current as unknown as { toggleAttribute?: (name: string, on: boolean) => void } | null)?.toggleAttribute?.('inert', inert);
  }, [inert]);
  return <View ref={node} {...(inert ? UNREAD : READ)} pointerEvents={inert ? 'none' : pointerEvents} {...rest} />;
};
