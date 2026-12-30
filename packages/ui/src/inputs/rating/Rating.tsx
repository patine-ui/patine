import { useFocusRing } from '@/core/a11y/hooks/useFocusRing';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { FormValue } from '@/core/primitives/FormValue';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { RatingItem } from './components/RatingItem';
import { useRating } from './hooks/useRating';
import { styles, themed } from './rating.styles';
import type { RatingProps } from './rating.types';
import { getRatingGap } from './rating.utils';

/** A row of stars to rate with: tap or drag across them, in whole or half steps, or show a score read-only. */
export const Rating = (props: RatingProps) => {
  const { color: colorProp, emptyColor, renderIcon, disabled, style, styles: slots, theme: themeProp, testID } = props;
  const theme = useTheme(themeProp);
  const color = colorProp ?? theme.colors.rating;
  const rating = useRating(props, theme);
  const ring = useFocusRing(theme);
  const stars = rating.items.map((item) => (
    <RatingItem
      key={item.key}
      item={item}
      size={rating.size}
      color={color}
      interactive={rating.interactive}
      emptyColor={emptyColor ?? theme.colors.outline}
      renderIcon={renderIcon}
      slots={slots}
      testID={testID ? `${testID}-star-${item.index}` : undefined}
    />
  ));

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
        {...rating.hoverHandlers}
        {...rating.a11y}
        {...(IS_WEB && props.required && !props.readOnly ? { 'aria-required': true } : null)}
        testID={testID}
      >
        {rating.interactive ? (
          <DragRoot style={styles.hand}>
            <DragArea gesture={rating.gesture} touchAction="pan-y">
              <View ref={rating.node} style={[styles.stars, getRatingGap(rating.gap)]}>
                {stars}
              </View>
            </DragArea>
          </DragRoot>
        ) : (
          stars
        )}
      </View>
      <FormValue name={props.name} required={props.required && !props.readOnly} disabled={disabled} {...rating.form} />
    </ThemeScope>
  );
};
