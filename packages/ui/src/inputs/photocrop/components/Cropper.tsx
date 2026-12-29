import { useState } from 'react';
import type { ViewStyle } from 'react-native';

import { Button } from '@/actions/button/Button';
import { useFocusRing } from '@/core/a11y/hooks/useFocusRing';
import { DragArea, DragRoot } from '@/core/animation/drag';
import { FeelImage, FeelView } from '@/core/animation/feel';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { GRAB_SURFACE } from '@/core/utils/cursor.utils';
import { useCropper } from '@/inputs/photocrop/hooks/useCropper';
import { CROP_LOOK } from '@/inputs/photocrop/photocrop.constants';
import { sized, stageStyles, styles, themed } from '@/inputs/photocrop/photocrop.styles';
import type { CropRect, CropShape, CropSizePixels, PhotoCropLabels, PhotoCropProps, SizedPhoto } from '@/inputs/photocrop/photocrop.types';
import { isSmall, ratioOf, toZoom, windowFor } from '@/inputs/photocrop/photocrop.utils';
import { SegmentedControl } from '@/inputs/segmented/SegmentedControl';
import { Slider } from '@/inputs/slider/Slider';
import { CropMark } from './CropMarks';
import { CutView } from './CutView';
import { Straighten } from './Straighten';
import { TooSmall } from './TooSmall';
import { ZoomStep } from './ZoomStep';

export interface CropperProps {
  source: SizedPhoto;
  shapes: readonly CropShape[];
  wideRatio?: number;
  straighten?: boolean;
  stage: CropSizePixels;
  focus?: PhotoCropProps['focus'];
  /** The room the window leaves round it in the stage */
  margin?: { x: number; y: number };
  /** The stage beside its controls, instead of over them */
  wide?: boolean;
  labels: PhotoCropLabels;
  /** Arrives as one movement from what was there before: the box grows, the stage in it scales */
  grow?: { box: ViewStyle; large: ViewStyle };
  minSize?: PhotoCropProps['minSize'];
  renderPreview?: PhotoCropProps['renderPreview'];
  /** Cutting the file: the button shows it */
  busy?: boolean;
  styles?: PhotoCropProps['styles'];
  onUse: (cut: { shape: CropShape; crop: CropRect; turn: number }) => void;
  /** The picture didn't open */
  onBroken?: () => void;
  onCancel?: () => void;
  onAnother?: () => void;
  testID?: string;
}

const NONE = { x: 0, y: 0 };

/** Move and crop: the picture under a window, dragged, pinched, zoomed and straightened, and where the cut goes. */
export const Cropper = ({
  source,
  shapes,
  wideRatio = CROP_LOOK.wideRatio,
  straighten = false,
  stage,
  focus,
  margin = NONE,
  wide = false,
  labels,
  grow,
  minSize,
  renderPreview,
  busy,
  styles: slots,
  onUse,
  onBroken,
  onCancel,
  onAnother,
  testID,
}: CropperProps) => {
  const theme = useTheme();
  const paint = themed(theme);
  const [chosen, setChosen] = useState(shapes[0] as CropShape);
  const shape = shapes.includes(chosen) ? chosen : (shapes[0] as CropShape);
  const window = windowFor(stage, ratioOf(shape, wideRatio), margin);
  const cropper = useCropper(source, stage, window, labels, focus);
  const [turning, setTurning] = useState(false);
  const ring = useFocusRing(theme);
  const corner = shape === 'circle' ? Math.min(window.width, window.height) / 2 : theme.radius.md;
  const frame = stageStyles(stage, window, corner);
  const hint = wide ? labels.hintMouse : labels.hint;
  const need = minSize?.[shape];
  const small = need && isSmall(cropper.resting, need) ? need : undefined;
  const picture = { uri: source.uri };

  const cut = (width: number, radius = shape === 'circle' ? width / 2 : theme.radius.md) => (
    <CutView source={source} window={window} picture={cropper.crop.style} width={width} radius={radius} />
  );
  const preview = () => {
    if (renderPreview) return renderPreview({ shape, cut, wide });
    if (!wide) return null;
    return (
      <View style={styles.previews}>
        {shape === 'wide' ? cut(CROP_LOOK.side) : CROP_LOOK.previews[shape].map((width) => <View key={width}>{cut(width)}</View>)}
      </View>
    );
  };
  const shown = preview();

  const title = (
    <Text size="lg" weight="semibold" role="heading">
      {labels.crop}
    </Text>
  );
  const switcher =
    shapes.length > 1 ? (
      <SegmentedControl
        aria-label={labels.shape}
        value={shape}
        onValueChange={setChosen}
        items={shapes.map((value) => ({
          value,
          label: labels[value],
          icon: <CropMark name={value} />,
        }))}
        style={styles.full}
      />
    ) : null;
  const zoom = (
    <View style={[styles.full, styles.zoom]}>
      <ZoomStep mark="minus" label={labels.zoomOut} disabled={cropper.at <= 0} onStep={() => cropper.zoomStep(-1)} />
      <Slider
        aria-label={labels.zoom}
        value={cropper.at}
        onValueChanging={cropper.onSlide}
        onValueChange={cropper.onSlid}
        formatValue={(at) => `${toZoom(at).toFixed(1)}×`}
        style={styles.spring}
      />
      <ZoomStep mark="plus" label={labels.zoomIn} disabled={cropper.at >= 100} onStep={() => cropper.zoomStep(1)} />
    </View>
  );
  const ruler = straighten ? (
    <Straighten
      value={cropper.turn}
      labels={labels}
      onTurn={cropper.turnTo}
      onHold={setTurning}
      testID={testID ? `${testID}-straighten` : undefined}
    />
  ) : null;
  const warning = small ? <TooSmall rect={cropper.resting} need={small} labels={labels} /> : null;
  const leave = small && onAnother ? onAnother : onCancel;
  const buttons = (
    <View style={wide ? styles.endPair : styles.pair}>
      {leave ? (
        <Button
          variant="secondary"
          size={wide ? 'default' : 'lg'}
          startIcon={<CropMark name={leave === onAnother ? 'image' : 'close'} />}
          onPress={leave}
          style={wide ? undefined : styles.half}
        >
          {leave === onAnother ? labels.another : labels.cancel}
        </Button>
      ) : null}
      <Button
        size={wide ? 'default' : 'lg'}
        startIcon={<CropMark name="check" />}
        loading={busy}
        onPress={() => onUse({ shape, crop: cropper.rect(), turn: cropper.turn })}
        style={wide ? undefined : styles.half}
      >
        {small ? labels.useAnyway : labels.use}
      </Button>
    </View>
  );

  return (
    <View style={wide ? styles.row : styles.column}>
      {wide ? null : title}
      <FeelView style={[styles.box, sized(stage), grow?.box]}>
        <FeelView style={[sized(stage), grow?.large]}>
          <DragRoot style={sized(stage)}>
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
                {...ring.handlers}
                style={[styles.stage, cs.ltr, paint.stage, sized(stage), GRAB_SURFACE.style, ring.style, slots?.stage]}
                testID={testID ? `${testID}-stage` : undefined}
              >
                {margin.x || margin.y ? (
                  // The picture again, soft, wherever the picture itself doesn't reach: it never stands on black.
                  <FeelImage
                    source={picture}
                    blurRadius={CROP_LOOK.blur}
                    accessibilityIgnoresInvertColors
                    style={[styles.fill, styles.backdrop]}
                  />
                ) : null}
                <View style={frame.window} pointerEvents="none">
                  <FeelImage
                    source={picture}
                    onError={onBroken}
                    accessibilityIgnoresInvertColors
                    style={[styles.picture, cropper.crop.style]}
                  />
                </View>
                <View style={[frame.around, paint.veil]} pointerEvents="none" />
                <View style={[frame.window, frame.ring, paint.rim]} pointerEvents="none">
                  {turning ? (
                    <>
                      <View style={[styles.third, styles.across, styles.first, paint.line]} />
                      <View style={[styles.third, styles.across, styles.second, paint.line]} />
                      <View style={[styles.third, styles.down, styles.firstDown, paint.line]} />
                      <View style={[styles.third, styles.down, styles.secondDown, paint.line]} />
                    </>
                  ) : null}
                </View>
              </FeelView>
            </DragArea>
          </DragRoot>
        </FeelView>
      </FeelView>
      {wide ? (
        <View style={styles.side}>
          <View style={styles.words}>
            {title}
            <Text color="textSecondary" style={slots?.hint}>
              {hint}
            </Text>
          </View>
          {switcher}
          {zoom}
          {ruler}
          {warning ??
            (shown ? (
              <View style={styles.previewBlock}>
                <Text size="sm" color="textSecondary">
                  {labels.preview}
                </Text>
                {shown}
              </View>
            ) : null)}
          <View style={styles.spring} />
          {buttons}
        </View>
      ) : (
        <View style={styles.below}>
          {switcher}
          {warning ?? ruler}
          {zoom}
          {shown}
          <Text size="sm" color="textSecondary" align="center" style={slots?.hint}>
            {hint}
          </Text>
          {buttons}
        </View>
      )}
    </View>
  );
};
