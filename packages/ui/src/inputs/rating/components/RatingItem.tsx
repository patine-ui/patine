import { FeelView } from '@/core/animation/feel';
import { useLiftStyle } from '@/core/animation/hooks/useLiftStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { STAR_LIFT } from '@/inputs/rating/rating.constants';
import { styles } from '@/inputs/rating/rating.styles';
import type { RatingItemProps } from '@/inputs/rating/rating.types';
import { getFillWidth } from '@/inputs/rating/rating.utils';
import { RatingIcon } from './RatingIcon';

/** An empty star, with the filled one over it cut to how much of it the rating reaches. It springs up a little as it's reached. Touches go to the row. */
export const RatingItem = ({ item, size, color, emptyColor, interactive, renderIcon, slots, testID }: RatingItemProps) => {
  const { bounce } = useTheme().motion.springs;
  const reached = useSpringTo(interactive && item.fill > 0 ? 1 : 0, bounce);
  const held = useSpringTo(0, bounce);
  const lifted = useLiftStyle({ hover: reached, held }, { lift: STAR_LIFT });
  const box = { width: size, height: size };

  return (
    <FeelView pointerEvents="none" style={[box, slots?.item, lifted]} testID={testID}>
      <RatingIcon info={{ index: item.index, filled: false, color: emptyColor, size }} renderIcon={renderIcon} slots={slots} />
      {item.fill > 0 ? (
        <View style={[styles.fill, getFillWidth(item.fill, size)]}>
          <View style={box}>
            <RatingIcon info={{ index: item.index, filled: true, color, size }} renderIcon={renderIcon} slots={slots} />
          </View>
        </View>
      ) : null}
    </FeelView>
  );
};
