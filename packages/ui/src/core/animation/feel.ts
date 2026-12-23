import type { ComponentType, Ref } from 'react';
import type {
  HostInstance,
  ImageProps,
  ImageStyle,
  ScrollViewInstance,
  ScrollViewProps,
  StyleProp,
  ViewProps,
  ViewStyle,
} from 'react-native';

import Reanimated from 'react-native-reanimated';

export interface FeelViewProps extends Omit<ViewProps, 'style'> {
  ref?: Ref<HostInstance>;
  style?: StyleProp<ViewStyle>;
}

/** The view the feel hooks drive (`useLiftStyle`, `useGlowStyle`…), on the UI thread. `AnimatedView` is the older hooks' one. */
export const FeelView = Reanimated.View as unknown as ComponentType<FeelViewProps>;

/** A picture the feel hooks drive. */
export const FeelImage = Reanimated.Image as unknown as ComponentType<
  Omit<ImageProps, 'style'> & { style?: StyleProp<ImageStyle | ViewStyle> }
>;

/** A scroll view whose offset `useScrollPosition` follows. */
export const FeelScrollView = Reanimated.ScrollView as unknown as ComponentType<ScrollViewProps & { ref?: Ref<ScrollViewInstance> }>;

/** Makes a view the feel hooks can drive: `createFeelComponent(Pressable)`. */
export const createFeelComponent = <P extends object>(component: ComponentType<P>) =>
  Reanimated.createAnimatedComponent(component) as unknown as ComponentType<P>;
