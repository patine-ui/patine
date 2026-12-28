import { focusRing } from '@/core/a11y/a11y.utils';
import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { FeelView } from '@/core/animation/feel';
import { useRideStyle } from '@/core/animation/hooks/useRideStyle';
import { cs } from '@/core/core.styles';
import { THUMB_GROW } from '@/inputs/slider/slider.constants';
import { styles, themed } from '@/inputs/slider/slider.styles';
import type { SliderThumbProps } from '@/inputs/slider/slider.types';
import { getThumbBox } from '@/inputs/slider/slider.utils';

/** A solid dot centered on its value, larger while held. One of two takes keys and screen-reader steps; for a single one the whole track does. Touches go to the track under it. */
export const SliderThumb = ({
  thumb,
  alone,
  ringed,
  geometry: { look, span, inset, rtl },
  hover,
  theme,
  slots,
  testID,
}: SliderThumbProps) => {
  const { focusVisible, onFocus, onBlur } = useFocusVisible();
  const ride = useRideStyle(thumb.at, {
    span,
    rtl,
    hover,
    held: thumb.held,
    grow: THUMB_GROW,
  });
  return (
    <FeelView
      pointerEvents="none"
      onFocus={onFocus}
      onBlur={onBlur}
      style={[
        styles.thumb,
        themed(theme).fill,
        getThumbBox(inset, look.thumbWidth, look.thumbHeight),
        cs.noOutline,
        (focusVisible || ringed) && focusRing(theme.colors.primary),
        slots?.thumb,
        ride,
      ]}
      {...(alone ? null : thumb.adjustable)}
      testID={testID}
    />
  );
};
