import { Pressable, type PressableProps, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { PRESS_FEEL } from '@/core/animation/animation.constants';
import { createFeelComponent } from '@/core/animation/feel';
import { withFeel } from '@/core/animation/feel.utils';
import { useLiftStyle } from '@/core/animation/hooks/useLiftStyle';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import type { PressFeelOptions } from '@/core/core.types';
import { useTheme } from '@/core/theme/ThemeProvider';

const PRESS_FEEL_OPTIONS: PressFeelOptions = PRESS_FEEL;

interface FeelPressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  feel?: boolean | PressFeelOptions;
}

const Host = createFeelComponent(Pressable);

/** Touchable's view with `pressFeel`: apart from it, so the pressables that don't use the feel don't pay for its values. */
export const FeelPressable = ({ style, disabled, feel: own, ...rest }: FeelPressableProps) => {
  const { always = false, ...amounts } = typeof own === 'object' ? own : PRESS_FEEL_OPTIONS;
  // Only what does something when pressed moves: not a button without a handler, nor one busy with its work.
  const still = !!(disabled || rest['aria-disabled']) || !(always || rest.onPress || rest.onLongPress);
  const feel = usePressFeel(useTheme(), still);
  const flat = StyleSheet.flatten(style);
  const lifted = useLiftStyle(feel, { ...amounts, transform: flat?.transform });
  return <Host {...rest} {...withFeel(feel, rest)} disabled={disabled} style={[flat, lifted]} />;
};
