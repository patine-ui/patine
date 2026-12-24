import { useEffect, useReducer, useState } from 'react';
import type { KeyDownEvent } from 'react-native';

import { useSharedValue } from 'react-native-reanimated';

import { useReturnFocus } from '@/core/a11y/hooks/useReturnFocus';
import { FeelView } from '@/core/animation/feel';
import { springTo } from '@/core/animation/feel.utils';
import { useArriveStyle } from '@/core/animation/hooks/useArriveStyle';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { usePulledStyle } from '@/core/animation/hooks/usePulledStyle';
import { useSpringPresence } from '@/core/animation/hooks/useSpringPresence';
import { CloseMark } from '@/core/components/CloseMark';
import { IS_WEB } from '@/core/core.constants';
import { giveFeedback } from '@/core/feedback/feedback';
import { useControllableState } from '@/core/hooks/useControllableState';
import { useScrollLock } from '@/core/hooks/useScrollLock';
import { Modal } from '@/core/primitives/Modal';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, usePlatform, useTheme } from '@/core/theme/ThemeProvider';
import { formatSlideLabel } from '@/display/carousel/carousel.utils';
import { Pager } from '@/display/carousel/Pager';
import { EXPANDED_TOP_INSET } from '@/overlays/sheet/sheet.constants';
import { ZoomableImage } from './components/ZoomableImage';
import { DISMISS, VIEWER_SCALE, ZOOM } from './lightbox.constants';
import { styles, themed } from './lightbox.styles';
import type { ImageViewerProps } from './lightbox.types';
import { getBarInset, getCounterPlace } from './lightbox.utils';

const ZOOM_KEYS: Record<string, number> = { '+': ZOOM.step, '=': ZOOM.step, '-': 1, '0': 1 };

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
  const [command, setCommand] = useState<{ scale: number; id: number } | null>(null);
  const { snap, heavy } = theme.motion.springs;
  const { mounted, progress } = useSpringPresence({ visible: open, spring: heavy });
  const pulled = useSharedValue(0);
  const [asked, askAgain] = useReducer((n: number) => n + 1, 0);
  // Pulled away, but whoever opened it kept it open: the image comes back. Opened anew, it starts in its place.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `asked` only says that a close was asked for
  useEffect(() => {
    if (open) springTo(pulled, 0, snap);
  }, [open, asked, pulled, snap]);
  const backdrop = usePulledStyle(progress, pulled, DISMISS.fade);
  const arrive = useArriveStyle(progress, { scaleFrom: VIEWER_SCALE });
  const shown = useGlowStyle(progress);
  useReturnFocus(mounted);
  useScrollLock(mounted);
  if (!mounted) return null;

  const close = () => {
    if (open) {
      giveFeedback('drop');
      onOpenChange(false);
    }
    askAgain();
  };
  const onKeyDown = (e: KeyDownEvent) => {
    const scale = ZOOM_KEYS[e.nativeEvent.key];
    if (scale === undefined) return;
    e.preventDefault();
    setCommand((c) => ({
      scale,
      id: (c?.id ?? 0) + 1,
    }));
  };
  const counter = formatSlideLabel(labels.image, index + 1, images.length);
  const top = EXPANDED_TOP_INSET[platform] ?? 0;
  const sheet = themed(theme);

  return (
    <ThemeScope theme={themeProp}>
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
                  spring={snap}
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
                {`${index + 1} / ${images.length}`}
              </Text>
            ) : null}
          </FeelView>
        </View>
      </Modal>
    </ThemeScope>
  );
};
