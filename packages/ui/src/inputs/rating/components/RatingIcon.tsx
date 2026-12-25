import { Text } from '@/core/primitives/Text';
import { EMPTY_STAR_GLYPH, STAR_GLYPH } from '@/inputs/rating/rating.constants';
import { styles } from '@/inputs/rating/rating.styles';
import type { RatingIconProps } from '@/inputs/rating/rating.types';
import { getGlyphStyle } from '@/inputs/rating/rating.utils';

/** The custom icon, or a ★ (☆ while empty) in the star's colour. */
export const RatingIcon = ({ info, renderIcon, slots }: RatingIconProps) =>
  renderIcon ? (
    renderIcon(info)
  ) : (
    // A picture, not a word: it keeps to its box whatever the phone's text size.
    <Text maxFontSizeMultiplier={1} style={[styles.glyph, getGlyphStyle(info.size, info.color), slots?.icon]}>
      {info.filled ? STAR_GLYPH : EMPTY_STAR_GLYPH}
    </Text>
  );
