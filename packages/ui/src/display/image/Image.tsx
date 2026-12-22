import { useAnimatedTo } from '@/core/animation';
import { AnimatedImage, View } from '@/core/primitives/View';
import { useComponentTheme } from '@/core/theme/ThemeProvider';
import { toImageSource } from '@/display/avatar/avatar.utils';
import { Skeleton } from '@/feedback/skeleton/Skeleton';
import { ImageGlyph } from './components/ImageGlyph';
import { useImageStatus } from './hooks/useImageStatus';
import { IMAGE_DESIGN } from './image.constants';
import { styles, themed } from './image.styles';
import type { ImageProps } from './image.types';
import { getFrameBox, getImageAlt } from './image.utils';

/**
 * A picture in a frame that holds its size while it loads: a breathing placeholder first, a fade in when it arrives, and a
 * fallback when it's missing or fails. `alt` names it for screen readers; without it the image is decorative and skipped.
 */
export const Image = ({
  src,
  alt,
  width = '100%',
  height,
  aspectRatio,
  fit = 'cover',
  radius,
  placeholder,
  fallback,
  onLoad,
  onError,
  theme: themeProp,
  design,
  style,
  testID,
  ...rest
}: ImageProps) => {
  const { theme } = useComponentTheme(themeProp, design);
  const look = IMAGE_DESIGN[theme.design];
  const source = toImageSource(src);
  const { status, handleLoad, handleError } = useImageStatus(source, onLoad, onError);
  const opacity = useAnimatedTo(status === 'loaded' ? 1 : 0, { duration: theme.animation.duration });
  const corner = radius ?? look.radius;
  // An animated value: the picture fades in once it loads.
  const fade = { opacity };

  return (
    <View
      testID={testID}
      accessible={!!alt}
      role={alt ? 'img' : undefined}
      aria-label={alt}
      aria-hidden={!alt}
      aria-busy={status === 'loading'}
      style={[
        styles.frame,
        getFrameBox(width, height, aspectRatio, typeof corner === 'number' ? corner : theme.radius[corner]),
        themed(theme).frame,
        style,
      ]}
      {...rest}
    >
      {source && status !== 'error' ? (
        <AnimatedImage
          source={source}
          resizeMode={fit}
          // React Native Web gives its hidden <img> this as `alt`, for search engines and image context menus.
          {...getImageAlt(alt)}
          onLoad={handleLoad}
          onError={handleError}
          style={[styles.fill, fade]}
          testID={testID ? `${testID}-image` : undefined}
        />
      ) : null}
      {status === 'loading' ? (
        <View pointerEvents="none" style={styles.layer}>
          {placeholder ?? <Skeleton width="100%" height="100%" radius={0} theme={themeProp} />}
        </View>
      ) : null}
      {status === 'error' ? <View style={styles.layer}>{fallback ?? <ImageGlyph />}</View> : null}
    </View>
  );
};
