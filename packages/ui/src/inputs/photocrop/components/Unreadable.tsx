import { Button } from '@/actions/button/Button';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { styles } from '@/inputs/photocrop/photocrop.styles';
import type { PhotoCropLabels, PhotoCropProps } from '@/inputs/photocrop/photocrop.types';
import { CropMark } from './CropMarks';

export const Unreadable = ({
  labels,
  onAnother,
  onCancel,
}: Pick<PhotoCropProps, 'onAnother' | 'onCancel'> & { labels: PhotoCropLabels }) => (
  <View style={styles.column}>
    <Text color="danger" role="alert">
      {labels.unreadable}
    </Text>
    <View style={styles.endPair}>
      {onCancel ? (
        <Button variant="secondary" startIcon={<CropMark name="close" />} onPress={onCancel}>
          {labels.cancel}
        </Button>
      ) : null}
      {onAnother ? (
        <Button startIcon={<CropMark name="image" />} onPress={onAnother}>
          {labels.another}
        </Button>
      ) : null}
    </View>
  </View>
);
