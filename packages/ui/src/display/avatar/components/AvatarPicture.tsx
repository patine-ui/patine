import type { ImageSourcePropType } from 'react-native';

import { FeelImage, useGlowStyle, useSpringTo } from '@/core/animation';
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
  const fade = useGlowStyle(useSpringTo(loaded ? 1 : 0, useTheme().motion.springs.snap));
  return <FeelImage source={source} onLoad={onLoad} onError={onError} style={[styles.fill, fade]} resizeMode="cover" testID={testID} />;
};
