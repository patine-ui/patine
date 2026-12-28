import type { ImageStyle } from 'react-native';

import { FeelImage } from '@/core/animation/feel';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { PHOTO_LOOK } from '@/inputs/photofield/photofield.constants';
import { previewStyles, styles } from '@/inputs/photofield/photofield.styles';
import type { SizedPhoto } from '@/inputs/photofield/photofield.types';

export interface PreviewsProps {
  source: SizedPhoto;
  window: { width: number; height: number };
  corner: number;
  /** The crop's own live style: each preview is the window again, made small */
  picture: ImageStyle;
  label: string;
}

export const Previews = ({ source, window, corner, picture, label }: PreviewsProps) => (
  <View style={styles.previewBlock} aria-hidden>
    <Text size="sm" color="textSecondary">
      {label}
    </Text>
    <View style={[styles.previews, cs.ltr]}>
      {PHOTO_LOOK.previews.map((side) => {
        const small = previewStyles(side, window, corner);
        return (
          <View key={side} style={small.clip}>
            <View style={small.window}>
              <FeelImage source={{ uri: source.uri }} accessibilityIgnoresInvertColors style={[styles.picture, picture]} />
            </View>
          </View>
        );
      })}
    </View>
  </View>
);
