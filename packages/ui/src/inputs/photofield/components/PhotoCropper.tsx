import { Button } from '@/actions/button/Button';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelImage, FeelView } from '@/core/animation/feel';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { GRAB_SURFACE } from '@/core/utils/cursor.utils';
import { usePhotoCropper } from '@/inputs/photofield/hooks/usePhotoCropper';
import { squareOf, stageStyles, styles, themed } from '@/inputs/photofield/photofield.styles';
import type { PhotoCrop, PhotoFieldLabels, PhotoFieldProps, PhotoShape, PhotoSource } from '@/inputs/photofield/photofield.types';
import { toZoom } from '@/inputs/photofield/photofield.utils';
import { Slider } from '@/inputs/slider/Slider';
import { PhotoMark } from './PhotoMarks';

export interface PhotoCropperProps {
  source: Required<PhotoSource>;
  shape: PhotoShape;
  labels: PhotoFieldLabels;
  styles?: PhotoFieldProps['styles'];
  onUse: (crop: PhotoCrop) => void;
  onCancel: () => void;
  testID?: string;
}

/** Move and crop: the picture under a window, dragged, pinched or zoomed by the slider. It knows nothing of uploading. */
export const PhotoCropper = ({ source, shape, labels, styles: slots, onUse, onCancel, testID }: PhotoCropperProps) => {
  const theme = useTheme();
  const paint = themed(theme);
  const cropper = usePhotoCropper(source, labels, onUse);
  const frame = stageStyles(cropper.stage, shape === 'circle', theme.radius.md);
  return (
    <View style={styles.cropper}>
      <Text weight="semibold" role="heading">
        {labels.crop}
      </Text>
      <View style={styles.stageBox} onLayout={cropper.onLayout}>
        <DragRoot style={squareOf(cropper.stage)}>
          <DragArea gesture={cropper.crop.gesture}>
            <FeelView
              ref={cropper.root}
              collapsable={false}
              accessible
              focusable
              tabIndex={0}
              role="img"
              aria-label={`${labels.crop}. ${labels.hint}`}
              accessibilityActions={cropper.actions}
              onAccessibilityAction={cropper.onAction}
              onKeyDown={cropper.onKeyDown}
              {...GRAB_SURFACE}
              style={[styles.stage, paint.stage, squareOf(cropper.stage), GRAB_SURFACE.style, slots?.stage]}
              testID={testID ? `${testID}-stage` : undefined}
            >
              <View style={frame.window} pointerEvents="none">
                <FeelImage source={{ uri: source.uri }} accessibilityIgnoresInvertColors style={[styles.picture, cropper.crop.style]} />
              </View>
              <View style={[frame.around, paint.veil]} pointerEvents="none" />
              <View style={[frame.window, frame.ring, paint.rim]} pointerEvents="none" />
            </FeelView>
          </DragArea>
        </DragRoot>
      </View>
      <View style={[styles.stageBox, cs.ltr]}>
        <Slider
          aria-label={labels.zoom}
          value={cropper.at}
          onValueChanging={cropper.onSlide}
          onValueChange={cropper.onSlid}
          formatValue={(at) => `${toZoom(at).toFixed(1)}×`}
          minimumIcon={<PhotoMark name="minus" />}
          maximumIcon={<PhotoMark name="plus" />}
          style={styles.zoom}
        />
      </View>
      <Text size="sm" color="textSecondary" style={slots?.hint}>
        {labels.hint}
      </Text>
      <View style={[styles.stageBox, styles.pair]}>
        <Button variant="secondary" size="lg" startIcon={<PhotoMark name="close" />} onPress={onCancel} style={styles.half}>
          {labels.cancel}
        </Button>
        <Button size="lg" startIcon={<PhotoMark name="check" />} onPress={cropper.use} style={styles.half}>
          {labels.use}
        </Button>
      </View>
    </View>
  );
};
