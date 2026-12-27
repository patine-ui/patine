import { useState } from 'react';

import { FeelView } from '@/core/animation/feel';
import { CloseMark } from '@/core/components/CloseMark';
import { IS_WEB } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { Modal } from '@/core/primitives/Modal';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, usePlatform, useTheme } from '@/core/theme/ThemeProvider';
import { formatSlideLabel } from '@/display/carousel/carousel.utils';
import { Pager } from '@/display/carousel/Pager';
import { EXPANDED_TOP_INSET } from '@/overlays/sheet/sheet.constants';
import { ZoomableImage } from './components/ZoomableImage';
import { useImageViewer } from './hooks/useImageViewer';
import { styles, themed } from './lightbox.styles';
import type { ImageViewerProps } from './lightbox.types';
import { getBarInset, getCounterPlace } from './lightbox.utils';

/**
 * A full-screen photo viewer: swipe between images, pinch or double-tap to zoom, drag a zoomed image around, and drag
 * down to close. On the web, arrows move between images, + and − zoom, and Escape closes. Black in light and dark mode.
 */
export const ImageViewer = ({
  images,
  open,
  onOpenChange,
  value,
  defaultValue = 0,
  onValueChange,
  swipeToClose = true,
  labels: labelsProp,
  theme: themeProp,
  styles: slots,
  testID,
}: ImageViewerProps) => {
  const theme = useTheme(themeProp);
  const platform = usePlatform();
  const words = useLabels();
  const labels = { ...words.lightbox, ...labelsProp };
  const [index, setIndex] = useControllableState(value, defaultValue, onValueChange);
  const [zoomed, setZoomed] = useState(false);
  const { mounted, pulled, backdrop, arrive, shown, command, close, onKeyDown } = useImageViewer({ open, onOpenChange, theme });
  if (!mounted) return null;

  const counter = formatSlideLabel(labels.image, index + 1, images.length);
  const top = EXPANDED_TOP_INSET[platform] ?? 0;
  const sheet = themed(theme);

  return (
    <ThemeScope theme={themeProp}>
      {/* Above the system bar, which is black then, as the viewer is: over a see-through one Android lays its own light veil */}
      <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={close} testID={testID}>
        <FeelView style={[styles.backdropFill, sheet.backdrop, slots?.backdrop, backdrop]} />
        <View
          style={styles.backdropFill}
          role="dialog"
          aria-label={counter}
          aria-modal
          accessibilityViewIsModal
          {...(IS_WEB ? { onKeyDown } : {})}
        >
          <FeelView style={[styles.fill, arrive]}>
            <Pager
              value={index}
              onValueChange={setIndex}
              scrollEnabled={!zoomed}
              showArrows={platform === 'web' && images.length > 1}
              aria-label={counter}
              labels={{ previous: labels.previous, next: labels.next, slide: labels.image }}
              theme={themeProp}
              style={styles.fill}
              testID={testID ? `${testID}-pager` : undefined}
            >
              {images.map((image, i) => (
                <ZoomableImage
                  // biome-ignore lint/suspicious/noArrayIndexKey: images are positions in the list; the same source may repeat.
                  key={i}
                  image={image}
                  active={i === index}
                  command={i === index ? command : null}
                  swipeToClose={swipeToClose}
                  pulled={pulled}
                  spring={theme.motion.springs.snap}
                  onZoomChange={setZoomed}
                  onDismiss={close}
                />
              ))}
            </Pager>
          </FeelView>
          <FeelView style={[styles.bar, sheet.bar, getBarInset(top), slots?.bar, shown]}>
            <Touchable
              theme={theme}
              pressFeel
              feedbackColor={theme.colors.onMedia}
              role="button"
              aria-label={labels.close}
              onPress={close}
              style={[styles.close, sheet.close, slots?.close]}
              testID={testID ? `${testID}-close` : undefined}
            >
              <CloseMark color={theme.colors.onMedia} />
            </Touchable>
            {images.length > 1 ? (
              <Text
                theme={themeProp}
                weight="medium"
                aria-live="polite"
                style={[styles.counter, getCounterPlace(top, theme.spacing.md), sheet.counter, slots?.counter]}
              >
                {`\u200E${index + 1} / ${images.length}`}
              </Text>
            ) : null}
          </FeelView>
        </View>
      </Modal>
    </ThemeScope>
  );
};
