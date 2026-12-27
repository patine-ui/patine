import { useRef } from 'react';
import { type HostInstance, StyleSheet } from 'react-native';

import { type FocusHost, focusFieldAround } from '@/core/a11y/fieldFocus.utils';
import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { CloseMark } from '@/core/components/CloseMark';
import { IS_WEB } from '@/core/core.constants';
import { Touchable } from '@/core/primitives/Touchable';
import { CLEAR_ARRIVE } from '@/overlays/sheet/sheet.constants';
import type { ClearButtonProps } from '@/overlays/sheet/sheet.types';

/** A field's ✕: it pops in once there is something to clear, and shrinks away when there isn't. */
export const ClearButton = ({ shown, label, onPress, hitSlop, theme, style, color }: ClearButtonProps) => {
  const { mounted, progress } = useSpringPresence({ visible: shown, spring: theme.motion.springs.snap, appear: false });
  const pop = useArriveStyle(progress, CLEAR_ARRIVE);
  const button = useRef<HostInstance>(null);
  const press = () => {
    onPress?.();
    if (IS_WEB) focusFieldAround(button.current as unknown as FocusHost);
  };
  if (!mounted) return null;
  return (
    // On its way out it is out of reach, for a finger and for a screen reader.
    <FeelView style={pop} pointerEvents={shown ? 'auto' : 'none'} aria-hidden={!shown}>
      <Touchable
        ref={button}
        theme={theme}
        hitSlop={hitSlop}
        onPress={press}
        feedback="delete"
        role="button"
        aria-label={label}
        style={style}
      >
        {/* A color in the caller's slot reaches the drawn ✕ too. */}
        <CloseMark size="sm" color={String(StyleSheet.flatten(color)?.color ?? theme.colors.textSecondary)} />
      </Touchable>
    </FeelView>
  );
};
