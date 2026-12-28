import type { ViewStyle } from 'react-native';

import { Button } from '@/actions/button/Button';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelImage, FeelView } from '@/core/animation/feel';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { GRAB_SURFACE } from '@/core/utils/cursor.utils';
import { useCropper } from '@/inputs/photofield/hooks/useCropper';
import { squareOf, stageStyles, styles, themed } from '@/inputs/photofield/photofield.styles';
import type { PhotoCrop, PhotoFieldLabels, PhotoFieldProps, PhotoShape, SizedPhoto } from '@/inputs/photofield/photofield.types';
import { toZoom } from '@/inputs/photofield/photofield.utils';
import { Slider } from '@/inputs/slider/Slider';
import { PhotoMark } from './PhotoMarks';
import { Previews } from './Previews';

export interface CropperProps {
  source: SizedPhoto;
  /** The window's corners. Default: 'square' */
  shape?: PhotoShape;
  /** The window's width over its height. Default: 1 */
  ratio?: number;
  /** The stage's side, in points */
  stage: number;
  /** The stage beside its controls, with previews, instead of over them */
  wide?: boolean;
  labels: PhotoFieldLabels;
  /** Arrives as one movement from what was there before: the box grows, the stage in it scales */
  grow?: { box: ViewStyle; large: ViewStyle };
  styles?: PhotoFieldProps['styles'];
  onUse: (crop: PhotoCrop) => void;
  onCancel: () => void;
  testID?: string;
}

/** Move and crop: the picture under a window, dragged, pinched or zoomed by the slider. */
export const Cropper = ({
  source,
  shape = 'square',
  ratio = 1,
  stage,
  wide = false,
  labels,
  grow,
  styles: slots,
  onUse,
  onCancel,
  testID,
}: CropperProps) => {
  const theme = useTheme();
  const paint = themed(theme);
  const cropper = useCropper(source, stage, ratio, labels);
  const corner = shape === 'circle' ? Math.min(cropper.window.width, cropper.window.height) / 2 : theme.radius.md;
  const frame = stageStyles(stage, cropper.window, corner);
  const hint = wide ? labels.hintMouse : labels.hint;
  const title = (
    <Text size="lg" weight="semibold" role="heading">
      {labels.crop}
    </Text>
  );
  return (
    <View style={wide ? styles.row : styles.column}>
      {wide ? null : title}
      <FeelView style={[styles.box, squareOf(stage), grow?.box]}>
        <FeelView style={[squareOf(stage), grow?.large]}>
          <DragRoot style={squareOf(stage)}>
            <DragArea gesture={cropper.crop.gesture}>
              <FeelView
                ref={cropper.root}
                collapsable={false}
                accessible
                focusable
                tabIndex={0}
                role="img"
                aria-label={`${labels.crop}. ${hint}`}
                accessibilityActions={cropper.actions}
                onAccessibilityAction={cropper.onAction}
                onKeyDown={cropper.onKeyDown}
                {...GRAB_SURFACE}
                style={[styles.stage, cs.ltr, paint.stage, squareOf(stage), GRAB_SURFACE.style, slots?.stage]}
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
        </FeelView>
      </FeelView>
      <View style={wide ? styles.sideCrop : styles.below}>
        {wide ? (
          <View style={styles.words}>
            {title}
            <Text color="textSecondary" style={slots?.hint}>
              {hint}
            </Text>
          </View>
        ) : null}
        <View style={[styles.zoom, cs.ltr]}>
          <Slider
            aria-label={labels.zoom}
            value={cropper.at}
            onValueChanging={cropper.onSlide}
            onValueChange={cropper.onSlid}
            formatValue={(at) => `${toZoom(at).toFixed(1)}×`}
            minimumIcon={<PhotoMark name="minus" />}
            maximumIcon={<PhotoMark name="plus" />}
          />
        </View>
        {wide ? (
          <Previews source={source} window={cropper.window} corner={corner} picture={cropper.crop.style} label={labels.preview} />
        ) : (
          <Text size="sm" color="textSecondary" align="center" style={slots?.hint}>
            {hint}
          </Text>
        )}
        <View style={wide ? styles.endPair : styles.pair}>
          <Button
            variant="secondary"
            size={wide ? 'default' : 'lg'}
            startIcon={<PhotoMark name="close" />}
            onPress={onCancel}
            style={wide ? undefined : styles.half}
          >
            {labels.cancel}
          </Button>
          <Button
            size={wide ? 'default' : 'lg'}
            startIcon={<PhotoMark name="check" />}
            onPress={() => onUse(cropper.rect())}
            style={wide ? undefined : styles.half}
          >
            {labels.use}
          </Button>
        </View>
      </View>
    </View>
  );
};
