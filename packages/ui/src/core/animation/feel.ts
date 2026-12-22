import type { ComponentType } from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';

import Reanimated from 'react-native-reanimated';

export interface FeelViewProps extends Omit<ViewProps, 'style'> {
  style?: StyleProp<ViewStyle>;
}

/** The view the feel hooks drive (`useLiftStyle`, `useGlowStyle`…), on the UI thread. `AnimatedView` is the older hooks' one. */
export const FeelView = Reanimated.View as unknown as ComponentType<FeelViewProps>;

/** Makes a view the feel hooks can drive: `createFeelComponent(Pressable)`. */
export const createFeelComponent = <P extends object>(component: ComponentType<P>) =>
  Reanimated.createAnimatedComponent(component) as unknown as ComponentType<P>;
