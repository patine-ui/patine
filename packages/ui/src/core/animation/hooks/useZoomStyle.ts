import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import type { ZoomStyleOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';

/** A picture under fingers: zoomed and panned, and getting smaller as it's pulled away. */
export const useZoomStyle = ({ scale, x, y, pulled, reach, small }: ZoomStyleOptions) =>
  useAnimatedStyle(
    () => {
      const away = pulled.get();
      const gone = Math.min(1, Math.max(0, away / reach));
      return { transform: [{ translateX: x.get() }, { translateY: y.get() + away }, { scale: scale.get() * (1 - (1 - small) * gone) }] };
    },
    webDeps([scale, x, y, pulled, reach, small])
  ) as unknown as ViewStyle;
