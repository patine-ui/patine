import type { ImageSourcePropType } from 'react-native';

import { useAnimatedTo } from '@/core/animation/hooks/useAnimatedTo';
import { AnimatedImage } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { styles } from '@/display/avatar/avatar.styles';

interface Props {
  source: ImageSourcePropType;
  loaded: boolean;
  onLoad: () => void;
  onError: () => void;
  testID?: string;
}

/** The picture over the avatar's fill, fading in once it loads. On its own, so an avatar of initials animates nothing. */
export const AvatarPicture = ({ source, loaded, onLoad, onError, testID }: Props) => {
  const opacity = useAnimatedTo(loaded ? 1 : 0, { duration: useTheme().animation.duration });
  // An animated value: the picture fades in once it loads.
  const fade = { opacity };
  return <AnimatedImage source={source} onLoad={onLoad} onError={onError} style={[styles.fill, fade]} resizeMode="cover" testID={testID} />;
};
