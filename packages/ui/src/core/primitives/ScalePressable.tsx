import { Pressable, type PressableProps, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { createFeelComponent } from '@/core/animation/feel';
import { useScaleStyle } from '@/core/animation/hooks/useScaleStyle';
import { usePressScale } from '@/core/hooks/usePressScale';

interface ScalePressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
}

const Host = createFeelComponent(Pressable);

/** Touchable's view with `pressScale`: apart from it, as `FeelPressable` is. */
export const ScalePressable = ({ style, onPressIn, onPressOut, ...rest }: ScalePressableProps) => {
  const press = usePressScale();
  const flat = StyleSheet.flatten(style);
  return (
    <Host
      {...rest}
      onPressIn={(e) => {
        press.onPressIn();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        press.onPressOut();
        onPressOut?.(e);
      }}
      style={[flat, useScaleStyle(press.scale, flat?.transform)]}
    />
  );
};
