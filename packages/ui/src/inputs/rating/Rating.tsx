import { useFocusRing } from '@/core/a11y/hooks/useFocusRing';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { RatingItem } from './components/RatingItem';
import { useRating } from './hooks/useRating';
import { DEFAULT_RATING_SIZE } from './rating.constants';
import { styles, themed } from './rating.styles';
import type { RatingProps } from './rating.types';
import { getRatingGap } from './rating.utils';

/** A row of stars to rate with: tap or drag across them, in whole or half steps, or show a score read-only. */
export const Rating = (props: RatingProps) => {
  const {
    size = DEFAULT_RATING_SIZE,
    color: colorProp,
    emptyColor,
    renderIcon,
    disabled,
    style,
    styles: slots,
    theme: themeProp,
    testID,
  } = props;
  const theme = useTheme(themeProp);
  const color = colorProp ?? theme.colors.rating;
  const rating = useRating(props, theme);
  const ring = useFocusRing(theme);

  return (
    <ThemeScope theme={themeProp}>
      <View
        style={[
          styles.row,
          themed(theme).row,
          getRatingGap(rating.gap),
          rating.interactive && styles.pointer,
          disabled && cs.disabled,
          ring.style,
          slots?.container,
          style,
        ]}
        onLayout={rating.onLayout}
        {...ring.handlers}
        {...rating.panHandlers}
        {...rating.hoverHandlers}
        {...rating.a11y}
        testID={testID}
      >
        {rating.items.map((item) => (
          <RatingItem
            key={item.key}
            item={item}
            size={size}
            color={color}
            interactive={rating.interactive}
            emptyColor={emptyColor ?? theme.colors.outline}
            renderIcon={renderIcon}
            slots={slots}
            testID={testID ? `${testID}-star-${item.index}` : undefined}
          />
        ))}
      </View>
    </ThemeScope>
  );
};
