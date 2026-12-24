import { useState } from 'react';

import { focusRing } from '@/core/a11y/a11y.utils';
import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { FeelScrollView, FeelView } from '@/core/animation/feel';
import { useNudgeStyle } from '@/core/animation/hooks/useNudgeStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { IS_WEB } from '@/core/core.constants';
import { View } from '@/core/primitives/View';
import { ThemeScope, useDirection, useLabels, usePlatform, useTheme } from '@/core/theme/ThemeProvider';
import { extentOf } from '@/core/utils/style.utils';
import { CAROUSEL_LOOK } from './carousel.constants';
import { styles } from './carousel.styles';
import type { CarouselProps } from './carousel.types';
import { formatSlideLabel, getTrackStyle } from './carousel.utils';
import { CarouselArrow } from './components/CarouselArrow';
import { Dots } from './components/Dots';
import { usePager } from './hooks/usePager';

/** Outer loop copies are only there to scroll into: screen readers skip them. */
const HIDDEN = { 'aria-hidden': true };

/**
 * Slides that snap into place, with the next one peeking in when `itemWidth` is under 100%: dots that follow the finger,
 * arrows on the web, loop and autoplay. A paging scroll view, so it swipes natively on iOS and Android; on the web it snaps with
 * CSS, and the mouse drags it too and can throw it to the next slide. Arrow keys, Home and End move it when focused on the web.
 */
export const Carousel = ({
  theme: themeProp,
  scrollEnabled = true,
  showIndicator = true,
  showArrows,
  gap: gapProp,
  'aria-label': accessibilityLabel,
  labels: labelsProp,
  style,
  styles: slots,
  testID,
  ...rest
}: CarouselProps) => {
  const theme = useTheme(themeProp);
  const platform = usePlatform();
  const words = useLabels();
  const labels = { ...words.carousel, ...labelsProp };
  const pager = usePager({ ...rest, scrollEnabled, gap: gapProp ?? theme.spacing.md });
  const fallback = useSpringTo(pager.index, theme.motion.springs.snap);
  const focus = useFocusVisible();
  const arrows = (showArrows ?? platform === 'web') && pager.count > 1;
  /** The arrow under the mouse: the slides lean 6pt the way it would send them. */
  const [toward, setToward] = useState(0);
  const goes = arrows && (toward > 0 ? pager.canGoForward : pager.canGoBack);
  const rtl = useDirection() === 'rtl' && pager.horizontal;
  const leaning = useNudgeStyle(
    goes ? toward * (rtl ? 1 : -1) * CAROUSEL_LOOK.lean : 0,
    theme.motion.springs.snap,
    pager.horizontal ? 'x' : 'y'
  );
  const sizeKey = pager.horizontal ? 'width' : 'height';
  const snap = rest.align === 'start' ? styles.snapStart : styles.snapCenter;

  return (
    <ThemeScope theme={themeProp}>
      <View
        role="region"
        aria-label={accessibilityLabel}
        style={[focus.focusVisible && focusRing(theme.colors.primary), slots?.container, style]}
        testID={testID}
        {...pager.keys}
        {...pager.autoplay.handlers}
        onFocus={(e) => {
          pager.autoplay.handlers.onFocus();
          if (e.target === e.currentTarget) focus.onFocus();
        }}
        onBlur={() => {
          pager.autoplay.handlers.onBlur();
          focus.onBlur();
        }}
      >
        <View style={styles.viewport}>
          <FeelView style={[styles.viewport, leaning]}>
            <FeelScrollView
              ref={pager.scrollRef}
              horizontal={pager.horizontal}
              scrollEnabled={scrollEnabled}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              // The web snaps with CSS; its pagingEnabled wraps each slide in a view that doesn't stretch.
              pagingEnabled={!IS_WEB && rest.itemWidth === undefined && (gapProp ?? theme.spacing.md) === 0}
              snapToInterval={IS_WEB || pager.step <= 0 ? undefined : pager.step}
              decelerationRate="fast"
              disableIntervalMomentum
              {...pager.scrollProps}
              style={[
                pager.horizontal ? styles.snapX : styles.snapY,
                pager.step <= 0 && styles.unmeasured,
                scrollEnabled && pager.count > 1 && styles.grab,
              ]}
              contentContainerStyle={getTrackStyle(gapProp ?? theme.spacing.md, pager.horizontal, pager.lead, pager.trail)}
              testID={testID ? `${testID}-scroll` : undefined}
            >
              {Array.from({ length: pager.copies }, (_, copy) =>
                pager.slides.map((slide, i) => (
                  <View
                    // biome-ignore lint/suspicious/noArrayIndexKey: copies of the same children; copy and position identify each.
                    key={`${copy}-${i}`}
                    style={[extentOf(sizeKey, pager.item), snap, slots?.item]}
                    {...(pager.copies > 1 && copy !== 1
                      ? HIDDEN
                      : IS_WEB
                        ? { role: 'group' as const, 'aria-label': formatSlideLabel(labels.slide, i + 1, pager.count) }
                        : {})}
                  >
                    {slide}
                  </View>
                ))
              )}
            </FeelScrollView>
          </FeelView>
          {arrows ? (
            <>
              <CarouselArrow
                forward={false}
                vertical={!pager.horizontal}
                label={labels.previous}
                disabled={!pager.canGoBack}
                onPress={() => pager.go(-1)}
                onHover={(on) => setToward(on ? -1 : 0)}
                theme={theme}
                style={slots?.arrow}
              />
              <CarouselArrow
                forward
                vertical={!pager.horizontal}
                label={labels.next}
                disabled={!pager.canGoForward}
                onPress={() => pager.go(1)}
                onHover={(on) => setToward(on ? 1 : 0)}
                theme={theme}
                style={slots?.arrow}
              />
            </>
          ) : null}
        </View>
        {showIndicator && pager.count > 1 ? (
          <Dots
            count={pager.count}
            value={pager.index}
            position={pager.position ?? fallback}
            label={labels.slide}
            theme={theme}
            onValueChange={pager.goTo}
            style={slots?.indicator}
            testID={testID ? `${testID}-indicator` : undefined}
          />
        ) : null}
      </View>
    </ThemeScope>
  );
};
