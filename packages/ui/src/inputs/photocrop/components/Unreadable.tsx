import { Button } from '@/actions/button/Button';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { styles } from '@/inputs/photocrop/photocrop.styles';
import type { PhotoCropLabels } from '@/inputs/photocrop/photocrop.types';
import { CropMark } from './CropMarks';

export const Unreadable = ({ labels, onCancel }: { labels: PhotoCropLabels; onCancel?: () => void }) => (
  <View style={styles.column}>
    <Text color="danger" role="alert">
      {labels.unreadable}
    </Text>
    {onCancel ? (
      <Button variant="secondary" startIcon={<CropMark name="image" />} onPress={onCancel}>
        {labels.another}
      </Button>
    ) : null}
  </View>
);
