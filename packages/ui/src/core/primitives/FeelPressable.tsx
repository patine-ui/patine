import { Pressable, type PressableProps, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { PRESS_FEEL, useLiftStyle, usePressFeel, withFeel } from '@/core/animation';
import { createFeelComponent } from '@/core/animation/feel';
import { useTheme } from '@/core/theme/ThemeProvider';

const Host = createFeelComponent(Pressable);

/** Touchable's view with `pressFeel`: apart from it, so the pressables that don't use the feel don't pay for its values. */
export const FeelPressable = ({ style, disabled, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }) => {
  // Only what does something when pressed moves: not a button without a handler, nor one busy with its work.
  const still = !!(disabled || rest['aria-disabled']) || !(rest.onPress || rest.onLongPress);
  const feel = usePressFeel(useTheme(), still);
  const flat = StyleSheet.flatten(style);
  const lifted = useLiftStyle(feel, { ...PRESS_FEEL, transform: flat?.transform });
  return <Host {...rest} {...withFeel(feel, rest)} disabled={disabled} style={[flat, lifted]} />;
};
