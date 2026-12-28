import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/inputs/photocrop/photocrop.styles';
import type { CropRect, CropSizePixels, PhotoCropLabels } from '@/inputs/photocrop/photocrop.types';
import { CropMark } from './CropMarks';

export const TooSmall = ({ rect, need, labels }: { rect: CropRect; need: CropSizePixels; labels: PhotoCropLabels }) => {
  const theme = useTheme();
  const paint = themed(theme);
  return (
    <View role="alert" style={[styles.warning, paint.warning]}>
      <View style={[styles.tint, paint.tint]} />
      <ContentColor color={theme.colors.warning}>
        <CropMark name="alert" />
      </ContentColor>
      <View style={styles.warningWords}>
        <Text weight="semibold">{labels.tooSmall}</Text>
        <Text size="sm" color="textSecondary">
          {labels.tooSmallText(rect.width, rect.height, need.width, need.height)}
        </Text>
      </View>
    </View>
  );
};
