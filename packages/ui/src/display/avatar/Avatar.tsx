import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { AVATAR_LOOK } from './avatar.constants';
import { styles, themed } from './avatar.styles';
import type { AvatarProps } from './avatar.types';
import { getAvatarBox, getInitials, getInitialsSize, toAvatarSize, toImageSource } from './avatar.utils';
import { AvatarPicture } from './components/AvatarPicture';
import { StatusDot } from './components/StatusDot';
import { useAvatarPicture } from './hooks/useAvatarPicture';

/**
 * A person's picture, fading in as it loads, or their initials when there's none, it's slow or it fails. Named by `name` for
 * screen readers, with their `status` when it has one.
 */
export const Avatar = ({
  src,
  name,
  size = 'md',
  shape = 'circle',
  status,
  fallback,
  theme: themeProp,
  style,
  testID,
  ...rest
}: AvatarProps) => {
  const theme = useTheme(themeProp);
  const words = useLabels();
  const side = toAvatarSize(size);
  const source = toImageSource(src);
  const picture = useAvatarPicture(source);
  const label = status ? [name, words.avatar[status]].filter(Boolean).join(', ') : name;
  const described = {
    accessible: !!label,
    role: 'img' as const,
    'aria-label': label,
    testID,
    ...rest,
  };
  const box = (
    <View
      style={[styles.avatar, getAvatarBox(side, shape === 'circle', theme.radius.md), themed(theme).fill, style]}
      {...(status ? undefined : described)}
    >
      {picture.showFallback ? (
        fallback ? (
          <ContentColor color={theme.colors.primaryText}>{fallback}</ContentColor>
        ) : (
          <Text
            weight={AVATAR_LOOK.weight}
            color="primaryText"
            maxFontSizeMultiplier={1}
            style={getInitialsSize(side, AVATAR_LOOK.initials)}
            aria-hidden
          >
            {getInitials(name).toUpperCase()}
          </Text>
        )
      ) : null}
      {source && picture.showPicture ? (
        <AvatarPicture
          source={source}
          loaded={picture.loaded}
          onLoad={picture.handleLoad}
          onError={picture.handleError}
          testID={testID ? `${testID}-image` : undefined}
        />
      ) : null}
    </View>
  );

  return (
    <ThemeScope theme={themeProp}>
      {status ? (
        <View style={styles.frame} {...described}>
          {box}
          <StatusDot status={status} side={side} />
        </View>
      ) : (
        box
      )}
    </ThemeScope>
  );
};
