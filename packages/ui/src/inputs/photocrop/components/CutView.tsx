import type { ImageStyle } from 'react-native';

import { FeelImage } from '@/core/animation/feel';
import { cs } from '@/core/core.styles';
import { View } from '@/core/primitives/View';
import { previewStyles, styles } from '@/inputs/photocrop/photocrop.styles';
import type { CropSizePixels, SizedPhoto } from '@/inputs/photocrop/photocrop.types';

export interface CutViewProps {
  source: SizedPhoto;
  window: CropSizePixels;
  /** The crop's own live style: this is the window again, made small */
  picture: ImageStyle;
  width: number;
  radius: number;
}

/** The cut as it is now, drawn `width` wide. */
export const CutView = ({ source, window, picture, width, radius }: CutViewProps) => {
  const small = previewStyles(width, window, radius);
  return (
    <View style={[small.clip, cs.ltr]} aria-hidden>
      <View style={small.window}>
        <FeelImage source={{ uri: source.uri }} accessibilityIgnoresInvertColors style={[styles.picture, picture]} />
      </View>
    </View>
  );
};
