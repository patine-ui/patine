import { FeelView } from '@/core/animation/feel';
import { useZoomStyle } from '@/core/animation/hooks/useZoomStyle';
import { cs } from '@/core/core.styles';
import { AnimatedImage, Pressable, View } from '@/core/primitives/View';
import { GRAB_HAND } from '@/core/utils/cursor.utils';
import { toImageSource } from '@/display/avatar/avatar.utils';
import { useZoom } from '@/overlays/lightbox/hooks/useZoom';
import { DISMISS } from '@/overlays/lightbox/lightbox.constants';
import { styles } from '@/overlays/lightbox/lightbox.styles';
import type { ZoomableImageProps } from '@/overlays/lightbox/lightbox.types';

/** One page of the viewer: an image that fits the screen, pinches and double-taps to zoom, and drags down to close. */
export const ZoomableImage = ({ image, ...props }: ZoomableImageProps) => {
  const zoom = useZoom(props);
  const held = useZoomStyle({ scale: zoom.scale, x: zoom.x, y: zoom.y, pulled: props.pulled, reach: DISMISS.fade, small: DISMISS.small });
  return (
    <View ref={zoom.root} style={styles.page} onLayout={zoom.onLayout} {...zoom.panHandlers}>
      <Pressable
        accessible={false}
        tabIndex={-1}
        onPress={zoom.onPress}
        {...(zoom.zoomed ? GRAB_HAND : null)}
        style={[styles.page, zoom.zoomed ? [cs.grab, styles.zoomed] : styles.zoomable]}
      >
        <FeelView style={[styles.image, held]}>
          <AnimatedImage
            source={toImageSource(image.src)}
            aria-label={image.alt}
            accessibilityIgnoresInvertColors
            role="img"
            resizeMode="contain"
            style={styles.image}
          />
        </FeelView>
      </Pressable>
    </View>
  );
};
