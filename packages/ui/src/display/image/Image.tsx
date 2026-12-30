import { FeelView } from '@/core/animation/feel';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { IS_WEB } from '@/core/core.constants';
import { AnimatedImage, View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { toImageSource } from '@/display/avatar/avatar.utils';
import { Skeleton } from '@/feedback/skeleton/Skeleton';
import { ImageGlyph } from './components/ImageGlyph';
import { useImageStatus } from './hooks/useImageStatus';
import { ARRIVE_SCALE } from './image.constants';
import { styles, themed } from './image.styles';
import type { ImageProps } from './image.types';
import { getFrameBox, getWebImage } from './image.utils';

/**
 * A picture in a frame that holds its size while it loads: a breathing placeholder first, the picture fading in and settling into the frame when it arrives, and a
 * fallback when it's missing or fails. `alt` names it for screen readers; without it the image is decorative and skipped.
 */
export const Image = ({
  src,
  alt,
  width = '100%',
  height,
  aspectRatio,
  fit = 'cover',
  radius = 'lg',
  placeholder,
  fallback,
  onLoad,
  onError,
  theme: themeProp,
  style,
  testID,
  ...rest
}: ImageProps) => {
  const theme = useTheme(themeProp);
  const source = toImageSource(src);
  const { status, handleLoad, handleError } = useImageStatus(source, onLoad, onError);
  const loaded = useSpringTo(status === 'loaded' ? 1 : 0, theme.motion.springs.heavy);
  const arrive = useArriveStyle(loaded, { scaleFrom: ARRIVE_SCALE, tight: true });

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
        getFrameBox(width, height, aspectRatio, typeof radius === 'number' ? radius : theme.radius[radius]),
        themed(theme).frame,
        style,
      ]}
      {...rest}
    >
      {source && status !== 'error' ? (
        // The frame says what the picture is. The web's <img> inside has the same alt, for search engines, and would say it again.
        <FeelView aria-hidden={IS_WEB || undefined} style={[styles.fill, arrive]}>
          <AnimatedImage
            source={source}
            resizeMode={fit}
            {...getWebImage(source, alt)}
            onLoad={handleLoad}
            onError={handleError}
            style={styles.picture}
            testID={testID ? `${testID}-image` : undefined}
          />
        </FeelView>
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
